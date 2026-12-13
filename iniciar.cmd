@echo off
cd /d "%~dp0"
if exist .venv\Scripts\python.exe (
  .venv\Scripts\python.exe -m codigo.cli servir --abrir
) else (
  python -m codigo.cli servir --abrir
)
if errorlevel 1 pause
