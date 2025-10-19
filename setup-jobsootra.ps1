# Setup JobSootra.com Production Environment
# Quick setup script for www.jobsootra.com

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  JobSootra.com - Production Setup" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Configuration
$DOMAIN = "www.jobsootra.com"
$DATABASE_URL = "postgresql://neondb_owner:npg_vAJbzK58UQMk@ep-bitter-fog-a1xptgzj-pooler.ap-southeast-1.aws.neon.tech/neondb?sslmode=require"
$JWT_SECRET = "9a8f3aeb42b6a04e000f0ac64026db18eeafcbb4401c01250ce84b010bcb469ef8136b0ac8cc814302ac62d6043343ab9ccf3d8b5160a6e4a882aa1f9f14df1d"

Write-Host "Domain: https://$DOMAIN" -ForegroundColor Green
Write-Host "Database: Neon PostgreSQL (Singapore)" -ForegroundColor Green
Write-Host ""

# Backend environment content
$backendEnv = @"
# Database - Neon PostgreSQL
DATABASE_URL="$DATABASE_URL"

# JWT Secret - KEEP THIS SECURE!
JWT_SECRET="$JWT_SECRET"

# App Configuration
PORT=4000
NODE_ENV=production

# Frontend URL
FRONTEND_URL="https://$DOMAIN"

# File Upload (Cloudinary) - Optional
CLOUDINARY_CLOUD_NAME=""
CLOUDINARY_API_KEY=""
CLOUDINARY_API_SECRET=""

# Email (Resend) - Optional
RESEND_API_KEY=""
"@

# Frontend environment content
$frontendEnv = @"
# Backend API URL
NEXT_PUBLIC_API_URL=https://$DOMAIN/api
"@

Write-Host "[1/4] Creating backend environment file..." -ForegroundColor Yellow
try {
    $backendEnv | Out-File -FilePath "backend\.env.production" -Encoding UTF8 -Force
    Write-Host "  ✓ Created: backend\.env.production" -ForegroundColor Green
} catch {
    Write-Host "  ✗ Failed: $_" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "[2/4] Creating frontend environment file..." -ForegroundColor Yellow
try {
    $frontendEnv | Out-File -FilePath ".env.production" -Encoding UTF8 -Force
    Write-Host "  ✓ Created: .env.production" -ForegroundColor Green
} catch {
    Write-Host "  ✗ Failed: $_" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "[3/4] Verifying files..." -ForegroundColor Yellow
if (Test-Path "backend\.env.production") {
    Write-Host "  ✓ backend\.env.production exists" -ForegroundColor Green
} else {
    Write-Host "  ✗ backend\.env.production missing" -ForegroundColor Red
}

if (Test-Path ".env.production") {
    Write-Host "  ✓ .env.production exists" -ForegroundColor Green
} else {
    Write-Host "  ✗ .env.production missing" -ForegroundColor Red
}

Write-Host ""
Write-Host "[4/4] Configuration Summary" -ForegroundColor Yellow
Write-Host ""
Write-Host "  Domain:     https://$DOMAIN" -ForegroundColor White
Write-Host "  API URL:    https://$DOMAIN/api" -ForegroundColor White
Write-Host "  Database:   Neon PostgreSQL" -ForegroundColor White
Write-Host "  Region:     Singapore (ap-southeast-1)" -ForegroundColor White
Write-Host ""

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Setup Complete! ✓" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "Next Steps:" -ForegroundColor Yellow
Write-Host ""
Write-Host "1. Test database connection:" -ForegroundColor Cyan
Write-Host "   cd backend" -ForegroundColor White
Write-Host "   npx prisma generate" -ForegroundColor White
Write-Host "   npx prisma migrate deploy" -ForegroundColor White
Write-Host ""
Write-Host "2. Commit to Git:" -ForegroundColor Cyan
Write-Host "   git add ." -ForegroundColor White
Write-Host "   git commit -m 'Production ready for JobSootra.com'" -ForegroundColor White
Write-Host "   git push origin main" -ForegroundColor White
Write-Host ""
Write-Host "3. Deploy to Hostinger:" -ForegroundColor Cyan
Write-Host "   Follow QUICK_DEPLOY_GUIDE.md" -ForegroundColor White
Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
