@echo off
title TaptoZervexo - Automatic GitHub Publisher
echo =============================================
echo    TaptoZervexo - Automatic GitHub Publisher
echo =============================================
echo.

set /p REPO_URL="Enter your client's GitHub repository URL: "

if "%REPO_URL%"=="" (
    echo Error: Repository URL is required.
    pause
    exit /b 1
)

echo.
echo 1. Initializing Git repository...
git init

echo 2. Detecting and staging all files...
git add -A

echo 3. Creating commit...
git commit -m "Deploy TaptoZervexo by UDAY & HRUDAY"

echo 4. Setting default branch to main...
git branch -M main

echo 5. Linking remote repository...
git remote remove origin 2>nul
git remote add origin %REPO_URL%

echo 6. Pushing to GitHub...
git push -u origin main

echo.
echo =============================================
echo   Success! Files pushed to GitHub repository.
echo =============================================
echo.
pause
