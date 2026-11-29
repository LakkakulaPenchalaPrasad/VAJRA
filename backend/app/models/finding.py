from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, Text, Boolean, DateTime, ForeignKey, JSON
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import relationship
from app.database import Base

class Finding(Base):
    __tablename__ = "findings"

    id = Column(Integer, primary_key=True, index=True)
    scan_id = Column(Integer, ForeignKey("scans.id", ondelete="CASCADE"), nullable=False, index=True)
    
    # Identification
    category = Column(String(100), nullable=False) # "tls", "headers", "cookies", "indicators"
    rule_id = Column(String(100), nullable=False, index=True) # e.g. "missing-hsts", "insecure-cookie-httponly"
    title = Column(String(255), nullable=False)
    severity = Column(String(50), nullable=False) # "critical", "high", "medium", "low", "info"
    description = Column(Text, nullable=False)
    
    # Concrete Evidence (generic JSON for SQLite with JSONB variant on PostgreSQL)
    evidence = Column(JSON().with_variant(JSONB, "postgresql"), nullable=True)
    
    # AI Explanation & Fix Guidance
    ai_explanation = Column(Text, nullable=True)
    ai_impact = Column(Text, nullable=True)
    ai_remediation_guide = Column(Text, nullable=True)
    ai_remediation_snippets = Column(JSON().with_variant(JSONB, "postgresql"), nullable=True)
    
    # Re-scan & Verification Status
    verification_status = Column(String(50), default="unverified") # "unverified", "verified_fixed", "still_present"
    verified_at = Column(DateTime(timezone=True), nullable=True)
    
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))

    scan = relationship("Scan", back_populates="findings")
