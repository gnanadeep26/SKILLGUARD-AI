"""Database configuration for local SQLite and hosted PostgreSQL (Supabase)."""

import os
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from backend.models import Base

def _database_url() -> str:
    """Read the database URL from the environment, defaulting to local SQLite."""
    url = os.getenv("DATABASE_URL", "sqlite:///./skillguard.db").strip()
    if url.startswith("postgres://"):
        url = "postgresql://" + url[len("postgres://"):]
    if url.startswith("postgresql://"):
        url = "postgresql+psycopg://" + url[len("postgresql://"):]
    return url

DATABASE_URL = _database_url()
_connect_args = {"check_same_thread": False} if DATABASE_URL.startswith("sqlite") else {}

engine = create_engine(
    DATABASE_URL,
    connect_args=_connect_args,
    pool_pre_ping=True,
    echo=os.getenv("SQL_ECHO", "false").lower() == "true",
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def get_db():
    """Yield a database session and always close it."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def init_db():
    """Create database tables from the SQLAlchemy models."""
    Base.metadata.create_all(bind=engine)


def create_sample_data():
    """Intentionally do not create default users or insecure demo credentials."""
    return None
