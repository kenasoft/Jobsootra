# Test PostgreSQL Connection Script
Write-Host "Testing PostgreSQL Connection..." -ForegroundColor Cyan
Write-Host ""

$passwords = @("postgres", "admin", "password", "root", "12345", "")
$username = "postgres"
$host = "localhost"
$port = "5432"

foreach ($pwd in $passwords) {
    $displayPwd = if ($pwd -eq "") { "(empty/no password)" } else { $pwd }
    Write-Host "Testing password: $displayPwd" -ForegroundColor Yellow
    
    $env:PGPASSWORD = $pwd
    $result = & "C:\Program Files\PostgreSQL\17\bin\psql.exe" -U $username -h $host -p $port -d postgres -c "SELECT 1;" 2>&1
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ SUCCESS! Password is: $displayPwd" -ForegroundColor Green
        Write-Host ""
        Write-Host "Update your .env file with:" -ForegroundColor Cyan
        if ($pwd -eq "") {
            Write-Host 'DATABASE_URL="postgresql://postgres@localhost:5432/joblomo?schema=public"' -ForegroundColor White
        } else {
            Write-Host "DATABASE_URL=`"postgresql://postgres:$pwd@localhost:5432/joblomo?schema=public`"" -ForegroundColor White
        }
        exit 0
    }
}

Write-Host ""
Write-Host "❌ None of the common passwords worked." -ForegroundColor Red
Write-Host ""
Write-Host "Please enter your PostgreSQL password manually:" -ForegroundColor Yellow
$manualPwd = Read-Host "Password"

$env:PGPASSWORD = $manualPwd
$result = & "C:\Program Files\PostgreSQL\17\bin\psql.exe" -U postgres -h localhost -p 5432 -d postgres -c "SELECT 1;" 2>&1

if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ SUCCESS! Your password is: $manualPwd" -ForegroundColor Green
    Write-Host ""
    Write-Host "Update your .env file with:" -ForegroundColor Cyan
    Write-Host "DATABASE_URL=`"postgresql://postgres:$manualPwd@localhost:5432/joblomo?schema=public`"" -ForegroundColor White
} else {
    Write-Host "❌ Password incorrect. Please check your PostgreSQL installation." -ForegroundColor Red
}
