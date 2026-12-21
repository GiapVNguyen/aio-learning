@echo off
chcp 65001 > nul
title Sync AIO 2026 Study Hub to GitHub...
cd /d "%~dp0"
cls
echo ================================================================
echo   SYNCING AIO 2026 STUDY HUB TO GITHUB PAGES...
echo ================================================================
echo.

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
