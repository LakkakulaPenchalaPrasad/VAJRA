# VAJRA Web Security Scanner — Plain-English Guide

## What does VAJRA do?
VAJRA is a **safe, look-only ("passive") website security checker**.  
Think of it like a building safety inspector walking around the outside of a house with a clipboard: it checks if the doors have locks, if the windows are secure, and if any sensitive info is left visible—**without ever trying to break in, guess passwords, or disrupt the website**.

---

## How many checks does VAJRA perform?
VAJRA runs **4 main scan modules** at the same time, covering **26 distinct security checks** (plus 4 informational status notices such as confirming when modern TLS or `security.txt` is present, or reporting if a site could not be reached).

| Scan Category | Number of Checks | What it's checking in plain English |
| :--- | :---: | :--- |
| **1. Encryption & Certificates (TLS/SSL)** | **6** | Is the connection locked and is the site's digital ID card valid? |
| **2. Browser Security Rules (HTTP Headers)** | **11** | Does the website tell your browser how to protect visitors from attacks? |
| **3. Cookie Safety (Cookies)** | **4** | Are login/session cookies protected from theft or tampering? |
| **4. Information Leaks & Clues (Indicators)** | **5** | Is the site accidentally revealing software versions or loading unsafe links? |
| **Total Vulnerability Checks** | **26** | **Combined passive security audit** |

---

## Detailed Breakdown (In Plain English)

### 1. Encryption & Certificates (TLS / SSL) — 6 Checks
When you visit a website, you want a locked, private connection (`https://`) so nobody on public Wi-Fi can eavesdrop.

1. **Unencrypted Website (`http://` instead of `https://`)**  
   - *What it means:* The site does not use encryption, meaning data travels in plain text—like sending a postcard instead of a sealed envelope.
2. **HTTP Doesn't Redirect to HTTPS**  
   - *What it means:* If someone types the website address without `https://`, the site fails to automatically move them to the secure `https://` version.
3. **Expired SSL/TLS Certificate**  
   - *What it means:* Every secure website has a digital ID card (certificate). This one has expired, so browsers will warn visitors not to trust the site.
4. **Certificate Expiring Soon**  
   - *What it means:* The website's digital ID card is about to expire soon and needs to be renewed before visitors start seeing security warnings.
5. **Untrusted or Self-Signed Certificate**  
   - *What it means:* The website's digital ID card wasn't issued by a trusted authority (it's like printing your own passport), so browsers can't verify who runs the site.
6. **Outdated Encryption Version (Legacy TLS)**  
   - *What it means:* The site still uses old, weak encryption protocols that security experts no longer consider safe, instead of modern TLS 1.2 or TLS 1.3.

*(Plus informational notices if modern TLS 1.2/1.3 is active, or if the scanner could not connect.)*

---

### 2. Browser Security Rules (HTTP Headers) — 11 Checks
Every time a website loads, it sends invisible instructions ("headers") to your web browser telling it what is allowed and what should be blocked.

7. **Missing HSTS (`Strict-Transport-Security`)**  
   - *What it means:* The site doesn't tell browsers to *always* force an encrypted `https://` connection on future visits.
8. **HSTS Duration Too Short**  
   - *What it means:* The "always use HTTPS" rule is turned on, but it expires too quickly instead of staying active long-term.
9. **Missing Content Security Policy (CSP)**  
   - *What it means:* There's no rulebook telling the browser which scripts or resources are trusted. This makes it harder to stop injected malicious scripts (XSS attacks).
10. **CSP Allows `'unsafe-inline'`**  
    - *What it means:* The site's security rulebook allows inline scripts directly inside the HTML page, which weakens protection against script-injection attacks.
11. **CSP Allows `'unsafe-eval'`**  
    - *What it means:* The site's rulebook allows text strings to be converted into runnable code, which can be abused by attackers if malicious input slips in.
12. **Missing Clickjacking Protection (`X-Frame-Options`)**  
    - *What it means:* Another malicious site could embed this website inside an invisible frame and trick users into clicking buttons they didn't mean to click.
13. **Weak Clickjacking Protection**  
    - *What it means:* Frame protection is present, but uses an outdated or weak setting.
14. **Missing MIME-Sniffing Protection (`X-Content-Type-Options`)**  
    - *What it means:* The browser isn't told to strictly obey file types, so a harmless-looking uploaded file could potentially be treated as runnable code.
15. **Missing `Referrer-Policy`**  
    - *What it means:* When a user clicks a link to another website, the browser may share the full URL of the page they came from.
16. **Overly Permissive `Referrer-Policy`**  
    - *What it means:* A referrer rule exists, but it still shares too much URL information with external websites.
17. **Missing `Permissions-Policy`**  
    - *What it means:* The site hasn't explicitly locked down browser features like camera, microphone, or location access.

*(Plus an error notice if HTTP headers could not be fetched.)*

---

### 3. Cookie Safety — 4 Checks (Checked for every cookie)
Cookies are small pieces of data websites store in your browser—often holding your login session.

18. **Cookie Missing `Secure` Flag**  
    - *What it means:* The cookie could be sent over an unencrypted `http://` connection, where someone on the same network could intercept it.
19. **Cookie Missing `HttpOnly` Flag**  
    - *What it means:* JavaScript running on the page can read this cookie. If an attacker injects malicious script onto the page, they could steal the user's session cookie.
20. **Cookie Missing `SameSite` Attribute**  
    - *What it means:* The cookie doesn't specify whether it should be sent when another website triggers a request, increasing risk of Cross-Site Request Forgery (CSRF) attacks.
21. **Cookie Uses `SameSite=None` Without `Secure`**  
    - *What it means:* The cookie is configured to be shared across sites, but isn't marked as encrypted-only (`Secure`), which modern browsers block or treat as unsafe.

*(Plus an informational notice if the website doesn't set any cookies on the initial page load.)*

---

### 4. Information Leaks & Clues (Observable Indicators) — 5 Checks
These checks look for unnecessary clues left in public responses or unsafe links inside the page.

22. **Web Server Software Version Disclosed (`Server` header)**  
    - *What it means:* The website announces the exact server software and version it uses (for example, `Apache/2.4.41`), making it easier for attackers to look up known bugs for that version.
23. **Backend Framework Disclosed (`X-Powered-By`)**  
    - *What it means:* The site reveals what programming language or framework powers it (for example, `PHP/7.4.3`), giving attackers a head start.
24. **Other Technology Fingerprint Headers**  
    - *What it means:* Extra headers (such as `X-AspNet-Version`, `X-Generator`, or `X-Runtime`) reveal internal technology details unnecessarily.
25. **Missing `security.txt` File**  
    - *What it means:* The site doesn't have a standard contact file (`/.well-known/security.txt`) telling ethical security researchers where to responsibly report a bug if they find one.
26. **Mixed Content (Insecure `http://` links inside an `https://` page)**  
    - *What it means:* Even though the main page is locked (`https://`), it loads scripts, images, or stylesheets over an unencrypted `http://` link, creating a weak spot.

*(Plus a positive informational notice when `security.txt` is found.)*

---

## How is the 0–100 Security Health Score calculated?
Every scan starts with **100 points**, and points are deducted for each issue found:

- **Critical** (urgent risk, e.g., expired or untrusted certificate): **-25 points**
- **High** (serious risk, e.g., no HTTPS, missing CSP, missing HSTS, cookie without `Secure`): **-15 points**
- **Medium** (moderate risk, e.g., missing clickjacking protection, cookie without `HttpOnly`): **-8 points**
- **Low** (minor hardening, e.g., server version leak, missing `Referrer-Policy`): **-3 points**
- **Info** (helpful recommendations, e.g., missing `security.txt`, missing `Permissions-Policy`): **0 points**

The lowest possible score is **0**, and the highest is **100**.
