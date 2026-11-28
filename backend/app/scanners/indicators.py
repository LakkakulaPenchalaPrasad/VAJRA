import re
from typing import List, Dict, Any
import httpx
from bs4 import BeautifulSoup
from app.scanners.base import BaseScanner
from app.config import settings

class IndicatorsScanner(BaseScanner):
    async def scan(self) -> List[Dict[str, Any]]:
        findings: List[Dict[str, Any]] = []

        url = self.target_url if "://" in self.target_url else f"https://{self.target_url}"

        # 1. Inspect Server Banners and Technology Disclosure
        headers_findings = await self._check_server_banners_and_leak(url)
        findings.extend(headers_findings)

        # 2. Check RFC 9116 security.txt
        security_txt_findings = await self._check_security_txt()
        findings.extend(security_txt_findings)

        # 3. Check for Mixed Content if site is served over HTTPS
        if self.scheme == "https":
            mixed_content_findings = await self._check_mixed_content(url)
            findings.extend(mixed_content_findings)

        return findings

    async def _check_server_banners_and_leak(self, url: str) -> List[Dict[str, Any]]:
        findings = []
        try:
            async with httpx.AsyncClient(
                follow_redirects=True,
                timeout=settings.REQUEST_TIMEOUT_SECONDS,
                headers={"User-Agent": settings.USER_AGENT},
                verify=False
            ) as client:
                res = await client.get(url)
                headers = {k.lower(): v for k, v in res.headers.items()}

                # Check Server Header version exposure
                server = headers.get("server")
                if server:
                    # Check if detailed version numbers are disclosed (e.g., Apache/2.4.52 or nginx/1.18)
                    has_version = bool(re.search(r"\d+\.\d+", server))
                    if has_version:
                        findings.append({
                            "category": "indicators",
                            "rule_id": "server-banner-version-leak",
                            "title": "Web Server Software Version Disclosed",
                            "severity": "low",
                            "description": (
                                f"The server advertises its specific version in the 'Server' header: '{server}'. "
                                "This information assists attackers in mapping known CVEs to your web server."
                            ),
                            "evidence": {
                                "header": "Server",
                                "observed_value": server,
                                "recommended": "Obscure or remove banner (e.g., Server: webserver or generic)"
                            }
                        })

                # Check X-Powered-By
                x_powered_by = headers.get("x-powered-by")
                if x_powered_by:
                    findings.append({
                        "category": "indicators",
                        "rule_id": "x-powered-by-leak",
                        "title": "Backend Framework Disclosed via X-Powered-By",
                        "severity": "low",
                        "description": (
                            f"The backend framework is explicitly revealed in 'X-Powered-By: {x_powered_by}'. "
                            "Exposing backend technology assists attackers in tailoring platform-specific exploits."
                        ),
                        "evidence": {
                            "header": "X-Powered-By",
                            "observed_value": x_powered_by,
                            "recommended": "Disable or unset X-Powered-By header in application framework config"
                        }
                    })

                # Check ASP.NET or other debug headers
                for h_name in ["x-aspnet-version", "x-aspnetmvc-version", "x-generator"]:
                    if h_name in headers:
                        findings.append({
                            "category": "indicators",
                            "rule_id": f"{h_name}-leak",
                            "title": f"Technology Fingerprint Header '{h_name}' Disclosed",
                            "severity": "low",
                            "description": f"The header '{h_name}' with value '{headers[h_name]}' leaks framework versions.",
                            "evidence": {"header": h_name, "value": headers[h_name]}
                        })
        except Exception:
            pass

        return findings

    async def _check_security_txt(self) -> List[Dict[str, Any]]:
        findings = []
        # RFC 9116 specifies checking /.well-known/security.txt first, then /security.txt
        well_known_url = f"{self.origin}/.well-known/security.txt"
        fallback_url = f"{self.origin}/security.txt"

        found_security_txt = False
        evidence_data = {}

        try:
            async with httpx.AsyncClient(
                follow_redirects=True,
                timeout=settings.REQUEST_TIMEOUT_SECONDS,
                headers={"User-Agent": settings.USER_AGENT},
                verify=False
            ) as client:
                for probe_url in [well_known_url, fallback_url]:
                    res = await client.get(probe_url)
                    if res.status_code == 200 and "contact:" in res.text.lower():
                        found_security_txt = True
                        evidence_data = {
                            "url": probe_url,
                            "status_code": res.status_code,
                            "snippet": res.text[:300]
                        }
                        break
        except Exception:
            pass

        if not found_security_txt:
            findings.append({
                "category": "indicators",
                "rule_id": "missing-security-txt",
                "title": "Missing RFC 9116 security.txt File",
                "severity": "info",
                "description": (
                    "No valid security.txt file was found at /.well-known/security.txt. "
                    "A security.txt file defines a clear vulnerability disclosure and reporting policy for security researchers."
                ),
                "evidence": {
                    "checked_urls": [well_known_url, fallback_url],
                    "status": "404 Not Found or Missing Contact Field"
                }
            })
        else:
            findings.append({
                "category": "indicators",
                "rule_id": "security-txt-present",
                "title": "RFC 9116 security.txt File Present",
                "severity": "info",
                "description": "The site provides an RFC 9116 compliant security.txt file for responsible vulnerability disclosure.",
                "evidence": evidence_data
            })

        return findings

    async def _check_mixed_content(self, url: str) -> List[Dict[str, Any]]:
        findings = []
        try:
            async with httpx.AsyncClient(
                follow_redirects=True,
                timeout=settings.REQUEST_TIMEOUT_SECONDS,
                headers={"User-Agent": settings.USER_AGENT},
                verify=False
            ) as client:
                res = await client.get(url)
                if "text/html" in res.headers.get("content-type", "").lower():
                    soup = BeautifulSoup(res.text, "html.parser")
                    insecure_resources = []

                    # Check script tags
                    for s in soup.find_all("script", src=True):
                        if s["src"].startswith("http://"):
                            insecure_resources.append(s["src"])

                    # Check link tags (stylesheets)
                    for l in soup.find_all("link", href=True):
                        if l["href"].startswith("http://"):
                            insecure_resources.append(l["href"])

                    # Check img tags
                    for img in soup.find_all("img", src=True):
                        if img["src"].startswith("http://"):
                            insecure_resources.append(img["src"])

                    if insecure_resources:
                        findings.append({
                            "category": "indicators",
                            "rule_id": "passive-mixed-content-detected",
                            "title": "Passive Mixed Content Detected (HTTP in HTTPS)",
                            "severity": "medium",
                            "description": (
                                f"Found {len(insecure_resources)} resource(s) loaded via unencrypted 'http://' on an HTTPS page. "
                                "Mixed active/passive content degrades HTTPS transport security."
                            ),
                            "evidence": {
                                "insecure_urls": insecure_resources[:5],
                                "total_found": len(insecure_resources)
                            }
                        })
        except Exception:
            pass

        return findings
