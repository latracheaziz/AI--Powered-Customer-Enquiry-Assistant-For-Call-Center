@echo off
echo ===================================================
echo     Launching AI Voice Evaluator (Monolith Mode)
echo ===================================================

echo [1/2] Building Frontend...
cd frontend
call npm install
call npm run build
cd ..

echo [2/2] Starting Backend (Serving Frontend + API)...
cd backend
call venv\Scripts\activate
.\venv\Scripts\python.exe -m uvicorn app.main:app --host 0.0.0.0 --port 10000

echo.
echo Monolith app is running!
echo Access the unified app at http://localhost:10000
echo.
pause
