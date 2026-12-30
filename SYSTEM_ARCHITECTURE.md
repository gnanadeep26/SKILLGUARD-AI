# SKILLGUARD AI - System Architecture

## Overview

SKILLGUARD AI is a comprehensive AI-based training centre monitoring platform designed for government-funded training centres. The system provides real-time attendance monitoring, infrastructure compliance checking, and alert generation.

## Architecture Layers

### 1. Presentation Layer (Frontend)
- **Framework**: React with TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS with navy/blue professional theme
- **Charts**: Recharts for interactive data visualization
- **Icons**: Lucide React icon set
- **Pages**:
  - Login (authentication gateway)
  - Dashboard (central monitoring hub)
  - Training Centres (registration & management)
  - Centre Details (specific centre information)
  - Video Monitoring (upload & process videos)
  - Attendance Analytics (AI-estimated attendance)
  - Infrastructure Compliance (inventory management)
  - Alerts (compliance notifications)
  - Reports (CSV/PDF generation)
  - User Management (role-based access)
  - Settings (configuration & privacy)

### 2. Application Layer (Backend)
- **Framework**: FastAPI (Python)
- **API Standards**: RESTful endpoints
- **Authentication**: JWT-based with role-based access control
- **Database ORM**: SQLAlchemy
- **Data Validation**: Pydantic models
- **Key Endpoints**:
  - `/health` - Application health check
  - `/api/health` - API health check
  - `/auth/*` - Registration and login
  - `/centres/*` - Training centre management
  - `/courses/*` - Course management
  - `/videos/*` - Video upload and processing
  - `/attendance/*` - Attendance records and analysis
  - `/infrastructure/*` - Infrastructure inventory
  - `/alerts/*` - Alert management
  - `/dashboard/*` - Statistics and charts
  - `/reports/*` - Report generation

### 3. Data Layer
- **Local Database**: SQLite (development/testing)
- **Cloud Database**: PostgreSQL (Supabase production)
- **Storage**: Supabase Storage for videos and reports
- **Models**:
  - Users (with roles: admin, monitor, viewer)
  - Training Centres (with geolocation)
  - Courses (offered at each centre)
  - Attendance Records (with AI processing status)
  - Infrastructure Items (inventory tracking)
  - Detection Results (YOLO processing metadata)
  - Monitoring Sessions (video processing jobs)
  - Alerts (compliance notifications)
  - Inspection Records (audit trail)
  - Audit Logs (change tracking)
  - Uploaded Videos (metadata and status)

### 4. AI/Computer Vision Layer
- **Person Detection**: Ultralytics YOLOv8
- **Frame Extraction**: OpenCV-based frame sampling
- **Anonymous Tracking**: Centroid tracking without facial recognition
- **Attendance Calculation**: Aggregate presence estimation
- **Processing Pipeline**: 
  1. Video upload and validation
  2. Frame extraction at configurable intervals
  3. Person detection per frame
  4. Anonymous tracking across frames
  5. Aggregate attendance estimation
  6. Discrepancy calculation (expected vs actual)

### 5. Integration Layer
- **Background Jobs**: Video processing offloaded to background
- **File Storage**: Secure authenticated downloads
- **Email/SMS Alerts**: Notification system for compliance issues
- **Report Generation**: CSV and PDF export functionality
- **API Integration**: RESTful communication between frontend and backend

## Data Flow

### Video Processing Workflow
1. User uploads video via frontend
2. Frontend sends video to backend API
3. Backend validates file type and size
4. Video stored in uploads directory
5. Database record created with status "uploaded"
6. Processing pipeline triggered:
   - Frame extraction from video
   - YOLO person detection per frame
   - Anonymous centroid tracking
   - Attendance calculation
   - Status updated to "processed"
7. Attendance record created in database
8. Alerts generated if discrepancies detected

### Authentication Workflow
1. User navigates to application
2. Login page displayed
3. Credentials verified against database
4. JWT token issued (demo mode uses session storage)
5. User role determines accessible pages
6. API requests include authentication header
7. RBAC enforces page-level permissions

### Alert Generation Workflow
1. Regular monitoring checks attendance thresholds
2. Infrastructure status compared against requirements
3. If threshold breached, alert created in database
4. Alert severity determined by discrepancy magnitude
5. Notification sent to authorized users
6. Alerts trackable in dashboard
7. Resolvable by authorized personnel

## Security Architecture

### Authentication & Authorization
- Role-based access control (admin, monitor, viewer)
- Password hashing with salted SHA-256
- JWT tokens for API authentication
- Session management with logout capability
- Admin-only endpoints for sensitive operations

### Data Protection
- Environment-based secrets (never in source code)
- CORS restricted to authorized origins
- File validation for uploads (type, size)
- Authentication required for all API endpoints
- Audit logging for all data modifications

### Privacy Considerations
- No facial recognition implemented
- Anonymous person tracking only
- Video retention policies configured
- Secure storage with authenticated access
- No personal identifiable information stored

## Deployment Architecture

### Production Environment
- **Frontend**: Vercel (global CDN, HTTPS)
- **Backend**: Render (containerized FastAPI)
- **Database**: Supabase PostgreSQL (managed, scalable)
- **Storage**: Supabase Blob Storage (encrypted)
- **DNS**: Custom domains configured (optional)

### Free Tier Limitations
- Vercel: 100GB bandwidth/month, automatic sleep after inactivity
- Render: 750 hours/month free tier, cold starts on sleep
- Supabase: 500MB database, 1GB file storage, rate limits
- All services may have cold start delays

## Technical Stack Summary

| Layer | Technology | Purpose |
|-------|-----------|---------|
| Frontend | React, TypeScript, Vite | User interface |
| Styling | Tailwind CSS | Professional styling |
| Charts | Recharts | Data visualization |
| Backend | FastAPI, Python | API server |
| ORM | SQLAlchemy | Database mapping |
| Validation | Pydantic | Request/response validation |
| AI | Ultralytics YOLO | Person detection |
| Computer Vision | OpenCV | Frame processing |
| Database | SQLite / PostgreSQL | Data persistence |
| Cloud DB | Supabase | Production PostgreSQL |
| Storage | Supabase Blob | Video/reports |
| Hosting | Vercel + Render | Platform deployment |
| CI/CD | GitHub Actions | Automated deployment |
| Testing | Pytest, Playwright | Quality assurance |