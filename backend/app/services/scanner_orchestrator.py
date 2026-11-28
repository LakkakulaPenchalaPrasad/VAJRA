import asyncio
import time
from typing import List, Dict, Any, Tuple
from urllib.parse import urlparse
from app.scanners.tls_scanner import TLSScanner
from app.scanners.headers_scanner import HeadersScanner
from app.scanners.cookies_scanner import CookiesScanner
from app.scanners.indicators import IndicatorsScanner

class ScannerOrchestrator:
    @staticmethod
    def normalize_target_url(target: str) -> str:
        target = target.strip()
        if not target.startswith(("http://", "https://")):
            target = f"https://{target}"
        return target

    @classmethod
    async def run_all_scanners(cls, target_url: str) -> Tuple[List[Dict[str, Any]], float, int, Dict[str, int]]:
        target_url = cls.normalize_target_url(target_url)
        start_time = time.time()

        # Instantiate all 4 non-destructive safe scanners
        tls_scan = TLSScanner(target_url)
        headers_scan = HeadersScanner(target_url)
        cookies_scan = CookiesScanner(target_url)
        indicators_scan = IndicatorsScanner(target_url)

        # Run concurrently
        results = await asyncio.gather(
            tls_scan.scan(),
            headers_scan.scan(),
            cookies_scan.scan(),
            indicators_scan.scan(),
            return_exceptions=True
        )

        all_findings: List[Dict[str, Any]] = []
        for res in results:
            if isinstance(res, list):
                all_findings.extend(res)
            elif isinstance(res, Exception):
                all_findings.append({
                    "category": "system",
                    "rule_id": "scanner-internal-error",
                    "title": "Scanner Component Notice",
                    "severity": "info",
                    "description": f"A scanner module reported: {str(res)}",
                    "evidence": {"error": str(res)}
                })

        duration = round(time.time() - start_time, 2)

        # Compute severity counts
        counts = {
            "critical": 0,
            "high": 0,
            "medium": 0,
            "low": 0,
            "info": 0
        }
        for f in all_findings:
            sev = f.get("severity", "info").lower()
            if sev in counts:
                counts[sev] += 1

        # Calculate Security Health Score: 100 base score
        # Deductions: Critical: -25, High: -15, Medium: -8, Low: -3, Info: 0
        penalty = (counts["critical"] * 25) + (counts["high"] * 15) + (counts["medium"] * 8) + (counts["low"] * 3)
        score = max(0, min(100, 100 - penalty))

        return all_findings, duration, score, counts
