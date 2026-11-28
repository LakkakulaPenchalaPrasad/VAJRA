from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.schemas.verify import (
    DomainVerificationRequest,
    DomainChallengeResponse,
    VerifyDomainRequest,
    DomainStatusResponse
)
from app.services.verification import VerificationService, extract_domain, is_local_domain
from sqlalchemy import select
from app.models.verification import DomainVerification

router = APIRouter(prefix="/api/verify", tags=["Domain Verification"])

@router.post("/challenge", response_model=DomainChallengeResponse)
async def create_or_get_challenge(
    req: DomainVerificationRequest,
    db: AsyncSession = Depends(get_db)
):
    domain = extract_domain(req.domain_or_url)
    if not domain:
        raise HTTPException(status_code=400, detail="Invalid domain or URL format.")

    record = await VerificationService.get_or_create_challenge(db, domain)

    token = record.verification_token
    return DomainChallengeResponse(
        domain=domain,
        token=token,
        meta_tag=f'<meta name="vajra-verification" content="{token}">',
        well_known_path=f"https://{domain}/.well-known/vajra-challenge.txt",
        well_known_content=token,
        dns_txt_name=f"_vajra-challenge.{domain}",
        dns_txt_record=f"vajra-verification={token}",
        is_verified=record.is_verified
    )

@router.post("/check", response_model=DomainStatusResponse)
async def check_domain_ownership(
    req: VerifyDomainRequest,
    db: AsyncSession = Depends(get_db)
):
    domain = extract_domain(req.domain)
    is_verified, method_or_err = await VerificationService.verify_domain(db, domain, req.method or "any")

    if is_verified:
        return DomainStatusResponse(
            domain=domain,
            is_verified=True,
            verification_method=method_or_err,
            message=f"Ownership of {domain} verified successfully via {method_or_err}."
        )
    else:
        return DomainStatusResponse(
            domain=domain,
            is_verified=False,
            verification_method=None,
            message=(
                f"Verification failed for {domain}. Could not detect the expected challenge via "
                f"{req.method}. Ensure your meta tag, /.well-known/ file, or DNS TXT record is deployed and accessible."
            )
        )

@router.get("/status/{domain}", response_model=DomainStatusResponse)
async def get_domain_status(
    domain: str,
    db: AsyncSession = Depends(get_db)
):
    domain = extract_domain(domain)
    if is_local_domain(domain):
        return DomainStatusResponse(
            domain=domain,
            is_verified=True,
            verification_method="local_bypass",
            message="Local development domains are automatically authorized."
        )

    stmt = select(DomainVerification).where(DomainVerification.domain == domain)
    res = await db.execute(stmt)
    record = res.scalar_one_or_none()

    if not record or not record.is_verified:
        return DomainStatusResponse(
            domain=domain,
            is_verified=False,
            verification_method=None,
            message=f"Domain {domain} is not verified. Please complete ownership challenge."
        )

    return DomainStatusResponse(
        domain=domain,
        is_verified=True,
        verified_at=record.verified_at,
        verification_method=record.verification_method,
        message=f"Domain {domain} is verified."
    )
