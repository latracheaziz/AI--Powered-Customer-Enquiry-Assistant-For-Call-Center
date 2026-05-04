@echo off
echo ===================================================
echo     Launching AI Voice Evaluator Full-Stack App
echo ===================================================

echo [1/2] Launching Backend Server (FastAPI + Local AI)
start "Backend Server" cmd /k "cd backend && call venv\Scripts\activate && .\venv\Scripts\python.exe -m uvicorn app.main:app --reload"

echo [2/2] Launching Frontend Interface (React UI)
start "Frontend UI" cmd /k "cd frontend && npm run dev"

echo.
echo Both the Unified Backend and the Frontend have been launched in new windows!
echo You can now access your dashboard at http://localhost:5173 
echo.
pause
