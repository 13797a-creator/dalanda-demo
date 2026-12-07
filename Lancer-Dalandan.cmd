@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js est necessaire pour lancer DALANDA.
  pause
  exit /b 1
)
set "DALANDAN_PORT=4173"
start "DALANDA" /min node "%~dp0server.mjs"
powershell -NoProfile -Command "for ($i=0; $i -lt 20; $i++) { try { $r=Invoke-WebRequest 'http://127.0.0.1:4173/' -UseBasicParsing -TimeoutSec 1; if ($r.Content -like '*DALANDA*') { Start-Process 'http://127.0.0.1:4173/'; exit 0 } } catch {}; Start-Sleep -Milliseconds 250 }; exit 1"
if errorlevel 1 (
  echo Impossible d'ouvrir DALANDA sur le port 4173.
  pause
)
