param(
    [switch]$Install = $false
)

$RootDir = $PSScriptRoot
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
Write-Host "  🛡️  ProctorSense AI — Dev Startup" -ForegroundColor Cyan
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan

# 1. Backend
Write-Host "`n▶ Starting Backend (port 5000)…" -ForegroundColor Yellow
Set-Location "$RootDir\backend"
if ($Install -or -not (Test-Path "node_modules")) {
    npm install
}
npm run seed
Start-Process -NoNewWindow -FilePath "npm.cmd" -ArgumentList "run", "dev"

# 2. Frontend
Write-Host "`n▶ Starting Frontend (port 3000)…" -ForegroundColor Yellow
Set-Location "$RootDir\frontend"
if ($Install -or -not (Test-Path "node_modules")) {
    npm install
}
Start-Process -NoNewWindow -FilePath "npm.cmd" -ArgumentList "run", "dev"

# 3. AI Engine
Write-Host "`n▶ Starting AI Engine (port 8000)…" -ForegroundColor Yellow
Set-Location "$RootDir\ai-engine"
if (-not (Test-Path "venv")) {
    python -m venv venv
}

if ($Install) {
    & ".\venv\Scripts\pip.exe" install -r requirements.txt
}
Start-Process -NoNewWindow -FilePath ".\venv\Scripts\python.exe" -ArgumentList "main.py"

Write-Host "`n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
Write-Host "  ✅ All services are starting in background processes!" -ForegroundColor Green
Write-Host ""
Write-Host "  Frontend : http://localhost:3000"
Write-Host "  Backend  : http://localhost:5000"
Write-Host "  AI Engine: http://localhost:8000"
Write-Host ""
Write-Host "  Admin    : admin@proctorsense.ai / Admin@123"
Write-Host "  Student  : student@test.com     / Student@123"
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
Write-Host "`nTo stop services, close the terminal window or kill Node/Python processes manually."
