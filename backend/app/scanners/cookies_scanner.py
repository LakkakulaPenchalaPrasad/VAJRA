from typing import List, Dict, Any
import httpx
from http.cookies import SimpleCookie
from app.scanners.base import BaseScanner
from app.config import settings

class CookiesScanner(BaseScanner):
    async def scan(self) -> List[Dict[str, Any]]:
        findings: List[Dict[str, Any]] = []

        url = self.target_url if "://" in self.target_url else f"https://{self.target_url}"

        raw_set_cookies: List[str] = []
        try:
            async with httpx.AsyncClient(
                follow_redirects=True,
                timeout=settings.REQUEST_TIMEOUT_SECONDS,
                headers={"User-Agent": settings.USER_AGENT},
                verify=False
            ) as client:
                res = await client.get(url)
                # httpx may aggregate or list multiple Set-Cookie headers
                raw_set_cookies = res.headers.get_list("set-cookie")
        except Exception as e:
            return findings

        if not raw_set_cookies:
            # Informational: No cookies were set by initial response
            findings.append({
                "category": "cookies",
                "rule_id": "no-cookies-set",
                "title": "No HTTP Cookies Set on Initial Response",
                "severity": "info",
                "description": "The initial landing response did not set any cookies via Set-Cookie headers.",
                "evidence": {"cookies_count": 0}
            })
            return findings

        for cookie_str in raw_set_cookies:
            # Parse individual cookie string
            cookie_parts = [p.strip() for p in cookie_str.split(";")]
            if not cookie_parts or "=" not in cookie_parts[0]:
                continue

            name_val = cookie_parts[0]
            cookie_name = name_val.split("=")[0].strip()
            flags = [p.lower() for p in cookie_parts[1:]]

            has_secure = any(f == "secure" for f in flags)
            has_httponly = any(f == "httponly" for f in flags)
            samesite_val = None
            for f in flags:
                if f.startswith("samesite="):
                    samesite_val = f.split("=")[1].strip()

            # 1. Check Missing Secure Flag
            if not has_secure:
                findings.append({
                    "category": "cookies",
                    "rule_id": f"cookie-missing-secure-{cookie_name}",
                    "title": f"Cookie '{cookie_name}' Missing 'Secure' Attribute",
                    "severity": "high",
                    "description": (
                        f"The cookie '{cookie_name}' was set without the 'Secure' flag. The browser will transmit "
                        "this cookie over unencrypted HTTP connections, exposing session tokens to network sniffing."
                    ),
                    "evidence": {
                        "cookie_name": cookie_name,
                        "raw_cookie": cookie_str,
                        "missing_flag": "Secure"
                    }
                })

            # 2. Check Missing HttpOnly Flag
            if not has_httponly:
                findings.append({
                    "category": "cookies",
                    "rule_id": f"cookie-missing-httponly-{cookie_name}",
                    "title": f"Cookie '{cookie_name}' Missing 'HttpOnly' Attribute",
                    "severity": "medium",
                    "description": (
                        f"The cookie '{cookie_name}' does not have the 'HttpOnly' flag set. This allows client-side "
                        "JavaScript (e.g. document.cookie) to read the cookie, making it vulnerable to theft via Cross-Site Scripting (XSS)."
                    ),
                    "evidence": {
                        "cookie_name": cookie_name,
                        "raw_cookie": cookie_str,
                        "missing_flag": "HttpOnly"
                    }
                })

            # 3. Check SameSite Attribute
            if not samesite_val:
                findings.append({
                    "category": "cookies",
                    "rule_id": f"cookie-missing-samesite-{cookie_name}",
                    "title": f"Cookie '{cookie_name}' Missing 'SameSite' Attribute",
                    "severity": "medium",
                    "description": (
                        f"The cookie '{cookie_name}' does not specify a 'SameSite' attribute (Lax or Strict). "
                        "Without this, the cookie may be sent along with cross-site requests, increasing vulnerability to CSRF attacks."
                    ),
                    "evidence": {
                        "cookie_name": cookie_name,
                        "raw_cookie": cookie_str,
                        "missing_attribute": "SameSite",
                        "recommended": "SameSite=Lax or SameSite=Strict"
                    }
                })
            elif samesite_val.lower() == "none" and not has_secure:
                findings.append({
                    "category": "cookies",
                    "rule_id": f"cookie-insecure-samesite-none-{cookie_name}",
                    "title": f"Cookie '{cookie_name}' Has 'SameSite=None' Without 'Secure'",
                    "severity": "high",
                    "description": (
                        f"The cookie '{cookie_name}' specifies SameSite=None but lacks the Secure attribute. Modern browsers "
                        "reject SameSite=None cookies unless they are also flagged as Secure."
                    ),
                    "evidence": {
                        "cookie_name": cookie_name,
                        "raw_cookie": cookie_str,
                        "samesite": samesite_val,
                        "secure": has_secure
                    }
                })

        return findings
