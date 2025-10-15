# Delete Old Dashboard Files - Unified Dashboard Migration
# This script safely deletes old dashboard files that have been replaced by unified dashboards

Write-Host "🗑️  Old Dashboard Files Cleanup Script" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Get the script's directory
$projectRoot = Split-Path -Parent $MyInvocation.MyCommand.Path

# List of files to delete
$filesToDelete = @(
    "pages\candidate\dashboard.tsx",
    "pages\candidate\profile.tsx",
    "pages\company\dashboard.tsx",
    "pages\company\profile.tsx",
    "pages\company\hr-team.tsx",
    "pages\company\applications.tsx",
    "pages\company\candidates.tsx",
    "pages\hr\dashboard.tsx",
    "pages\admin\dashboard.tsx",
    "pages\advisor\dashboard.tsx"
)

Write-Host "📋 Files to be deleted:" -ForegroundColor Yellow
Write-Host ""
foreach ($file in $filesToDelete) {
    $fullPath = Join-Path $projectRoot $file
    if (Test-Path $fullPath) {
        Write-Host "  ✓ $file" -ForegroundColor Green
    } else {
        Write-Host "  ✗ $file (not found)" -ForegroundColor Red
    }
}
Write-Host ""

# Ask for confirmation
Write-Host "⚠️  WARNING: This will permanently delete 10 old dashboard files!" -ForegroundColor Red
Write-Host ""
$confirmation = Read-Host "Are you sure you want to delete these files? (yes/no)"

if ($confirmation -ne "yes") {
    Write-Host ""
    Write-Host "❌ Deletion cancelled." -ForegroundColor Yellow
    Write-Host ""
    exit
}

Write-Host ""
Write-Host "🗑️  Deleting files..." -ForegroundColor Cyan
Write-Host ""

$deletedCount = 0
$notFoundCount = 0

foreach ($file in $filesToDelete) {
    $fullPath = Join-Path $projectRoot $file
    
    if (Test-Path $fullPath) {
        try {
            Remove-Item $fullPath -Force
            Write-Host "  ✓ Deleted: $file" -ForegroundColor Green
            $deletedCount++
        } catch {
            Write-Host "  ✗ Failed to delete: $file" -ForegroundColor Red
            Write-Host "    Error: $_" -ForegroundColor Red
        }
    } else {
        Write-Host "  ⊘ Not found: $file" -ForegroundColor Gray
        $notFoundCount++
    }
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "✅ Cleanup Complete!" -ForegroundColor Green
Write-Host ""
Write-Host "  Deleted: $deletedCount files" -ForegroundColor Green
Write-Host "  Not Found: $notFoundCount files" -ForegroundColor Gray
Write-Host ""
Write-Host "📝 Next Steps:" -ForegroundColor Yellow
Write-Host "  1. Test all unified dashboards" -ForegroundColor White
Write-Host "  2. Verify no broken links" -ForegroundColor White
Write-Host "  3. Commit changes to git" -ForegroundColor White
Write-Host ""
Write-Host "🎉 Your codebase is now cleaner!" -ForegroundColor Cyan
Write-Host ""
