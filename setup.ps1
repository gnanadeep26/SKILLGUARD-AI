# SKILLGUARD AI - Setup Script
# This script sets up the complete project on Windows

Write-Host "SKILLGUARD AI - Project Setup" -ForegroundColor Cyan
Write-Host "==============================" -ForegroundColor Cyan

# Check if Python is available
Write-Host "Checking Python availability..." -ForegroundColor Yellow
python --version 2>$null || { Write-Host "Python not found. Please install Python from https://python.org" -ForegroundColor Red; exit 1 }

# Check if Node.js is available
Write-Host "Checking Node.js availability..." -ForegroundColor Yellow
node --version 2>$null || { Write-Host "Node.js not found. Please install Node.js from https://nodejs.org" -ForegroundColor Red; exit 1 }

# Create virtual environment
Write-Host "Creating Python virtual environment..." -ForegroundColor Yellow
python -m venv .venv
.\.venv\Scripts\Activate.ps1

# Install Python dependencies
Write-Host "Installing Python dependencies..." -ForegroundColor Yellow
pip install -r requirements.txt

# Install Node.js dependencies
Write-Host "Installing Node.js dependencies..." -ForegroundColor Yellow
npm install

# Create .env file from example
Write-Host "Creating .env file..." -ForegroundColor Yellow
if (-not (Test-Path ".env")) {
    Copy-Item ".env.example" ".env"
    Write-Host "Created .env file. Please edit with your credentials." -ForegroundColor Cyan
}

# Run database migrations
Write-Host "Running database migrations..." -ForegroundColor Yellow
cd backend
python -m alembic upgrade head 2>$null || python -m backend.setup_db

Write-Host "Setup complete!" -ForegroundColor Green
Write-Host "To start the application:" -ForegroundColor White
Write-Host "  1. Start backend: cd backend && . .venv\Scripts\Activate.ps1 && uvicorn app.main:app --reload" -ForegroundColor Yellow
Write-Host "  2. Start frontend: cd frontend && npm run dev" -ForegroundColor Yellow
Write-Host "  3. Open browser: http://localhost:5173" -ForegroundColor Cyan