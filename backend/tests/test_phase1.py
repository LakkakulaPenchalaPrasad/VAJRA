import asyncio
import os
import sys
import threading
import time
from http.server import HTTPServer, BaseHTTPRequestHandler

# Ensure backend root is in sys.path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

# Point test suite to an isolated test database (never the shared one)
test_db_url = os.environ.get("TEST_DATABASE_URL") or "sqlite+aiosqlite:///./test_vajra_phase1.db"
os.environ["DATABASE_URL"] = test_db_url

from app.database import init_db, AsyncSessionLocal, engine
from app.services.verification import VerificationService
from app.services.scanner_orchestrator import ScannerOrchestrator
from app.scanners.headers_scanner import HeadersScanner
from app.scanners.cookies_scanner import CookiesScanner
from app.scanners.indicators import IndicatorsScanner

# Mock Vulnerable Target Server
class MockVulnerableHandler(BaseHTTPRequestHandler):
    verification_token = "vajra_test_token_12345"

    def do_GET(self):
        # 1. Meta tag challenge verification endpoint
        if self.path == "/":
            self.send_response(200)
            self.send_header("Content-Type", "text/html")
            # Deliberately insecure: Server banner with version, X-Powered-By leak
            self.send_header("Server", "Apache/2.4.41 (Ubuntu)")
            self.send_header("X-Powered-By", "PHP/7.4.3")
            # Insecure cookies: missing Secure, missing HttpOnly, missing SameSite
            self.send_header("Set-Cookie", "session_id=abc123xyz; Path=/")
            self.send_header("Set-Cookie", "user_prefs=dark_mode; SameSite=None") # Insecure SameSite=None without Secure
            # Deliberately missing HSTS, CSP, X-Frame-Options, X-Content-Type-Options
            self.end_headers()
            
            html_body = f"""
            <!DOCTYPE html>
            <html>
            <head>
                <meta name="vajra-verification" content="{self.verification_token}">
                <title>Vulnerable Mock Target</title>
            </head>
            <body>
                <h1>Vulnerable Application</h1>
                <script src="http://insecure-cdn.example.com/analytics.js"></script>
                <img src="http://insecure-cdn.example.com/logo.png" />
            </body>
            </html>
            """
            self.wfile.write(html_body.encode("utf-8"))

        elif self.path == "/.well-known/vajra-challenge.txt":
            self.send_response(200)
            self.send_header("Content-Type", "text/plain")
            self.end_headers()
            self.wfile.write(self.verification_token.encode("utf-8"))

        elif self.path == "/.well-known/security.txt":
            self.send_response(404)
            self.end_headers()
        else:
            self.send_response(404)
            self.end_headers()

    def log_message(self, format, *args):
        pass # Silence mock server stdout

def start_mock_server(port=8888):
    server = HTTPServer(("127.0.0.1", port), MockVulnerableHandler)
    t = threading.Thread(target=server.serve_forever, daemon=True)
    t.start()
    return server

async def run_phase1_validation():
    print("==================================================================")
    print("         VAJRA SECURITY SCANNER - PHASE 1 VALIDATION TEST        ")
    print(f"         Test Database: {test_db_url}                            ")
    print("==================================================================")

    # Start local mock server
    mock_port = 8888
    server = start_mock_server(mock_port)
    time.sleep(0.5)
    target_url = f"http://127.0.0.1:{mock_port}"

    print(f"\n[+] Local test target online at {target_url}")

    try:
        # 1. Database Init Test
        print("\n--- Step 1: Testing Async Database Initialization ---")
        await init_db()
        print("[PASS] Database schema initialized successfully.")

        # 2. Domain Authorization / Verification Tests
        print("\n--- Step 2: Testing Domain Authorization Engine ---")
        async with AsyncSessionLocal() as db:
            # Test A: Localhost auto-bypass
            is_ver, method = await VerificationService.verify_domain(db, "127.0.0.1")
            print(f"[PASS] 127.0.0.1 auto-verification: {is_ver} ({method})")
            assert is_ver is True

            # Test B: Meta tag challenge creation & verification
            challenge = await VerificationService.get_or_create_challenge(db, f"127.0.0.1:{mock_port}")
            # Inject the mock server's expected token
            MockVulnerableHandler.verification_token = challenge.verification_token

            meta_verified = await VerificationService.check_meta_tag(f"127.0.0.1:{mock_port}", challenge.verification_token)
            print(f"[PASS] HTML Meta Tag Verification: {meta_verified}")
            assert meta_verified is True

            # Test C: .well-known/vajra-challenge.txt check
            well_known_verified = await VerificationService.check_well_known(f"127.0.0.1:{mock_port}", challenge.verification_token)
            print(f"[PASS] /.well-known/ Verification: {well_known_verified}")
            assert well_known_verified is True

        # 3. Non-Destructive Scanners Execution
        print("\n--- Step 3: Testing Non-Destructive Scanner Modules ---")
        findings, duration, score, counts = await ScannerOrchestrator.run_all_scanners(target_url)

        print(f"[+] Scan completed in {duration}s")
        print(f"[+] Computed Health Score: {score}/100")
        print(f"[+] Findings Breakdown: {counts}")

        assert len(findings) > 0, "Scanner should discover misconfigurations on mock target"

        print("\n--- Step 4: Inspecting Detected Vulnerabilities & Raw Evidence ---")
        rule_ids = [f["rule_id"] for f in findings]
        
        # Assert key security rules were triggered
        assert "missing-hsts" in rule_ids, "Should detect missing HSTS header"
        assert "missing-csp" in rule_ids, "Should detect missing Content-Security-Policy"
        assert "missing-x-frame-options" in rule_ids, "Should detect missing X-Frame-Options"
        assert "missing-x-content-type-options" in rule_ids, "Should detect missing nosniff"
        assert any("cookie-missing-secure" in r for r in rule_ids), "Should detect insecure cookie"
        assert any("cookie-missing-httponly" in r for r in rule_ids), "Should detect missing HttpOnly"
        assert "server-banner-version-leak" in rule_ids, "Should detect server version leak"
        assert "x-powered-by-leak" in rule_ids, "Should detect X-Powered-By leak"

        for idx, f in enumerate(findings, 1):
            print(f"  {idx}. [{f['severity'].upper():<8}] {f['title']}")
            if f.get("evidence"):
                evidence_keys = list(f["evidence"].keys())[:3]
                print(f"     Evidence Keys: {evidence_keys}")

        print("\n==================================================================")
        print("  >>> ALL PHASE 1 CORE BACKEND & SCANNER CHECKS PASSED (100%) <<< ")
        print("==================================================================")
    finally:
        server.shutdown()
        await engine.dispose()
        # Clean up temporary test sqlite db file if used
        if "test_vajra_phase1.db" in test_db_url:
            for f in ["test_vajra_phase1.db", "test_vajra_phase1.db-wal", "test_vajra_phase1.db-shm"]:
                if os.path.exists(f):
                    try:
                        os.remove(f)
                    except Exception:
                        pass

if __name__ == "__main__":
    asyncio.run(run_phase1_validation())
