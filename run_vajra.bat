@echo off
title VAJRA Security Scanner Launcher
echo ========================================================
echo          STARTING VAJRA APPLICATION SERVICES
echo ========================================================
powershell -ExecutionPolicy Bypass -File "%~dp0run_vajra.ps1"
if %ERRORLEVEL% NEQ 0 (
    echo Launcher encountered an error code %ERRORLEVEL%.
    pause
)
