import asyncio
import os
import sys
import threading
import time
from http.server import HTTPServer, BaseHTTPRequestHandler

# Ensure backend root is in sys.path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

# Point test suite to an isolated test database (never the shared one)
test_db_url = os.environ.get("TEST_DATABASE_URL") or "sqlite+aiosqlite:///./test_vajra_phase2_3.db"
os.environ["DATABASE_URL"] = test_db_url

from app.database import init_db, AsyncSessionLocal, engine
from app.api.routes_scan import start_security_scan, verify_finding_fix
from app.api.routes_history import list_scan_history, delete_scan, purge_all_history
from app.schemas.scan import ScanRequest
from app.schemas.finding import VerifyFixRequest

# Dynamic Mock Server where headers can be toggled to simulate remediation
class DynamicMockHandler(BaseHTTPRequestHandler):
    hsts_enabled = False
    xfo_enabled = False

    def do_GET(self):
        self.send_response(200)
        self.send_header("Content-Type", "text/html")
        self.send_header("Server", "Apache/2.4.41")

        if self.hsts_enabled:
            self.send_header("Strict-Transport-Security", "max-age=31536000; includeSubDomains; preload")

        if self.xfo_enabled:
            self.send_header("X-Frame-Options", "DENY")

        self.end_headers()
        self.wfile.write(b"<html><body><h1>Test Target</h1></body></html>")

    def log_message(self, format, *args):
        pass

def start_dynamic_mock(port=8899):
    server = HTTPServer(("127.0.0.1", port), DynamicMockHandler)
    t = threading.Thread(target=server.serve_forever, daemon=True)
    t.start()
    return server

async def run_phase2_3_validation():
    print("==================================================================")
    print("       VAJRA SECURITY SCANNER - PHASES 2 & 3 VALIDATION TEST     ")
    print(f"       Test Database: {test_db_url}                              ")
    print("==================================================================")

    mock_port = 8899
    server = start_dynamic_mock(mock_port)
    time.sleep(0.5)
    target_url = f"http://127.0.0.1:{mock_port}"

    try:
        await init_db()

        # 1. Run Scan and verify AI enrichment (Phase 2)
        print("\n--- Step 1: Initiating Security Scan with AI Remediation ---")
        async with AsyncSessionLocal() as db:
            scan_req = ScanRequest(target_url=target_url, skip_verification_for_local=True)
            scan_result = await start_security_scan(scan_req, db)

            print(f"[+] Scan ID {scan_result.id} completed. Initial Score: {scan_result.score}/100")
            print(f"[+] Findings discovered: {len(scan_result.findings)}")
            assert len(scan_result.findings) > 0

            # Verify AI Explanation and Snippets for findings
            hsts_finding = next((f for f in scan_result.findings if f.rule_id == "missing-hsts"), None)
            assert hsts_finding is not None, "Should have missing-hsts finding"
            assert hsts_finding.ai_explanation is not None, "AI explanation must be present"
            assert hsts_finding.ai_impact is not None, "AI impact analysis must be present"
            assert hsts_finding.ai_remediation_guide is not None, "AI remediation guide must be present"
            assert hsts_finding.ai_remediation_snippets is not None, "AI snippets must be present"
            assert "Nginx" in hsts_finding.ai_remediation_snippets, "Should include Nginx snippet"

            print("\n[PASS] Phase 2 AI Enrichment Verified:")
            print(f"  Finding: {hsts_finding.title}")
            print(f"  AI Explanation: {hsts_finding.ai_explanation[:120]}...")
            print(f"  AI Impact: {hsts_finding.ai_impact[:120]}...")
            print(f"  Snippets generated for: {list(hsts_finding.ai_remediation_snippets.keys())}")

            # 2. Test Re-Scan & Verification ("Verify Fix") (Phase 3)
            print("\n--- Step 2: Testing 'Verify Fix' Engine ---")
            
            # Test 2A: Re-verify while still unfixed -> expect 'still_present'
            vf_req = VerifyFixRequest(finding_id=hsts_finding.id)
            verify_res_1 = await verify_finding_fix(vf_req, db)
            print(f"[+] Verify Fix (Unfixed state): {verify_res_1.new_status} - {verify_res_1.message}")
            assert verify_res_1.new_status == "still_present"

            # Test 2B: Apply fix to server and re-verify -> expect 'verified_fixed'
            print("[+] Applying remediation fix to target server (enabling HSTS)...")
            DynamicMockHandler.hsts_enabled = True

            verify_res_2 = await verify_finding_fix(vf_req, db)
            print(f"[+] Verify Fix (Remediated state): {verify_res_2.new_status} - {verify_res_2.message}")
            assert verify_res_2.new_status == "verified_fixed"
            print("[PASS] Re-scan successfully detected remediation and marked status 'verified_fixed'!")

            # 3. Test Scan History & Privacy Data Control
            print("\n--- Step 3: Testing Scan History & Privacy Data Control ---")
            history = await list_scan_history(db)
            print(f"[+] Current stored scans: {len(history)}")
            assert len(history) >= 1

            # Test 1-click single scan deletion
            del_res = await delete_scan(scan_result.id, db)
            print(f"[+] Delete single scan: {del_res['message']}")

            # Test 1-click purge all
            purge_res = await purge_all_history(db)
            print(f"[+] Purge all scans: {purge_res['message']}")

            history_after = await list_scan_history(db)
            print(f"[+] Stored scans after purge: {len(history_after)}")
            assert len(history_after) == 0
            print("[PASS] Privacy and Data Control verified (records completely purged).")

        print("\n==================================================================")
        print(" >>> ALL PHASE 2 & PHASE 3 TESTS COMPLETED AND PASSED (100%) <<< ")
        print("==================================================================")
    finally:
        server.shutdown()
        await engine.dispose()
        # Clean up temporary test sqlite db file if used
        if "test_vajra_phase2_3.db" in test_db_url:
            for f in ["test_vajra_phase2_3.db", "test_vajra_phase2_3.db-wal", "test_vajra_phase2_3.db-shm"]:
                if os.path.exists(f):
                    try:
                        os.remove(f)
                    except Exception:
                        pass

if __name__ == "__main__":
    asyncio.run(run_phase2_3_validation())
