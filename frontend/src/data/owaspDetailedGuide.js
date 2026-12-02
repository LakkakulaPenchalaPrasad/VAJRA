export const PASSIVE_CHAPTERS = [
  {
    id: 'chapter-tls',
    number: 'Part 1',
    title: 'Encryption & Digital Certificates (6 Checks)',
    diagram: 'https',
    intro:
      'Whenever you open a website, your phone or laptop sends messages across routers, Wi-Fi networks, and internet providers before reaching the website server. These 6 checks make sure that tunnel is locked so nobody in the middle can spy on or alter your data.',
    items: [
      {
        id: 'tls-1',
        name: '1. Plain Unencrypted Website (HTTP instead of HTTPS)',
        severity: 'High',
        whatIsIt:
          'This check looks at whether the website runs on "http://" instead of "https://". The "S" stands for Secure, which means every piece of text, password, or photo sent between your browser and the server is scrambled with encryption.',
        whyItMakesWeak:
          'Without HTTPS, all traffic travels in plain, readable text—just like writing your bank PIN on the back of a postcard instead of putting it inside a sealed envelope. Anyone sitting on the same café, school, or airport Wi-Fi can silently capture passwords, messages, and login sessions.',
        realLifeExample:
          'Imagine logging into a shopping website while sitting in a coffee shop on free Wi-Fi. If the site uses plain HTTP, another person in the same coffee shop running a simple network-listening tool can see your exact email and password appear on their screen in real time.',
        howToOvercome:
          'Obtain a free SSL/TLS certificate (such as Let’s Encrypt or through your hosting provider like Cloudflare, Netlify, or Vercel) and serve the entire website exclusively over HTTPS.',
      },
      {
        id: 'tls-2',
        name: '2. HTTP Does Not Automatically Redirect to HTTPS',
        severity: 'High',
        whatIsIt:
          'Most people just type "example.com" into their browser without typing "https://" first. By default, browsers often try the unencrypted "http://" door first. This check tests whether the server immediately pushes the visitor over to the locked "https://" door.',
        whyItMakesWeak:
          'Even if a website supports HTTPS, failing to redirect HTTP visitors means anyone who types the short domain name stays on an unsafe connection until they manually click a secure link.',
        realLifeExample:
          'A student types "mycollegeportal.com" into Chrome. Because the site forgot to turn on automatic redirection, the homepage loads over HTTP, and the student’s login request is sent unencrypted before they ever notice the missing padlock icon.',
        howToOvercome:
          'Enable the "Always Use HTTPS" or permanent redirect rule in your hosting dashboard or web server settings so every HTTP visit is automatically forwarded to HTTPS.',
      },
      {
        id: 'tls-3',
        name: '3. Expired SSL/TLS Certificate',
        severity: 'Critical',
        whatIsIt:
          'An SSL/TLS certificate is like a website’s official digital passport or ID card. Just like a real passport, it has an expiration date. This check verifies whether the certificate’s valid date has already passed.',
        whyItMakesWeak:
          'When a certificate expires, browsers can no longer confirm that the website is still owned by the legitimate organization. Modern browsers block the page with a full-screen red warning ("Your connection is not private"), scaring away visitors and breaking APIs.',
        realLifeExample:
          'In 2020, a major music streaming service and several government portals went down for hours simply because a certificate expired overnight and nobody renewed it in time—millions of users were locked out.',
        howToOvercome:
          'Turn on automatic certificate renewal through your hosting provider or Let’s Encrypt so certificates renew every 60–90 days automatically without manual work.',
      },
      {
        id: 'tls-4',
        name: '4. SSL/TLS Certificate Expiring Soon',
        severity: 'Medium',
        whatIsIt:
          'This early-warning check inspects the certificate’s expiration date and alerts you if it will expire within the next 30 days.',
        whyItMakesWeak:
          'Waiting until the last day to renew a certificate risks unexpected website downtime, broken mobile apps, and loss of customer trust if an automated renewal fails silently.',
        realLifeExample:
          'A small online store’s certificate is set to expire during a holiday weekend. Because they received an early warning 20 days ahead, the owner noticed auto-renewal was paused and fixed it before Black Friday traffic arrived.',
        howToOvercome:
          'Verify that auto-renewal is active on your hosting platform and set up calendar or monitoring alerts for 30 days before expiry.',
      },
      {
        id: 'tls-5',
        name: '5. Untrusted or Self-Signed SSL Certificate',
        severity: 'Critical',
        whatIsIt:
          'Normally, a trusted third party (a Certificate Authority, like DigiCert or Let’s Encrypt) signs a website’s digital ID card. A self-signed certificate is one that the server owner created themselves without any outside verification.',
        whyItMakesWeak:
          'Creating your own certificate is like printing your own driver’s license at home—anyone, including an attacker impersonating your website, could do the exact same thing. Browsers reject self-signed certificates on public websites.',
        realLifeExample:
          'A developer accidentally launches a live company website using a temporary test certificate they generated on their laptop. Every customer visiting the site sees a security warning telling them attackers might be stealing their information.',
        howToOvercome:
          'Replace self-signed certificates on public websites with a real certificate issued by a recognized Certificate Authority (most cloud hosts provide this free in one click).',
      },
      {
        id: 'tls-6',
        name: '6. Outdated Encryption Versions (Legacy TLS 1.0 / 1.1)',
        severity: 'High',
        whatIsIt:
          'Encryption has improved over the years. Older versions like TLS 1.0 and TLS 1.1 were retired years ago because researchers found mathematical flaws in them. This check verifies the website uses modern TLS 1.2 or TLS 1.3.',
        whyItMakesWeak:
          'If a server still accepts outdated encryption, an attacker can force a visitor’s connection down to that older version and use known decryption attacks to recover secret data.',
        realLifeExample:
          'It’s like locking your front door with a 30-year-old padlock that can be opened with a paperclip, even though modern deadbolts exist. Payment card standards (PCI-DSS) strictly ban TLS 1.0 and 1.1.',
        howToOvercome:
          'Disable TLS 1.0 and TLS 1.1 in your hosting or CDN security settings and keep only TLS 1.2 and TLS 1.3 enabled.',
      },
    ],
  },
  {
    id: 'chapter-headers',
    number: 'Part 2',
    title: 'Browser Security Rules / HTTP Headers (11 Checks)',
    diagram: 'clickjacking',
    intro:
      'Every time a website loads, the server sends hidden instructions—called HTTP Response Headers—to your browser. These instructions act like house rules telling the browser what is safe to run and what to block.',
    items: [
      {
        id: 'hdr-1',
        name: '7. Missing HSTS (Strict-Transport-Security)',
        severity: 'High',
        whatIsIt:
          'HSTS is a rule that tells the browser: "Never connect to this website over unencrypted HTTP again—always switch to HTTPS before sending any data."',
        whyItMakesWeak:
          'Without HSTS, the very first request when someone types your domain name can be intercepted by a Wi-Fi attacker who blocks the redirect to HTTPS (an attack called SSL Stripping).',
        realLifeExample:
          'You sit at an airport and type "mybank.com". An attacker on the Wi-Fi intercepts that first HTTP request and keeps you on a fake HTTP version of the page while forwarding your password to the real site.',
        howToOvercome:
          'Enable HSTS in your CDN or server settings so browsers remember to always use HTTPS for your domain.',
      },
      {
        id: 'hdr-2',
        name: '8. HSTS Duration (max-age) Is Too Short',
        severity: 'Low',
        whatIsIt:
          'HSTS includes a timer telling the browser how many seconds to remember the "HTTPS-only" rule. This check flags timers shorter than 6 months.',
        whyItMakesWeak:
          'If the timer is only a few minutes or days, a returning visitor’s browser forgets the protection and becomes vulnerable to downgrade attacks again.',
        realLifeExample:
          'A website sets HSTS for just 1 hour. A user visits on Monday, then comes back on Wednesday—by then the browser forgot the rule.',
        howToOvercome:
          'Set the HSTS duration to at least 1 year (31,536,000 seconds) once HTTPS is working properly across the site.',
      },
      {
        id: 'hdr-3',
        name: '9. Missing Content Security Policy (CSP)',
        severity: 'High',
        whatIsIt:
          'CSP is a guest list for your webpage. It tells the browser exactly which servers are allowed to load JavaScript, styles, images, and fonts on your site.',
        whyItMakesWeak:
          'Without a guest list, if an attacker manages to sneak a malicious script into a comment box or URL, the browser has no idea it wasn’t supposed to be there and runs it immediately—allowing them to steal logins or change the page.',
        realLifeExample:
          'A forum allows users to post comments. One user sneaks a hidden script into their comment. Because there is no CSP, every person who reads that post runs the attacker’s script in their browser.',
        howToOvercome:
          'Create a Content Security Policy that restricts scripts and resources to your own domain and explicitly approved third-party services.',
      },
      {
        id: 'hdr-4',
        name: "10. CSP Allows 'unsafe-inline'",
        severity: 'Medium',
        whatIsIt:
          'This checks if the site’s CSP rulebook allows raw JavaScript written directly inside HTML tags instead of in separate verified script files.',
        whyItMakesWeak:
          'Allowing inline scripts defeats much of CSP’s protection against Cross-Site Scripting (XSS), because injected HTML script tags can still execute.',
        realLifeExample:
          'A club has a strict bouncer at the door, but leaves a side window wide open for anyone wearing a visitor sticker. Attackers simply use inline scripts to walk right past CSP.',
        howToOvercome:
          'Move inline scripts into separate external JavaScript files or use one-time cryptographic tokens (nonces) for trusted scripts.',
      },
      {
        id: 'hdr-5',
        name: "11. CSP Allows 'unsafe-eval'",
        severity: 'Medium',
        whatIsIt:
          'This checks if the CSP allows JavaScript functions that turn plain text strings into runnable code.',
        whyItMakesWeak:
          'If an attacker can control any text that gets passed into those functions, they can turn innocent text into malicious runnable code.',
        realLifeExample:
          'An older web widget converts user-entered math formulas using eval(). An attacker enters JavaScript instead of numbers and executes code inside the user’s browser.',
        howToOvercome:
          'Avoid dynamic code evaluation in frontend code and remove the unsafe-eval keyword from your Content Security Policy.',
      },
      {
        id: 'hdr-6',
        name: '12. Missing Clickjacking Protection (X-Frame-Options)',
        severity: 'Medium',
        whatIsIt:
          'This header controls whether other websites are allowed to embed your webpage inside a mini window (an iframe) on their page.',
        whyItMakesWeak:
          'Without this protection, a scam site can load your real website inside an invisible layer right on top of a fake button like "Win a Free Phone!". When the victim clicks the prize button, they actually click "Delete Account" or "Send Money" on your real site.',
        realLifeExample:
          'Years ago, attackers tricked social media users into clicking "Play Video" on a fake blog—only to invisibly click "Like" or "Follow" on hidden embedded frames underneath.',
        howToOvercome:
          'Configure your server to disallow framing from external websites (using DENY or SAMEORIGIN, along with CSP frame-ancestors).',
      },
      {
        id: 'hdr-7',
        name: '13. Weak or Outdated X-Frame-Options Setting',
        severity: 'Low',
        whatIsIt:
          'Checks whether the framing rule uses deprecated or overly loose options instead of modern strict blocking.',
        whyItMakesWeak:
          'Modern browsers ignore outdated framing syntax, leaving your pages embeddable on unintended third-party sites.',
        realLifeExample:
          'A site uses an old "ALLOW-FROM" syntax that Chrome and Edge no longer support, unknowingly leaving the page open to framing.',
        howToOvercome:
          'Use standard SAMEORIGIN or DENY values paired with the modern CSP frame-ancestors directive.',
      },
      {
        id: 'hdr-8',
        name: '14. Missing MIME-Sniffing Protection (X-Content-Type-Options)',
        severity: 'Low',
        whatIsIt:
          'Normally, a server tells the browser "this file is an image" or "this is plain text." Without this protection, browsers sometimes try to guess the file type themselves ("sniffing").',
        whyItMakesWeak:
          'If a user uploads a file disguised as a profile picture that actually contains hidden JavaScript, a browser that guesses file types might execute it as code.',
        realLifeExample:
          'An attacker uploads a file named "avatar.txt" containing HTML and script code. An older browser ignores the ".txt" label, sniffs the content, and runs it as a webpage.',
        howToOvercome:
          'Add the "nosniff" directive so browsers strictly obey the file type declared by your server.',
      },
      {
        id: 'hdr-9',
        name: '15. Missing Referrer-Policy',
        severity: 'Low',
        whatIsIt:
          'When you click a link on Website A that takes you to Website B, your browser usually tells Website B the exact address of the page you just came from.',
        whyItMakesWeak:
          'If your internal page URL contains private information—like a password-reset token, an order ID, or a search query—that private URL gets handed straight to external websites.',
        realLifeExample:
          'A user opens their password-reset link, then clicks a social media icon in the footer. Without a Referrer-Policy, the external social site receives the full secret reset URL in its logs.',
        howToOvercome:
          'Set a Referrer-Policy (such as strict-origin-when-cross-origin) so external sites only see your main domain name, not private page paths or tokens.',
      },
      {
        id: 'hdr-10',
        name: '16. Overly Permissive Referrer-Policy',
        severity: 'Low',
        whatIsIt:
          'Flags sites that do set a Referrer-Policy, but choose a setting that still shares full URL paths and parameters with third-party websites.',
        whyItMakesWeak:
          'Leaves sensitive URL query parameters and user browsing paths exposed to outside analytics or third-party links.',
        realLifeExample:
          'An app sets "unsafe-url" as its referrer policy, leaking full internal dashboard URLs to every external link clicked by staff.',
        howToOvercome:
          'Switch the policy to strict-origin-when-cross-origin or no-referrer.',
      },
      {
        id: 'hdr-11',
        name: '17. Missing Permissions-Policy',
        severity: 'Info',
        whatIsIt:
          'Permissions-Policy lets a website explicitly turn off access to sensitive device hardware like the camera, microphone, GPS location, and payment APIs.',
        whyItMakesWeak:
          'If your site embeds third-party widgets or ads, those external scripts could attempt to prompt users for microphone or location access unless restricted.',
        realLifeExample:
          'A news blog embeds a third-party ad script that unexpectedly triggers a "Allow Location Access" popup to visitors.',
        howToOvercome:
          'Add a Permissions-Policy header disabling camera, microphone, and geolocation if your website does not need them.',
      },
    ],
  },
  {
    id: 'chapter-cookies',
    number: 'Part 3',
    title: 'Cookie & Session Safety (4 Checks)',
    diagram: 'cookie',
    intro:
      'After you log into a website, the website gives your browser a small digital wristband called a cookie. Every time you click a new page, your browser shows that wristband so you don’t have to type your password again. If an attacker steals that wristband, they become you.',
    items: [
      {
        id: 'ck-1',
        name: '18. Cookie Missing the "Secure" Flag',
        severity: 'High',
        whatIsIt:
          'Checks whether cookies are marked with the "Secure" rule, which tells the browser to only send the cookie over encrypted HTTPS connections.',
        whyItMakesWeak:
          'If a cookie is missing the Secure flag, the browser will happily send your login wristband over an unencrypted HTTP request—where anyone eavesdropping on the network can copy it.',
        realLifeExample:
          'A user logs into a site over HTTPS, then accidentally clicks an old HTTP link to the same domain. Without the Secure flag, their session cookie is sent in plain text over Wi-Fi.',
        howToOvercome:
          'Enable the Secure attribute on every session and authentication cookie in your backend authentication settings.',
      },
      {
        id: 'ck-2',
        name: '19. Cookie Missing the "HttpOnly" Flag',
        severity: 'Medium',
        whatIsIt:
          'Checks whether cookies are hidden from JavaScript code running on the webpage.',
        whyItMakesWeak:
          'If JavaScript can read your login cookie, any Cross-Site Scripting (XSS) bug or compromised third-party analytics script can silently read your session token and send it to an attacker.',
        realLifeExample:
          'A compromised chat widget on an e-commerce site runs a one-line script to read document.cookie and emails every visitor’s login session to a remote server.',
        howToOvercome:
          'Set HttpOnly=true on all session and login cookies so only the server—never browser JavaScript—can read them.',
      },
      {
        id: 'ck-3',
        name: '20. Cookie Missing the "SameSite" Attribute',
        severity: 'Medium',
        whatIsIt:
          'Checks whether the cookie tells the browser not to automatically attach your login wristband when a request comes from a completely different website.',
        whyItMakesWeak:
          'Without SameSite, if you are logged into your bank in Tab 1 and visit a malicious site in Tab 2, Tab 2 can trick your browser into sending a money-transfer request to your bank—and your browser automatically attaches your login cookie.',
        realLifeExample:
          'A user stays logged into their router admin page, visits a shady webpage, and an invisible form on that page silently changes their router’s Wi-Fi password.',
        howToOvercome:
          'Set SameSite=Lax (the standard safe default) or SameSite=Strict on session cookies.',
      },
      {
        id: 'ck-4',
        name: '21. Cookie Uses "SameSite=None" Without "Secure"',
        severity: 'High',
        whatIsIt:
          'Checks for cross-site cookies that allow sharing across different domains without requiring HTTPS encryption.',
        whyItMakesWeak:
          'Cross-site cookies without encryption expose session data in transit, and modern browsers like Chrome and Firefox automatically reject them—breaking logins.',
        realLifeExample:
          'An embedded login widget stops working for all Chrome users because the developer set SameSite=None during local testing without enabling Secure.',
        howToOvercome:
          'Whenever SameSite=None is genuinely required for cross-site embeds, always pair it with Secure=true over HTTPS.',
      },
    ],
  },
  {
    id: 'chapter-indicators',
    number: 'Part 4',
    title: 'Information Leaks & Clues (5 Checks)',
    diagram: null,
    intro:
      'Before attackers try to break into a building, they walk around outside looking for clues—like what brand of locks are on the door or whether any windows were left cracked open. These 5 checks catch unnecessary clues your server might be broadcasting.',
    items: [
      {
        id: 'ind-1',
        name: '22. Web Server Software Version Disclosed (Server Header)',
        severity: 'Low',
        whatIsIt:
          'Checks if the website announces the exact web server brand and version number in its public response (for example, "Apache/2.4.41 (Ubuntu)").',
        whyItMakesWeak:
          'It hands attackers a cheat sheet. Instead of guessing, they can immediately look up the exact known bugs for that specific software version.',
        realLifeExample:
          'Automated scanner bots sweep the internet looking for specific older versions of Nginx or Apache. Advertising your exact version puts a target on your back the moment a new bug is announced.',
        howToOvercome:
          'Configure your web server or CDN to hide version numbers from public response headers.',
      },
      {
        id: 'ind-2',
        name: '23. Backend Framework Disclosed (X-Powered-By)',
        severity: 'Low',
        whatIsIt:
          'Checks for a header like "X-Powered-By: PHP/7.4.3" or "X-Powered-By: Express" that advertises what programming language runs behind the scenes.',
        whyItMakesWeak:
          'Revealing your backend language helps attackers skip generic guesses and immediately launch exploits tailored to that exact framework.',
        realLifeExample:
          'A site announces "PHP/7.4.3"—an outdated version that stopped receiving security updates—inviting bots to test PHP-specific exploits.',
        howToOvercome:
          'Disable the X-Powered-By header in your framework or web server settings.',
      },
      {
        id: 'ind-3',
        name: '24. Other Technology Fingerprint Headers',
        severity: 'Low',
        whatIsIt:
          'Scans for extra headers such as X-AspNet-Version, X-Generator, or X-Runtime that reveal CMS platforms or internal frameworks.',
        whyItMakesWeak:
          'Like leaving the blueprint of your alarm system on the front porch, extra technology clues make reconnaissance effortless for attackers.',
        realLifeExample:
          'A blog exposes its exact CMS generator version, making it easy for bots to target unpatched plugins.',
        howToOvercome:
          'Strip unnecessary framework and generator headers at your reverse proxy, CDN, or application layer.',
      },
      {
        id: 'ind-4',
        name: '25. Missing RFC 9116 security.txt File',
        severity: 'Info',
        whatIsIt:
          'Checks whether the website publishes a standard contact file at "/.well-known/security.txt" telling ethical security researchers how to report bugs privately.',
        whyItMakesWeak:
          'If a well-meaning security researcher discovers a flaw on your site and cannot find a security contact email, the issue may go unreported or be posted publicly before you can fix it.',
        realLifeExample:
          'A researcher finds a data leak on a startup’s website, spends 20 minutes looking for a contact address, finds none, and tweets about it instead.',
        howToOvercome:
          'Publish a simple text file at /.well-known/security.txt listing your security contact email and expiration date.',
      },
      {
        id: 'ind-5',
        name: '26. Mixed Content (Insecure HTTP Links Inside an HTTPS Page)',
        severity: 'Medium',
        whatIsIt:
          'Checks if a secure HTTPS page still loads images, scripts, or stylesheets from insecure "http://" links.',
        whyItMakesWeak:
          'Even if your main page is locked, loading a single script over plain HTTP lets a network attacker swap that script for malicious code and take over the page.',
        realLifeExample:
          'A secure checkout page loads a font or analytics script from an old "http://" link. Browsers display a "Not Secure" warning and block the insecure script.',
        howToOvercome:
          'Update all internal and external asset links (images, scripts, CSS) to use "https://".',
      },
    ],
  },
];

export const BEYOND_URL_ATTACKS = [
  {
    id: 'atk-ddos',
    name: '1. DDoS (Distributed Denial of Service)',
    category: 'Availability & Traffic Flood',
    diagram: 'ddos',
    whyUrlCannotTest:
      'Testing DDoS requires sending millions of fake requests to see if a site crashes. Doing that from a URL scanner would actually take down the website and is illegal without dedicated load-testing infrastructure.',
    whatIsIt:
      'Imagine a small coffee shop with one cashier. Normally, 5 customers walk in at a time and get served smoothly. In a DDoS attack, an attacker hires 100,000 fake robot customers to crowd into the doorway all at once—not to buy anything, just to block real customers from getting in until the shop shuts down.',
    whyItMakesWeak:
      'Every server has a limit on how many visitors, memory, and internet bandwidth it can handle at once. When flooded by bots from thousands of infected devices around the world, the server runs out of resources and crashes or becomes painfully slow for real users.',
    realLifeExample:
      'In 2016, the Mirai botnet hijacked hundreds of thousands of smart cameras and home routers to flood major DNS servers, temporarily knocking popular sites like Twitter, Netflix, Spotify, and Reddit offline across North America and Europe.',
    howToOvercome:
      'Put your website behind a Content Delivery Network (CDN) and DDoS protection service (like Cloudflare, AWS Shield, or Akamai), enable rate limiting so one IP address cannot send thousands of requests per second, and use auto-scaling cloud servers.',
  },
  {
    id: 'atk-sqli',
    name: '2. SQL Injection (Database Hijacking)',
    category: 'OWASP A03:2021 — Injection',
    diagram: 'sqli',
    whyUrlCannotTest:
      'Testing SQL Injection requires actively sending fake database commands into login forms, search bars, and APIs to see if the database breaks or leaks records—which can corrupt or delete live data.',
    whatIsIt:
      'Websites store usernames, passwords, and orders inside databases that speak a language called SQL. SQL Injection happens when a website takes whatever a user types into a search bar or login box and glues it straight into a database command without checking it first.',
    whyItMakesWeak:
      'Instead of typing a normal username like "alex", an attacker types clever database symbols (like \' OR 1=1 --). The database gets confused, treats the user’s text as an instruction, and hands over the entire user table—or logs the attacker in as admin without a password.',
    realLifeExample:
      'Several high-profile retail and gaming breaches happened when attackers typed SQL commands into simple "Search Products" or "Forgot Password" boxes, quietly downloading millions of customer emails and hashed passwords.',
    howToOvercome:
      'Always use parameterized queries (prepared statements) or modern ORMs so user input is strictly treated as plain data—never as executable database commands—and validate/limit input types on the server.',
  },
  {
    id: 'atk-xss',
    name: '3. Cross-Site Scripting (XSS — Stored & Reflected)',
    category: 'OWASP A03:2021 — Client-Side Script Injection',
    diagram: null,
    whyUrlCannotTest:
      'While VAJRA passively checks if you have browser defenses like CSP and HttpOnly cookies, proving an actual XSS flaw requires submitting test JavaScript payloads into forms, comments, and URL parameters across every page.',
    whatIsIt:
      'XSS happens when a website displays user-supplied text (like a profile bio, product review, or search query) on the screen without cleaning out HTML/JavaScript tags first. An attacker sneaks a hidden <script> tag into their comment, and every visitor’s browser runs it.',
    whyItMakesWeak:
      'Because the malicious script runs inside the victim’s own browser on the trusted website, it can steal session cookies (if HttpOnly is missing), read private messages on the page, or redirect users to fake login screens.',
    realLifeExample:
      'In 2005, the famous "Samy" worm used a single XSS flaw on MySpace profiles. Whenever anyone viewed an infected profile, the hidden script automatically added Samy as a friend and copied itself onto the visitor’s profile—infecting over 1 million accounts in 20 hours.',
    howToOvercome:
      'Automatically escape/encode all user input before displaying it in HTML (modern frameworks like React do this by default), turn on a strong Content Security Policy (CSP), and mark login cookies as HttpOnly.',
  },
  {
    id: 'atk-bruteforce',
    name: '4. Brute Force & Credential Stuffing',
    category: 'OWASP A07:2021 — Authentication Attacks',
    diagram: null,
    whyUrlCannotTest:
      'Testing password strength or rate limits requires hammering a login page with thousands of password guesses, which locks out real users and triggers security alarms.',
    whatIsIt:
      'Brute Force is when an automated program tries thousands of common passwords ("123456", "password", "qwerty") against your login page until one works. Credential Stuffing is even sneakier: attackers take email+password pairs leaked from another breached website and test them on your site because many people reuse passwords.',
    whyItMakesWeak:
      'If a login page has no limit on failed attempts and no second verification step, automated bots can test millions of leaked passwords overnight and break into real customer accounts.',
    realLifeExample:
      'Streaming platforms and food delivery apps frequently suffer credential stuffing waves where bots log into thousands of accounts using passwords leaked years earlier from unrelated gaming forums.',
    howToOvercome:
      'Add Multi-Factor Authentication (MFA) or trusted OAuth logins (like Google and GitHub via Supabase), enforce rate-limiting/CAPTCHAs after a few failed attempts, and encourage unique passwords.',
  },
  {
    id: 'atk-csrf',
    name: '5. Cross-Site Request Forgery (CSRF)',
    category: 'OWASP A01:2021 — Forged User Actions',
    diagram: null,
    whyUrlCannotTest:
      'VAJRA passively checks your SameSite cookie flags, but full CSRF testing requires logging into an account and simulating forged form submissions from an external site.',
    whatIsIt:
      'CSRF tricks a logged-in user’s browser into performing an unwanted action on a trusted website without them realizing it—like changing their email address or transferring funds—simply by visiting another webpage or clicking a link.',
    whyItMakesWeak:
      'If a website relies solely on cookies to know who is logged in and doesn’t verify that the request genuinely came from its own webpage, any external site can submit a hidden form on the user’s behalf.',
    realLifeExample:
      'A user is logged into their online banking portal in one tab and opens a spam email link in another tab. A hidden auto-submitting form on the spam page silently sends a "change recovery email" request to the bank.',
    howToOvercome:
      'Set SameSite=Lax or SameSite=Strict on all session cookies, and include secret anti-CSRF tokens on state-changing forms and API requests.',
  },
  {
    id: 'atk-idor',
    name: '6. Broken Access Control & IDOR',
    category: 'OWASP A01:2021 — Access Control',
    diagram: null,
    whyUrlCannotTest:
      'Finding access control bugs requires logging in with two different user accounts and testing whether User A can read User B’s private records by changing IDs in the URL.',
    whatIsIt:
      'IDOR (Insecure Direct Object Reference) happens when a website uses predictable numbers in URLs—like "/invoice?id=1042"—and forgets to check whether the logged-in user actually owns invoice #1042. Changing the number to 1041 shows someone else’s private invoice.',
    whyItMakesWeak:
      'Even if a website uses HTTPS and strong passwords, broken access control lets any logged-in user view, edit, or delete other people’s private files, scan history, or admin settings.',
    realLifeExample:
      'A telecom portal allowed customers to download their monthly phone bill at "/bill/5001.pdf". A curious teenager noticed that changing "5001" to "5002" downloaded a stranger’s bill without needing permission.',
    howToOvercome:
      'On every backend API route, always verify on the server that the currently logged-in user owns the requested record (for example using database Row Level Security policies like Supabase RLS).',
  },
  {
    id: 'atk-phishing',
    name: '7. Phishing & Social Engineering',
    category: 'Human-Targeted Attacks',
    diagram: null,
    whyUrlCannotTest:
      'Phishing targets people through fake emails, lookalike domains (like "paypa1.com"), or deceptive phone calls rather than technical code inside your own server.',
    whatIsIt:
      'Instead of breaking through a website’s digital locks, attackers trick the human holding the keys. They send urgent fake emails ("Your account will be closed in 2 hours—click here to verify!") leading to a pixel-perfect clone of a real login page.',
    whyItMakesWeak:
      'Even the most secure website in the world cannot stop a user from willingly typing their password into a lookalike fake site.',
    realLifeExample:
      'Employees at major tech companies have been tricked by fake Slack or IT-support login pages sent over SMS, handing attackers valid employee credentials.',
    howToOvercome:
      'Use phishing-resistant sign-in methods (OAuth with Google/GitHub, Passkeys/2FA), train users to check the exact domain spelling in the address bar, and configure email security records (SPF, DKIM, DMARC) so scammers cannot spoof your domain email.',
  },
];
