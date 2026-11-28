import secrets
import httpx
import dns.resolver
from urllib.parse import urlparse
from typing import Tuple, Optional
from bs4 import BeautifulSoup
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.models.verification import DomainVerification
from app.config import settings

def extract_domain(input_val: str) -> str:
    """Extract bare domain/hostname from URL or string."""
    input_val = input_val.strip().lower()
    if not input_val.startswith(("http://", "https://")):
        input_val = f"https://{input_val}"
    parsed = urlparse(input_val)
    host = parsed.hostname or parsed.netloc.split(":")[0]
    return host

def is_local_domain(domain: str) -> bool:
    """Checks if domain is localhost or internal testing."""
    return domain in ["localhost", "127.0.0.1", "0.0.0.0", "::1"] or domain.endswith(".local") or domain.endswith(".test")

class VerificationService:
    @staticmethod
    async def get_or_create_challenge(db: AsyncSession, domain: str) -> DomainVerification:
        domain = extract_domain(domain)
        stmt = select(DomainVerification).where(DomainVerification.domain == domain)
        res = await db.execute(stmt)
        record = res.scalar_one_or_none()

        if not record:
            token = secrets.token_hex(16) # 32 chars
            record = DomainVerification(
                domain=domain,
                verification_token=token,
                is_verified=is_local_domain(domain), # Localhost auto-verified for developer ease
                verification_method="local_bypass" if is_local_domain(domain) else None
            )
            db.add(record)
            await db.commit()
            await db.refresh(record)

        return record

    @staticmethod
    async def check_meta_tag(domain: str, token: str) -> bool:
        # Check both HTTPS and HTTP, prioritizing HTTP for local/IP addresses
        urls = [f"http://{domain}", f"https://{domain}"] if (domain.startswith("127.") or "localhost" in domain or ":" in domain) else [f"https://{domain}", f"http://{domain}"]
        async with httpx.AsyncClient(
            follow_redirects=True,
            timeout=3.0,
            headers={"User-Agent": settings.USER_AGENT},
            verify=False
        ) as client:
            for url in urls:
                try:
                    res = await client.get(url)
                    if res.status_code == 200:
                        soup = BeautifulSoup(res.text, "html.parser")
                        meta = soup.find("meta", attrs={"name": "vajra-verification"})
                        if meta and meta.get("content", "").strip() == token:
                            return True
                except Exception:
                    continue
        return False

    @staticmethod
    async def check_well_known(domain: str, token: str) -> bool:
        urls = [
            f"http://{domain}/.well-known/vajra-challenge.txt",
            f"https://{domain}/.well-known/vajra-challenge.txt"
        ] if (domain.startswith("127.") or "localhost" in domain or ":" in domain) else [
            f"https://{domain}/.well-known/vajra-challenge.txt",
            f"http://{domain}/.well-known/vajra-challenge.txt"
        ]
        async with httpx.AsyncClient(
            follow_redirects=True,
            timeout=3.0,
            headers={"User-Agent": settings.USER_AGENT},
            verify=False
        ) as client:
            for url in urls:
                try:
                    res = await client.get(url)
                    if res.status_code == 200 and token in res.text.strip():
                        return True
                except Exception:
                    continue
        return False

    @staticmethod
    def check_dns_txt(domain: str, token: str) -> bool:
        record_names = [f"_vajra-challenge.{domain}", domain]
        expected_txt = f"vajra-verification={token}"
        for r_name in record_names:
            try:
                answers = dns.resolver.resolve(r_name, "TXT")
                for rdata in answers:
                    for txt_string in rdata.strings:
                        if txt_string.decode("utf-8", errors="ignore").strip() in [expected_txt, token]:
                            return True
            except Exception:
                continue
        return False

    @classmethod
    async def verify_domain(cls, db: AsyncSession, domain: str, method: str = "any") -> Tuple[bool, Optional[str]]:
        domain = extract_domain(domain)
        if is_local_domain(domain):
            return True, "local_bypass"

        stmt = select(DomainVerification).where(DomainVerification.domain == domain)
        res = await db.execute(stmt)
        record = res.scalar_one_or_none()

        if not record:
            return False, "Domain challenge not initiated yet."

        if record.is_verified:
            return True, record.verification_method

        token = record.verification_token
        verified = False
        used_method = None

        if method in ["meta_tag", "any"]:
            if await cls.check_meta_tag(domain, token):
                verified = True
                used_method = "meta_tag"

        if not verified and method in ["well_known", "any"]:
            if await cls.check_well_known(domain, token):
                verified = True
                used_method = "well_known"

        if not verified and method in ["dns_txt", "any"]:
            if cls.check_dns_txt(domain, token):
                verified = True
                used_method = "dns_txt"

        if verified:
            record.is_verified = True
            record.verification_method = used_method
            from datetime import datetime
            record.verified_at = datetime.utcnow()
            await db.commit()
            return True, used_method

        return False, None
