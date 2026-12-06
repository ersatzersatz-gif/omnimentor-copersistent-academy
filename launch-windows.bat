@echo off
title OmniMentor: Co-Persistent Universal Academy
cd /d "%~dp0"
where python >nul 2>nul
if %ERRORLEVEL% EQU 0 (
    echo Starting OmniMentor Local Hub (Off-Grid + Online Ready)...
    python server.py
) else (
    echo Opening OmniMentor directly in your default browser (Zero-Install Mode)...
    start "" "%~dp0index.html"
)
