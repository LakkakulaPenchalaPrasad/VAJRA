# ==============================================================================
#                      VAJRA SECURITY SCANNER - LAUNCHER
#       Industry Specialization Project (2026 - 2027 ODD SEMESTER)
# ==============================================================================

Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "         STARTING VAJRA APPLICATION SERVICES             " -ForegroundColor Cyan
Write-Host "==========================================================" -ForegroundColor Cyan

$RootPath = Split-Path -Parent $MyInvocation.MyCommand.Definition
Set-Location $RootPath

# Ensure backend venv, .env, and frontend node_modules exist
$VenvPython = Join-Path $RootPath "backend\venv\Scripts\python.exe"
if (-not (Test-Path $VenvPython)) {
    Write-Host "`n[*] Creating Python virtual environment in backend\venv..." -ForegroundColor Yellow
    python -m venv "$RootPath\backend\venv"
    Write-Host "[*] Installing Python dependencies..." -ForegroundColor Yellow
    & $VenvPython -m pip install -r "$RootPath\backend\requirements.txt"
}

$EnvFile = Join-Path $RootPath "backend\.env"
$EnvExample = Join-Path $RootPath "backend\.env.example"
if (-not (Test-Path $EnvFile) -and (Test-Path $EnvExample)) {
    Write-Host "[*] Creating backend\.env from .env.example..." -ForegroundColor Yellow
    Copy-Item $EnvExample $EnvFile
}

$NodeModules = Join-Path $RootPath "frontend\node_modules"
if (-not (Test-Path $NodeModules)) {
    Write-Host "`n[*] Installing frontend npm dependencies..." -ForegroundColor Yellow
    Push-Location "$RootPath\frontend"
    npm install
    Pop-Location
}

$DockerInstalled = $null -ne (Get-Command docker -ErrorAction SilentlyContinue)
$DockerRunning = $false

if ($DockerInstalled) {
    docker info *> $null
    if ($LASTEXITCODE -eq 0) {
        $DockerRunning = $true
    }
}

$BackendDbUrl = "postgresql+asyncpg://postgres:postgres@localhost:5432/vajra"

if ($DockerRunning) {
    Write-Host "`n[1/3] Docker detected. Starting PostgreSQL service (docker compose up -d db)..." -ForegroundColor Yellow
    docker compose up -d db

    Write-Host "[*] Waiting for PostgreSQL healthcheck..." -ForegroundColor Yellow
    $Attempts = 0
    $MaxAttempts = 15
    $DbHealthy = $false

    while ($Attempts -lt $MaxAttempts) {
        $Health = docker inspect --format='{{json .State.Health.Status}}' vajra-postgres 2>$null
        if ($Health -like "*healthy*") {
            $DbHealthy = $true
            break
        }
        Start-Sleep -Seconds 2
        $Attempts++
    }

    if ($DbHealthy) {
        Write-Host "[+] PostgreSQL is healthy and accepting connections!" -ForegroundColor Green
    } else {
        Write-Host "[!] PostgreSQL healthcheck took longer than expected, continuing..." -ForegroundColor Yellow
    }

    Write-Host "[*] Running database migrations (alembic upgrade head)..." -ForegroundColor Yellow
    Push-Location "$RootPath\backend"
    & $VenvPython -m alembic -c "$RootPath\backend\alembic.ini" upgrade head
    Pop-Location
} else {
    Write-Host "`n[!] Notice: Docker is not installed or the Docker daemon is not running." -ForegroundColor Yellow
    Write-Host "[!] Falling back automatically to local SQLite (DATABASE_URL=sqlite+aiosqlite:///./vajra.db)..." -ForegroundColor Cyan
    $BackendDbUrl = "sqlite+aiosqlite:///./vajra.db"
    $env:DATABASE_URL = $BackendDbUrl

    Write-Host "[*] Running database migrations for SQLite (alembic upgrade head)..." -ForegroundColor Yellow
    Push-Location "$RootPath\backend"
    & $VenvPython -m alembic -c "$RootPath\backend\alembic.ini" upgrade head
    Pop-Location
}

# 2. Start FastAPI Backend Server
Write-Host "`n[2/3] Starting FastAPI Backend on http://127.0.0.1:8000..." -ForegroundColor Yellow
$BackendCmd = "cd '$RootPath\backend'; `$env:DATABASE_URL='$BackendDbUrl'; .\venv\Scripts\python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload"
$BackendJob = Start-Process powershell -ArgumentList "-NoExit", "-Command", $BackendCmd -PassThru

Start-Sleep -Seconds 2

# 3. Start Vite React Frontend
Write-Host "`n[3/3] Starting React Vite Frontend on http://127.0.0.1:5173..." -ForegroundColor Yellow
$FrontendJob = Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$RootPath\frontend'; npm run dev" -PassThru

Start-Sleep -Seconds 3

# 4. Open Browser
Write-Host "`n==========================================================" -ForegroundColor Green
Write-Host "[+] VAJRA Application is online!" -ForegroundColor Green
Write-Host "    - Frontend Dashboard: http://127.0.0.1:5173" -ForegroundColor White
Write-Host "    - Swagger API Docs:   http://127.0.0.1:8000/docs" -ForegroundColor White
Write-Host "    - Database Mode:      $($BackendDbUrl.Split(':')[0])" -ForegroundColor White
Write-Host "==========================================================" -ForegroundColor Green

Start-Process "http://127.0.0.1:5173"
