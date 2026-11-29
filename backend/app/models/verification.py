from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, Boolean, DateTime
from app.database import Base

class DomainVerification(Base):
    __tablename__ = "domain_verifications"

    id = Column(Integer, primary_key=True, index=True)
    domain = Column(String(255), unique=True, index=True, nullable=False)
    verification_token = Column(String(64), nullable=False)
    is_verified = Column(Boolean, default=False)
    verified_at = Column(DateTime(timezone=True), nullable=True)
    verification_method = Column(String(50), nullable=True) # "meta_tag", "well_known", "dns_txt"
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
