# PostgreSQL Password Reset Script
# Run this as Administrator

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "PostgreSQL Password Reset Script" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Check if running as administrator
$isAdmin = ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)

if (-not $isAdmin) {
    Write-Host "ERROR: This script must be run as Administrator!" -ForegroundColor Red
    Write-Host "Right-click PowerShell and select 'Run as Administrator'" -ForegroundColor Yellow
    pause
    exit 1
}

Write-Host "Step 1: Stopping PostgreSQL service..." -ForegroundColor Yellow
Stop-Service postgresql-x64-17 -Force
Write-Host "✅ PostgreSQL stopped" -ForegroundColor Green
Write-Host ""

Write-Host "Step 2: Backing up pg_hba.conf..." -ForegroundColor Yellow
$pgHbaPath = "C:\Program Files\PostgreSQL\17\data\pg_hba.conf"
$backupPath = "C:\Program Files\PostgreSQL\17\data\pg_hba.conf.backup"

Copy-Item $pgHbaPath $backupPath -Force
Write-Host "✅ Backup created: $backupPath" -ForegroundColor Green
Write-Host ""

Write-Host "Step 3: Modifying pg_hba.conf to allow trust authentication..." -ForegroundColor Yellow
$content = Get-Content $pgHbaPath
$newContent = $content -replace 'scram-sha-256', 'trust' -replace 'md5', 'trust'
$newContent | Set-Content $pgHbaPath
Write-Host "✅ pg_hba.conf modified" -ForegroundColor Green
Write-Host ""

Write-Host "Step 4: Starting PostgreSQL service..." -ForegroundColor Yellow
Start-Service postgresql-x64-17
Start-Sleep -Seconds 3
Write-Host "✅ PostgreSQL started" -ForegroundColor Green
Write-Host ""

Write-Host "Step 5: Setting new password..." -ForegroundColor Yellow
Write-Host "Please enter your new PostgreSQL password:" -ForegroundColor Cyan
$newPassword = Read-Host "New Password" -AsSecureString
$plainPassword = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($newPassword))

$sqlCommand = "ALTER USER postgres WITH PASSWORD '$plainPassword';"
$env:PGPASSWORD = ""
& "C:\Program Files\PostgreSQL\17\bin\psql.exe" -U postgres -d postgres -c $sqlCommand

if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Password changed successfully!" -ForegroundColor Green
} else {
    Write-Host "❌ Failed to change password" -ForegroundColor Red
    exit 1
}
Write-Host ""

Write-Host "Step 6: Restoring pg_hba.conf..." -ForegroundColor Yellow
Copy-Item $backupPath $pgHbaPath -Force
Write-Host "✅ pg_hba.conf restored" -ForegroundColor Green
Write-Host ""

Write-Host "Step 7: Restarting PostgreSQL service..." -ForegroundColor Yellow
Restart-Service postgresql-x64-17
Start-Sleep -Seconds 3
Write-Host "✅ PostgreSQL restarted" -ForegroundColor Green
Write-Host ""

Write-Host "Step 8: Testing new password..." -ForegroundColor Yellow
$env:PGPASSWORD = $plainPassword
$testResult = & "C:\Program Files\PostgreSQL\17\bin\psql.exe" -U postgres -d postgres -c "SELECT 1;" 2>&1

if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Password verified successfully!" -ForegroundColor Green
    Write-Host ""
    Write-Host "========================================" -ForegroundColor Green
    Write-Host "SUCCESS! Your new password is set." -ForegroundColor Green
    Write-Host "========================================" -ForegroundColor Green
    Write-Host ""
    Write-Host "Now update your .env file with:" -ForegroundColor Cyan
    Write-Host "DATABASE_URL=`"postgresql://postgres:$plainPassword@localhost:5432/joblomo?schema=public`"" -ForegroundColor White
} else {
    Write-Host "❌ Password verification failed" -ForegroundColor Red
}

Write-Host ""
Write-Host "Press any key to exit..."
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
