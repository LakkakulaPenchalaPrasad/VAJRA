import React from 'react';

export const HttpsDiagram = () => (
  <div className="my-6 p-5 bg-slate-50 border border-slate-200 rounded-xl">
    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
      Visual Diagram: Unencrypted HTTP vs. Encrypted HTTPS
    </p>
    <svg viewBox="0 0 760 200" className="w-full h-auto" role="img" aria-label="HTTP vs HTTPS diagram">
      {/* HTTP Row */}
      <rect x="20" y="20" width="130" height="54" rx="8" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
      <text x="85" y="45" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0f172a">Your Browser</text>
      <text x="85" y="61" textAnchor="middle" fontSize="10" fill="#64748b">Types password</text>

      <line x1="150" y1="47" x2="610" y2="47" stroke="#ef4444" strokeWidth="2" strokeDasharray="6 4" />
      <rect x="255" y="26" width="250" height="40" rx="6" fill="#fef2f2" stroke="#fecaca" strokeWidth="1.2" />
      <text x="380" y="44" textAnchor="middle" fontSize="11" fontWeight="700" fill="#b91c1c">HTTP: &quot;pass1234&quot; (Readable!)</text>
      <text x="380" y="59" textAnchor="middle" fontSize="10" fill="#dc2626">Wi-Fi attacker can read &amp; steal it</text>

      <rect x="610" y="20" width="130" height="54" rx="8" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
      <text x="675" y="45" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0f172a">Website Server</text>
      <text x="675" y="61" textAnchor="middle" fontSize="10" fill="#64748b">Receives data</text>

      {/* HTTPS Row */}
      <rect x="20" y="120" width="130" height="54" rx="8" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
      <text x="85" y="145" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0f172a">Your Browser</text>
      <text x="85" y="161" textAnchor="middle" fontSize="10" fill="#64748b">Locks with TLS</text>

      <line x1="150" y1="147" x2="610" y2="147" stroke="#16a34a" strokeWidth="2.5" />
      <rect x="240" y="126" width="280" height="42" rx="6" fill="#ecfdf5" stroke="#a7f3d0" strokeWidth="1.2" />
      <text x="380" y="144" textAnchor="middle" fontSize="11" fontWeight="700" fill="#15803d">HTTPS: &quot;9f#kL!x8@q2...&quot; (Locked)</text>
      <text x="380" y="160" textAnchor="middle" fontSize="10" fill="#166534">Attacker only sees scrambled gibberish</text>

      <rect x="610" y="120" width="130" height="54" rx="8" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
      <text x="675" y="145" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0f172a">Website Server</text>
      <text x="675" y="161" textAnchor="middle" fontSize="10" fill="#64748b">Unlocks safely</text>
    </svg>
  </div>
);

export const ClickjackingDiagram = () => (
  <div className="my-6 p-5 bg-slate-50 border border-slate-200 rounded-xl">
    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
      Visual Diagram: How Missing Security Headers Allow Clickjacking
    </p>
    <svg viewBox="0 0 760 175" className="w-full h-auto" role="img" aria-label="Clickjacking diagram">
      <rect x="20" y="25" width="210" height="125" rx="10" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
      <text x="125" y="50" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0f172a">Fake Giveaway Page</text>
      <rect x="55" y="75" width="140" height="38" rx="6" fill="#2563eb" />
      <text x="125" y="98" textAnchor="middle" fontSize="12" fontWeight="700" fill="#ffffff">Claim Free Prize!</text>
      <text x="125" y="135" textAnchor="middle" fontSize="10" fill="#64748b">What the visitor sees</text>

      <text x="275" y="92" textAnchor="middle" fontSize="22" fontWeight="700" fill="#94a3b8">+</text>

      <rect x="315" y="25" width="200" height="125" rx="10" fill="#fef2f2" stroke="#fca5a5" strokeWidth="1.5" strokeDasharray="5 4" />
      <text x="415" y="50" textAnchor="middle" fontSize="12" fontWeight="700" fill="#b91c1c">Invisible Real Site Frame</text>
      <rect x="345" y="75" width="140" height="38" rx="6" fill="#dc2626" />
      <text x="415" y="98" textAnchor="middle" fontSize="11" fontWeight="700" fill="#ffffff">Delete My Account</text>
      <text x="415" y="135" textAnchor="middle" fontSize="10" fill="#b91c1c">Hidden right on top!</text>

      <text x="550" y="92" textAnchor="middle" fontSize="20" fontWeight="700" fill="#94a3b8">→</text>

      <rect x="580" y="38" width="160" height="100" rx="10" fill="#fff7ed" stroke="#fed7aa" strokeWidth="1.5" />
      <text x="660" y="72" textAnchor="middle" fontSize="12" fontWeight="700" fill="#c2410c">User Gets Tricked</text>
      <text x="660" y="92" textAnchor="middle" fontSize="10" fill="#9a3412">Clicks &quot;Prize&quot; but</text>
      <text x="660" y="108" textAnchor="middle" fontSize="10" fill="#9a3412">actually deletes account</text>
    </svg>
  </div>
);

export const CookieDiagram = () => (
  <div className="my-6 p-5 bg-slate-50 border border-slate-200 rounded-xl">
    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
      Visual Diagram: Why Cookies Need Secure, HttpOnly, and SameSite Flags
    </p>
    <svg viewBox="0 0 760 155" className="w-full h-auto" role="img" aria-label="Cookie security flags diagram">
      <rect x="20" y="25" width="220" height="105" rx="10" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
      <text x="130" y="52" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0f172a">Login Cookie (VIP Wristband)</text>
      <text x="130" y="73" textAnchor="middle" fontSize="10" fill="#64748b">Proves to the website</text>
      <text x="130" y="88" textAnchor="middle" fontSize="10" fill="#64748b">that you are logged in</text>

      <rect x="275" y="20" width="145" height="115" rx="8" fill="#eff6ff" stroke="#bfdbfe" strokeWidth="1.5" />
      <text x="347" y="48" textAnchor="middle" fontSize="12" fontWeight="700" fill="#1d4ed8">Secure Flag</text>
      <text x="347" y="72" textAnchor="middle" fontSize="10" fill="#1e40af">Only travels inside</text>
      <text x="347" y="88" textAnchor="middle" fontSize="10" fill="#1e40af">locked HTTPS tunnels</text>

      <rect x="438" y="20" width="145" height="115" rx="8" fill="#ecfdf5" stroke="#a7f3d0" strokeWidth="1.5" />
      <text x="510" y="48" textAnchor="middle" fontSize="12" fontWeight="700" fill="#15803d">HttpOnly Flag</text>
      <text x="510" y="72" textAnchor="middle" fontSize="10" fill="#166534">Hides cookie from</text>
      <text x="510" y="88" textAnchor="middle" fontSize="10" fill="#166534">malicious page scripts</text>

      <rect x="600" y="20" width="145" height="115" rx="8" fill="#fffbeb" stroke="#fde68a" strokeWidth="1.5" />
      <text x="672" y="48" textAnchor="middle" fontSize="12" fontWeight="700" fill="#b45309">SameSite Flag</text>
      <text x="672" y="72" textAnchor="middle" fontSize="10" fill="#92400e">Stops fake sites from</text>
      <text x="672" y="88" textAnchor="middle" fontSize="10" fill="#92400e">using your wristband</text>
    </svg>
  </div>
);

export const DdosDiagram = () => (
  <div className="my-6 p-5 bg-slate-50 border border-slate-200 rounded-xl">
    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
      Visual Diagram: DDoS Attack (Flooding the Server With Fake Visitors)
    </p>
    <svg viewBox="0 0 760 170" className="w-full h-auto" role="img" aria-label="DDoS attack diagram">
      <rect x="20" y="18" width="175" height="38" rx="8" fill="#fef2f2" stroke="#fca5a5" strokeWidth="1.5" />
      <text x="107" y="41" textAnchor="middle" fontSize="11" fontWeight="700" fill="#b91c1c">100,000+ Bot Computers</text>
      <rect x="20" y="68" width="175" height="38" rx="8" fill="#fef2f2" stroke="#fca5a5" strokeWidth="1.5" />
      <text x="107" y="91" textAnchor="middle" fontSize="11" fontWeight="700" fill="#b91c1c">Fake Requests / Second</text>
      <rect x="20" y="118" width="175" height="38" rx="8" fill="#ecfdf5" stroke="#a7f3d0" strokeWidth="1.5" />
      <text x="107" y="141" textAnchor="middle" fontSize="11" fontWeight="700" fill="#15803d">Real Customer</text>

      <line x1="195" y1="37" x2="365" y2="75" stroke="#ef4444" strokeWidth="2.5" />
      <line x1="195" y1="87" x2="365" y2="87" stroke="#ef4444" strokeWidth="2.5" />
      <line x1="195" y1="137" x2="345" y2="105" stroke="#16a34a" strokeWidth="2" strokeDasharray="4 4" />

      <rect x="370" y="45" width="170" height="82" rx="10" fill="#fff7ed" stroke="#fdba74" strokeWidth="1.5" />
      <text x="455" y="78" textAnchor="middle" fontSize="12" fontWeight="700" fill="#c2410c">Website Doorway</text>
      <text x="455" y="97" textAnchor="middle" fontSize="10" fill="#9a3412">Completely jammed!</text>
      <text x="455" y="112" textAnchor="middle" fontSize="10" fill="#9a3412">Real users blocked out</text>

      <text x="568" y="91" textAnchor="middle" fontSize="20" fontWeight="700" fill="#94a3b8">→</text>

      <rect x="595" y="45" width="145" height="82" rx="10" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
      <text x="667" y="78" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0f172a">Site Crashes</text>
      <text x="667" y="97" textAnchor="middle" fontSize="10" fill="#64748b">503 Service</text>
      <text x="667" y="112" textAnchor="middle" fontSize="10" fill="#64748b">Unavailable</text>
    </svg>
  </div>
);

export const SqlInjectionDiagram = () => (
  <div className="my-6 p-5 bg-slate-50 border border-slate-200 rounded-xl">
    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
      Visual Diagram: How SQL Injection Tricks a Database
    </p>
    <svg viewBox="0 0 760 150" className="w-full h-auto" role="img" aria-label="SQL injection diagram">
      <rect x="20" y="30" width="210" height="90" rx="10" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
      <text x="125" y="56" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0f172a">Login Box Input</text>
      <rect x="38" y="68" width="174" height="32" rx="6" fill="#fef2f2" stroke="#fecaca" />
      <text x="125" y="88" textAnchor="middle" fontSize="11" fontWeight="700" fill="#b91c1c">&apos; OR 1=1 --</text>

      <text x="260" y="80" textAnchor="middle" fontSize="20" fontWeight="700" fill="#94a3b8">→</text>

      <rect x="290" y="30" width="220" height="90" rx="10" fill="#fff7ed" stroke="#fdba74" strokeWidth="1.5" />
      <text x="400" y="56" textAnchor="middle" fontSize="12" fontWeight="700" fill="#c2410c">Database Confused</text>
      <text x="400" y="77" textAnchor="middle" fontSize="10" fill="#9a3412">Treats input as a command</text>
      <text x="400" y="93" textAnchor="middle" fontSize="10" fill="#9a3412">instead of plain text</text>

      <text x="540" y="80" textAnchor="middle" fontSize="20" fontWeight="700" fill="#94a3b8">→</text>

      <rect x="570" y="30" width="170" height="90" rx="10" fill="#fef2f2" stroke="#fca5a5" strokeWidth="1.5" />
      <text x="655" y="65" textAnchor="middle" fontSize="12" fontWeight="700" fill="#b91c1c">Data Exposed</text>
      <text x="655" y="85" textAnchor="middle" fontSize="10" fill="#dc2626">Attacker logs in or</text>
      <text x="655" y="100" textAnchor="middle" fontSize="10" fill="#dc2626">downloads user table</text>
    </svg>
  </div>
);

const CHECK_DIAGRAMS = {
  'tls-1': {
    caption: 'Example: Plain HTTP vs. Encrypted HTTPS',
    leftTitle: 'Your Browser',
    leftSub: 'Sends "pass1234"',
    badTitle: 'http://site.com (Readable!)',
    badSub: 'Wi-Fi attacker sees your password',
    goodTitle: 'https://site.com (Locked)',
    goodSub: 'Scrambled into "9f#kL!x8@..."',
    rightTitle: 'Website Server',
    rightSub: 'Receives login',
  },
  'tls-2': {
    caption: 'Example: Typing "mysite.com" Without "https://"',
    leftTitle: 'Visitor Types URL',
    leftSub: 'mysite.com (defaults HTTP)',
    badTitle: 'No Redirect (Stays HTTP)',
    badSub: 'Connection stays unencrypted',
    goodTitle: '301 Redirect to HTTPS',
    goodSub: 'Auto-upgrades to https://mysite.com',
    rightTitle: 'Loaded Webpage',
    rightSub: 'Secure or exposed',
  },
  'tls-3': {
    caption: 'Example: Expired Digital Certificate',
    leftTitle: 'Website SSL Cert',
    leftSub: 'Valid until Jan 2025',
    badTitle: 'Expired (Past Due Date)',
    badSub: 'Browser shows full-screen warning',
    goodTitle: 'Auto-Renewed (Valid)',
    goodSub: 'Padlock stays green & trusted',
    rightTitle: 'Visitor Browser',
    rightSub: 'Blocks or trusts site',
  },
  'tls-4': {
    caption: 'Example: Certificate Expiring Within 30 Days',
    leftTitle: 'SSL Certificate',
    leftSub: 'Expires in 18 days',
    badTitle: 'Ignored Until Expiry',
    badSub: 'Sudden outage over weekend',
    goodTitle: 'Early Warning + Renew',
    goodSub: 'Renewed smoothly before deadline',
    rightTitle: 'Site Uptime',
    rightSub: 'Protected from outage',
  },
  'tls-5': {
    caption: 'Example: Self-Signed vs. Trusted Authority Certificate',
    leftTitle: 'Server ID Card',
    leftSub: 'Presented to browser',
    badTitle: 'Self-Signed Certificate',
    badSub: 'Not verified -> Untrusted warning',
    goodTitle: "Trusted CA (Let's Encrypt)",
    goodSub: 'Verified identity -> Trusted',
    rightTitle: 'Visitor Browser',
    rightSub: 'Checks signature',
  },
  'tls-6': {
    caption: 'Example: Old TLS 1.0 vs. Modern TLS 1.3',
    leftTitle: 'Handshake Start',
    leftSub: 'Browser & Server agree',
    badTitle: 'Legacy TLS 1.0 / 1.1',
    badSub: 'Known math flaws can decrypt data',
    goodTitle: 'Modern TLS 1.2 / TLS 1.3',
    goodSub: 'Strong, unbreakable encryption',
    rightTitle: 'Encrypted Tunnel',
    rightSub: 'Session established',
  },
  'hdr-1': {
    caption: 'Example: First Visit Without vs. With HSTS',
    leftTitle: 'Returning User',
    leftSub: 'On public café Wi-Fi',
    badTitle: 'No HSTS Header',
    badSub: 'Attacker downgrades first request',
    goodTitle: 'HSTS Enabled',
    goodSub: 'Browser refuses plain HTTP forever',
    rightTitle: 'Website Server',
    rightSub: 'HTTPS enforced',
  },
  'hdr-2': {
    caption: 'Example: Short HSTS Timer vs. 1-Year HSTS Timer',
    leftTitle: 'HSTS Timer',
    leftSub: 'max-age setting',
    badTitle: 'max-age=300 (5 mins)',
    badSub: 'Browser forgets protection quickly',
    goodTitle: 'max-age=31536000 (1 Year)',
    goodSub: 'Browser remembers HTTPS long-term',
    rightTitle: 'Future Visits',
    rightSub: 'Protected or reset',
  },
  'hdr-3': {
    caption: 'Example: Injected Script Without vs. With CSP',
    leftTitle: 'Page Comments',
    leftSub: 'User posts <script>...</script>',
    badTitle: 'No CSP Guest List',
    badSub: 'Browser runs attacker script blindly',
    goodTitle: 'Strict CSP Enabled',
    goodSub: 'Browser blocks unknown scripts',
    rightTitle: 'User Browser',
    rightSub: 'Protected from XSS',
  },
  'hdr-4': {
    caption: "Example: CSP With 'unsafe-inline' vs. Nonce/External Scripts",
    leftTitle: 'HTML Page',
    leftSub: 'Contains inline <script>',
    badTitle: "CSP allows 'unsafe-inline'",
    badSub: 'Injected inline scripts still execute',
    goodTitle: 'External / Nonce Scripts',
    goodSub: 'Only signed scripts can run',
    rightTitle: 'Script Engine',
    rightSub: 'Executes or blocks',
  },
  'hdr-5': {
    caption: "Example: CSP With 'unsafe-eval' vs. Safe Code",
    leftTitle: 'Text Input',
    leftSub: 'User submits "alert(1)"',
    badTitle: "CSP allows 'unsafe-eval'",
    badSub: 'Text string converted into runnable code',
    goodTitle: "No 'unsafe-eval'",
    goodSub: 'Text stays harmless plain data',
    rightTitle: 'App Logic',
    rightSub: 'Safe from code eval',
  },
  'hdr-6': {
    caption: 'Example: Clickjacking Without vs. With X-Frame-Options',
    leftTitle: 'Scam Website',
    leftSub: 'Embeds your site invisibly',
    badTitle: 'No X-Frame-Options',
    badSub: 'User clicks hidden "Delete" button',
    goodTitle: 'X-Frame-Options: DENY',
    goodSub: 'Browser refuses to embed your page',
    rightTitle: 'Your Real Site',
    rightSub: 'Safe from framing',
  },
  'hdr-7': {
    caption: 'Example: Deprecated Framing Header vs. Modern CSP',
    leftTitle: 'External Page',
    leftSub: 'Tries to load <iframe>',
    badTitle: 'Old ALLOW-FROM Syntax',
    badSub: 'Ignored by modern Chrome/Edge',
    goodTitle: "frame-ancestors 'self'",
    goodSub: 'Enforced by all modern browsers',
    rightTitle: 'Browser Frame',
    rightSub: 'Blocked properly',
  },
  'hdr-8': {
    caption: 'Example: File Disguised as Text Without vs. With "nosniff"',
    leftTitle: 'Uploaded File',
    leftSub: 'avatar.txt (contains JS)',
    badTitle: 'Browser Guesses Type',
    badSub: 'Treats .txt as runnable script',
    goodTitle: 'X-Content-Type: nosniff',
    goodSub: 'Strictly obeys declared text/plain',
    rightTitle: 'Browser Renderer',
    rightSub: 'Safe display',
  },
  'hdr-9': {
    caption: 'Example: Clicking an External Link From a Private URL',
    leftTitle: 'Private Page',
    leftSub: '/reset?token=secret123',
    badTitle: 'No Referrer-Policy',
    badSub: 'Leaks secret token in Referer header',
    goodTitle: 'strict-origin Policy',
    goodSub: 'Shares only "https://mysite.com"',
    rightTitle: 'External Website',
    rightSub: 'Receives link click',
  },
  'hdr-10': {
    caption: 'Example: Permissive "unsafe-url" vs. Strict Referrer',
    leftTitle: 'Internal Dashboard',
    leftSub: '/admin/user?id=42',
    badTitle: 'Policy: unsafe-url',
    badSub: 'Sends full private path to outsiders',
    goodTitle: 'Policy: no-referrer',
    goodSub: 'Zero URL details shared externally',
    rightTitle: 'Third-Party Site',
    rightSub: 'Analytics / external',
  },
  'hdr-11': {
    caption: 'Example: Third-Party Embeds Without vs. With Permissions-Policy',
    leftTitle: 'Embedded Widget',
    leftSub: 'Ad or chat script',
    badTitle: 'No Permissions-Policy',
    badSub: 'Can prompt for Camera / GPS access',
    goodTitle: 'camera=(), geolocation=()',
    goodSub: 'Hardware access blocked by browser',
    rightTitle: 'Visitor Device',
    rightSub: 'Privacy protected',
  },
  'ck-1': {
    caption: 'Example: Session Cookie Without vs. With "Secure" Flag',
    leftTitle: 'Login Cookie',
    leftSub: 'session_id=abc123',
    badTitle: 'Missing Secure Flag',
    badSub: 'Sent over plain HTTP -> Stolen on Wi-Fi',
    goodTitle: 'Secure Flag Enabled',
    goodSub: 'Only sent inside locked HTTPS',
    rightTitle: 'User Session',
    rightSub: 'Account stays safe',
  },
  'ck-2': {
    caption: 'Example: Reading Cookies From JavaScript',
    leftTitle: 'Browser Cookie',
    leftSub: 'session_id=abc123',
    badTitle: 'Missing HttpOnly Flag',
    badSub: 'document.cookie steals login token',
    goodTitle: 'HttpOnly Flag Enabled',
    goodSub: 'Invisible to page JavaScript',
    rightTitle: 'Page Scripts',
    rightSub: 'Cannot read token',
  },
  'ck-3': {
    caption: 'Example: Cross-Site Request Without vs. With "SameSite"',
    leftTitle: 'Malicious Tab',
    leftSub: 'Submits hidden bank form',
    badTitle: 'Missing SameSite',
    badSub: 'Browser attaches login cookie (CSRF)',
    goodTitle: 'SameSite=Lax / Strict',
    goodSub: 'Browser withholds cookie on foreign POST',
    rightTitle: 'Your Account',
    rightSub: 'Protected from CSRF',
  },
  'ck-4': {
    caption: 'Example: SameSite=None Without vs. With Secure',
    leftTitle: 'Cross-Site Cookie',
    leftSub: 'SameSite=None set',
    badTitle: 'Missing Secure Flag',
    badSub: 'Blocked by Chrome or leaked on HTTP',
    goodTitle: 'SameSite=None; Secure',
    goodSub: 'Allowed safely over HTTPS only',
    rightTitle: 'Browser Storage',
    rightSub: 'Works securely',
  },
  'ind-1': {
    caption: 'Example: Server Version Banner Exposure',
    leftTitle: 'HTTP Response',
    leftSub: 'Sent on every page load',
    badTitle: 'Server: Apache/2.4.41',
    badSub: 'Bots look up exact version bugs',
    goodTitle: 'Version Hidden (Generic)',
    goodSub: 'No version clues for attackers',
    rightTitle: 'Scanner Bots',
    rightSub: 'Reconnaissance',
  },
  'ind-2': {
    caption: 'Example: Backend Framework Disclosure (X-Powered-By)',
    leftTitle: 'App Server',
    leftSub: 'Responds to browser',
    badTitle: 'X-Powered-By: PHP/7.4.3',
    badSub: 'Advertises old backend stack',
    goodTitle: 'X-Powered-By Removed',
    goodSub: 'Backend language stays private',
    rightTitle: 'Public Headers',
    rightSub: 'Minimal footprint',
  },
  'ind-3': {
    caption: 'Example: Technology Fingerprint Headers',
    leftTitle: 'CMS / Framework',
    leftSub: 'Adds extra headers',
    badTitle: 'X-Generator / X-Runtime',
    badSub: 'Reveals internal tools & plugins',
    goodTitle: 'Headers Stripped',
    goodSub: 'Clean, hardened response',
    rightTitle: 'Public Response',
    rightSub: 'No free clues',
  },
  'ind-4': {
    caption: 'Example: Bug Reporting Without vs. With security.txt',
    leftTitle: 'Ethical Researcher',
    leftSub: 'Finds a bug on your site',
    badTitle: 'No security.txt File',
    badSub: 'Cannot find contact -> Risk of public leak',
    goodTitle: '/.well-known/security.txt',
    goodSub: 'Emails security@yourdomain.com privately',
    rightTitle: 'Your Team',
    rightSub: 'Fixes bug quietly',
  },
  'ind-5': {
    caption: 'Example: Mixed Content (HTTP Asset Inside an HTTPS Page)',
    leftTitle: 'https://shop.com',
    leftSub: 'Main page is locked',
    badTitle: 'Loads http://cdn/app.js',
    badSub: 'Attacker tampers with script; browser warns',
    goodTitle: 'Loads https://cdn/app.js',
    goodSub: 'Every asset encrypted end-to-end',
    rightTitle: 'Checkout Page',
    rightSub: 'Fully secure',
  },
};

export const ScanCheckDiagram = ({ checkId }) => {
  const data = CHECK_DIAGRAMS[checkId];
  if (!data) return null;

  return (
    <div className="my-3 p-4 bg-slate-50 border border-slate-200 rounded-xl">
      <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-2.5">
        {data.caption}
      </p>
      <svg viewBox="0 0 760 155" className="w-full h-auto" role="img" aria-label={data.caption}>
        {/* Top Row: Vulnerable / Problem */}
        <rect x="14" y="12" width="146" height="52" rx="8" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
        <text x="87" y="34" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0f172a">{data.leftTitle}</text>
        <text x="87" y="50" textAnchor="middle" fontSize="10" fill="#64748b">{data.leftSub}</text>

        <line x1="160" y1="38" x2="600" y2="38" stroke="#ef4444" strokeWidth="2" strokeDasharray="6 4" />
        <rect x="230" y="14" width="300" height="46" rx="6" fill="#fef2f2" stroke="#fecaca" strokeWidth="1.2" />
        <text x="380" y="33" textAnchor="middle" fontSize="11" fontWeight="700" fill="#b91c1c">{data.badTitle}</text>
        <text x="380" y="49" textAnchor="middle" fontSize="10" fill="#dc2626">{data.badSub}</text>

        <rect x="600" y="12" width="146" height="52" rx="8" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
        <text x="673" y="34" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0f172a">{data.rightTitle}</text>
        <text x="673" y="50" textAnchor="middle" fontSize="10" fill="#64748b">{data.rightSub}</text>

        {/* Bottom Row: Secure / Fixed */}
        <rect x="14" y="90" width="146" height="52" rx="8" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
        <text x="87" y="112" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0f172a">{data.leftTitle}</text>
        <text x="87" y="128" textAnchor="middle" fontSize="10" fill="#64748b">{data.leftSub}</text>

        <line x1="160" y1="116" x2="600" y2="116" stroke="#16a34a" strokeWidth="2.2" />
        <rect x="230" y="92" width="300" height="46" rx="6" fill="#ecfdf5" stroke="#a7f3d0" strokeWidth="1.2" />
        <text x="380" y="111" textAnchor="middle" fontSize="11" fontWeight="700" fill="#15803d">{data.goodTitle}</text>
        <text x="380" y="127" textAnchor="middle" fontSize="10" fill="#166534">{data.goodSub}</text>

        <rect x="600" y="90" width="146" height="52" rx="8" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
        <text x="673" y="112" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0f172a">{data.rightTitle}</text>
        <text x="673" y="128" textAnchor="middle" fontSize="10" fill="#64748b">{data.rightSub}</text>
      </svg>
    </div>
  );
};

