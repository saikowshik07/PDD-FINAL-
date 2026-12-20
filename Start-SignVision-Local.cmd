@echo off
setlocal
cd /d "%~dp0"

where node >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Install Node.js 22 LTS, then reopen this launcher.
    goto :failed
)
where npm >nul 2>&1
if errorlevel 1 (
    echo [ERROR] npm is missing. Reinstall Node.js with npm enabled.
    goto :failed
)

set "PY_EXE=%~dp0.venv\Scripts\python.exe"
if exist "%PY_EXE%" goto :checkpython
py -3.12 -c "import sys; assert sys.version_info[:2] == (3, 12)" >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Install Python 3.12 for Windows from python.org with the Python launcher enabled.
    goto :failed
)
echo Creating the Python environment in this project...
py -3.12 -m venv "%~dp0.venv"
if errorlevel 1 goto :failed

:checkpython
"%PY_EXE%" -c "import sys; assert sys.version_info[:2] == (3, 12)" >nul 2>&1
if errorlevel 1 (
    echo [ERROR] The project .venv needs Python 3.12. Rename .venv and reopen this launcher.
    goto :failed
)
echo Installing Python recognition dependencies...
"%PY_EXE%" -m pip install -r backend\requirements.txt
if errorlevel 1 goto :failed

echo Installing backend dependencies...
call npm ci --no-audit --no-fund
if errorlevel 1 goto :failed
echo Building the web app...
pushd frontend
call npm ci --no-audit --no-fund
if errorlevel 1 (
    popd
    goto :failed
)
call npm run build
if errorlevel 1 (
    popd
    goto :failed
)
popd

echo Starting SignVision AI recognition on 127.0.0.1:8000...
start "SignVision-Inference" "%PY_EXE%" backend\ai_service.py --serve --host 127.0.0.1 --port 8000
powershell -NoProfile -Command "$ready=$false; for($i=0;$i -lt 60;$i++){try{$r=Invoke-WebRequest -UseBasicParsing -Uri 'http://127.0.0.1:8000/health' -TimeoutSec 2; if($r.StatusCode -eq 200){$ready=$true;break}}catch{}; Start-Sleep -Seconds 1}; if(-not $ready){exit 1}"
if errorlevel 1 (
    echo [ERROR] Recognition did not start. Check the SignVision-Inference window.
    goto :failed
)
set "INFERENCE_SERVICE_URL=http://127.0.0.1:8000"
set "PYTHON_SERVICE_URL=http://127.0.0.1:8000"
set "PORT=5000"
echo Open http://localhost:5000 after the server reports it is ready.
echo Keep this window and the recognition window open.
node backend\server.js
if errorlevel 1 goto :failed
exit /b 0

:failed
echo Setup or startup failed. Review the error above.
pause
exit /b 1
