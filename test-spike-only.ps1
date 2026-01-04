# Quick Spike Test Only

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Running Spike Test Only" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "Starting horizontal scaling containers..." -ForegroundColor Yellow
docker-compose -f docker-compose-horizontal.yml up -d

if ($LASTEXITCODE -ne 0) {
    Write-Host ""
    Write-Host "❌ Failed to start containers!" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "Waiting for services to be ready..." -ForegroundColor Yellow
Start-Sleep -Seconds 10

Write-Host ""
Write-Host "Running spike test..." -ForegroundColor Yellow
npm run stress-test

Write-Host ""
Write-Host "Stopping containers..." -ForegroundColor Yellow
docker-compose -f docker-compose-horizontal.yml down

Write-Host ""
Write-Host "✅ Spike test complete!" -ForegroundColor Green
Write-Host "   Results: benchmarks/stress-test-results.json" -ForegroundColor Cyan
Write-Host ""
