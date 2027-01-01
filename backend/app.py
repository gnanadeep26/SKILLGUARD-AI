"""
Main FastAPI application entry point for SKILLGUARD AI.

Contains all API routes and integrates all modules.
"""

import os
import base64
import hashlib
import hmac
import json
import time

from fastapi import FastAPI, Depends, HTTPException, UploadFile, File, Form, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List, Optional

from backend.models import Base, User, TrainingCentre, Course, AttendanceRecord, \
    InfrastructureItem, DetectionResult, MonitoringSession, Alert, \
    InspectionRecord, AuditLog, UploadedVideo
from backend.database import engine, get_db, init_db, create_sample_data
from backend.ai.detector import PersonDetector, FrameExtractor, AttendanceCalculator
from backend.ai.pipeline import VideoProcessingPipeline

# Initialize FastAPI
app = FastAPI(
    title="SKILLGUARD AI API",
    description="AI-Based Real-Time Monitoring of Training Centres for Attendance and Infrastructure Compliance",
    version="1.0.0"
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[origin.strip() for origin in os.getenv("CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173").split(",") if origin.strip()],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Authentication tokens use a compact HMAC-SHA256 signed payload.
bearer_scheme = HTTPBearer(auto_error=False)
JWT_SECRET = os.getenv("SECRET_KEY_JWT") or os.getenv("SECRET_KEY") or "local-development-only-change-this-secret"

def create_access_token(user_id: int) -> str:
    header = base64.urlsafe_b64encode(json.dumps({"alg":"HS256","typ":"JWT"}).encode()).decode().rstrip("=")
    payload = base64.urlsafe_b64encode(json.dumps({"sub":str(user_id),"exp":int(time.time()) + 60 * 60 * 12}).encode()).decode().rstrip("=")
    signing_input = f"{header}.{payload}".encode()
    signature = base64.urlsafe_b64encode(hmac.new(JWT_SECRET.encode(), signing_input, hashlib.sha256).digest()).decode().rstrip("=")
    return f"{header}.{payload}.{signature}"

def decode_access_token(token: str) -> int:
    try:
        header, payload, signature = token.split(".")
        signing_input = f"{header}.{payload}".encode()
        expected = base64.urlsafe_b64encode(hmac.new(JWT_SECRET.encode(), signing_input, hashlib.sha256).digest()).decode().rstrip("=")
        if not hmac.compare_digest(signature, expected):
            raise ValueError("Invalid signature")
        padded = payload + "=" * (-len(payload) % 4)
        data = json.loads(base64.urlsafe_b64decode(padded))
        if int(data["exp"]) < int(time.time()):
            raise ValueError("Token expired")
        return int(data["sub"])
    except Exception as exc:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid or expired access token") from exc

async def get_current_user(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(bearer_scheme),
    db: Session = Depends(get_db),
) -> User:
    if credentials is None:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Authentication required")
    user_id = decode_access_token(credentials.credentials)
    user = db.query(User).filter(User.id == user_id, User.is_active == True).first()
    if user is None:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User account is inactive or unavailable")
    return user

@app.get("/", tags=["root"])
async def root():
    """Root endpoint."""
    return {"message": "SKILLGUARD AI API", "version": "1.0.0"}

@app.get("/health", tags=["health"])
async def health_check():
    """Health check endpoint."""
    return {"status": "healthy", "service": "SKILLGUARD AI Backend"}

@app.get("/api/health", tags=["health"])
async def api_health_check():
    """API health check endpoint."""
    return {"status": "ok", "api": "v1"}

# -----------------------------
# Authentication Routes
# -----------------------------

@app.post("/auth/register", tags=["auth"])
async def register_user(
    email: str,
    full_name: str,
    password: str,
    role: str = "user",
    db: Session = Depends(get_db),
):
    """Register a new user."""
    from backend.models import Hashing

    # Check if user exists
    existing = db.query(User).filter(User.email == email).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )

    # Create user
    hashed_password = Hashing.get_password_hash(password)

    user = User(
        email=email,
        full_name=full_name,
        hashed_password=hashed_password,
        role=role,
        is_active=True,
    )

    db.add(user)
    db.commit()
    db.refresh(user)

    return {"message": "User registered successfully", "user_id": user.id}

@app.post("/auth/login", tags=["auth"])
async def login(
    email: str = Form(...),
    password: str = Form(...),
    db: Session = Depends(get_db),
):
    """Authenticate a user and return a signed access token."""
    from backend.models import Hashing

    user = db.query(User).filter(User.email == email.strip().lower()).first()
    if not user or not user.is_active or not Hashing.verify_password(password, user.hashed_password):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid email or password")

    return {
        "message": "Login successful",
        "access_token": create_access_token(user.id),
        "token_type": "bearer",
        "user_id": user.id,
        "email": user.email,
        "full_name": user.full_name or user.email,
        "role": user.role,
    }

# -----------------------------
# Training Centre Routes
# -----------------------------

@app.post("/centres", tags=["training-centres"])
async def create_training_centre(
    name: str,
    code: str,
    description: str = None,
    address: str = None,
    city: str = None,
    state: str = None,
    postal_code: str = None,
    country: str = "India",
    phone: str = None,
    email: str = None,
    manager_id: int = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Create a new training centre."""
    # Check if code already exists
    existing = db.query(TrainingCentre).filter(TrainingCentre.code == code).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Training centre code already exists"
        )

    centre = TrainingCentre(
        name=name,
        code=code,
        description=description,
        address=address,
        city=city,
        state=state,
        postal_code=postal_code,
        country=country,
        phone=phone,
        email=email,
        manager_id=manager_id,
        owner_id=current_user.id if current_user else None,
        is_active=True,
    )

    db.add(centre)
    db.commit()
    db.refresh(centre)

    return {
        "message": "Training centre created successfully",
        "centre_id": centre.id,
        "centre_code": centre.code,
    }

@app.get("/centres", tags=["training-centres"])
async def list_training_centres(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """List all training centres."""
    query = db.query(TrainingCentre)

    # Users can only see their own centres (or all for admin)
    if current_user and not current_user.is_superuser:
        query = query.filter(TrainingCentre.owner_id == current_user.id)

    centres = query.all()
    return [
        {
            "id": c.id,
            "name": c.name,
            "code": c.code,
            "description": c.description,
            "is_active": c.is_active,
            "is_verified": c.is_verified,
        }
        for c in centres
    ]

# -----------------------------
# Course Routes
# -----------------------------

@app.post("/centres/{centre_id}/courses", tags=["courses"])
async def create_course(
    centre_id: int,
    name: str,
    code: str,
    description: str = None,
    duration_weeks: int = None,
    credits: int = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Create a new course at a training centre."""
    # Verify centre exists
    centre = db.query(TrainingCentre).filter(TrainingCentre.id == centre_id).first()
    if not centre:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Training centre not found"
        )

    # Check if code already exists in this centre
    existing = db.query(Course).filter(
        Course.code == code,
        Course.training_centre_id == centre_id
    ).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Course code already exists in this centre"
        )

    course = Course(
        name=name,
        code=code,
        description=description,
        duration_weeks=duration_weeks,
        credits=credits,
        training_centre_id=centre_id,
        is_active=True,
    )

    db.add(course)
    db.commit()
    db.refresh(course)

    return {
        "message": "Course created successfully",
        "course_id": course.id,
    }

@app.get("/centres/{centre_id}/courses", tags=["courses"])
async def list_courses(
    centre_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """List courses at a training centre."""
    courses = db.query(Course).filter(Course.training_centre_id == centre_id).all()
    return [
        {
            "id": c.id,
            "name": c.name,
            "code": c.code,
            "is_active": c.is_active,
        }
        for c in courses
    ]

# -----------------------------
# Video Upload Routes
# -----------------------------

@app.post("/videos/upload", tags=["videos"])
async def upload_video(
    file: UploadFile = File(...),
    training_centre_id: int = None,
    course_id: int = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Upload a video for processing."""
    # Validate file type
    if not file.content_type or not file.content_type.startswith("video/"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid file type. Please upload a video file."
        )

    # Validate file size (limit to 100MB)
    MAX_SIZE = 100 * 1024 * 1024  # 100MB
    content = await file.read()
    if len(content) > MAX_SIZE:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"File too large. Maximum size is 100MB. Your file: {len(content) / (1024*1024):.1f}MB"
        )

    # Save uploaded file
    upload_dir = "./uploads"
    os.makedirs(upload_dir, exist_ok=True)

    # Generate unique filename
    import uuid
    file_ext = file.filename.split(".")[-1] if "." in file.filename else "mp4"
    stored_filename = f"{uuid.uuid4()}.{file_ext}"
    file_path = os.path.join(upload_dir, stored_filename)

    # Write file
    with open(file_path, "wb") as f:
        f.write(content)

    # Create database record
    video = UploadedVideo(
        original_filename=file.filename,
        stored_filename=stored_filename,
        file_path=file_path,
        file_size=len(content),
        mime_type=file.content_type,
        training_centre_id=training_centre_id,
        course_id=course_id,
        status="uploaded",
    )

    db.add(video)
    db.commit()
    db.refresh(video)

    return {
        "message": "Video uploaded successfully",
        "video_id": video.id,
        "filename": stored_filename,
        "file_size_mb": round(len(content) / (1024 * 1024), 2),
    }

@app.get("/videos/{video_id}", tags=["videos"])
async def get_video(
    video_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get video processing status."""
    video = db.query(UploadedVideo).filter(UploadedVideo.id == video_id).first()
    if not video:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Video not found"
        )

    return {
        "id": video.id,
        "original_filename": video.original_filename,
        "status": video.status,
        "progress": video.processing_progress,
        "file_size_mb": round(video.file_size / (1024 * 1024), 2) if video.file_size else 0,
        "uploaded_at": video.uploaded_at,
    }

# -----------------------------
# Video Processing Routes
# -----------------------------

@app.post("/videos/{video_id}/process", tags=["videos"])
async def process_video(
    video_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Start video processing pipeline."""
    video = db.query(UploadedVideo).filter(UploadedVideo.id == video_id).first()
    if not video:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Video not found"
        )

    # Initialize processing pipeline
    pipeline = VideoProcessingPipeline()

    # Process video
    results = await pipeline.process_video(
        video.file_path,
        video.training_centre_id,
        video.course_id,
    )

    # Update video status
    video.status = results["status"]
    video.processing_progress = 100
    video.processed_at = results.get("completed_at", None)

    # Create attendance record if processing succeeded
    if results["status"] == "completed":
        from backend.models import AttendanceRecord
        attendance = AttendanceRecord(
            training_centre_id=video.training_centre_id,
            course_id=video.course_id,
            date=video.uploaded_at,
            video_id=video.id,
            actual_count=results["attendance"]["presence_estimate"],
            processing_status="completed",
            confidence_score=results["attendance"]["average_detection_confidence"],
        )
        db.add(attendance)
        db.commit()

        # Update video with attendance info
        video.attendance_record_id = attendance.id

    db.commit()

    return {
        "message": "Video processing completed",
        "video_id": video_id,
        "status": video.status,
        "attendance_estimate": results["attendance"]["presence_estimate"],
        "confidence": results["attendance"]["average_detection_confidence"],
    }

@app.get("/videos/{video_id}/status", tags=["videos"])
async def get_processing_status(
    video_id: int,
    db: Session = Depends(get_db),
):
    """Get video processing status."""
    video = db.query(UploadedVideo).filter(UploadedVideo.id == video_id).first()
    if not video:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Video not found"
        )

    # Check for background job status
    from backend.ai.pipeline import VideoProcessingPipeline
    pipeline = VideoProcessingPipeline()
    job_status = pipeline.get_job_status(f"video_{video_id}")

    if job_status:
        return {
            "status": job_status["status"],
            "progress": job_status["progress"],
            "message": job_status["message"],
        }

    return {
        "status": video.status,
        "progress": video.processing_progress,
    }

# -----------------------------
# Attendance Routes
# -----------------------------

@app.get("/attendance/{centre_id}/{course_id}", tags=["attendance"])
async def get_attendance(
    centre_id: int,
    course_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get attendance records for a course."""
    # Verify course belongs to centre
    course = db.query(Course).filter(
        Course.id == course_id,
        Course.training_centre_id == centre_id
    ).first()

    if not course:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Course not found"
        )

    records = db.query(AttendanceRecord).filter(
        AttendanceRecord.course_id == course_id
    ).all()

    return [
        {
            "id": r.id,
            "date": str(r.date) if r.date else None,
            "expected_count": r.expected_count,
            "actual_count": r.actual_count,
            "discrepancy": r.discrepancy,
            "discrepancy_percentage": r.discrepancy_percentage,
            "processing_status": r.processing_status,
            "confidence_score": r.confidence_score,
        }
        for r in records
    ]

# -----------------------------
# Infrastructure Routes
# -----------------------------

@app.post("/centres/{centre_id}/infrastructure", tags=["infrastructure"])
async def add_infrastructure_item(
    centre_id: int,
    category: str,
    name: str,
    description: str = None,
    quantity: int = 1,
    status: str = "available",
    location: str = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Add an infrastructure inventory item."""
    # Verify centre exists
    centre = db.query(TrainingCentre).filter(TrainingCentre.id == centre_id).first()
    if not centre:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Training centre not found"
        )

    item = InfrastructureItem(
        training_centre_id=centre_id,
        category=category,
        name=name,
        description=description,
        quantity=quantity,
        status=status,
        location=location,
    )

    db.add(item)
    db.commit()
    db.refresh(item)

    return {
        "message": "Infrastructure item added successfully",
        "item_id": item.id,
    }

@app.get("/centres/{centre_id}/infrastructure", tags=["infrastructure"])
async def list_infrastructure(
    centre_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """List infrastructure items for a training centre."""
    items = db.query(InfrastructureItem).filter(
        InfrastructureItem.training_centre_id == centre_id
    ).all()

    return [
        {
            "id": item.id,
            "category": item.category,
            "name": item.name,
            "description": item.description,
            "quantity": item.quantity,
            "status": item.status,
            "location": item.location,
            "last_inspected": str(item.last_inspected) if item.last_inspected else None,
            "next_inspection": str(item.next_inspection) if item.next_inspection else None,
        }
        for item in items
    ]

# -----------------------------
# Alert Routes
# -----------------------------

@app.post("/alerts", tags=["alerts"])
async def create_alert(
    training_centre_id: int,
    course_id: int,
    alert_type: str,
    severity: str = "info",
    title: str = "",
    message: str = "",
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Create a new alert."""
    from backend.models import Alert

    alert = Alert(
        training_centre_id=training_centre_id,
        course_id=course_id,
        type=alert_type,
        severity=severity,
        title=title,
        message=message,
    )

    db.add(alert)
    db.commit()
    db.refresh(alert)

    return {
        "message": "Alert created successfully",
        "alert_id": alert.id,
    }

@app.get("/alerts", tags=["alerts"])
async def list_alerts(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    resolved: bool = None,
):
    """List alerts."""
    from backend.models import Alert

    query = db.query(Alert)

    if resolved is not None:
        query = query.filter(Alert.is_resolved == resolved)

    alerts = query.all()
    return [
        {
            "id": a.id,
            "type": a.type,
            "severity": a.severity,
            "title": a.title,
            "message": a.message,
            "is_resolved": a.is_resolved,
            "created_at": str(a.created_at) if a.created_at else None,
        }
        for a in alerts
    ]

# -----------------------------
# Dashboard Route
# -----------------------------

@app.get("/dashboard/stats/{centre_id}", tags=["dashboard"])
async def get_dashboard_stats(
    centre_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get dashboard statistics for a training centre."""
    # Verify centre exists
    centre = db.query(TrainingCentre).filter(TrainingCentre.id == centre_id).first()
    if not centre:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Training centre not found"
        )

    # Get courses
    courses = db.query(Course).filter(Course.training_centre_id == centre_id).all()

    # Get attendance records
    attendance_records = db.query(AttendanceRecord).filter(
        AttendanceRecord.training_centre_id == centre_id
    ).all()

    # Get infrastructure items
    infra_items = db.query(InfrastructureItem).filter(
        InfrastructureItem.training_centre_id == centre_id
    ).all()

    # Get alerts
    alerts = db.query(Alert).filter(
        Alert.training_centre_id == centre_id
    ).all()

    # Calculate stats
    total_courses = len(courses)
    total_attendance_records = len(attendance_records)
    total_infra_items = len(infra_items)
    total_alerts = len(alerts)

    # Critical alerts
    critical_alerts = [a for a in alerts if a.severity == "critical"]

    # Compliance status
    compliant_infra = sum(1 for i in infra_items if i.status == "available")
    total_infra = len(infra_items)
    compliance_rate = round((compliant_infra / total_infra * 100) if total_infra > 0 else 100, 2)

    # Attendance stats
    avg_actual = 0
    if attendance_records:
        avg_actual = round(sum(r.actual_count or 0 for r in attendance_records) / len(attendance_records), 2)

    return {
        "centre_id": centre_id,
        "centre_name": centre.name,
        "statistics": {
            "total_courses": total_courses,
            "total_attendance_records": total_attendance_records,
            "total_infrastructure_items": total_infra_items,
            "total_alerts": total_alerts,
            "critical_alerts": len(critical_alerts),
            "average_actual_attendance": avg_actual,
            "infrastructure_compliance_rate": compliance_rate,
        },
        "courses": [
            {
                "id": c.id,
                "name": c.name,
            }
            for c in courses
        ],
    }

@app.on_event("startup")
async def startup_initialize_database():
    """Create missing database tables on first deployment."""
    init_db()
