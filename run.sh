#!/bin/bash
echo "=========================================================="
echo "   Adaptive Pedagogical Intelligence System - Starter"
echo "=========================================================="

# Terminate both jobs if Ctrl+C is pressed
cleanup() {
  echo ""
  echo "Terminating dev servers..."
  kill $BACKEND_PID 2>/dev/null
  kill $FRONTEND_PID 2>/dev/null
  exit
}
trap cleanup SIGINT

# Run Backend
echo "[1/2] Launching FastAPI Backend on http://localhost:8000..."
cd backend
python -m uvicorn app.main:app --reload --port 8000 &
BACKEND_PID=$!
cd ..

# Run Frontend
echo "[2/2] Launching Next.js Frontend on http://localhost:3000..."
cd frontend
npm run dev &
FRONTEND_PID=$!
cd ..

echo ""
echo "Both services are running in the background."
echo "Open http://localhost:3000 in your browser to experience the MVP!"
echo "Press Ctrl+C to terminate both servers."
echo "=========================================================="

wait
