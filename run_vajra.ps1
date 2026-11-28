# ==============================================================================
#                      VAJRA SECURITY SCANNER - LAUNCHER
#       Industry Specialization Project (2026 - 2027 ODD SEMESTER)
# ==============================================================================

Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "         STARTING VAJRA APPLICATION SERVICES             " -ForegroundColor Cyan
Write-Host "==========================================================" -ForegroundColor Cyan

$RootPath = Split-Path -Parent $MyInvocation.MyCommand.Definition

# 1. Start FastAPI Backend Server
Write-Host "[1/2] Starting FastAPI Backend on http://127.0.0.1:8000..." -ForegroundColor Yellow
$BackendJob = Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$RootPath\backend'; .\venv\Scripts\python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload" -PassThru

Start-Sleep -Seconds 2

# 2. Start Vite React Frontend
Write-Host "[2/2] Starting React Vite Frontend on http://127.0.0.1:5173..." -ForegroundColor Yellow
$FrontendJob = Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$RootPath\frontend'; npm run dev" -PassThru

Start-Sleep -Seconds 3

# 3. Open Browser
Write-Host "`n[+] Both services are online!" -ForegroundColor Green
Write-Host "    - Frontend Dashboard: http://127.0.0.1:5173" -ForegroundColor White
Write-Host "    - Swagger API Docs:   http://127.0.0.1:8000/docs" -ForegroundColor White

Start-Process "http://127.0.0.1:5173"
