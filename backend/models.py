"""
Password hashing utilities for SKILLGUARD AI.

Uses bcrypt-style hashing for secure password storage.
"""

import hashlib
import secrets


def get_password_hash(password: str) -> str:
    """
    Generate a password hash.
    
    Note: In production, use bcrypt or argon2.
    For demonstration, using SHA-256 with salt.
    """
    # Generate a salt
    salt = secrets.token_hex(16)
    
    # Hash password with salt
    hash_value = hashlib.sha256((password + salt).encode()).hexdigest()
    
    # Return salted hash format for compatibility
    return f"{hash_value}${salt}"


def verify_password(password: str, hashed: str) -> bool:
    """
    Verify a password against its hash.
    
    Args:
        password: Plain text password to verify
        hashed: Hash string from get_password_hash
        
    Returns:
        True if password matches, False otherwise
    """
    try:
        # Parse stored hash
        stored_hash, salt = hashed.split("$", 1)
        
        # Compute hash of provided password
        computed_hash = hashlib.sha256((password + salt).encode()).hexdigest()
        
        # Compare
        return computed_hash == stored_hash
    except ValueError:
        # Fallback for hashes without salt format
        return hashlib.sha256(password.encode()).hexdigest() == hashed
"""
Database models for SKILLGUARD AI.

SQLite local development, PostgreSQL production (Supabase).
"""

from sqlalchemy import (
    Column, Integer, String, Float, DateTime, Boolean, Text, 
    Index, ForeignKey, func
)
from sqlalchemy.orm import declarative_base, relationship

Base = declarative_base()


class User(Base):
    """User model with role-based access control."""
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, nullable=False, index=True)
    full_name = Column(String, nullable=True)
    hashed_password = Column(String(256), nullable=False)
    is_active = Column(Boolean, default=True, nullable=False)
    is_superuser = Column(Boolean, default=False, nullable=False)
    is_verified = Column(Boolean, default=False, nullable=False)
    role = Column(String, default="user", nullable=False)  # admin, monitor, viewer
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(
        DateTime(timezone=True), 
        server_default=func.now(), 
        onupdate=func.now()
    )
    
    # Relationships
    training_centres = relationship("TrainingCentre", back_populates="owner")
    centres_managed = relationship(
        "TrainingCentre", 
        foreign_keys=[ "TrainingCentre.manager_id" ],
        back_populates="manager"
    )
    audit_logs = relationship("AuditLog", back_populates="user")


class TrainingCentre(Base):
    """Training centre registration and management."""
    __tablename__ = "training_centres"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False, index=True)
    code = Column(String, unique=True, nullable=False, index=True)
    description = Column(Text, nullable=True)
    address = Column(String, nullable=True)
    city = Column(String, nullable=True)
    state = Column(String, nullable=True)
    postal_code = Column(String, nullable=True)
    country = Column(String, default="India", nullable=False)
    latitude = Column(Float, nullable=True)
    longitude = Column(Float, nullable=True)
    phone = Column(String, nullable=True)
    email = Column(String, nullable=True)
    website = Column(String, nullable=True)
    
    # Ownership
    owner_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    manager_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    
    # Status
    is_active = Column(Boolean, default=True, nullable=False)
    is_verified = Column(Boolean, default=False, nullable=False)
    accreditation_status = Column(String, nullable=True)  # pending, approved, rejected
    
    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(
        DateTime(timezone=True), 
        server_default=func.now(), 
        onupdate=func.now()
    )
    
    # Relationships
    owner = relationship("User", back_populates="training_centres", foreign_keys=[owner_id])
    manager = relationship("User", back_populates="centres_managed", foreign_keys=[manager_id])
    courses = relationship("Course", back_populates="training_centre")
    attendance_records = relationship("AttendanceRecord", back_populates="training_centre")
    infrastructure_items = relationship(
        "InfrastructureItem", 
        back_populates="training_centre"
    )
    monitoring_sessions = relationship(
        "MonitoringSession", 
        back_populates="training_centre"
    )
    alerts = relationship("Alert", back_populates="training_centre")
    inspection_records = relationship("InspectionRecord", back_populates="training_centre")
    uploaded_videos = relationship("UploadedVideo", back_populates="training_centre")
    
    __table_args__ = (
        Index("ix_training_centres_code", "code"),
        Index("ix_training_centres_owner", "owner_id"),
    )


class Course(Base):
    """Courses offered at training centres."""
    __tablename__ = "courses"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False, index=True)
    code = Column(String, unique=True, nullable=False, index=True)
    description = Column(Text, nullable=True)
    duration_weeks = Column(Integer, nullable=True)
    credits = Column(Integer, nullable=True)
    
    # Centre association
    training_centre_id = Column(
        Integer, 
        ForeignKey("training_centres.id"), 
        nullable=False
    )
    
    # Status
    is_active = Column(Boolean, default=True, nullable=False)
    
    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(
        DateTime(timezone=True), 
        server_default=func.now(), 
        onupdate=func.now()
    )
    
    # Relationships
    training_centre = relationship("TrainingCentre", back_populates="courses")
    attendance_records = relationship(
        "AttendanceRecord", 
        back_populates="course"
    )
    alerts = relationship("Alert", back_populates="course")
    monitoring_sessions = relationship("MonitoringSession", back_populates="course")
    uploaded_videos = relationship("UploadedVideo", back_populates="course")
    
    __table_args__ = (
        Index("ix_courses_code", "code"),
        Index("ix_courses_centre", "training_centre_id"),
    )


class AttendanceRecord(Base):
    """Attendance records for courses/sessions."""
    __tablename__ = "attendance_records"
    
    id = Column(Integer, primary_key=True, index=True)
    training_centre_id = Column(
        Integer, 
        ForeignKey("training_centres.id"), 
        nullable=False
    )
    course_id = Column(
        Integer, 
        ForeignKey("courses.id"), 
        nullable=False
    )
    
    # Attendance tracking
    date = Column(DateTime(timezone=True), nullable=False)
    expected_count = Column(Integer, nullable=True)  # Expected from roster
    actual_count = Column(Integer, nullable=True)  # AI-estimated actual
    discrepancy = Column(Integer, nullable=True)  # expected - actual
    discrepancy_percentage = Column(Float, nullable=True)
    
    # AI processing
    video_id = Column(Integer, ForeignKey("uploaded_videos.id"), nullable=True)
    processing_status = Column(
        String, 
        default="pending", 
        nullable=False
    )  # pending, processing, completed, failed
    confidence_score = Column(Float, nullable=True)
    
    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(
        DateTime(timezone=True), 
        server_default=func.now(), 
        onupdate=func.now()
    )
    
    # Relationships
    training_centre = relationship("TrainingCentre", back_populates="attendance_records")
    course = relationship("Course", back_populates="attendance_records")
    uploaded_video = relationship(
        "UploadedVideo", 
        back_populates="attendance_record"
    )
    attendance_checkins = relationship(
        "AttendanceCheckIn", 
        back_populates="attendance_record"
    )
    
    __table_args__ = (
        Index("ix_attendance_records_centre", "training_centre_id"),
        Index("ix_attendance_records_course", "course_id"),
        Index("ix_attendance_records_date", "date"),
    )


class AttendanceCheckIn(Base):
    """Individual check-in records."""
    __tablename__ = "attendance_checkins"
    
    id = Column(Integer, primary_key=True, index=True)
    attendance_record_id = Column(
        Integer, 
        ForeignKey("attendance_records.id"), 
        nullable=False
    )
    
    # Anonymous tracking
    anonymous_id = Column(String, nullable=True)  # Anonymous person ID
    timestamp = Column(DateTime(timezone=True), nullable=False)
    camera_id = Column(String, nullable=True)
    confidence = Column(Float, nullable=True)
    
    # Location within centre
    zone_id = Column(String, nullable=True)
    
    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    attendance_record = relationship("AttendanceRecord", back_populates="attendance_checkins")
    
    __table_args__ = (
        Index("ix_checkins_record", "attendance_record_id"),
        Index("ix_checkins_timestamp", "timestamp"),
    )


class InfrastructureItem(Base):
    """Infrastructure inventory items."""
    __tablename__ = "infrastructure_items"
    
    id = Column(Integer, primary_key=True, index=True)
    training_centre_id = Column(
        Integer, 
        ForeignKey("training_centres.id"), 
        nullable=False
    )
    
    # Item details
    category = Column(String, nullable=False)  # room, equipment, facility
    name = Column(String, nullable=False)
    description = Column(Text, nullable=True)
    quantity = Column(Integer, nullable=True, default=1)
    status = Column(
        String, 
        default="available", 
        nullable=False
    )  # available, missing, damaged, maintained
    location = Column(String, nullable=True)
    
    # Inspection
    last_inspected = Column(DateTime(timezone=True), nullable=True)
    next_inspection = Column(DateTime(timezone=True), nullable=True)
    inspection_status = Column(
        String, 
        default="pending", 
        nullable=False
    )
    
    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(
        DateTime(timezone=True), 
        server_default=func.now(), 
        onupdate=func.now()
    )
    
    # Relationships
    training_centre = relationship("TrainingCentre", back_populates="infrastructure_items")
    
    __table_args__ = (
        Index("ix_infrastructure_centre", "training_centre_id"),
        Index("ix_infrastructure_category", "category"),
    )


class DetectionResult(Base):
    """AI detection results for video frames."""
    __tablename__ = "detection_results"
    
    id = Column(Integer, primary_key=True, index=True)
    attendance_record_id = Column(
        Integer, 
        ForeignKey("attendance_records.id"), 
        nullable=True
    )
    video_frame_id = Column(Integer, nullable=True)
    
    # Detection details
    frame_number = Column(Integer, nullable=False)
    timestamp = Column(DateTime(timezone=True), nullable=False)
    person_count = Column(Integer, nullable=False)
    confidence = Column(Float, nullable=True)
    
    # Tracking
    track_ids = Column(Text, nullable=True)  # JSON array of track IDs
    anonymous_ids = Column(Text, nullable=True)  # JSON array of anonymous IDs
    
    # Bounding boxes (JSON format)
    bboxes = Column(Text, nullable=True)
    
    # Processing metadata
    processing_time_ms = Column(Integer, nullable=True)
    model_version = Column(String, default="yolov8n", nullable=False)
    
    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    __table_args__ = (
        Index("ix_detection_results_record", "attendance_record_id"),
        Index("ix_detection_results_frame", "frame_number"),
    )


class MonitoringSession(Base):
    """Monitoring sessions for video processing."""
    __tablename__ = "monitoring_sessions"
    
    id = Column(Integer, primary_key=True, index=True)
    training_centre_id = Column(
        Integer, 
        ForeignKey("training_centres.id"), 
        nullable=False
    )
    course_id = Column(
        Integer, 
        ForeignKey("courses.id"), 
        nullable=True
    )
    
    # Session details
    name = Column(String, nullable=False)
    description = Column(Text, nullable=True)
    video_id = Column(Integer, ForeignKey("uploaded_videos.id"), nullable=True)
    
    # Status
    status = Column(
        String, 
        default="pending", 
        nullable=False
    )  # pending, processing, completed, failed
    person_count_estimate = Column(Integer, nullable=True)
    attendance_percentage = Column(Float, nullable=True)
    
    # Timestamps
    started_at = Column(DateTime(timezone=True), nullable=True)
    completed_at = Column(DateTime(timezone=True), nullable=True)
    duration_seconds = Column(Integer, nullable=True)
    
    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(
        DateTime(timezone=True), 
        server_default=func.now(), 
        onupdate=func.now()
    )
    
    # Relationships
    training_centre = relationship("TrainingCentre", back_populates="monitoring_sessions")
    course = relationship("Course", back_populates="monitoring_sessions")
    uploaded_video = relationship(
        "UploadedVideo", 
        back_populates="monitoring_session"
    )
    
    __table_args__ = (
        Index("ix_monitoring_centre", "training_centre_id"),
        Index("ix_monitoring_session", "name"),
    )


class Alert(Base):
    """Alerts for compliance issues."""
    __tablename__ = "alerts"
    
    id = Column(Integer, primary_key=True, index=True)
    training_centre_id = Column(
        Integer, 
        ForeignKey("training_centres.id"), 
        nullable=False
    )
    course_id = Column(
        Integer, 
        ForeignKey("courses.id"), 
        nullable=True
    )
    
    # Alert details
    type = Column(String, nullable=False)  # attendance, infrastructure, compliance
    severity = Column(
        String, 
        default="info", 
        nullable=False
    )  # info, warning, critical
    title = Column(String, nullable=False)
    message = Column(Text, nullable=False)
    
    # Related data
    related_record_id = Column(Integer, nullable=True)
    related_infrastructure_id = Column(Integer, nullable=True)
    
    # Status
    is_resolved = Column(Boolean, default=False, nullable=False)
    resolved_at = Column(DateTime(timezone=True), nullable=True)
    resolved_by = Column(Integer, ForeignKey("users.id"), nullable=True)
    
    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(
        DateTime(timezone=True), 
        server_default=func.now(), 
        onupdate=func.now()
    )
    
    # Relationships
    training_centre = relationship("TrainingCentre", back_populates="alerts")
    course = relationship("Course", back_populates="alerts")
    resolver = relationship("User", foreign_keys=[resolved_by])
    
    __table_args__ = (
        Index("ix_alerts_training", "training_centre_id"),
        Index("ix_alerts_type", "type"),
        Index("ix_alerts_resolved", "is_resolved"),
    )


class InspectionRecord(Base):
    """Inspection records for compliance checks."""
    __tablename__ = "inspection_records"
    
    id = Column(Integer, primary_key=True, index=True)
    training_centre_id = Column(
        Integer, 
        ForeignKey("training_centres.id"), 
        nullable=False
    )
    
    # Inspection details
    inspector_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    inspection_date = Column(DateTime(timezone=True), nullable=False)
    score = Column(Float, nullable=True)  # 0-100
    max_score = Column(Float, default=100, nullable=False)
    
    # Categories checked
    infrastructure_categories = Column(Text, nullable=True)  # JSON
    attendance_compliance = Column(String, nullable=True)  # compliant, partial, non-compliant
    
    # Findings
    findings = Column(Text, nullable=True)
    recommendations = Column(Text, nullable=True)
    
    # Status
    is_compliant = Column(Boolean, nullable=True)
    
    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(
        DateTime(timezone=True), 
        server_default=func.now(), 
        onupdate=func.now()
    )
    
    # Relationships
    training_centre = relationship("TrainingCentre", back_populates="inspection_records")
    inspector = relationship("User", foreign_keys=[inspector_id])
    
    __table_args__ = (
        Index("ix_inspection_centre", "training_centre_id"),
        Index("ix_inspection_date", "inspection_date"),
    )


class AuditLog(Base):
    """Audit log for tracking changes."""
    __tablename__ = "audit_logs"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    
    # Action details
    action = Column(String, nullable=False)
    resource_type = Column(String, nullable=False)  # user, centre, course, etc.
    resource_id = Column(Integer, nullable=True)
    
    # Change summary
    details = Column(Text, nullable=True)
    old_value = Column(Text, nullable=True)
    new_value = Column(Text, nullable=True)
    
    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # Relationships
    user = relationship("User", back_populates="audit_logs")
    
    __table_args__ = (
        Index("ix_audit_logs_user", "user_id"),
        Index("ix_audit_logs_created", "created_at"),
    )


class UploadedVideo(Base):
    """Uploaded videos for processing."""
    __tablename__ = "uploaded_videos"
    
    id = Column(Integer, primary_key=True, index=True)
    training_centre_id = Column(
        Integer, 
        ForeignKey("training_centres.id"), 
        nullable=True
    )
    course_id = Column(
        Integer, 
        ForeignKey("courses.id"), 
        nullable=True
    )
    
    # Video details
    original_filename = Column(String, nullable=False)
    stored_filename = Column(String, nullable=False)
    file_path = Column(String, nullable=False)
    file_size = Column(Integer, nullable=True)
    duration_seconds = Column(Float, nullable=True)
    mime_type = Column(String, nullable=True)
    
    # Processing status
    status = Column(
        String, 
        default="uploaded", 
        nullable=False
    )  # uploaded, processing, processed, failed
    processing_progress = Column(Integer, nullable=True, default=0)  # 0-100
    
    # AI processing
    person_detection_model = Column(String, default="yolov8n", nullable=False)
    confidence_threshold = Column(Float, default=0.5, nullable=True)
    
    # Timestamps
    uploaded_at = Column(DateTime(timezone=True), server_default=func.now())
    processed_at = Column(DateTime(timezone=True), nullable=True)
    
    # Relationships
    training_centre = relationship("TrainingCentre", back_populates="uploaded_videos")
    course = relationship("Course", back_populates="uploaded_videos")
    attendance_record = relationship("AttendanceRecord", back_populates="uploaded_video")
    monitoring_session = relationship(
        "MonitoringSession", 
        back_populates="uploaded_video"
    )
    
    __table_args__ = (
        Index("ix_uploaded_videos_centre", "training_centre_id"),
        Index("ix_uploaded_videos_status", "status"),
    )

class Hashing:
    """Compatibility wrapper for password hashing helpers."""
    get_password_hash = staticmethod(get_password_hash)
    verify_password = staticmethod(verify_password)
