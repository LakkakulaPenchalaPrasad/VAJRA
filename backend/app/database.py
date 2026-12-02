import os
import asyncio
import logging
from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine, async_sessionmaker
from sqlalchemy.orm import declarative_base
from app.config import settings

logger = logging.getLogger(__name__)

# Normalize DATABASE_URL so standard postgresql:// URIs always use asyncpg
db_url = settings.DATABASE_URL.strip()
if db_url.startswith("postgres://"):
    db_url = "postgresql+asyncpg://" + db_url[len("postgres://"):]
elif db_url.startswith("postgresql://"):
    db_url = "postgresql+asyncpg://" + db_url[len("postgresql://"):]
if "asyncpg" in db_url and "sslmode=require" in db_url:
    db_url = db_url.replace("sslmode=require", "ssl=require")

is_sqlite = "sqlite" in db_url

if is_sqlite:
    engine = create_async_engine(
        db_url,
        echo=False,
        connect_args={"check_same_thread": False}
    )
else:
    engine = create_async_engine(
        db_url,
        echo=False,
        pool_size=5,
        max_overflow=10,
        pool_pre_ping=True
    )

AsyncSessionLocal = async_sessionmaker(
    bind=engine,
    class_=AsyncSession,
    expire_on_commit=False,
    autoflush=False
)

Base = declarative_base()

async def get_db():
    async with AsyncSessionLocal() as session:
        try:
            yield session
        finally:
            await session.close()

def _run_alembic_upgrade():
    from alembic.config import Config
    from alembic import command
    backend_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    alembic_ini_path = os.path.join(backend_dir, "alembic.ini")
    
    if os.path.exists(alembic_ini_path):
        alembic_cfg = Config(alembic_ini_path)
        # Ensure database URL in config matches current normalized URL
        alembic_cfg.set_main_option("sqlalchemy.url", db_url)
        command.upgrade(alembic_cfg, "head")
        return True
    return False

async def init_db():
    """Run migrations via Alembic at startup, falling back to metadata create_all if necessary."""
    try:
        upgraded = await asyncio.to_thread(_run_alembic_upgrade)
        if not upgraded:
            async with engine.begin() as conn:
                await conn.run_sync(Base.metadata.create_all)
    except Exception as e:
        logger.warning(f"Alembic upgrade encountered an issue ({str(e)}), ensuring tables via Base.metadata.create_all")
        async with engine.begin() as conn:
            await conn.run_sync(Base.metadata.create_all)
