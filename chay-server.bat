@echo off
chcp 65001 > nul
title AIO 2026 Study Hub · Localhost (Port 8002)
cd /d "%~dp0"
cls
echo ================================================================
echo   AIO 2026 STUDY HUB LOCAL SERVER IS RUNNING!
echo ================================================================
echo.
echo   [1] Open in browser:
echo       http://localhost:8002/index.html
echo.
echo   (Port 8002 runs alongside Korean on 8000 and German on 8001!)
echo   (Press Ctrl + C or close this window to stop the server)
echo ================================================================
echo.
start "" "http://localhost:8002/index.html"
python -m http.server 8002 --bind 0.0.0.0
pause
