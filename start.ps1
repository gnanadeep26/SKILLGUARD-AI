# SKILLGUARD AI - Startup Script
# This script starts the complete application

Write-Host "SKILLGUARD AI - Starting Application" -ForegroundColor Cyan
Write-Host "======================================" -ForegroundColor Cyan

# Check if virtual environment exists
Write-Host "Checking Python virtual environment..." -ForegroundColor Yellow
if (-not (Test-Path ".venv\pyvenv.cfg")) {
    Write-Host "Virtual environment not found. Running setup..." -ForegroundColor Yellow
    python -m venv .venv
}

# Activate virtual environment
Write-Host "Activating virtual environment..." -ForegroundColor Yellow
. .venv\Scripts\Activate.ps1

# Start backend
Write-Host "Starting backend server (FastAPI on port 8000)..." -ForegroundColor Yellow
cd backend
python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000 &
BACKEND_PID=$!

# Start frontend
Write-Host "Starting frontend development server (Vite on port 5173)..." -ForegroundColor Yellow
cd ../frontend
npm run dev &
FRONTEND_PID=$!

Write-Host ""
Write-Host "Application running!" -ForegroundColor Green
Write-Host "Backend API: http://localhost:8000" -ForegroundColor White
Write-Host "Backend Health: http://localhost:8000/health" -ForegroundColor White
Write-Host "Frontend: http://localhost:5173" -ForegroundColor White
Write-Host "API Docs: http://localhost:8000/docs" -ForegroundColor White
Write-Host ""
Write-Host "To stop: Kill the processes with PIDs $BACKEND_PID and $FRONTEND_PID" -ForegroundColor Cyan