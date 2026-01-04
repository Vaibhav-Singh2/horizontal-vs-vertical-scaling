# Start Vertical Scaling Test

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Vertical Scaling Test" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "Building and starting containers..." -ForegroundColor Yellow
docker-compose -f docker-compose-vertical.yml up -d --build

if ($LASTEXITCODE -ne 0) {
    Write-Host ""
    Write-Host "❌ Failed to start containers!" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "Waiting for services to be ready..." -ForegroundColor Yellow
Start-Sleep -Seconds 10

Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "  Services Started!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""

Write-Host "Containers:" -ForegroundColor Cyan
Write-Host "  - Small (0.5 CPU, 512MB):  http://localhost:3001" -ForegroundColor White
Write-Host "  - Medium (1 CPU, 1GB):     http://localhost:3002" -ForegroundColor White
Write-Host "  - Large (2 CPU, 2GB):      http://localhost:3003" -ForegroundColor White
Write-Host "  - X-Large (4 CPU, 4GB):    http://localhost:3004" -ForegroundColor White
Write-Host ""

Write-Host "Running benchmark..." -ForegroundColor Yellow
Write-Host ""

npm run test-vertical

Write-Host ""
Write-Host "To stop containers: docker-compose -f docker-compose-vertical.yml down" -ForegroundColor Yellow
Write-Host ""
