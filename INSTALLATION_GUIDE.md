# SKILLGUARD AI - Installation Guide

## Prerequisites

### System Requirements
- Windows 10 or later
- Python 3.11 or later
- Node.js 18 or later
- Git

### Required Accounts
- GitHub account (for repository access)
- Supabase account (for cloud database, free tier)
- Vercel account (for frontend hosting, free tier)
- Render account (for backend hosting, free tier)

## Local Installation

### 1. Clone the Repository
```bash
git clone https://github.com/your-username/SKILLGUARD-AI.git
cd SKILLGUARD-AI
```

### 2. Set Up Python Backend
```bash
# Create virtual environment
python -m venv .venv

# Activate virtual environment
.venv\Scripts\Activate.ps1

# Install Python dependencies
pip install -r requirements.txt

# Initialize database
cd backend
python setup_db.py
cd ..
```

### 3. Set Up Node.js Frontend
```bash
# Install Node.js dependencies
npm install

# Create environment file
cp .env.example .env
# Edit .env with your configuration values
```

### 4. Start the Application
```bash
# Start backend server (port 8000)
cd backend
python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

# Start frontend development server (port 5173)
cd frontend
npm run dev
```

### 5. Access the Application
- Frontend: http://localhost:5173
- Backend API: http://localhost:8000
- API Docs: http://localhost:8000/docs
- Health Check: http://localhost:8000/health

## Configuration

### Environment Variables (.env)
Copy `.env.example` to `.env` and fill in your values:

```
# Application
APP_NAME=SKILLGUARD AI
APP_ENV=development
DEBUG=True
SECRET_KEY=change-this-to-a-secure-random-string

# Server
HOST=0.0.0.0
PORT=8000

# Database - SQLite (local)
DATABASE_URL=sqlite:///./skillguard.db

# Database - PostgreSQL (production / Supabase)
# Uncomment for production and set your Supabase connection string
# DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@db.your-project.supabase.io:5432/postgres

# Supabase (production)
SUPABASE_URL=your-supabase-project-url
SUPABASE_ANON_KEY=your-supabase-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key

# Authentication
SECRET_KEY_JWT=change-this-to-a-secure-random-string
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30

# AI / Computer Vision
YOLO_WEIGHTS_PATH=./weights/best.pt
CONFIDENCE_THRESHOLD=0.5
IOU_THRESHOLD=0.45

# Video Processing
MAX_VIDEO_SIZE_MB=100
UPLOAD_DIRECTORY=./uploads
PROCESSED_DIRECTORY=./processed

# File Storage (Supabase Storage)
STORAGE_BUCKET=skillguard-videos

# CORS
CORS_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
```

### Database Setup
The application supports both SQLite (local) and PostgreSQL (production/Supabase):

1. **SQLite (default for local development)**:
   - Database file: `./skillguard.db`
   - Automatically created on first run
   - Suitable for development and testing

2. **PostgreSQL (for production/Supabase)**:
   - Set `DATABASE_URL` to your Supabase PostgreSQL connection string
   - Run migrations: `cd backend && alembic upgrade head`
   - Enable required extensions in Supabase dashboard

## Deployment

### Frontend (Vercel)
1. Push code to GitHub
2. Connect repository to Vercel
3. Set environment variables in Vercel dashboard
4. Deploy - Vercel will auto-detect Vite/React setup

### Backend (Render)
1. Create new web service on Render
2. Connect GitHub repository
3. Set build command: `cd backend && pip install -r requirements.txt`
4. Set start command: `cd backend && uvicorn app.main:app --host 0.0.0.0 --port $PORT`
5. Add environment variables from `.env.example`
6. Deploy

### Supabase Database
1. Create new project at supabase.io
2. Run migrations: `cd backend && alembic init && alembic migrate`
3. Enable UUID extension, row level security as needed
4. Get anon key and service role key from Settings > API

## Troubleshooting

### Common Issues

1. **Python not recognized**: Add Python to PATH during installation
2. **Node.js/npm not recognized**: Reinstall Node.js or add to PATH
3. **Port 8000 already in use**: Kill existing process or use different port
4. **CORS errors**: Verify CORS_ORIGINS in .env matches your frontend URL
5. **Video upload fails**: Check MAX_VIDEO_SIZE_MB and file type validation
6. **Database connection errors**: Verify DATABASE_URL format and credentials

### Need Help?
- Check the troubleshooting section in the full documentation
- Visit: https://github.com/your-username/SKILLGUARD-AI/issues
- Contact: support@skillguard.ai