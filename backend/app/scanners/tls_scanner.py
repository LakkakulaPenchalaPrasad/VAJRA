import ssl
import socket
from datetime import datetime
from typing import List, Dict, Any, Optional
import httpx
from app.scanners.base import BaseScanner
from app.config import settings

class TLSScanner(BaseScanner):
    async def scan(self) -> List[Dict[str, Any]]:
        findings: List[Dict[str, Any]] = []

        # 1. Check HTTP to HTTPS redirection
        redirect_findings = await self._check_http_to_https_redirect()
        findings.extend(redirect_findings)

        # 2. Check TLS certificate and protocols
        tls_findings = await self._check_tls_certificate_and_protocol()
        findings.extend(tls_findings)

        return findings

    async def _check_http_to_https_redirect(self) -> List[Dict[str, Any]]:
        findings = []
        http_url = f"http://{self.netloc}" if self.port and self.port not in [80, 443] else f"http://{self.hostname}"

        try:
            async with httpx.AsyncClient(
                follow_redirects=False,
                timeout=min(settings.REQUEST_TIMEOUT_SECONDS, 4.0),
                headers={"User-Agent": settings.USER_AGENT}
            ) as client:
                res = await client.get(http_url)
                is_redirect = 300 <= res.status_code < 400
                location = res.headers.get("Location", "")

                if not is_redirect or not location.startswith("https://"):
                    findings.append({
                        "category": "tls",
                        "rule_id": "tls-missing-https-redirect",
                        "title": "Plaintext HTTP does not redirect to HTTPS",
                        "severity": "high",
                        "description": (
                            "The server allows unencrypted HTTP connections without redirecting "
                            "visitors to HTTPS. This exposes network traffic to eavesdropping and man-in-the-middle attacks."
                        ),
                        "evidence": {
                            "tested_url": http_url,
                            "status_code": res.status_code,
                            "location_header": location or "None",
                            "response_headers": dict(res.headers)
                        }
                    })
        except Exception as e:
            # If HTTP port is closed or filtered, it's not vulnerable to unencrypted plain HTTP access
            pass

        return findings

    async def _check_tls_certificate_and_protocol(self) -> List[Dict[str, Any]]:
        findings = []

        # If plain HTTP is explicitly targeted and port is not 443, flag unencrypted transport
        if self.scheme == "http" and self.port != 443:
            findings.append({
                "category": "tls",
                "rule_id": "tls-unencrypted-endpoint",
                "title": "Target Uses Plain Unencrypted HTTP",
                "severity": "high",
                "description": (
                    f"The specified URL '{self.target_url}' uses the unencrypted HTTP scheme. "
                    "All communication, credentials, and session tokens are transmitted in plaintext without TLS."
                ),
                "evidence": {
                    "scheme": self.scheme,
                    "hostname": self.hostname,
                    "port": self.port
                }
            })
            return findings

        target_port = 443 if self.scheme == "https" else self.port

        # Connect with standard SSL context
        context = ssl.create_default_context()
        try:
            with socket.create_connection((self.hostname, target_port), timeout=settings.REQUEST_TIMEOUT_SECONDS) as sock:
                with context.wrap_socket(sock, server_hostname=self.hostname) as ssock:
                    cert = ssock.getpeercert()
                    cipher = ssock.cipher()
                    version = ssock.version()

                    # Check Certificate Expiration
                    not_after_str = cert.get("notAfter")
                    if not_after_str:
                        # SSL date format: 'May 15 12:00:00 2025 GMT'
                        expiry_date = datetime.strptime(not_after_str, "%b %d %H:%M:%S %Y %Z")
                        days_until_expiry = (expiry_date - datetime.utcnow()).days

                        if days_until_expiry < 0:
                            findings.append({
                                "category": "tls",
                                "rule_id": "tls-expired-certificate",
                                "title": "SSL/TLS Certificate is Expired",
                                "severity": "critical",
                                "description": f"The SSL certificate expired {abs(days_until_expiry)} days ago on {expiry_date}.",
                                "evidence": {
                                    "subject": cert.get("subject"),
                                    "issuer": cert.get("issuer"),
                                    "expired_at": not_after_str,
                                    "days_expired": abs(days_until_expiry)
                                }
                            })
                        elif days_until_expiry < 15:
                            findings.append({
                                "category": "tls",
                                "rule_id": "tls-certificate-expiring-soon",
                                "title": "SSL/TLS Certificate Expiring Soon",
                                "severity": "medium",
                                "description": f"The SSL certificate will expire in {days_until_expiry} days on {expiry_date}.",
                                "evidence": {
                                    "issuer": cert.get("issuer"),
                                    "expires_at": not_after_str,
                                    "days_remaining": days_until_expiry
                                }
                            })

                    # Check deprecated TLS protocols (TLS 1.0 or 1.1)
                    if version in ["TLSv1", "TLSv1.1", "SSLv2", "SSLv3"]:
                        findings.append({
                            "category": "tls",
                            "rule_id": "tls-legacy-protocol-version",
                            "title": f"Deprecated TLS Protocol Negotiated ({version})",
                            "severity": "high",
                            "description": (
                                f"The server negotiated {version}, which is deprecated and contains known cryptographic "
                                "weaknesses (such as POODLE or BEAST). Only TLS 1.2 or TLS 1.3 should be supported."
                            ),
                            "evidence": {
                                "negotiated_protocol": version,
                                "negotiated_cipher": cipher[0] if cipher else "Unknown",
                                "cipher_bits": cipher[2] if cipher else "Unknown"
                            }
                        })
                    else:
                        # Add an informational note confirming secure TLS
                        findings.append({
                            "category": "tls",
                            "rule_id": "tls-protocol-secure",
                            "title": f"Modern TLS Protocol Enabled ({version})",
                            "severity": "info",
                            "description": f"The server successfully negotiated modern and secure {version}.",
                            "evidence": {
                                "protocol": version,
                                "cipher_suite": cipher[0] if cipher else "Unknown",
                                "key_exchange_bits": cipher[2] if cipher else "Unknown",
                                "issuer": cert.get("issuer", "Unknown")
                            }
                        })

        except ssl.SSLCertVerificationError as e:
            findings.append({
                "category": "tls",
                "rule_id": "tls-invalid-certificate",
                "title": "Untrusted or Self-Signed SSL Certificate",
                "severity": "critical",
                "description": f"The SSL certificate could not be verified by a trusted root CA: {str(e)}",
                "evidence": {
                    "error": str(e),
                    "verify_code": getattr(e, "verify_code", None),
                    "verify_message": getattr(e, "verify_message", str(e))
                }
            })
        except Exception as e:
            # Port may not support TLS
            if self.scheme == "https":
                findings.append({
                    "category": "tls",
                    "rule_id": "tls-connection-failed",
                    "title": "Failed to Establish Secure TLS Connection",
                    "severity": "high",
                    "description": f"Could not establish TLS connection to {self.hostname}:{target_port}: {str(e)}",
                    "evidence": {"error": str(e)}
                })

        return findings
