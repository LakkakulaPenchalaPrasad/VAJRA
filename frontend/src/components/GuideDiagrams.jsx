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
