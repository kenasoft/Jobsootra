# Script to Create Super Admin Account
Write-Host "🔐 Creating Super Admin Account for Joblomo" -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""

$baseUrl = "http://localhost:4000/api"

# Check if backend is running
Write-Host "Checking if backend is running..." -ForegroundColor Yellow
try {
    $healthCheck = Invoke-RestMethod -Uri "$baseUrl" -Method GET -ErrorAction Stop
    Write-Host "✅ Backend is running!" -ForegroundColor Green
} catch {
    Write-Host "❌ Backend is not running!" -ForegroundColor Red
    Write-Host "Please start the backend first:" -ForegroundColor Yellow
    Write-Host "  cd backend" -ForegroundColor White
    Write-Host "  npm run start:dev" -ForegroundColor White
    Write-Host ""
    pause
    exit 1
}

Write-Host ""

# Create Super Admin
Write-Host "Creating Super Admin account..." -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "$baseUrl/auth/register" -Method POST -ContentType "application/json" -Body '{"email":"admin@joblomo.com","password":"Admin123!","name":"Super Admin","role":"SUPER_ADMIN"}' -ErrorAction Stop
    Write-Host "✅ Super Admin created successfully!" -ForegroundColor Green
    Write-Host ""
    Write-Host "============================================" -ForegroundColor Green
    Write-Host "Admin Account Details:" -ForegroundColor Green
    Write-Host "============================================" -ForegroundColor Green
    Write-Host "Email:    admin@joblomo.com" -ForegroundColor White
    Write-Host "Password: Admin123!" -ForegroundColor White
    Write-Host ""
    Write-Host "Now you can:" -ForegroundColor Yellow
    Write-Host "1. Go to http://localhost:3000/login" -ForegroundColor White
    Write-Host "2. Login with the above credentials" -ForegroundColor White
    Write-Host "3. You will be redirected to /admin/dashboard" -ForegroundColor White
    Write-Host ""
} catch {
    if ($_.Exception.Response.StatusCode -eq 409) {
        Write-Host "⚠️  Admin account already exists!" -ForegroundColor Yellow
        Write-Host ""
        Write-Host "Login Details:" -ForegroundColor Cyan
        Write-Host "Email:    admin@joblomo.com" -ForegroundColor White
        Write-Host "Password: Admin123!" -ForegroundColor White
        Write-Host ""
        Write-Host "Go to: http://localhost:3000/login" -ForegroundColor White
    } else {
        Write-Host "❌ Failed to create admin: $($_.Exception.Message)" -ForegroundColor Red
    }
}

Write-Host ""
Write-Host "Press any key to exit..."
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
