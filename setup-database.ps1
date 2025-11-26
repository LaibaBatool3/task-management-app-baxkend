Write-Host "Setting up Task Management Database..." -ForegroundColor Green
Write-Host "`nChecking MySQL connection..." -ForegroundColor Yellow
$mysqlPassword = Read-Host "Enter your MySQL root password (press Enter if no password)"

if ([string]::IsNullOrWhiteSpace($mysqlPassword)) {
    $mysqlPassword = ""
    Write-Host "Using empty password..." -ForegroundColor Yellow
} else {
    Write-Host "Password provided..." -ForegroundColor Green
}
Write-Host "`nUpdating .env file..." -ForegroundColor Yellow
$envContent = @"
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=qwerty1234
DB_NAME=task_management
"@

$envContent | Out-File -FilePath ".env" -Encoding utf8
Write-Host ".env file updated!" -ForegroundColor Green
Write-Host "`nAttempting to create database..." -ForegroundColor Yellow
$sqlFile = Join-Path $PSScriptRoot "database\schema.sql"

if (Test-Path $sqlFile) {
    Write-Host "SQL file found: $sqlFile" -ForegroundColor Green
    
    if ([string]::IsNullOrWhiteSpace($mysqlPassword)) {
        $mysqlCmd = "mysql -u root"
    } else {
        $mysqlCmd = "mysql -u root -p$mysqlPassword"
    }
    
    Write-Host "`nTo set up the database, run this command:" -ForegroundColor Cyan
    Write-Host "$mysqlCmd < database\schema.sql" -ForegroundColor White
    Write-Host "`nOr manually execute the SQL commands from database\schema.sql in MySQL Workbench" -ForegroundColor Yellow
} else {
    Write-Host "SQL file not found!" -ForegroundColor Red
}

Write-Host "`nSetup complete! Restart your backend server." -ForegroundColor Green

