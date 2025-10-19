# Deployment Setup Script for Naukri Clone
# This script helps you prepare for deployment to Hostinger

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Naukri Clone - Deployment Setup" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Step 1: Check if in correct directory
$currentDir = Get-Location
if (-not (Test-Path ".\package.json")) {
    Write-Host "ERROR: Please run this script from the naukri-clone root directory" -ForegroundColor Red
    exit 1
}

Write-Host "[1/6] Checking project structure..." -ForegroundColor Yellow
if (Test-Path ".\backend") {
    Write-Host "  ✓ Backend directory found" -ForegroundColor Green
} else {
    Write-Host "  ✗ Backend directory not found" -ForegroundColor Red
    exit 1
}

# Step 2: Generate JWT Secret
Write-Host ""
Write-Host "[2/6] Generating JWT Secret..." -ForegroundColor Yellow
$jwtSecret = -join ((48..57) + (65..90) + (97..122) | Get-Random -Count 64 | ForEach-Object {[char]$_})
Write-Host "  ✓ JWT Secret generated" -ForegroundColor Green
Write-Host "  Copy this: $jwtSecret" -ForegroundColor Cyan

# Step 3: Check for environment files
Write-Host ""
Write-Host "[3/6] Checking environment files..." -ForegroundColor Yellow

if (Test-Path ".\backend\.env.production.example") {
    Write-Host "  ✓ Backend production template exists" -ForegroundColor Green
} else {
    Write-Host "  ✗ Backend production template missing" -ForegroundColor Red
}

if (Test-Path ".\.env.production.example") {
    Write-Host "  ✓ Frontend production template exists" -ForegroundColor Green
} else {
    Write-Host "  ✗ Frontend production template missing" -ForegroundColor Red
}

# Step 4: Check Git status
Write-Host ""
Write-Host "[4/6] Checking Git repository..." -ForegroundColor Yellow

if (Test-Path ".\.git") {
    Write-Host "  ✓ Git repository initialized" -ForegroundColor Green
    
    # Check for uncommitted changes
    $gitStatus = git status --porcelain
    if ($gitStatus) {
        Write-Host "  ⚠ You have uncommitted changes" -ForegroundColor Yellow
        Write-Host "    Run: git add ." -ForegroundColor Cyan
        Write-Host "         git commit -m 'Prepare for deployment'" -ForegroundColor Cyan
    } else {
        Write-Host "  ✓ No uncommitted changes" -ForegroundColor Green
    }
} else {
    Write-Host "  ✗ Git not initialized" -ForegroundColor Red
    Write-Host "    Run: git init" -ForegroundColor Cyan
}

# Step 5: Check dependencies
Write-Host ""
Write-Host "[5/6] Checking dependencies..." -ForegroundColor Yellow

if (Test-Path ".\node_modules") {
    Write-Host "  ✓ Root dependencies installed" -ForegroundColor Green
} else {
    Write-Host "  ⚠ Root dependencies not installed" -ForegroundColor Yellow
    Write-Host "    Run: npm install" -ForegroundColor Cyan
}

if (Test-Path ".\backend\node_modules") {
    Write-Host "  ✓ Backend dependencies installed" -ForegroundColor Green
} else {
    Write-Host "  ⚠ Backend dependencies not installed" -ForegroundColor Yellow
    Write-Host "    Run: cd backend && npm install" -ForegroundColor Cyan
}

# Step 6: Display next steps
Write-Host ""
Write-Host "[6/6] Next Steps:" -ForegroundColor Yellow
Write-Host ""
Write-Host "  1. Create Neon Database:" -ForegroundColor Cyan
Write-Host "     → Go to: https://neon.tech" -ForegroundColor White
Write-Host "     → Sign up and create a project" -ForegroundColor White
Write-Host "     → Copy the connection string" -ForegroundColor White
Write-Host ""
Write-Host "  2. Create production environment files:" -ForegroundColor Cyan
Write-Host "     → Copy backend\.env.production.example to backend\.env.production" -ForegroundColor White
Write-Host "     → Copy .env.production.example to .env.production" -ForegroundColor White
Write-Host ""
Write-Host "  3. Update backend\.env.production with:" -ForegroundColor Cyan
Write-Host "     DATABASE_URL=<your-neon-connection-string>" -ForegroundColor White
Write-Host "     JWT_SECRET=$jwtSecret" -ForegroundColor White
Write-Host "     FRONTEND_URL=https://yourdomain.com" -ForegroundColor White
Write-Host ""
Write-Host "  4. Update .env.production with:" -ForegroundColor Cyan
Write-Host "     NEXT_PUBLIC_API_URL=https://yourdomain.com/api" -ForegroundColor White
Write-Host ""
Write-Host "  5. Push to GitHub:" -ForegroundColor Cyan
Write-Host "     git add ." -ForegroundColor White
Write-Host "     git commit -m 'Production ready'" -ForegroundColor White
Write-Host "     git push origin main" -ForegroundColor White
Write-Host ""
Write-Host "  6. Follow DEPLOYMENT_CHECKLIST.md for Hostinger deployment" -ForegroundColor Cyan
Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Setup check complete!" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Generated JWT Secret (save this):" -ForegroundColor Yellow
Write-Host $jwtSecret -ForegroundColor Green
Write-Host ""
