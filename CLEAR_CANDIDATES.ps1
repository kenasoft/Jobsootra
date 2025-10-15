# Clear All Candidates from Database
# This script deletes all users with CANDIDATE role

Write-Host "🗑️  Clearing all candidates from database..." -ForegroundColor Yellow
Write-Host ""

# Database connection details
$dbHost = "localhost"
$dbPort = "5432"
$dbName = "joblomo"
$dbUser = "postgres"
$dbPassword = Read-Host "Enter PostgreSQL password" -AsSecureString
$BSTR = [System.Runtime.InteropServices.Marshal]::SecureStringToBSTR($dbPassword)
$plainPassword = [System.Runtime.InteropServices.Marshal]::PtrToStringAuto($BSTR)

# Set environment variable for password
$env:PGPASSWORD = $plainPassword

Write-Host "Connecting to database..." -ForegroundColor Cyan

# SQL commands to delete candidates
$sqlCommands = @"
-- Delete all candidates and related data
BEGIN;

-- Delete saved jobs for candidates
DELETE FROM "SavedJob" WHERE "candidateId" IN (
  SELECT id FROM "Candidate"
);

-- Delete applications for candidates
DELETE FROM "Application" WHERE "candidateId" IN (
  SELECT id FROM "Candidate"
);

-- Delete candidate profiles
DELETE FROM "Candidate";

-- Delete users with CANDIDATE role
DELETE FROM "User" WHERE role = 'CANDIDATE';

COMMIT;

-- Show remaining users
SELECT role, COUNT(*) as count FROM "User" GROUP BY role;
"@

# Execute SQL commands
try {
    $sqlCommands | & "C:\Program Files\PostgreSQL\17\bin\psql.exe" -h $dbHost -p $dbPort -U $dbUser -d $dbName
    
    Write-Host ""
    Write-Host "✅ All candidates have been cleared!" -ForegroundColor Green
    Write-Host ""
    Write-Host "You can now register new candidates." -ForegroundColor Cyan
    Write-Host ""
}
catch {
    Write-Host ""
    Write-Host "❌ Error clearing candidates: $_" -ForegroundColor Red
    Write-Host ""
    Write-Host "Alternative: Use Prisma Studio" -ForegroundColor Yellow
    Write-Host "1. cd backend" -ForegroundColor Gray
    Write-Host "2. npm run prisma:studio" -ForegroundColor Gray
    Write-Host "3. Go to http://localhost:5555" -ForegroundColor Gray
    Write-Host "4. Select 'User' table" -ForegroundColor Gray
    Write-Host "5. Filter by role = 'CANDIDATE'" -ForegroundColor Gray
    Write-Host "6. Delete the candidate users" -ForegroundColor Gray
}

# Clear password from environment
$env:PGPASSWORD = $null

Write-Host ""
Write-Host "Press any key to exit..."
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
