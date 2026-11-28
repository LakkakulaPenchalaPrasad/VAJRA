@echo off
title VAJRA Security Scanner Launcher
echo ========================================================
echo          STARTING VAJRA APPLICATION SERVICES
echo ========================================================
powershell -ExecutionPolicy Bypass -File "%~dp0run_vajra.ps1"
pause
