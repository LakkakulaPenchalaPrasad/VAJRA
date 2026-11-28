from datetime import datetime
from typing import Dict, Any, Tuple
import httpx
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.finding import Finding
from app.models.scan import Scan
from app.config import settings

class FixVerifierService:
    @classmethod
    async def verify_single_finding(
        cls,
        db: AsyncSession,
        finding: Finding,
        scan: Scan
    ) -> Tuple[bool, str, Dict[str, Any]]:
        """
        Re-tests a specific finding on the scan's target URL.
        Returns: (is_fixed: bool, message: str, current_evidence: dict)
        """
        rule_id = finding.rule_id
        target_url = scan.target_url

        try:
            async with httpx.AsyncClient(
                follow_redirects=True,
                timeout=settings.REQUEST_TIMEOUT_SECONDS,
                headers={"User-Agent": settings.USER_AGENT},
                verify=False
            ) as client:
                res = await client.get(target_url)
                headers = {k.lower(): v for k, v in res.headers.items()}
                raw_set_cookies = res.headers.get_list("set-cookie")

                # 1. HSTS Check
                if "hsts" in rule_id:
                    hsts = headers.get("strict-transport-security")
                    if hsts and "max-age" in hsts:
                        return True, "Strict-Transport-Security header is now present and active.", {"observed_hsts": hsts}
                    return False, "Strict-Transport-Security header is still missing.", {"observed_headers": list(headers.keys())}

                # 2. CSP Check
                elif "csp" in rule_id:
                    csp = headers.get("content-security-policy")
                    if csp:
                        if "unsafe-inline" in rule_id and "'unsafe-inline'" not in csp:
                            return True, "Content-Security-Policy no longer contains unsafe-inline.", {"csp": csp}
                        elif "unsafe-eval" in rule_id and "'unsafe-eval'" not in csp:
                            return True, "Content-Security-Policy no longer contains unsafe-eval.", {"csp": csp}
                        elif rule_id == "missing-csp":
                            return True, "Content-Security-Policy is now configured.", {"csp": csp}
                    return False, "Content-Security-Policy still missing or contains the flagged directive.", {"csp": csp}

                # 3. X-Frame-Options Check
                elif "x-frame-options" in rule_id:
                    xfo = headers.get("x-frame-options")
                    csp = headers.get("content-security-policy", "")
                    if (xfo and xfo.upper() in ["DENY", "SAMEORIGIN"]) or "frame-ancestors" in csp:
                        return True, "Clickjacking protection is now active.", {"x_frame_options": xfo, "csp": csp}
                    return False, "X-Frame-Options is still missing or not set to DENY/SAMEORIGIN.", {"x_frame_options": xfo}

                # 4. X-Content-Type-Options Check
                elif "x-content-type-options" in rule_id:
                    xcto = headers.get("x-content-type-options")
                    if xcto and xcto.lower().strip() == "nosniff":
                        return True, "X-Content-Type-Options is now properly set to 'nosniff'.", {"x_content_type_options": xcto}
                    return False, "X-Content-Type-Options is still missing or not set to 'nosniff'.", {"x_content_type_options": xcto}

                # 5. Referrer-Policy Check
                elif "referrer-policy" in rule_id:
                    ref = headers.get("referrer-policy")
                    if ref and ref.lower() in ["strict-origin-when-cross-origin", "no-referrer", "same-origin"]:
                        return True, f"Referrer-Policy is now securely configured to '{ref}'.", {"referrer_policy": ref}
                    return False, "Referrer-Policy is still missing or insecure.", {"referrer_policy": ref}

                # 6. Cookie Checks
                elif "cookie" in rule_id:
                    target_cookie_name = rule_id.split("-")[-1]
                    matching_cookie = None
                    for c_str in raw_set_cookies:
                        if c_str.strip().startswith(f"{target_cookie_name}="):
                            matching_cookie = c_str
                            break

                    if not matching_cookie:
                        return True, f"Cookie '{target_cookie_name}' was either removed or no longer emitted with insecure flags.", {"cookies_observed": raw_set_cookies}

                    parts = [p.strip().lower() for p in matching_cookie.split(";")]
                    if "secure" in rule_id and "secure" in parts:
                        return True, f"Cookie '{target_cookie_name}' now includes the Secure flag.", {"cookie": matching_cookie}
                    if "httponly" in rule_id and "httponly" in parts:
                        return True, f"Cookie '{target_cookie_name}' now includes the HttpOnly flag.", {"cookie": matching_cookie}
                    if "samesite" in rule_id and any(p.startswith("samesite=") for p in parts):
                        return True, f"Cookie '{target_cookie_name}' now defines SameSite.", {"cookie": matching_cookie}

                    return False, f"Cookie '{target_cookie_name}' still lacks the required security flag.", {"cookie": matching_cookie}

                # 7. Server Banner / Technology Leaks
                elif "server-banner" in rule_id or "x-powered-by" in rule_id:
                    server = headers.get("server", "")
                    x_powered = headers.get("x-powered-by", "")
                    if "server-banner" in rule_id and not any(char.isdigit() for char in server):
                        return True, "Server version number has been masked or removed.", {"server_header": server}
                    if "x-powered-by" in rule_id and not x_powered:
                        return True, "X-Powered-By header has been removed.", {}
                    return False, "Server banner or framework header is still exposed.", {"server": server, "x_powered_by": x_powered}

                # Default fallback verification
                return False, "Re-tested endpoint, but the observed configuration still matches finding.", {"status_code": res.status_code}

        except Exception as e:
            return False, f"Could not reach target endpoint to verify fix: {str(e)}", {"error": str(e)}
