from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException
from typing import List
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, update
from app.database import get_db
from app.models.scan import Scan
from app.schemas.scan import ScanSummary

router = APIRouter(prefix="/api/history", tags=["Scan History & Privacy Data Control"])

@router.get("", response_model=List[ScanSummary])
async def list_scan_history(
    db: AsyncSession = Depends(get_db)
):
    stmt = (
        select(Scan)
        .where(Scan.is_deleted == False)
        .order_by(Scan.created_at.desc())
    )
    res = await db.execute(stmt)
    scans = res.scalars().all()
    return scans

@router.get("/admin/audit", response_model=List[ScanSummary])
async def list_all_scans_for_admin(
    db: AsyncSession = Depends(get_db)
):
    """Admin audit endpoint: includes soft-deleted scans for violation review and retrieval."""
    stmt = select(Scan).order_by(Scan.created_at.desc())
    res = await db.execute(stmt)
    return res.scalars().all()

@router.post("/{scan_id}/restore")
async def restore_deleted_scan(
    scan_id: int,
    db: AsyncSession = Depends(get_db)
):
    """Admin restore endpoint: recovers a soft-deleted scan back into active history."""
    stmt = select(Scan).where(Scan.id == scan_id)
    res = await db.execute(stmt)
    scan_record = res.scalar_one_or_none()

    if not scan_record:
        raise HTTPException(status_code=404, detail="Scan record not found.")

    scan_record.is_deleted = False
    scan_record.deleted_at = None
    await db.commit()
    return {"message": f"Scan record {scan_id} has been restored."}

@router.delete("/{scan_id}")
async def delete_scan(
    scan_id: int,
    db: AsyncSession = Depends(get_db)
):
    stmt = select(Scan).where(Scan.id == scan_id)
    res = await db.execute(stmt)
    scan_record = res.scalar_one_or_none()

    if not scan_record:
        raise HTTPException(status_code=404, detail="Scan record not found.")

    scan_record.is_deleted = True
    scan_record.deleted_at = datetime.now(timezone.utc)
    await db.commit()

    return {
        "message": (
            f"Scan record {scan_id} has been removed from your history "
            "and flagged as deleted for audit retention."
        )
    }

@router.delete("")
async def purge_all_history(
    db: AsyncSession = Depends(get_db)
):
    now = datetime.now(timezone.utc)
    await db.execute(
        update(Scan)
        .where(Scan.is_deleted == False)
        .values(is_deleted=True, deleted_at=now)
    )
    await db.commit()
    return {
        "message": (
            "All scan records have been removed from your history "
            "and flagged as deleted for audit retention."
        )
    }
