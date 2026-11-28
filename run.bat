@echo off
REM Starts the Roman Urdu Sentiment app.
REM Builds the frontend if needed, then serves everything on one port.

setlocal
cd /d "%~dp0"

echo.
echo  Building frontend...
cd frontend
call npm run build
if errorlevel 1 (
  echo  Frontend build failed.
  exit /b 1
)
cd ..

echo.
echo  Starting server at http://localhost:8000
echo  Press Ctrl+C to stop.
echo.
cd backend
..\.venv\Scripts\python.exe -m uvicorn app.main:app --host 0.0.0.0 --port 8000

endlocal
