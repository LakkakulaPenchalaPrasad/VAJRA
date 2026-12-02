export const COVERAGE_CATEGORIES = [
  {
    id: 'tls',
    title: 'HTTPS & Transport Security',
    subtitle: 'Encryption enforcement and certificate posture',
    color: 'blue',
    description:
      'Verifies that your website supports modern TLS encryption, checks certificate validity and expiration dates, and ensures all unencrypted HTTP traffic automatically upgrades to HTTPS.',
    bullets: [
      'HTTPS availability & SSL/TLS handshake verification',
      'Automatic HTTP port 80 to HTTPS redirect enforcement',
      'Certificate validity, authority, and downgrade protection',
    ],
    tasks: [
      {
        name: 'Plain Unencrypted HTTP Check',
        severity: 'High',
        plainEnglish:
          'Checks whether the website is running on plain http:// instead of locked https://.',
        issuesRaised:
          'Without HTTPS, passwords, contact forms, and session data travel in plain text—meaning anyone on the same public Wi-Fi or network can read or alter the data.',
      },
      {
        name: 'HTTP-to-HTTPS Redirect Enforcement',
        severity: 'High',
        plainEnglish:
          'Tests if typing your website without "https://" automatically forwards visitors to the secure https:// version.',
        issuesRaised:
          'If a site fails to redirect, visitors who type "yoursite.com" stay on an unprotected connection and can be intercepted.',
      },
      {
        name: 'SSL/TLS Certificate Expiration',
        severity: 'Critical',
        plainEnglish:
          'Checks whether the website’s digital ID card (SSL certificate) is already expired.',
        issuesRaised:
          'Browsers block the site with a scary "Your connection is not private" warning, driving away visitors and breaking user trust.',
      },
      {
        name: 'Certificate Expiring Soon Warning',
        severity: 'Medium',
        plainEnglish:
          'Alerts you when the digital certificate is within 30 days of expiring.',
        issuesRaised:
          'Gives teams time to renew before an unexpected outage or browser warning occurs.',
      },
      {
        name: 'Untrusted or Self-Signed Certificate',
        severity: 'Critical',
        plainEnglish:
          'Verifies the certificate was issued by a trusted authority rather than self-generated.',
        issuesRaised:
          'Visitors cannot verify they are talking to your real server, opening the door to impersonation and browser security blocks.',
      },
      {
        name: 'Deprecated TLS Protocol Detection',
        severity: 'High',
        plainEnglish:
          'Checks that the server uses modern encryption (TLS 1.2 or TLS 1.3) instead of retired older versions.',
        issuesRaised:
          'Older TLS versions have known mathematical weaknesses that attackers can exploit to decrypt traffic.',
      },
    ],
  },
  {
    id: 'headers',
    title: 'HTTP Security Headers',
    subtitle: 'Browser defense directives and client-side protection',
    color: 'emerald',
    description:
      'Audits response headers that instruct modern browsers how to handle scripts, frames, and content types, mitigating Cross-Site Scripting (XSS), Clickjacking, and MIME sniffing vulnerabilities.',
    bullets: [
      'Content Security Policy (CSP) & inline script restrictions',
      'Strict-Transport-Security (HSTS) with max-age directives',
      'X-Frame-Options (Clickjacking) & X-Content-Type-Options',
    ],
    tasks: [
      {
        name: 'Missing HSTS (Strict-Transport-Security)',
        severity: 'High',
        plainEnglish:
          'Checks if the site tells browsers to remember to always use HTTPS for future visits.',
        issuesRaised:
          'Without HSTS, attackers on public networks can downgrade a visitor’s very first connection to unencrypted HTTP.',
      },
      {
        name: 'Short HSTS max-age Directive',
        severity: 'Low',
        plainEnglish:
          'Checks whether the "always use HTTPS" instruction lasts long enough (at least 6–12 months).',
        issuesRaised:
          'If the duration is too short, browsers forget the protection quickly and become vulnerable again.',
      },
      {
        name: 'Missing Content-Security-Policy (CSP)',
        severity: 'High',
        plainEnglish:
          'Checks for a browser rulebook listing which scripts, styles, and images are allowed to run.',
        issuesRaised:
          'Without CSP, if an attacker sneaks malicious JavaScript onto a page (XSS), the browser will run it blindly and could steal user data.',
      },
      {
        name: "CSP Allows 'unsafe-inline'",
        severity: 'Medium',
        plainEnglish:
          'Detects whether the CSP rulebook allows raw inline scripts embedded directly inside HTML.',
        issuesRaised:
          'Weakens XSS protection because injected inline script tags can still execute.',
      },
      {
        name: "CSP Allows 'unsafe-eval'",
        severity: 'Medium',
        plainEnglish:
          'Detects whether the CSP rulebook allows converting plain text strings into executable code.',
        issuesRaised:
          'Increases the risk that untrusted user input gets executed as JavaScript.',
      },
      {
        name: 'Missing X-Frame-Options (Clickjacking)',
        severity: 'Medium',
        plainEnglish:
          'Checks if the site blocks other websites from embedding it inside a hidden frame.',
        issuesRaised:
          'Attackers can overlay invisible frames over fake buttons ("Clickjacking") to trick users into deleting accounts or transferring funds.',
      },
      {
        name: 'Weak X-Frame-Options Setting',
        severity: 'Low',
        plainEnglish:
          'Flags outdated or overly permissive framing rules.',
        issuesRaised:
          'Leaves partial gaps where unauthorized third-party pages might still embed your app.',
      },
      {
        name: 'Missing X-Content-Type-Options',
        severity: 'Low',
        plainEnglish:
          'Checks if the browser is told to strictly follow declared file types ("nosniff").',
        issuesRaised:
          'Without it, a browser might guess that an uploaded image or text file is actually executable script.',
      },
      {
        name: 'Missing Referrer-Policy',
        severity: 'Low',
        plainEnglish:
          'Checks whether the site limits how much URL data is shared when a user clicks an external link.',
        issuesRaised:
          'Sensitive URL parameters (like reset tokens or internal IDs) can accidentally leak to third-party sites.',
      },
      {
        name: 'Permissive Referrer-Policy',
        severity: 'Low',
        plainEnglish:
          'Flags referrer settings that still send full paths or queries to external origins.',
        issuesRaised:
          'Exposes user navigation history and query strings to outside analytics or third-party servers.',
      },
      {
        name: 'Missing Permissions-Policy',
        severity: 'Info',
        plainEnglish:
          'Checks if the site explicitly restricts browser hardware features like camera, microphone, and GPS.',
        issuesRaised:
          'Embedded third-party scripts could request sensitive device permissions without explicit restriction.',
      },
    ],
  },
  {
    id: 'cookies',
    title: 'Cookie & Session Security',
    subtitle: 'Cookie attributes and session flag compliance',
    color: 'amber',
    description:
      'Evaluates cookies set by the public application, ensuring sensitive tokens cannot be transmitted in cleartext over HTTP or stolen by malicious JavaScript running in the user browser.',
    bullets: [
      'Secure flag enforcement (transmission over HTTPS only)',
      'HttpOnly flag protection (prevents XSS script theft)',
      'SameSite Lax/Strict compliance (mitigates CSRF attacks)',
    ],
    tasks: [
      {
        name: 'Cookie Missing Secure Flag',
        severity: 'High',
        plainEnglish:
          'Checks if cookies are marked so browsers only send them over encrypted HTTPS connections.',
        issuesRaised:
          'If a cookie lacks the Secure flag, it can leak over unencrypted HTTP and let someone hijack the user’s logged-in session.',
      },
      {
        name: 'Cookie Missing HttpOnly Flag',
        severity: 'Medium',
        plainEnglish:
          'Checks if cookies are hidden from JavaScript running inside the browser.',
        issuesRaised:
          'If JavaScript can read session cookies, any XSS bug allows attackers to steal login tokens instantly.',
      },
      {
        name: 'Cookie Missing SameSite Attribute',
        severity: 'Medium',
        plainEnglish:
          'Checks if the cookie restricts being sent automatically from external third-party websites.',
        issuesRaised:
          'Makes the site more vulnerable to Cross-Site Request Forgery (CSRF), where another site tricks a logged-in user’s browser into submitting actions.',
      },
      {
        name: 'SameSite=None Without Secure',
        severity: 'High',
        plainEnglish:
          'Detects cross-site cookies that forgot to require HTTPS encryption.',
        issuesRaised:
          'Modern browsers reject these cookies or expose cross-site session tokens over insecure connections.',
      },
    ],
  },
  {
    id: 'indicators',
    title: 'Information Disclosure',
    subtitle: 'Server banner minimization and security policies',
    color: 'rose',
    description:
      'Detects exposed server software versions (e.g., Server: Apache/2.4.41) and runtime headers (X-Powered-By), checks for mixed HTTP content on HTTPS pages, and verifies RFC 9116 security.txt policies.',
    bullets: [
      'Server version token stripping & framework suppression',
      'Verification of /.well-known/security.txt (RFC 9116)',
      'Passive mixed content detection (HTTP assets on HTTPS)',
    ],
    tasks: [
      {
        name: 'Server Software Version Leak',
        severity: 'Low',
        plainEnglish:
          'Checks if the server header reveals exact software names and version numbers (e.g., Nginx 1.18.0).',
        issuesRaised:
          'Gives attackers a blueprint of which exact known vulnerabilities to try against your server.',
      },
      {
        name: 'Backend Framework Leak (X-Powered-By)',
        severity: 'Low',
        plainEnglish:
          'Checks for headers announcing your backend stack like PHP, Express, or ASP.NET.',
        issuesRaised:
          'Helps automated scanners fingerprint your technology stack and target framework-specific weaknesses.',
      },
      {
        name: 'Technology Fingerprint Headers',
        severity: 'Low',
        plainEnglish:
          'Scans for extra headers (X-Generator, X-Runtime, X-AspNet-Version) that expose internal tooling.',
        issuesRaised:
          'Unnecessary reconnaissance clues that make targeted attacks easier.',
      },
      {
        name: 'Missing RFC 9116 security.txt',
        severity: 'Info',
        plainEnglish:
          'Checks whether /.well-known/security.txt exists so researchers know how to contact you.',
        issuesRaised:
          'If a good-faith researcher finds a bug, they have no clear, official channel to report it privately.',
      },
      {
        name: 'Passive Mixed Content (HTTP inside HTTPS)',
        severity: 'Medium',
        plainEnglish:
          'Checks if a secure HTTPS page loads images, scripts, or stylesheets over insecure http:// links.',
        issuesRaised:
          'Browsers show "Not Secure" warnings and attackers on the network can tamper with those insecure assets.',
      },
    ],
  },
];

export const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Verify Ownership',
    subtitle: 'Ethical & Authorized Scanning',
    description:
      'Before scanning any public website, VAJRA confirms you own or have permission to test it using an HTML meta tag, /.well-known/ file, or DNS TXT record.',
  },
  {
    step: '02',
    title: 'Non-Destructive Scan',
    subtitle: '26 Safe Passive Checks',
    description:
      'VAJRA inspects public HTTP headers, TLS certificates, cookies, and page indicators without ever sending attack payloads, fuzzing, or slowing down your site.',
  },
  {
    step: '03',
    title: 'Understand & Fix',
    subtitle: 'Plain-English + Code Snippets',
    description:
      'Every issue is explained in simple terms alongside its real-world impact and copy-ready configuration fixes for Nginx, Apache, Express.js, FastAPI, and Django.',
  },
  {
    step: '04',
    title: 'Verify Fix',
    subtitle: '1-Click Live Re-Testing',
    description:
      'Once you apply a fix, click "Verify Fix" on any finding to immediately re-test that exact issue and watch your Security Health Score update in real time.',
  },
];

export const OWASP_GUIDES = [
  {
    id: 'a05-misconfig',
    owaspId: 'OWASP A05:2021',
    techTag: 'Express.js / Nginx / FastAPI',
    title: 'Security Misconfiguration',
    summary:
      'Applications running with insecure default settings, verbose debug error pages, missing security headers, or exposed server version banners.',
    plainEnglish:
      'Think of this like buying a new house and never changing the factory lock code or leaving the alarm manual taped to the front window. The software works, but default settings and missing browser protections leave easy openings for attackers.',
    issuesRaised: [
      'Missing HTTP security headers (CSP, HSTS, X-Frame-Options) leave users exposed to script injection and clickjacking.',
      'Verbose server banners (Server, X-Powered-By) advertise exact software versions to automated attack bots.',
      'Default admin accounts or debug error pages expose internal file paths and database details.',
    ],
    howVajraHelps:
      'VAJRA directly audits 16+ misconfiguration signals across HTTP Security Headers and Information Disclosure on every scan.',
    vulnerableExample: `// Express.js without security headers
const express = require('express');
const app = express();
// X-Powered-By: Express is exposed by default
// No CSP, HSTS, or X-Frame-Options set`,
    fixedExample: `// Express.js hardened with Helmet
const express = require('express');
const helmet = require('helmet');
const app = express();

app.disable('x-powered-by');
app.use(helmet({
  contentSecurityPolicy: true,
  hsts: { maxAge: 31536000, includeSubDomains: true },
  frameguard: { action: 'deny' },
}));`,
  },
  {
    id: 'a01-access-control',
    owaspId: 'OWASP A01:2021',
    techTag: 'Node.js / FastAPI',
    title: 'Broken Access Control',
    summary:
      'Users can act outside of their intended permissions, accessing admin routes, viewing other users’ private records, or modifying settings without authorization.',
    plainEnglish:
      'Imagine a hotel where any guest keycard opens every room on the floor, or where changing "?user=12" to "?user=13" in the URL shows someone else’s private profile and history.',
    issuesRaised: [
      'Unauthorized users can view, edit, or delete other users’ private scan reports or account data.',
      'Missing server-side permission checks allow regular users to trigger admin-only actions.',
      'Weak or missing CORS and cookie SameSite rules let external websites impersonate logged-in users.',
    ],
    howVajraHelps:
      'VAJRA enforces domain ownership verification before any scan and checks SameSite/HttpOnly cookie attributes that help prevent cross-site session abuse.',
    vulnerableExample: `// Vulnerable: Trusts user-supplied ID without checking owner
app.get('/api/scans/:id', async (req, res) => {
  const scan = await db.scans.findById(req.params.id);
  return res.json(scan); // Any logged-in user can read any scan!
});`,
    fixedExample: `// Fixed: Enforce ownership check on the authenticated user
app.get('/api/scans/:id', requireAuth, async (req, res) => {
  const scan = await db.scans.findOne({
    id: req.params.id,
    userId: req.user.id,
  });
  if (!scan) return res.status(404).json({ error: 'Not found' });
  return res.json(scan);
});`,
  },
  {
    id: 'a03-injection',
    owaspId: 'OWASP A03:2021',
    techTag: 'SQL / NoSQL / Templates',
    title: 'Injection Flaws (SQL, XSS, Command)',
    summary:
      'Hostile, untrusted user data is directly concatenated into a database query, HTML page, or system command, allowing attackers to manipulate logic or run scripts.',
    plainEnglish:
      'It’s like a fill-in-the-blank form where someone writes extra instructions into the "Name" box, and the clerk blindly follows those extra instructions instead of treating them as a name.',
    issuesRaised: [
      'SQL Injection can let attackers read, modify, or wipe an entire database.',
      'Cross-Site Scripting (XSS) lets attackers run malicious JavaScript inside visitors’ browsers to steal session cookies.',
      'Command injection can give attackers direct control over the host server.',
    ],
    howVajraHelps:
      'VAJRA checks Content-Security-Policy (CSP), unsafe-inline/unsafe-eval rules, and HttpOnly cookies—key browser defenses that contain XSS impact.',
    vulnerableExample: `// Vulnerable SQL string concatenation
const query = "SELECT * FROM users WHERE email = '" + req.body.email + "'";
await db.query(query);`,
    fixedExample: `// Fixed: Use parameterized queries / ORM bindings
const query = "SELECT * FROM users WHERE email = $1";
await db.query(query, [req.body.email]);`,
  },
  {
    id: 'a02-crypto',
    owaspId: 'OWASP A02:2021',
    techTag: 'TLS / HTTPS / Cookies',
    title: 'Cryptographic Failures',
    summary:
      'Transmitting sensitive credentials or session tokens over unencrypted HTTP, using expired certificates, or relying on outdated TLS protocols.',
    plainEnglish:
      'Sending private information without proper encryption is like mailing sensitive documents in a transparent envelope—anyone handling the mail along the way can read everything inside.',
    issuesRaised: [
      'Credentials, credit cards, and session cookies can be sniffed on public Wi-Fi networks.',
      'Expired or self-signed TLS certificates trigger browser block screens and break customer confidence.',
      'Mixed HTTP/HTTPS content allows network attackers to tamper with scripts or images on an otherwise secure page.',
    ],
    howVajraHelps:
      'VAJRA’s TLS/SSL scanner, HSTS header checks, Secure cookie check, and Mixed Content detector audit cryptographic transport end-to-end.',
    vulnerableExample: `# Nginx serving plain HTTP without HTTPS redirect
server {
    listen 80;
    server_name example.com;
    # Traffic travels unencrypted!
}`,
    fixedExample: `# Nginx enforcing HTTPS + HSTS + Modern TLS
server {
    listen 80;
    server_name example.com;
    return 301 https://$host$request_uri;
}
server {
    listen 443 ssl http2;
    ssl_protocols TLSv1.2 TLSv1.3;
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
}`,
  },
  {
    id: 'a07-auth',
    owaspId: 'OWASP A07:2021',
    techTag: 'Supabase Auth / OAuth / Sessions',
    title: 'Identification & Authentication Failures',
    summary:
      'Weak session handling, missing cookie security flags, or improper login/token validation that allows attackers to hijack accounts.',
    plainEnglish:
      'Once you prove who you are at the front desk, the app gives you a digital wristband (session cookie or token). If that wristband isn’t protected, someone else can copy it and pretend to be you.',
    issuesRaised: [
      'Session cookies missing HttpOnly or Secure can be stolen over insecure networks or via XSS.',
      'Weak password policies or missing MFA/OAuth make credential stuffing attacks succeed easily.',
    ],
    howVajraHelps:
      'VAJRA uses Supabase Auth (Google, GitHub, and email/password) for user accounts and audits Secure, HttpOnly, and SameSite flags on every cookie a target sets.',
    vulnerableExample: `// Vulnerable cookie without security flags
res.cookie('session_id', token);`,
    fixedExample: `// Fixed: Locked-down session cookie
res.cookie('session_id', token, {
  httpOnly: true,
  secure: true,
  sameSite: 'lax',
  maxAge: 3600000,
});`,
  },
  {
    id: 'a04-design',
    owaspId: 'OWASP A04:2021',
    techTag: 'Architecture / Policy',
    title: 'Insecure Design',
    summary:
      'Missing security controls at the design level—such as running intrusive scans without authorization or lacking a vulnerability disclosure policy.',
    plainEnglish:
      'Security can’t just be painted on at the end. Good design builds safety rails in from day one, like requiring permission before testing and giving researchers a clear way to report issues.',
    issuesRaised: [
      'Unauthorized active scanning can disrupt live websites or violate legal boundaries.',
      'Without a security.txt contact policy, ethical hackers have nowhere to responsibly report bugs.',
    ],
    howVajraHelps:
      'VAJRA is designed as strictly passive/non-destructive, enforces mandatory Domain Ownership Verification, and checks for RFC 9116 security.txt.',
    vulnerableExample: `# Missing /.well-known/security.txt
# Researchers have no official contact to report bugs`,
    fixedExample: `# /.well-known/security.txt (RFC 9116)
Contact: mailto:security@yourdomain.com
Expires: 2027-12-31T23:59:59.000Z
Preferred-Languages: en`,
  },
];
