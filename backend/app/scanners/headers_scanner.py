from typing import List, Dict, Any
import httpx
from app.scanners.base import BaseScanner
from app.config import settings

class HeadersScanner(BaseScanner):
    async def scan(self) -> List[Dict[str, Any]]:
        findings: List[Dict[str, Any]] = []

        url = self.target_url if "://" in self.target_url else f"https://{self.target_url}"
        headers: Dict[str, str] = {}
        status_code = 0

        try:
            async with httpx.AsyncClient(
                follow_redirects=True,
                timeout=settings.REQUEST_TIMEOUT_SECONDS,
                headers={"User-Agent": settings.USER_AGENT},
                verify=False # We handle cert verification in TLSScanner separately
            ) as client:
                res = await client.get(url)
                headers = {k.lower(): v for k, v in res.headers.items()}
                status_code = res.status_code
        except Exception as e:
            findings.append({
                "category": "headers",
                "rule_id": "headers-request-failed",
                "title": "Failed to Fetch HTTP Headers",
                "severity": "high",
                "description": f"Could not perform HTTP request to {url}: {str(e)}",
                "evidence": {"error": str(e), "url": url}
            })
            return findings

        # 1. Strict-Transport-Security (HSTS)
        hsts = headers.get("strict-transport-security")
        if not hsts:
            findings.append({
                "category": "headers",
                "rule_id": "missing-hsts",
                "title": "Missing Strict-Transport-Security (HSTS) Header",
                "severity": "high",
                "description": (
                    "The HTTP Strict-Transport-Security (HSTS) header is missing. Without HSTS, browsers "
                    "may connect via unencrypted HTTP on initial visits, leaving users vulnerable to SSL stripping attacks."
                ),
                "evidence": {
                    "header_checked": "Strict-Transport-Security",
                    "observed_value": None,
                    "all_response_headers": headers
                }
            })
        else:
            hsts_lower = hsts.lower()
            max_age = 0
            for part in hsts_lower.split(";"):
                part = part.strip()
                if part.startswith("max-age="):
                    try:
                        max_age = int(part.split("=")[1])
                    except ValueError:
                        pass
            if max_age < 15768000: # 6 months
                findings.append({
                    "category": "headers",
                    "rule_id": "weak-hsts-max-age",
                    "title": "HSTS max-age is Too Short",
                    "severity": "medium",
                    "description": (
                        f"The HSTS max-age is set to {max_age} seconds (less than the recommended 6 months / 15,768,000s). "
                        "Browsers will quickly forget to enforce HTTPS."
                    ),
                    "evidence": {
                        "header_checked": "Strict-Transport-Security",
                        "observed_value": hsts,
                        "recommended": "max-age=31536000; includeSubDomains; preload"
                    }
                })

        # 2. Content-Security-Policy (CSP)
        csp = headers.get("content-security-policy")
        if not csp:
            findings.append({
                "category": "headers",
                "rule_id": "missing-csp",
                "title": "Missing Content-Security-Policy (CSP) Header",
                "severity": "high",
                "description": (
                    "Content-Security-Policy (CSP) is not configured. CSP prevents Cross-Site Scripting (XSS), "
                    "clickjacking, and other code injection attacks by restricting the sources of executable scripts, "
                    "styles, and network connections."
                ),
                "evidence": {
                    "header_checked": "Content-Security-Policy",
                    "observed_value": None
                }
            })
        else:
            if "'unsafe-inline'" in csp and "nonce-" not in csp and "sha256-" not in csp:
                findings.append({
                    "category": "headers",
                    "rule_id": "csp-unsafe-inline",
                    "title": "Content-Security-Policy Contains 'unsafe-inline'",
                    "severity": "medium",
                    "description": (
                        "CSP contains 'unsafe-inline' without nonce or hash restrictions. This weakens XSS protection "
                        "by permitting inline <script> execution."
                    ),
                    "evidence": {
                        "header_checked": "Content-Security-Policy",
                        "observed_value": csp
                    }
                })
            if "'unsafe-eval'" in csp:
                findings.append({
                    "category": "headers",
                    "rule_id": "csp-unsafe-eval",
                    "title": "Content-Security-Policy Contains 'unsafe-eval'",
                    "severity": "medium",
                    "description": (
                        "CSP contains 'unsafe-eval', allowing dynamic code execution (eval, Function constructor), "
                        "which undermines defense-in-depth against code injection."
                    ),
                    "evidence": {
                        "header_checked": "Content-Security-Policy",
                        "observed_value": csp
                    }
                })

        # 3. X-Frame-Options
        xfo = headers.get("x-frame-options")
        if not xfo and (not csp or "frame-ancestors" not in csp):
            findings.append({
                "category": "headers",
                "rule_id": "missing-x-frame-options",
                "title": "Missing X-Frame-Options (Clickjacking Protection)",
                "severity": "medium",
                "description": (
                    "The X-Frame-Options header (or CSP frame-ancestors directive) is missing. "
                    "This allows malicious sites to embed your pages in an <iframe> and perform Clickjacking attacks."
                ),
                "evidence": {
                    "header_checked": "X-Frame-Options",
                    "observed_value": None,
                    "csp_frame_ancestors": "frame-ancestors" in (csp or "")
                }
            })
        elif xfo and xfo.upper() not in ["DENY", "SAMEORIGIN"]:
            findings.append({
                "category": "headers",
                "rule_id": "weak-x-frame-options",
                "title": "Weak or Deprecated X-Frame-Options Value",
                "severity": "low",
                "description": f"X-Frame-Options is set to '{xfo}'. Recommended values are 'DENY' or 'SAMEORIGIN'.",
                "evidence": {
                    "header_checked": "X-Frame-Options",
                    "observed_value": xfo
                }
            })

        # 4. X-Content-Type-Options
        xcto = headers.get("x-content-type-options")
        if not xcto or xcto.lower().strip() != "nosniff":
            findings.append({
                "category": "headers",
                "rule_id": "missing-x-content-type-options",
                "title": "Missing or Invalid X-Content-Type-Options",
                "severity": "low",
                "description": (
                    "The X-Content-Type-Options header is missing or not set to 'nosniff'. "
                    "This prevents the browser from MIME-type sniffing a response away from the declared content-type."
                ),
                "evidence": {
                    "header_checked": "X-Content-Type-Options",
                    "observed_value": xcto,
                    "recommended": "nosniff"
                }
            })

        # 5. Referrer-Policy
        ref_policy = headers.get("referrer-policy")
        insecure_policies = ["unsafe-url", "no-referrer-when-downgrade"]
        if not ref_policy:
            findings.append({
                "category": "headers",
                "rule_id": "missing-referrer-policy",
                "title": "Missing Referrer-Policy Header",
                "severity": "low",
                "description": (
                    "No Referrer-Policy header is configured. User URLs and sensitive query parameters "
                    "may be leaked in the Referer header to external third-party origins."
                ),
                "evidence": {
                    "header_checked": "Referrer-Policy",
                    "observed_value": None,
                    "recommended": "strict-origin-when-cross-origin or no-referrer"
                }
            })
        elif any(p in ref_policy.lower() for p in insecure_policies):
            findings.append({
                "category": "headers",
                "rule_id": "insecure-referrer-policy",
                "title": "Permissive or Insecure Referrer-Policy",
                "severity": "low",
                "description": f"The Referrer-Policy is set to '{ref_policy}', which can leak sensitive path and query parameters.",
                "evidence": {
                    "header_checked": "Referrer-Policy",
                    "observed_value": ref_policy
                }
            })

        # 6. Permissions-Policy
        perm_policy = headers.get("permissions-policy") or headers.get("feature-policy")
        if not perm_policy:
            findings.append({
                "category": "headers",
                "rule_id": "missing-permissions-policy",
                "title": "Missing Permissions-Policy Header",
                "severity": "info",
                "description": (
                    "The Permissions-Policy header is missing. It allows website owners to restrict "
                    "browser features and APIs (e.g., camera, microphone, geolocation) in the browser."
                ),
                "evidence": {
                    "header_checked": "Permissions-Policy",
                    "observed_value": None
                }
            })

        return findings
