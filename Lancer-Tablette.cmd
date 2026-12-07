@echo off
setlocal
chcp 65001 >nul
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js est necessaire pour lancer DALANDA.
  pause
  exit /b 1
)
set "DALANDAN_PORT=4174"
node server.mjs --tablet
if errorlevel 1 pause
