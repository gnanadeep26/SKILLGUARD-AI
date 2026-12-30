# SKILLGUARD AI - API Documentation

## Base URL
- Production: `https://skillguard-api.onrender.com`
- Development: `http://localhost:8000`

## Authentication

### Login
```http
POST /auth/login
Content-Type: application/json

{
  "email": "admin@skillguard.ai",
  "password": "admin123"
}
```

**Response:**
```json
{
  "message": "Login successful",
  "user_id": 1,
  "email": "admin@skillguard.ai",
  "role": "admin"
}
```

### Register
```http
POST /auth/register
Content-Type: application/json

{
  "email": "newuser@skillguard.ai",
  "full_name": "New User",
  "password": "securepassword123",
  "role": "user"
}
```

**Response:**
```json
{
  "message": "User registered successfully",
  "user_id": 2
}
```

## Endpoints

### Health Checks

#### GET /health
**Description:** Application health check endpoint  
**Response:**
```json
{
  "status": "healthy",
  "service": "SKILLGUARD AI Backend"
}
```

#### GET /api/health
**Description:** API health check endpoint  
**Response:**
```json
{
  "status": "ok",
  "api": "v1"
}
```

### Training Centres

#### GET /centres
**Description:** List all training centres  
**Query Parameters:**
- `role` - Filter by user role (admin sees all, others see own)

**Response:**
```json
{
  "centres": [
    {
      "id": 1,
      "name": "Government Industrial Training Centre",
      "code": "GITC-001",
      "description": "Government-funded training centre",
      "is_active": true,
      "is_verified": true
    }
  ]
}
```

#### POST /centres
**Description:** Create a new training centre  
**Request:**
```json
{
  "name": "New Training Centre",
  "code": "NTC-001",
  "description": "New training centre description",
  "address": "123 Main St",
  "city": "Cityville",
  "state": "State",
  "postal_code": "12345",
  "country": "India",
  "phone": "+91-1234567890",
  "email": "info@newtc.example.com",
  "manager_id": 1
}
```

**Response:**
```json
{
  "message": "Training centre created successfully",
  "centre_id": 2,
  "centre_code": "NTC-001"
}
```

### Courses

#### GET /centres/{centre_id}/courses
**Description:** List courses at a training centre  
**Response:**
```json
{
  "courses": [
    {
      "id": 1,
      "name": "Welding Certification",
      "code": "WC-001",
      "is_active": true
    }
  ]
}
```

#### POST /centres/{centre_id}/courses
**Description:** Create a new course  
**Request:**
```json
{
  "name": "New Course",
  "code": "NC-001",
  "description": "Course description",
  "duration_weeks": 12,
  "credits": 6
}
```

### Videos

#### POST /videos/upload
**Description:** Upload a video for processing  
**Multipart Form Data:**
- `file` - Video file (max 100MB, video/* mime type)
- `training_centre_id` - Optional centre ID
- `course_id` - Optional course ID

**Response:**
```json
{
  "message": "Video uploaded successfully",
  "video_id": 1,
  "filename": "uploaded_filename.mp4",
  "file_size_mb": 15.5
}
```

#### GET /videos/{video_id}
**Description:** Get video processing status  
**Response:**
```json
{
  "id": 1,
  "original_filename": "session-2024-01-15.mp4",
  "status": "processed",
  "progress": 100,
  "file_size_mb": 15.5,
  "uploaded_at": "2024-01-15T10:30:00Z"
}
```

#### POST /videos/{video_id}/process
**Description:** Start video processing pipeline  
**Response:**
```json
{
  "message": "Video processing completed",
  "video_id": 1,
  "status": "completed",
  "attendance_estimate": 28,
  "confidence": 0.87
}
```

#### GET /videos/{video_id}/status
**Description:** Get real-time processing status  
**Response:**
```json
{
  "status": "processing",
  "progress": 45,
  "message": "Processing frame 15/50"
}
```

### Attendance

#### GET /attendance/{centre_id}/{course_id}
**Description:** Get attendance records for a course  
**Response:**
```json
{
  "records": [
    {
      "id": 1,
      "date": "2024-01-15T09:00:00",
      "expected_count": 30,
      "actual_count": 28,
      "discrepancy": 2,
      "discrepancy_percentage": 6.67,
      "processing_status": "completed",
      "confidence_score": 0.87
    }
  ]
}
```

### Infrastructure

#### POST /centres/{centre_id}/infrastructure
**Description:** Add infrastructure inventory item  
**Request:**
```json
{
  "category": "equipment",
  "name": "Projector",
  "description": "Epson projector for training rooms",
  "quantity": 1,
  "status": "available",
  "location": "Room A"
}
```

**Response:**
```json
{
  "message": "Infrastructure item added successfully",
  "item_id": 1
}
```

#### GET /centres/{centre_id}/infrastructure
**Description:** List infrastructure items  
**Response:**
```json
{
  "items": [
    {
      "id": 1,
      "category": "equipment",
      "name": "Projector",
      "description": "Epson projector",
      "quantity": 1,
      "status": "available",
      "location": "Room A",
      "last_inspected": "2024-01-10T00:00:00Z",
      "next_inspection": "2024-02-10T00:00:00Z"
    }
  ]
}
```

### Alerts

#### POST /alerts
**Description:** Create a new alert  
**Request:**
```json
{
  "training_centre_id": 1,
  "course_id": 1,
  "alert_type": "attendance",
  "severity": "warning",
  "title": "Low Attendance",
  "message": "Attendance below threshold"
}
```

**Response:**
```json
{
  "message": "Alert created successfully",
  "alert_id": 1
}
```

#### GET /alerts
**Description:** List alerts  
**Query Parameters:**
- `resolved` - Filter by resolution status (true/false)

**Response:**
```json
{
  "alerts": [
    {
      "id": 1,
      "type": "attendance",
      "severity": "warning",
      "title": "Low Attendance",
      "message": "Attendance below threshold",
      "is_resolved": false,
      "created_at": "2024-01-15T10:30:00Z"
    }
  ]
}
```

### Dashboard

#### GET /dashboard/stats/{centre_id}
**Description:** Get dashboard statistics for a training centre  
**Response:**
```json
{
  "centre_id": 1,
  "centre_name": "Government Industrial Training Centre",
  "statistics": {
    "total_courses": 5,
    "total_attendance_records": 23,
    "total_infrastructure_items": 34,
    "total_alerts": 5,
    "critical_alerts": 2,
    "average_actual_attendance": 27.5,
    "infrastructure_compliance_rate": 85.3
  },
  "courses": [
    { "id": 1, "name": "Welding Certification" }
  ]
}
```

## Error Responses

### 400 Bad Request
```json
{
  "detail": "Error description"
}
```

### 401 Unauthorized
```json
{
  "detail": "Invalid credentials"
}
```

### 404 Not Found
```json
{
  "detail": "Resource not found"
}
```

### 422 Validation Error
```json
{
  "detail": [
    {
      "loc": ["body", "field_name"],
      "msg": "Field required",
      "type": "value_error.missing"
    }
  ]
}
```