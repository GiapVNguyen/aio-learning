@echo off
chcp 65001 > nul
title Sync AIO 2026 Study Hub to GitHub...
cd /d "%~dp0"
cls
echo ================================================================
echo   SYNCING AIO 2026 STUDY HUB TO GITHUB PAGES...
echo ================================================================
echo.

echo Updating cache-busting version in index.html...
powershell -NoProfile -Command "$v = Get-Date -Format 'yyyyMMddHHmmss'; $c = Get-Content 'index.html' -Raw; $c = [regex]::Replace($c, '(styles\.css|app\.js|data/[^\"?]+\.js)(\?v=\d+)?', ('$1?v=' + $v)); Set-Content 'index.html' $c -NoNewline -Encoding UTF8"

git add .
git commit -m "Update AIO 2026 Study Hub (%date% %time%)"

echo.
echo Pushing to GitHub (origin main)...
git push -u origin main

echo.
echo ================================================================
echo   DONE! GitHub Pages will refresh in ~30 seconds.
echo ================================================================
echo.
timeout /t 5
