Write-Host "=== Task Management - MySQL Configuration ===" -ForegroundColor Cyan
Write-Host ""
$envPath = Join-Path $PSScriptRoot ".env"
$currentPassword = ""

if (Test-Path $envPath) {
    $envContent = Get-Content $envPath -Raw
    if ($envContent -match "DB_PASSWORD=(.+)") {
        $currentPassword = $matches[1].Trim()
    }
}

Write-Host "Current MySQL Configuration:" -ForegroundColor Yellow
Write-Host "  Host: localhost" -ForegroundColor White
Write-Host "  User: root" -ForegroundColor White
Write-Host "  Database: task_management" -ForegroundColor White
Write-Host ""
Write-Host "Enter your MySQL root password:" -ForegroundColor Green
Write-Host "(Press Enter if you don't have a password)" -ForegroundColor Gray
$password = Read-Host "Password"

if ([string]::IsNullOrWhiteSpace($password)) {
    $password = ""
    Write-Host "Using empty password (no password set)" -ForegroundColor Yellow
} else {
    Write-Host "Password saved (hidden for security)" -ForegroundColor Green
}
$envContent = "PORT=5000`nDB_HOST=localhost`nDB_USER=root`nDB_PASSWORD=$password`nDB_NAME=task_management"

$envContent | Out-File -FilePath $envPath -Encoding utf8 -NoNewline

Write-Host ""
Write-Host ".env file updated successfully!" -ForegroundColor Green
Write-Host ""
Write-Host "Next Steps:" -ForegroundColor Cyan
Write-Host "1. Make sure MySQL is running" -ForegroundColor White
Write-Host "2. Set up the database using MySQL Workbench:" -ForegroundColor White
Write-Host "   - Open backend/database/schema.sql" -ForegroundColor Gray
Write-Host "   - Execute the SQL script" -ForegroundColor Gray
Write-Host "3. Restart your backend server" -ForegroundColor White
Write-Host ""
Write-Host "See MYSQL_SETUP.md for detailed instructions" -ForegroundColor Yellow
