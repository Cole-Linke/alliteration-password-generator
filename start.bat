@echo off
setlocal 

REM ------------------------------------------
REM Project Root
REM ------------------------------------------
cd /d "%~dp0"

REM ------------------------------------------
REM Backend Setup: create venv, install dependencies, start API
REM ------------------------------------------
set "BACKEND_DIR=backend"
set "VENV_DIR=%BACKEND_DIR%\.venv"
set "PYTHON_EXEC=%VENV_DIR%\Scripts\python.exe"

if not exist "%BACKEND_DIR%" (
    echo [ERROR] backend folder not found.
    pause
    exit /b 1
)

if not exist "%PYTHON_EXEC%" (
    echo [INFO] Creating Python virtual environment in %VENV_DIR%...
    python -m venv "%VENV_DIR%"
    if errorlevel 1 (
        echo [ERROR] Failed to create virtual environment. Is Python installed and in your PATH?
        pause
        exit /b 1
    )
)

echo [INFO] Installing/updating backend dependencies...
"%PYTHON_EXEC%" -m pip install --upgrade pip >nul
"%PYTHON_EXEC%" -m pip install -r "%BACKEND_DIR%\requirements.txt"
if errorlevel 1 (
    echo [ERROR] Failed to install backend dependencies.
    pause
    exit /b 1
)

start "Alliteration API" cmd /k "cd /d %BACKEND_DIR% && "".venv\Scripts\python.exe"" -m uvicorn api:app --reload --host 127.0.0.1 --port 8000"


REM ----------------------------------------------------------
REM Frontend Setup: npm install, start dev server
REM ----------------------------------------------------------
set "FRONTEND_DIR=frontend"

if not exist "%FRONTEND_DIR%" (
    echo [ERROR] frontend folder not found.
    pause
    exit /b 1
)

if not exist "%FRONTEND_DIR%\node_modules" (
    echo [INFO] Installing frontend dependencies...
    pushd "%FRONTEND_DIR%"
    call npm install
    if errorlevel 1 (
        echo [ERROR] Failed to install frontend dependencies. Is Node.js and npm installed?
        popd
        pause
        exit /b 1
    )
    popd
)

start "Alliteration React" cmd /k "cd /d %FRONTEND_DIR% && call npm run dev"

REM ----------------------------------------------------------
REM Open browser
REM ----------------------------------------------------------
timeout /t 2 >nul
start http://localhost:5173/

endlocal