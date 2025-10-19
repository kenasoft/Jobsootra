# Push to GitHub Script

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Push JobSootra to GitHub" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Commit
Write-Host "[1/3] Committing changes..." -ForegroundColor Yellow
git commit -m "Production ready for JobSootra.com deployment"

if ($LASTEXITCODE -eq 0) {
    Write-Host "  ✓ Changes committed" -ForegroundColor Green
} else {
    Write-Host "  ⚠ Commit failed or nothing to commit" -ForegroundColor Yellow
}

Write-Host ""

# Check if remote exists
Write-Host "[2/3] Checking GitHub remote..." -ForegroundColor Yellow
$remoteUrl = git remote get-url origin 2>$null

if ($remoteUrl) {
    Write-Host "  ✓ Remote found: $remoteUrl" -ForegroundColor Green
} else {
    Write-Host "  ✗ No remote configured" -ForegroundColor Red
    Write-Host ""
    Write-Host "Please add your GitHub repository:" -ForegroundColor Yellow
    Write-Host "  git remote add origin https://github.com/YOUR_USERNAME/REPO_NAME.git" -ForegroundColor White
    exit 1
}

Write-Host ""

# Push
Write-Host "[3/3] Pushing to GitHub..." -ForegroundColor Yellow
git push origin main

if ($LASTEXITCODE -eq 0) {
    Write-Host "  ✓ Pushed to GitHub successfully!" -ForegroundColor Green
} else {
    Write-Host "  ⚠ Push failed. Trying 'master' branch..." -ForegroundColor Yellow
    git push origin master
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "  ✓ Pushed to GitHub successfully!" -ForegroundColor Green
    } else {
        Write-Host "  ✗ Push failed" -ForegroundColor Red
        Write-Host "  Try manually: git push origin main" -ForegroundColor Yellow
    }
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  GitHub Push Complete!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Next: Deploy to Hostinger" -ForegroundColor Yellow
Write-Host "  See: DEPLOY_NOW.md" -ForegroundColor White
Write-Host ""
