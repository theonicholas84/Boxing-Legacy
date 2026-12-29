@echo off
cd /d "%~dp0"
where node >nul 2>nul || (echo Pasang Node.js 24 terlebih dahulu. & pause & exit /b 1)
start "" /b cmd /c "timeout /t 2 /nobreak >nul & start http://127.0.0.1:4182"
node play.mjs
pause
