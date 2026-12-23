Write-Host "=============================================" -ForegroundColor Cyan
Write-Host "   TaptoZervexo - Automatic GitHub Publisher" -ForegroundColor Cyan
Write-Host "=============================================" -ForegroundColor Cyan
Write-Host ""

$repoUrl = Read-Host "Enter your client's GitHub repository URL"

if (-not $repoUrl) {
    Write-Host "Error: Repository URL is required." -ForegroundColor Red
    exit 1
}

Write-Host "`n1. Initializing Git repository..." -ForegroundColor Yellow
git init

Write-Host "2. Detecting and staging all files..." -ForegroundColor Yellow
git add -A

Write-Host "3. Creating commit..." -ForegroundColor Yellow
git commit -m "Deploy TaptoZervexo by UDAY & HRUDAY"

Write-Host "4. Setting default branch to main..." -ForegroundColor Yellow
git branch -M main

Write-Host "5. Linking remote repository..." -ForegroundColor Yellow
git remote remove origin 2>$null
git remote add origin $repoUrl

Write-Host "6. Pushing to GitHub..." -ForegroundColor Yellow
git push -u origin main

Write-Host "`n=============================================" -ForegroundColor Green
Write-Host "  Success! Files pushed to GitHub repository." -ForegroundColor Green
Write-Host "=============================================" -ForegroundColor Green
