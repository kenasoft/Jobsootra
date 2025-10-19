# Setup Production Environment Files
# This script creates the production environment files with your configuration

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Production Environment Setup" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Configuration values
$DATABASE_URL = "postgresql://neondb_owner:npg_vAJbzK58UQMk@ep-bitter-fog-a1xptgzj-pooler.ap-southeast-1.aws.neon.tech/neondb?sslmode=require"
$JWT_SECRET = "9a8f3aeb42b6a04e000f0ac64026db18eeafcbb4401c01250ce84b010bcb469ef8136b0ac8cc814302ac62d6043343ab9ccf3d8b5160a6e4a882aa1f9f14df1d"

# Ask for domain
Write-Host "Enter your domain name (e.g., yourdomain.com):" -ForegroundColor Yellow
Write-Host "Press Enter to use 'yourdomain.com' as placeholder" -ForegroundColor Gray
$domain = Read-Host "Domain"
if ([string]::IsNullOrWhiteSpace($domain)) {
    $domain = "yourdomain.com"
    Write-Host "Using placeholder: $domain" -ForegroundColor Gray
}

Write-Host ""
Write-Host "Creating production environment files..." -ForegroundColor Yellow

# Create backend .env.production
$backendEnv = @"
# Database - Neon PostgreSQL
DATABASE_URL="$DATABASE_URL"

# JWT Secret - KEEP THIS SECURE!
JWT_SECRET="$JWT_SECRET"

# App Configuration
PORT=4000
NODE_ENV=production

# Frontend URL
FRONTEND_URL="https://$domain"

# File Upload (Cloudinary) - Optional
CLOUDINARY_CLOUD_NAME=""
CLOUDINARY_API_KEY=""
CLOUDINARY_API_SECRET=""

# Email (Resend) - Optional
RESEND_API_KEY=""
"@

# Create frontend .env.production
$frontendEnv = @"
# Backend API URL
NEXT_PUBLIC_API_URL=https://$domain/api
"@

# Write backend file
try {
    $backendEnv | Out-File -FilePath "backend\.env.production" -Encoding UTF8
    Write-Host "  ✓ Created: backend\.env.production" -ForegroundColor Green
} catch {
    Write-Host "  ✗ Failed to create backend\.env.production" -ForegroundColor Red
    Write-Host "    Error: $_" -ForegroundColor Red
}

# Write frontend file
try {
    $frontendEnv | Out-File -FilePath ".env.production" -Encoding UTF8
    Write-Host "  ✓ Created: .env.production" -ForegroundColor Green
} catch {
    Write-Host "  ✗ Failed to create .env.production" -ForegroundColor Red
    Write-Host "    Error: $_" -ForegroundColor Red
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Configuration Summary" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Database:" -ForegroundColor Yellow
Write-Host "  Neon PostgreSQL (ap-southeast-1)" -ForegroundColor White
Write-Host ""
Write-Host "JWT Secret:" -ForegroundColor Yellow
Write-Host "  Generated and configured" -ForegroundColor White
Write-Host ""
Write-Host "Domain:" -ForegroundColor Yellow
Write-Host "  https://$domain" -ForegroundColor White
Write-Host ""
Write-Host "API URL:" -ForegroundColor Yellow
Write-Host "  https://$domain/api" -ForegroundColor White
Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Next Steps" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "1. Verify the files were created:" -ForegroundColor Yellow
Write-Host "   - backend\.env.production" -ForegroundColor White
Write-Host "   - .env.production" -ForegroundColor White
Write-Host ""
Write-Host "2. If you used placeholder domain, update it:" -ForegroundColor Yellow
Write-Host "   - Edit backend\.env.production" -ForegroundColor White
Write-Host "   - Edit .env.production" -ForegroundColor White
Write-Host ""
Write-Host "3. Test database connection:" -ForegroundColor Yellow
Write-Host "   cd backend" -ForegroundColor White
Write-Host "   npx prisma generate" -ForegroundColor White
Write-Host "   npx prisma migrate deploy" -ForegroundColor White
Write-Host ""
Write-Host "4. Follow deployment guide:" -ForegroundColor Yellow
Write-Host "   See QUICK_DEPLOY_GUIDE.md" -ForegroundColor White
Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Setup Complete!" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
