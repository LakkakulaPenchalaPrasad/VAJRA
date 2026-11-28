from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from app.database import get_db
from app.models.scan import Scan
from app.models.finding import Finding
from app.models.verification import DomainVerification
from app.schemas.scan import ScanRequest, ScanDetailResponse
from app.schemas.finding import VerifyFixRequest, VerifyFixResponse
from app.services.verification import extract_domain, is_local_domain
from app.services.scanner_orchestrator import ScannerOrchestrator
from app.services.ai_remediation import RemediationService
from app.services.fix_verifier import FixVerifierService

router = APIRouter(prefix="/api/scan", tags=["Scanning Engine & Verification"])

@router.post("", response_model=ScanDetailResponse)
async def start_security_scan(
    req: ScanRequest,
    db: AsyncSession = Depends(get_db)
):
    target_url = req.target_url.strip()
    if not target_url:
        raise HTTPException(status_code=400, detail="Target URL cannot be empty.")

    domain = extract_domain(target_url)

    # Enforce Domain Authorization / Safe Scanning Verification
    if not req.skip_verification_for_local and not is_local_domain(domain):
        stmt = select(DomainVerification).where(DomainVerification.domain == domain)
        res = await db.execute(stmt)
        record = res.scalar_one_or_none()

        if not record or not record.is_verified:
            raise HTTPException(
                status_code=403,
                detail=(
                    f"Domain '{domain}' has not been verified. "
                    "VAJRA enforces non-destructive, authorized security testing. "
                    "Please verify domain ownership first via Meta Tag, /.well-known/, or DNS TXT."
                )
            )

    # 1. Run non-destructive passive scanners
    findings_data, duration, score, counts = await ScannerOrchestrator.run_all_scanners(target_url)

    # 2. Persist Scan record
    scan_record = Scan(
        target_url=target_url,
        domain=domain,
        status="completed",
        duration_seconds=duration,
        score=score,
        critical_count=counts["critical"],
        high_count=counts["high"],
        medium_count=counts["medium"],
        low_count=counts["low"],
        info_count=counts["info"]
    )
    db.add(scan_record)
    await db.flush()

    # 3. Enrich each finding with AI explanation and remediation snippets
    for f in findings_data:
        ai_data = await RemediationService.enrich_finding_with_ai(f)
        
        finding = Finding(
            scan_id=scan_record.id,
            category=f.get("category", "general"),
            rule_id=f.get("rule_id", "custom-rule"),
            title=f.get("title", "Security Notice"),
            severity=f.get("severity", "info"),
            description=f.get("description", ""),
            evidence=f.get("evidence"),
            ai_explanation=ai_data.get("ai_explanation"),
            ai_impact=ai_data.get("ai_impact"),
            ai_remediation_guide=ai_data.get("ai_remediation_guide"),
            ai_remediation_snippets=ai_data.get("ai_remediation_snippets"),
            verification_status="unverified"
        )
        db.add(finding)

    await db.commit()
    await db.refresh(scan_record)

    # Reload with findings
    stmt = (
        select(Scan)
        .options(selectinload(Scan.findings))
        .where(Scan.id == scan_record.id)
    )
    result = await db.execute(stmt)
    full_scan = result.scalar_one()

    return full_scan

@router.get("/{scan_id}", response_model=ScanDetailResponse)
async def get_scan_details(
    scan_id: int,
    db: AsyncSession = Depends(get_db)
):
    stmt = (
        select(Scan)
        .options(selectinload(Scan.findings))
        .where(Scan.id == scan_id)
    )
    result = await db.execute(stmt)
    scan_record = result.scalar_one_or_none()

    if not scan_record:
        raise HTTPException(status_code=404, detail=f"Scan with ID {scan_id} not found.")

    return scan_record

@router.post("/verify-fix", response_model=VerifyFixResponse)
async def verify_finding_fix(
    req: VerifyFixRequest,
    db: AsyncSession = Depends(get_db)
):
    # Retrieve finding and parent scan
    stmt = (
        select(Finding)
        .options(selectinload(Finding.scan))
        .where(Finding.id == req.finding_id)
    )
    res = await db.execute(stmt)
    finding = res.scalar_one_or_none()

    if not finding:
        raise HTTPException(status_code=404, detail=f"Finding ID {req.finding_id} not found.")

    scan = finding.scan
    prev_status = finding.verification_status

    # Re-test specific finding against target
    is_fixed, message, current_evidence = await FixVerifierService.verify_single_finding(db, finding, scan)

    now = datetime.utcnow()
    new_status = "verified_fixed" if is_fixed else "still_present"
    finding.verification_status = new_status
    finding.verified_at = now

    # If newly fixed, adjust scan security score dynamically!
    if is_fixed and prev_status != "verified_fixed":
        severity = finding.severity.lower()
        if severity == "critical" and scan.critical_count > 0:
            scan.critical_count -= 1
            scan.score = min(100, scan.score + 25)
        elif severity == "high" and scan.high_count > 0:
            scan.high_count -= 1
            scan.score = min(100, scan.score + 15)
        elif severity == "medium" and scan.medium_count > 0:
            scan.medium_count -= 1
            scan.score = min(100, scan.score + 8)
        elif severity == "low" and scan.low_count > 0:
            scan.low_count -= 1
            scan.score = min(100, scan.score + 3)

    await db.commit()

    return VerifyFixResponse(
        finding_id=finding.id,
        rule_id=finding.rule_id,
        title=finding.title,
        previous_status=prev_status,
        new_status=new_status,
        message=message,
        timestamp=now,
        current_evidence=current_evidence
    )
