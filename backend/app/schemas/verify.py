from pydantic import BaseModel, HttpUrl
from typing import Optional
from datetime import datetime

class DomainVerificationRequest(BaseModel):
    domain_or_url: str

class DomainChallengeResponse(BaseModel):
    domain: str
    token: str
    meta_tag: str
    well_known_path: str
    well_known_content: str
    dns_txt_record: str
    dns_txt_name: str
    is_verified: bool

class VerifyDomainRequest(BaseModel):
    domain: str
    method: Optional[str] = "any" # "meta_tag", "well_known", "dns_txt", or "any"

class DomainStatusResponse(BaseModel):
    domain: str
    is_verified: bool
    verified_at: Optional[datetime] = None
    verification_method: Optional[str] = None
    message: str
