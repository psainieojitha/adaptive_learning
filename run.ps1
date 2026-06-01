Write-Host "==========================================================" -ForegroundColor Magenta
Write-Host "   Adaptive Pedagogical Intelligence System - Starter" -ForegroundColor Magenta
Write-Host "==========================================================" -ForegroundColor Magenta

# Run FastAPI Backend in a new window
Write-Host "[1/2] Launching FastAPI Backend on http://localhost:8000..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd backend; python -m uvicorn app.main:app --reload --port 8000"

# Run Next.js Frontend in a new window
Write-Host "[2/2] Launching Next.js Frontend on http://localhost:3000..." -ForegroundColor Blue
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd frontend; npm run dev"

Write-Host ""
Write-Host "Both services are starting in separate console windows." -ForegroundColor Magenta
Write-Host "Open http://localhost:3000 in your browser to experience the MVP!" -ForegroundColor Magenta
Write-Host "==========================================================" -ForegroundColor Magenta
