from pydantic import BaseModel
from typing import Optional, Dict, Any, List
from datetime import datetime

class EvidenceItem(BaseModel):
    raw_header: Optional[str] = None
    raw_value: Optional[str] = None
    details: Optional[Dict[str, Any]] = None

class FindingBase(BaseModel):
    category: str
    rule_id: str
    title: str
    severity: str # "critical", "high", "medium", "low", "info"
    description: str
    evidence: Optional[Dict[str, Any]] = None

class FindingCreate(FindingBase):
    pass

class FindingResponse(FindingBase):
    id: int
    scan_id: int
    ai_explanation: Optional[str] = None
    ai_impact: Optional[str] = None
    ai_remediation_guide: Optional[str] = None
    ai_remediation_snippets: Optional[Dict[str, str]] = None
    verification_status: str
    verified_at: Optional[datetime] = None
    created_at: datetime

    class Config:
        from_attributes = True

class VerifyFixRequest(BaseModel):
    finding_id: int

class VerifyFixResponse(BaseModel):
    finding_id: int
    rule_id: str
    title: str
    previous_status: str
    new_status: str # "verified_fixed", "still_present"
    message: str
    timestamp: datetime
    current_evidence: Optional[Dict[str, Any]] = None
