@echo off
setlocal
set LOGDIR=%~dp0logs
if not exist "%LOGDIR%" mkdir "%LOGDIR%"
echo ========== %date% %time% ========== >> "%LOGDIR%\backend.log"
echo Starting backend at %date% %time% >> "%LOGDIR%\backend.log"
cd /d "%~dp0backend" || (echo Failed to cd to %~dp0backend >> "%LOGDIR%\backend.log" & pause & exit /b 1)
where npm >nul 2>&1 || (echo npm not found >> "%LOGDIR%\backend.log" & pause & exit /b 1)
npm start 1>>"%LOGDIR%\backend.log" 2>&1
endlocal
