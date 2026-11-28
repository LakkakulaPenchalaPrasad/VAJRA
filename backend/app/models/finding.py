from datetime import datetime
from sqlalchemy import Column, Integer, String, Text, Boolean, DateTime, ForeignKey, JSON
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
    
    # Concrete Evidence
    evidence = Column(JSON, nullable=True) # e.g. {"header": "Strict-Transport-Security", "observed_value": None, ...}
    
    # AI Explanation & Fix Guidance
    ai_explanation = Column(Text, nullable=True)
    ai_impact = Column(Text, nullable=True)
    ai_remediation_guide = Column(Text, nullable=True)
    ai_remediation_snippets = Column(JSON, nullable=True) # {"nginx": "...", "apache": "...", "express": "..."}
    
    # Re-scan & Verification Status
    verification_status = Column(String(50), default="unverified") # "unverified", "verified_fixed", "still_present"
    verified_at = Column(DateTime, nullable=True)
    
    created_at = Column(DateTime, default=datetime.utcnow)

    scan = relationship("Scan", back_populates="findings")
