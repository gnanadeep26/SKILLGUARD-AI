"""
Database setup and migration for SKILLGUARD AI.

SQLite local development, PostgreSQL production (Supabase).
"""

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, DeclarativeBase

# Database configuration
# SQLite for local development
SQLITE_DATABASE_URL = "sqlite:///./skillguard.db"

# PostgreSQL for production (Supabase)
# POSTGRES_DATABASE_URL = "postgresql://postgres:password@db.your-project.supabase.io:5432/postgres"

# Create engine
engine = create_engine(
    SQLITE_DATABASE_URL,
    connect_args={"check_same_thread": False},
    echo=False,  # Set to True for SQL debugging
)

# Create session local
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def get_db():
    """Dependency to get database session."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def init_db():
    """Initialize database (create all tables)."""
    Base = __import__("backend.models", fromlist=["Base"]).Base
    Base.metadata.create_all(bind=engine)


def create_sample_data():
    """Create sample data for demonstration purposes."""
    from models import User, TrainingCentre, Course
    
    db = SessionLocal()
    
    # Check if data already exists
    if db.query(User).first():
        db.close()
        return
    
    # Create admin user
    admin = User(
        email="admin@skillguard.ai",
        full_name="System Administrator",
        hashed_password="$2b$12$LQv3c1Yw." + "a" * 50,  # placeholder
        is_active=True,
        is_superuser=True,
        is_verified=True,
        role="admin"
    )
    db.add(admin)
    
    # Create demo user
    monitor = User(
        email="monitor@skillguard.ai",
        full_name="Demo Monitor",
        hashed_password="$2b$12$LQv3c1Yw." + "b" * 50,  # placeholder
        is_active=True,
        is_superuser=False,
        is_verified=True,
        role="monitor"
    )
    db.add(monitor)
    
    # Create training centre
    centre = TrainingCentre(
        name="Government Industrial Training Centre",
        code="GITC-001",
        description="Government-funded training centre for industrial skills",
        address="123 Technical Education Road",
        city="Techcity",
        state="TechState",
        postal_code "12345",
        country="India",
        phone="+91-1234567890",
        email "info@gitc.example.com",
        is_active=True,
        is_verified=True,
        owner_id=admin.id
    )
    db.add(centre)
    
    db.commit()
    db.close()