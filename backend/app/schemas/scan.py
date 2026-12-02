from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime
from app.schemas.finding import FindingResponse

class ScanRequest(BaseModel):
    target_url: str
    skip_verification_for_local: Optional[bool] = False # Allows localhost/127.0.0.1 testing directly

class ScanSummary(BaseModel):
    id: int
    target_url: str
    domain: str
    status: str
    duration_seconds: float
    score: int
    critical_count: int
    high_count: int
    medium_count: int
    low_count: int
    info_count: int
    is_deleted: bool = False
    deleted_at: Optional[datetime] = None
    created_at: datetime

    class Config:
        from_attributes = True

class ScanDetailResponse(ScanSummary):
    findings: List[FindingResponse] = []

    class Config:
        from_attributes = True
