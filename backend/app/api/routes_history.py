from fastapi import APIRouter, Depends, HTTPException
from typing import List
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, delete
from app.database import get_db
from app.models.scan import Scan
from app.schemas.scan import ScanSummary

router = APIRouter(prefix="/api/history", tags=["Scan History & Privacy Data Control"])

@router.get("", response_model=List[ScanSummary])
async def list_scan_history(
    db: AsyncSession = Depends(get_db)
):
    stmt = select(Scan).order_by(Scan.created_at.desc())
    res = await db.execute(stmt)
    scans = res.scalars().all()
    return scans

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

    await db.delete(scan_record)
    await db.commit()

    return {"message": f"Scan record {scan_id} and all associated findings have been permanently deleted."}

@router.delete("")
async def purge_all_history(
    db: AsyncSession = Depends(get_db)
):
    await db.execute(delete(Scan))
    await db.commit()
    return {"message": "All scan records and findings have been permanently deleted from storage."}
