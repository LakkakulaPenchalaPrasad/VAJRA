"""
One-time database migration script: SQLite (vajra.db) -> PostgreSQL
Copies existing domain verifications, scans, and findings while preserving
primary keys and foreign key relationships.

Usage:
    python scripts/migrate_sqlite_to_postgres.py [sqlite_path] [postgres_url]

Defaults:
    sqlite_path: backend/vajra.db (or ./vajra.db)
    postgres_url: Read from DATABASE_URL env var or app.config.settings.DATABASE_URL
"""

import asyncio
import os
import sys
from datetime import datetime

# Add root and backend to sys.path
root_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
backend_dir = os.path.join(root_dir, "backend")
sys.path.insert(0, root_dir)
sys.path.insert(0, backend_dir)

from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker, AsyncSession
from sqlalchemy import select, text
from app.config import settings
from app.models.verification import DomainVerification
from app.models.scan import Scan
from app.models.finding import Finding
from app.database import Base

async def migrate(sqlite_path: str, postgres_url: str):
    print("=" * 65)
    print("      VAJRA DATABASE MIGRATION: SQLite -> PostgreSQL")
    print("=" * 65)

    if not os.path.isabs(sqlite_path):
        sqlite_path = os.path.abspath(sqlite_path)

    if not os.path.exists(sqlite_path):
        print(f"[-] Source SQLite database not found at: {sqlite_path}")
        print("    If you don't have an existing vajra.db file, no migration is needed.")
        return

    sqlite_url = f"sqlite+aiosqlite:///{sqlite_path}"
    print(f"[+] Source SQLite:     {sqlite_url}")
    print(f"[+] Target PostgreSQL: {postgres_url.split('@')[-1] if '@' in postgres_url else postgres_url}")

    # Create engines
    sqlite_engine = create_async_engine(sqlite_url, connect_args={"check_same_thread": False})
    postgres_engine = create_async_engine(postgres_url, pool_pre_ping=True)

    SqliteSession = async_sessionmaker(sqlite_engine, expire_on_commit=False, class_=AsyncSession)
    PostgresSession = async_sessionmaker(postgres_engine, expire_on_commit=False, class_=AsyncSession)

    try:
        # Ensure tables exist in target PostgreSQL
        print("\n[*] Initializing target PostgreSQL tables...")
        async with postgres_engine.begin() as conn:
            await conn.run_sync(Base.metadata.create_all)
        print("[+] PostgreSQL tables initialized.")

        async with SqliteSession() as src_session, PostgresSession() as dst_session:
            # 1. Migrate Domain Verifications
            print("\n[*] Fetching domain verifications from SQLite...")
            res = await src_session.execute(select(DomainVerification))
            verifications = res.scalars().all()
            print(f"    Found {len(verifications)} verification records.")

            for v in verifications:
                existing = await dst_session.get(DomainVerification, v.id)
                if not existing:
                    new_v = DomainVerification(
                        id=v.id,
                        domain=v.domain,
                        verification_token=v.verification_token,
                        is_verified=v.is_verified,
                        verified_at=v.verified_at,
                        verification_method=v.verification_method,
                        created_at=v.created_at or datetime.utcnow()
                    )
                    dst_session.add(new_v)
            await dst_session.commit()
            print(f"[+] Migrated {len(verifications)} domain verifications.")

            # 2. Migrate Scans
            print("\n[*] Fetching scans from SQLite...")
            res = await src_session.execute(select(Scan))
            scans = res.scalars().all()
            print(f"    Found {len(scans)} scan records.")

            for s in scans:
                existing = await dst_session.get(Scan, s.id)
                if not existing:
                    new_s = Scan(
                        id=s.id,
                        target_url=s.target_url,
                        domain=s.domain,
                        status=s.status,
                        duration_seconds=s.duration_seconds,
                        score=s.score,
                        critical_count=s.critical_count,
                        high_count=s.high_count,
                        medium_count=s.medium_count,
                        low_count=s.low_count,
                        info_count=s.info_count,
                        created_at=s.created_at or datetime.utcnow()
                    )
                    dst_session.add(new_s)
            await dst_session.commit()
            print(f"[+] Migrated {len(scans)} scans.")

            # 3. Migrate Findings
            print("\n[*] Fetching findings from SQLite...")
            res = await src_session.execute(select(Finding))
            findings = res.scalars().all()
            print(f"    Found {len(findings)} findings.")

            for f in findings:
                existing = await dst_session.get(Finding, f.id)
                if not existing:
                    new_f = Finding(
                        id=f.id,
                        scan_id=f.scan_id,
                        category=f.category,
                        rule_id=f.rule_id,
                        title=f.title,
                        severity=f.severity,
                        description=f.description,
                        evidence=f.evidence,
                        ai_explanation=f.ai_explanation,
                        ai_impact=f.ai_impact,
                        ai_remediation_guide=f.ai_remediation_guide,
                        ai_remediation_snippets=f.ai_remediation_snippets,
                        verification_status=f.verification_status,
                        verified_at=f.verified_at,
                        created_at=f.created_at or datetime.utcnow()
                    )
                    dst_session.add(new_f)
            await dst_session.commit()
            print(f"[+] Migrated {len(findings)} findings.")

            # 4. Synchronize auto-increment serial sequences in PostgreSQL
            if "postgresql" in postgres_url:
                print("\n[*] Updating PostgreSQL sequence counters...")
                async with postgres_engine.begin() as conn:
                    for table_name in ["scans", "findings", "domain_verifications"]:
                        try:
                            await conn.execute(
                                text(f"SELECT setval(pg_get_serial_sequence('{table_name}', 'id'), COALESCE((SELECT MAX(id) FROM {table_name}), 1));")
                            )
                        except Exception as seq_err:
                            print(f"    Notice: sequence adjustment for {table_name}: {seq_err}")
                print("[+] PostgreSQL sequences updated.")

        print("\n" + "=" * 65)
        print("  >>> MIGRATION COMPLETED SUCCESSFULLY! <<<")
        print("=" * 65)

    finally:
        await sqlite_engine.dispose()
        await postgres_engine.dispose()

def main():
    # 1. Determine SQLite path
    sqlite_path = sys.argv[1] if len(sys.argv) > 1 else None
    if not sqlite_path:
        candidates = [
            os.path.join(backend_dir, "vajra.db"),
            os.path.join(root_dir, "vajra.db"),
            "vajra.db"
        ]
        for c in candidates:
            if os.path.exists(c):
                sqlite_path = c
                break
        if not sqlite_path:
            sqlite_path = os.path.join(backend_dir, "vajra.db")

    # 2. Determine target PostgreSQL URL
    postgres_url = sys.argv[2] if len(sys.argv) > 2 else os.environ.get("DATABASE_URL")
    if not postgres_url or "sqlite" in postgres_url:
        postgres_url = settings.DATABASE_URL
    if "sqlite" in postgres_url:
        postgres_url = "postgresql+asyncpg://postgres:postgres@localhost:5432/vajra"

    asyncio.run(migrate(sqlite_path, postgres_url))

if __name__ == "__main__":
    main()
