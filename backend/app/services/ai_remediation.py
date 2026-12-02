import asyncio
import json
import logging
from typing import Dict, Any, Optional
from app.config import settings

logger = logging.getLogger(__name__)

# Grounded knowledge base for deterministic, hallucination-free explanations and fixes
RULE_REMEDIATION_KB: Dict[str, Dict[str, Any]] = {
    "missing-hsts": {
        "explanation": "The Strict-Transport-Security (HSTS) header is absent from HTTP responses. HSTS instructs modern web browsers to strictly communicate with the origin exclusively via HTTPS for a defined duration, blocking any future HTTP connection attempts before network transmission.",
        "impact": "Visitors on unencrypted public Wi-Fi or compromised networks are susceptible to SSL-stripping (MIMT) attacks where an attacker downgrades traffic to plaintext HTTP and intercepts credentials, session cookies, and sensitive data.",
        "guide": "Configure the web server or reverse proxy to inject the 'Strict-Transport-Security' response header with a max-age of at least 1 year (31536000 seconds), including subdomains and preload eligibility.",
        "snippets": {
            "Nginx": "add_header Strict-Transport-Security \"max-age=31536000; includeSubDomains; preload\" always;",
            "Apache": "Header always set Strict-Transport-Security \"max-age=31536000; includeSubDomains; preload\"",
            "Express.js": "app.use(helmet.hsts({ maxAge: 31536000, includeSubDomains: true, preload: true }));",
            "FastAPI": "from starlette.middleware.base import BaseHTTPMiddleware\n\n@app.middleware(\"http\")\nasync def add_hsts(request, call_next):\n    response = await call_next(request)\n    response.headers[\"Strict-Transport-Security\"] = \"max-age=31536000; includeSubDomains; preload\"\n    return response"
        }
    },
    "weak-hsts-max-age": {
        "explanation": "The Strict-Transport-Security header has a max-age value shorter than the security baseline of 6 months (15,768,000 seconds).",
        "impact": "If a user does not visit your website within the short expiration window, the browser's HTTPS requirement lapses, re-exposing the initial connection to potential interception.",
        "guide": "Increase the max-age directive to at least 1 year (31536000 seconds) and ensure 'includeSubDomains' is appended.",
        "snippets": {
            "Nginx": "add_header Strict-Transport-Security \"max-age=31536000; includeSubDomains; preload\" always;",
            "Apache": "Header always set Strict-Transport-Security \"max-age=31536000; includeSubDomains; preload\"",
            "Express.js": "app.use(helmet.hsts({ maxAge: 31536000, includeSubDomains: true }));"
        }
    },
    "missing-csp": {
        "explanation": "Content-Security-Policy (CSP) is not declared. CSP is a defense-in-depth security standard designed to restrict the resources (JavaScript, CSS, Images, Frames) the browser is allowed to load.",
        "impact": "Without CSP, any stored or reflected Cross-Site Scripting (XSS) flaw can execute arbitrary malicious JavaScript, exfiltrate keystrokes, steal session tokens, or perform unauthorized DOM actions.",
        "guide": "Define a Content-Security-Policy starting with a restrictive 'default-src' directive and explicitly whitelist trusted origins for scripts, styles, and media.",
        "snippets": {
            "Nginx": "add_header Content-Security-Policy \"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; frame-ancestors 'none';\" always;",
            "Apache": "Header always set Content-Security-Policy \"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; frame-ancestors 'none';\"",
            "Express.js": "app.use(helmet.contentSecurityPolicy({\n  directives: {\n    defaultSrc: [\"'self'\"],\n    scriptSrc: [\"'self'\"],\n    styleSrc: [\"'self'\", \"'unsafe-inline'\"],\n    imgSrc: [\"'self'\", \"data:\"]\n  }\n}));",
            "FastAPI": "@app.middleware(\"http\")\nasync def add_csp(request, call_next):\n    response = await call_next(request)\n    response.headers[\"Content-Security-Policy\"] = \"default-src 'self'; script-src 'self'; img-src 'self' data:;\"\n    return response"
        }
    },
    "csp-unsafe-inline": {
        "explanation": "The Content-Security-Policy contains 'unsafe-inline' without cryptographic nonce or hash restrictions.",
        "impact": "Attackers who inject inline <script> tags or inline event handlers (e.g., onload, onclick) can execute arbitrary code despite having CSP enabled.",
        "guide": "Remove 'unsafe-inline'. Move all inline scripts into external files or supply a unique cryptographic nonce per request.",
        "snippets": {
            "Nginx": "# Replace 'unsafe-inline' with nonce support in application headers\nadd_header Content-Security-Policy \"script-src 'self' 'nonce-$request_id';\" always;",
            "Express.js": "app.use((req, res, next) => {\n  res.locals.nonce = crypto.randomBytes(16).toString('base64');\n  next();\n});\napp.use(helmet({\n  contentSecurityPolicy: {\n    directives: {\n      scriptSrc: [\"'self'\", (req, res) => `'nonce-${res.locals.nonce}'`]\n    }\n  }\n}));"
        }
    },
    "csp-unsafe-eval": {
        "explanation": "The CSP includes 'unsafe-eval', allowing string-to-code execution APIs such as eval(), setTimeout(String), and Function().",
        "impact": "Attackers can bypass certain XSS defenses by evaluating strings dynamically in vulnerable application logic.",
        "guide": "Refactor application code to avoid eval() and remove 'unsafe-eval' from your CSP configuration.",
        "snippets": {
            "Policy": "Content-Security-Policy: default-src 'self'; script-src 'self'; # Remove 'unsafe-eval'"
        }
    },
    "missing-x-frame-options": {
        "explanation": "Neither X-Frame-Options nor CSP frame-ancestors is present to restrict which origins may embed this site inside an iframe.",
        "impact": "Attackers can overlay an invisible iframe of your application on a malicious web page to trick authenticated users into clicking buttons or triggering transactions (Clickjacking / UI Redressing).",
        "guide": "Set the X-Frame-Options header to 'DENY' or 'SAMEORIGIN' and append 'frame-ancestors 'self'' to your CSP.",
        "snippets": {
            "Nginx": "add_header X-Frame-Options \"SAMEORIGIN\" always;\nadd_header Content-Security-Policy \"frame-ancestors 'self';\" always;",
            "Apache": "Header always set X-Frame-Options \"SAMEORIGIN\"",
            "Express.js": "app.use(helmet.frameguard({ action: 'sameorigin' }));",
            "FastAPI": "@app.middleware(\"http\")\nasync def add_xfo(request, call_next):\n    response = await call_next(request)\n    response.headers[\"X-Frame-Options\"] = \"SAMEORIGIN\"\n    return response"
        }
    },
    "missing-x-content-type-options": {
        "explanation": "The X-Content-Type-Options header is absent or not configured with 'nosniff'.",
        "impact": "Web browsers may attempt to guess (sniff) the MIME type of a file if it differs from the declared Content-Type header, potentially interpreting user-uploaded non-executable files (like images) as HTML or JavaScript.",
        "guide": "Instruct browsers to strictly honor the declared Content-Type by adding 'X-Content-Type-Options: nosniff'.",
        "snippets": {
            "Nginx": "add_header X-Content-Type-Options \"nosniff\" always;",
            "Apache": "Header always set X-Content-Type-Options \"nosniff\"",
            "Express.js": "app.use(helmet.noSniff());",
            "FastAPI": "response.headers[\"X-Content-Type-Options\"] = \"nosniff\""
        }
    },
    "missing-referrer-policy": {
        "explanation": "No Referrer-Policy header is configured, allowing browsers to fall back to default referrer leakage behaviors.",
        "impact": "When visitors click links to external third parties, the complete URL—potentially including secret tokens, email addresses, or internal path structures in query parameters—is transmitted in the 'Referer' header.",
        "guide": "Set 'Referrer-Policy: strict-origin-when-cross-origin' or 'no-referrer'.",
        "snippets": {
            "Nginx": "add_header Referrer-Policy \"strict-origin-when-cross-origin\" always;",
            "Apache": "Header always set Referrer-Policy \"strict-origin-when-cross-origin\"",
            "Express.js": "app.use(helmet.referrerPolicy({ policy: 'strict-origin-when-cross-origin' }));"
        }
    },
    "missing-permissions-policy": {
        "explanation": "The Permissions-Policy header is missing. It provides fine-grained control over browser device capabilities and APIs.",
        "impact": "Embedded third-party scripts or iframes could potentially request or misuse sensitive device APIs (camera, microphone, geolocation) without explicit origin restriction.",
        "guide": "Add a Permissions-Policy header disabling unused browser hardware features.",
        "snippets": {
            "Nginx": "add_header Permissions-Policy \"camera=(), microphone=(), geolocation=(), payment=()\" always;",
            "Express.js": "app.use(helmet.permittedCrossDomainPolicies());"
        }
    },
    "cookie-missing-secure": {
        "explanation": "An HTTP cookie is emitted without the 'Secure' attribute flag.",
        "impact": "The web browser will send this cookie over unencrypted HTTP connections whenever a user triggers an unencrypted link, allowing network eavesdroppers to intercept session tokens.",
        "guide": "Ensure all cookies emitted in Set-Cookie include the 'Secure' attribute.",
        "snippets": {
            "Express / Node": "res.cookie('token', value, { secure: true, httpOnly: true, sameSite: 'lax' });",
            "FastAPI / Python": "response.set_cookie(key=\"session_id\", value=\"...\", secure=True, httponly=True, samesite=\"lax\")",
            "Django": "SESSION_COOKIE_SECURE = True\nCSRF_COOKIE_SECURE = True",
            "PHP": "session_set_cookie_params(['secure' => true, 'httponly' => true, 'samesite' => 'Lax']);"
        }
    },
    "cookie-missing-httponly": {
        "explanation": "The cookie lacks the 'HttpOnly' flag, making it accessible to client-side scripts via document.cookie.",
        "impact": "If an XSS vulnerability occurs anywhere on the site, malicious scripts can immediately extract and exfiltrate this cookie to an external attacker server.",
        "guide": "Flag all authentication and session identifiers with HttpOnly=True.",
        "snippets": {
            "Express / Node": "res.cookie('session', val, { httpOnly: true, secure: true, sameSite: 'lax' });",
            "FastAPI / Python": "response.set_cookie(key=\"session\", value=\"...\", httponly=True, secure=True)",
            "Django": "SESSION_COOKIE_HTTPONLY = True"
        }
    },
    "cookie-missing-samesite": {
        "explanation": "The cookie does not specify a 'SameSite' attribute (Lax or Strict).",
        "impact": "Browsers may send the cookie along with third-party cross-origin requests, leaving users vulnerable to Cross-Site Request Forgery (CSRF).",
        "guide": "Add 'SameSite=Lax' (recommended for most applications) or 'SameSite=Strict'.",
        "snippets": {
            "Express / Node": "res.cookie('name', val, { sameSite: 'lax', secure: true, httpOnly: true });",
            "FastAPI / Python": "response.set_cookie(key=\"name\", value=\"...\", samesite=\"lax\", secure=True)",
            "Django": "SESSION_COOKIE_SAMESITE = 'Lax'"
        }
    },
    "server-banner-version-leak": {
        "explanation": "The web server response exposes exact software and version numbers in the 'Server' header.",
        "impact": "Attackers can quickly correlate the exact version with known public CVE vulnerability databases (e.g. Exploit-DB, NVD) to target unpatched flaws.",
        "guide": "Configure the web server to omit or genericize version disclosure.",
        "snippets": {
            "Nginx": "server_tokens off;",
            "Apache": "ServerTokens Prod\nServerSignature Off"
        }
    },
    "x-powered-by-leak": {
        "explanation": "The backend framework advertises its technology in the 'X-Powered-By' header (e.g., Express, PHP, ASP.NET).",
        "impact": "Disclosing the backend stack helps attackers prioritize exploit vectors specific to that framework's known weaknesses.",
        "guide": "Disable or remove the X-Powered-By header in your application framework settings.",
        "snippets": {
            "Express.js": "app.disable('x-powered-by');",
            "PHP (php.ini)": "expose_php = Off",
            "FastAPI": "# FastAPI does not add X-Powered-By by default"
        }
    },
    "tls-missing-https-redirect": {
        "explanation": "The server accepts plaintext HTTP connections without issuing a permanent redirect (301 or 308) to HTTPS.",
        "impact": "Users typing the raw domain without 'https://' remain on an unencrypted connection, exposing credentials and browsing history to eavesdropping.",
        "guide": "Configure a permanent HTTP-to-HTTPS redirect on port 80.",
        "snippets": {
            "Nginx": "server {\n    listen 80;\n    server_name example.com www.example.com;\n    return 301 https://$host$request_uri;\n}",
            "Apache": "<VirtualHost *:80>\n    ServerName example.com\n    Redirect permanent / https://example.com/\n</VirtualHost>"
        }
    },
    "tls-unencrypted-endpoint": {
        "explanation": "The target website is served over plaintext HTTP without any TLS encryption.",
        "impact": "All network traffic is transmitted in the clear. Anyone on the network path can read or tamper with requests, inject ads, or hijack sessions.",
        "guide": "Obtain and install an SSL/TLS certificate (e.g., via Let's Encrypt / Certbot) and enforce HTTPS.",
        "snippets": {
            "Certbot / Let's Encrypt": "sudo certbot --nginx -d example.com -d www.example.com"
        }
    },
    "missing-security-txt": {
        "explanation": "No security.txt file was found at /.well-known/security.txt (RFC 9116).",
        "impact": "Security researchers identifying vulnerabilities in your infrastructure may not know who to contact, potentially leading to public disclosure or ignored reports.",
        "guide": "Create a security.txt file located at /.well-known/security.txt defining your security contact and disclosure policy.",
        "snippets": {
            "security.txt (RFC 9116)": "Contact: mailto:security@example.com\nExpires: 2027-12-31T23:59:59.000Z\nPreferred-Languages: en\nCanonical: https://example.com/.well-known/security.txt"
        }
    }
}

class RemediationService:
    @classmethod
    async def enrich_finding_with_ai(cls, finding: Dict[str, Any]) -> Dict[str, Any]:
        """
        Enriches finding with:
        - ai_explanation
        - ai_impact
        - ai_remediation_guide
        - ai_remediation_snippets
        
        Strict Grounding: Strictly references rule_id and raw evidence without hallucinating.
        Uses live Gemini API if GEMINI_API_KEY is configured, with safe fallback to KB.
        """
        rule_id = finding.get("rule_id", "")
        title = finding.get("title", "")
        severity = finding.get("severity", "medium")
        evidence = finding.get("evidence", {})

        # 1. Match against deterministic Knowledge Base
        matched_kb = None
        for key in RULE_REMEDIATION_KB:
            if key in rule_id:
                matched_kb = RULE_REMEDIATION_KB[key]
                break

        # Defaults from Knowledge Base if matched
        explanation = matched_kb["explanation"] if matched_kb else f"Passive inspection flagged '{title}'. Review the captured evidence to verify secure configuration."
        impact = matched_kb["impact"] if matched_kb else "Improper configuration may allow attackers to exploit network exposure or unauthorized access."
        guide = matched_kb["guide"] if matched_kb else "Follow industry best practices (e.g., OWASP Web Security Testing Guide) to configure secure headers and certificates."
        snippets = matched_kb["snippets"] if matched_kb else {"General": "Configure security headers and verify flags using secure defaults."}

        # 2. Build a ready-to-use prompt for another AI coding agent
        default_agent_prompt = (
            f"Fix the following web security issue detected by VAJRA:\n"
            f"- Issue: {title} (rule: {rule_id}, severity: {severity})\n"
            f"- Observed Evidence: {json.dumps(evidence)}\n"
            f"- Problem Summary: {explanation}\n"
            f"- Goal: {guide}\n"
            f"Please inspect my project's web server / backend / framework configuration, "
            f"apply the minimal secure fix, and explain the exact changes you made."
        )
        snippets = dict(snippets)
        snippets.setdefault("AI Agent Prompt", default_agent_prompt)

        # 3. If Gemini API key is available, enhance with live LLM grounding
        if settings.GEMINI_API_KEY and settings.GEMINI_API_KEY.strip():
            try:
                from google import genai
                from google.genai import types

                client = genai.Client(api_key=settings.GEMINI_API_KEY)
                
                prompt = f"""
You are VAJRA's Senior Application Security Engine. Explain the following observed web security vulnerability clearly so even a NON-TECHNICAL person (business owner or beginner) can easily understand what is wrong, why it matters, and how to fix it.
STRICT GROUNDING REQUIREMENT:
- Base your analysis ONLY on the provided rule_id, title, severity, and concrete raw evidence.
- DO NOT invent, assume, or hallucinate vulnerabilities that are not supported by the evidence.
- Output valid JSON only matching the schema.

Rule ID: {rule_id}
Title: {title}
Severity: {severity}
Raw Evidence: {json.dumps(evidence)}

Return JSON with exact keys:
{{
    "explanation": "Clear 2-3 sentence explanation in simple, everyday language (use a brief real-world analogy if helpful) so a non-technical person understands what is wrong.",
    "impact": "1-2 sentences in plain English explaining what could go wrong in the real world if this is ignored.",
    "guide": "Clear, numbered or step-by-step instructions explaining how to fix it.",
    "snippets": {{
        "Nginx": "code snippet or null",
        "Apache": "code snippet or null",
        "Express": "code snippet or null",
        "FastAPI": "code snippet or null",
        "AI Agent Prompt": "A complete, ready-to-paste prompt that the user can give to another AI coding assistant (like Cursor, Claude, ChatGPT, or Copilot) to automatically inspect their repo and fix this exact issue."
    }}
}}
"""
                response = await asyncio.to_thread(
                    client.models.generate_content,
                    model="gemini-2.5-flash",
                    contents=prompt,
                    config=types.GenerateContentConfig(
                        response_mime_type="application/json"
                    ),
                )
                if response.text:
                    parsed = json.loads(response.text)
                    explanation = parsed.get("explanation", explanation)
                    impact = parsed.get("impact", impact)
                    guide = parsed.get("guide", guide)
                    if parsed.get("snippets") and isinstance(parsed["snippets"], dict):
                        # Filter out nulls and ensure AI Agent Prompt is always present
                        cleaned = {k: v for k, v in parsed["snippets"].items() if v}
                        if cleaned:
                            snippets = cleaned
                            snippets.setdefault("AI Agent Prompt", default_agent_prompt)
            except Exception as e:
                logger.warning(f"Gemini API enrichment skipped or failed ({str(e)}), using grounded security KB.")

        return {
            "ai_explanation": explanation,
            "ai_impact": impact,
            "ai_remediation_guide": guide,
            "ai_remediation_snippets": snippets
        }
