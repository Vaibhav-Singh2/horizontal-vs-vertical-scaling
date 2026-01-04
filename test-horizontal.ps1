# Start Horizontal Scaling Test

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Horizontal Scaling Test" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "Building and starting containers..." -ForegroundColor Yellow
docker-compose -f docker-compose-horizontal.yml up -d --build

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
Write-Host "  - Load Balancer:  http://localhost:3000" -ForegroundColor White
Write-Host "  - 4 Backend Servers (1 CPU, 1GB each)" -ForegroundColor White
Write-Host ""

Write-Host "Running benchmark..." -ForegroundColor Yellow
Write-Host ""

npm run test-horizontal

Write-Host ""
Write-Host "To stop containers: docker-compose -f docker-compose-horizontal.yml down" -ForegroundColor Yellow
Write-Host ""
