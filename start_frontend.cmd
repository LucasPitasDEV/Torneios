@echo off
setlocal
set LOGDIR=%~dp0logs
if not exist "%LOGDIR%" mkdir "%LOGDIR%"
echo ========== %date% %time% ========== >> "%LOGDIR%\frontend.log"
echo Starting frontend at %date% %time% >> "%LOGDIR%\frontend.log"
cd /d "%~dp0frontend" || (echo Failed to cd to %~dp0frontend >> "%LOGDIR%\frontend.log" & pause & exit /b 1)
where npm >nul 2>&1 || (echo npm not found >> "%LOGDIR%\frontend.log" & pause & exit /b 1)
npm run start-mobile 1>>"%LOGDIR%\frontend.log" 2>&1
endlocal
