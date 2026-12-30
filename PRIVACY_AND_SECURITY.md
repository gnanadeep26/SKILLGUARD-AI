# SKILLGUARD AI - Privacy and Security

## Data Privacy Principles

### 1. No Facial Recognition
SKILLGUARD AI does not implement facial recognition. The system uses:
- YOLO-based person detection only
- Anonymous centroid tracking
- No identity preservation across frames
- Compliance with privacy regulations regarding biometric data

### 2. Anonymous Person Tracking
The system tracks persons using:
- Unique anonymous IDs per tracking session
- Centroid position and movement patterns
- Frame-to-frame association without identity linking
- IDs reset between separate video processing sessions

### 3. Video Data Handling
All uploaded videos are:
- Stored securely in Supabase Storage
- Accessible only via authenticated downloads
- Subject to retention policies (configurable)
- Processed and then optionally deleted
- Never shared with third parties

### 4. Minimum Data Collection
The system collects only what is necessary:
- Video metadata (filename, size, duration)
- AI detection counts and confidence scores
- Attendance estimates (aggregate, not individual)
- Infrastructure status (item type, availability)
- User accounts with minimal profile information
- Audit logs for compliance (anonymized where possible)

### 5. Data Retention
- Videos: Configurable retention period (default 30 days)
- Attendance records: Permanent (with archival options)
- Audit logs: 90 days minimum, configurable
- Infrastructure records: Permanent (with update history)

## Security Measures

### 1. Authentication
- Password hashing with salted SHA-256
- Role-based access control (admin, monitor, viewer)
- Session management with secure logout
- Demo mode available for evaluation

### 2. Authorization
- RBAC enforces page-level permissions
- Admin-only endpoints for sensitive operations
- CORS restricted to configured origins
- API rate limiting (configured per endpoint)

### 3. Input Validation
- All API requests validated via Pydantic
- File upload validation (type, size, MIME type)
- SQL injection prevention via SQLAlchemy ORM
- XSS protection in frontend responses

### 4. Environment Security
- Secrets never committed to source code
- .env.example provided (no real values)
- Production uses environment variables from hosting platform
- Local development uses .env file (gitignored)

### 5. Secure File Storage
- Uploaded videos stored in `./uploads/` directory
- Processed reports in `./reports/` directory
- Authentication required for downloads
- No public access to private footage
- Signed URLs for temporary access (planned)

### 6. Audit Logging
All data modifications logged:
- User ID who made the change
- Action type (create, update, delete)
- Resource type and ID affected
- Old and new values (where applicable)
- Timestamp of change

## Compliance

### Government-Funded Training Centre Standards
- Attendance tracking without identity violation
- Infrastructure audit trail maintenance
- Regular compliance reporting
- Data minimization principles
- Privacy by design implementation

### Relevant Regulations
- **India**: Digital Personal Data Protection Act, 2023
- **General**: GDPR principles of data minimization
- **Sector**: Training centre monitoring compliance

## Security Checklist

### Pre-Deployment
- [ ] All secrets removed from source code
- [ ] Environment variables configured for production
- [ ] CORS origins restricted to deployed URLs
- [ ] Database migrations run successfully
- [ ] HTTPS enforced on all domains
- [ ] File upload limits configured
- [ ] Authentication tested with real credentials
- [ ] Role-based access verified
- [ ] Audit logging enabled

### Ongoing Maintenance
- [ ] Regular password policy updates
- [ ] Log review for suspicious activity
- [ ] Dependency updates for security patches
- [ ] Backup verification
- [ ] Access permission reviews
- [ ] Retention policy compliance checks

## What We Do NOT Do

### ❌ Prohibited Practices
- Facial recognition or identity tracking
- Storing raw video footage indefinitely
- Making private footage publicly accessible
- Claiming individual identity from aggregate counts
- Using visitor data for unrelated purposes
- Committing secrets to Git history
- Disabling security features for convenience

### ✅ Required Practices
- Anonymous tracking only
- Configurable video retention
- Secure download mechanisms
- Aggregate presence estimation
- Clear privacy notices to users
- Regular security reviews
- Documentation of data handling