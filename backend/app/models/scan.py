from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, DateTime, Float, Boolean
from sqlalchemy.orm import relationship
from app.database import Base

class Scan(Base):
    __tablename__ = "scans"

    id = Column(Integer, primary_key=True, index=True)
    target_url = Column(String(500), nullable=False, index=True)
    domain = Column(String(255), nullable=False, index=True)
    status = Column(String(50), default="completed") # "running", "completed", "failed"
    duration_seconds = Column(Float, default=0.0)
    score = Column(Integer, default=100) # Security health score 0 - 100
    
    # Counts by severity
    critical_count = Column(Integer, default=0)
    high_count = Column(Integer, default=0)
    medium_count = Column(Integer, default=0)
    low_count = Column(Integer, default=0)
    info_count = Column(Integer, default=0)

    # Soft-delete audit flags (retained for admin review if violations occur)
    is_deleted = Column(Boolean, default=False, nullable=False, index=True)
    deleted_at = Column(DateTime(timezone=True), nullable=True)

    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), index=True)

    findings = relationship("Finding", back_populates="scan", cascade="all, delete-orphan", passive_deletes=True)
