@echo off
setlocal
cd /d "%~dp0"
docker info >nul 2>&1
if errorlevel 1 (
  echo Ouvrez Docker Desktop en mode conteneurs Linux puis relancez ce fichier.
  pause
  exit /b 1
)
docker compose up -d --build
if errorlevel 1 goto failed
powershell -NoProfile -Command "for ($i=0; $i -lt 60; $i++) { try { $r=Invoke-RestMethod 'http://127.0.0.1:3000/api/version' -TimeoutSec 2; if ($r.version -eq '2.5.0') { exit 0 } } catch {}; Start-Sleep 2 }; exit 1"
if errorlevel 1 goto failed
start "" "http://127.0.0.1:3000"
exit /b 0
:failed
echo Echec du demarrage. Consultez les messages ci-dessous.
docker compose logs --tail 30 app
pause
exit /b 1
