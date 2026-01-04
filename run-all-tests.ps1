# Run Complete Scalability Comparison

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Scalability Comparison Suite" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "This will run both vertical and horizontal scaling tests." -ForegroundColor Yellow
Write-Host "Estimated time: 10-15 minutes" -ForegroundColor Yellow
Write-Host ""

$response = Read-Host "Continue? (Y/n)"
if ($response -eq 'n' -or $response -eq 'N') {
    Write-Host "Test cancelled." -ForegroundColor Yellow
    exit 0
}

# Test 1: Vertical Scaling
Write-Host ""
Write-Host "========================================" -ForegroundColor Blue
Write-Host "  Test 1: Vertical Scaling" -ForegroundColor Blue
Write-Host "========================================" -ForegroundColor Blue
Write-Host ""

.\test-vertical.ps1

Write-Host ""
Write-Host "Stopping vertical scaling containers..." -ForegroundColor Yellow
docker-compose -f docker-compose-vertical.yml down

Write-Host ""
Write-Host "Waiting before next test..." -ForegroundColor Yellow
Start-Sleep -Seconds 5

# Test 2: Horizontal Scaling
Write-Host ""
Write-Host "========================================" -ForegroundColor Blue
Write-Host "  Test 2: Horizontal Scaling" -ForegroundColor Blue
Write-Host "========================================" -ForegroundColor Blue
Write-Host ""

.\test-horizontal.ps1

Write-Host ""
Write-Host "Stopping horizontal scaling containers..." -ForegroundColor Yellow
docker-compose -f docker-compose-horizontal.yml down

# Compare Results
Write-Host ""
Write-Host "========================================" -ForegroundColor Blue
Write-Host "  Generating Comparison Report" -ForegroundColor Blue
Write-Host "========================================" -ForegroundColor Blue
Write-Host ""

npm run compare

Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "  All Tests Complete!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""

Write-Host "Results saved to:" -ForegroundColor Cyan
Write-Host "  - benchmarks/vertical-results.json" -ForegroundColor White
Write-Host "  - benchmarks/horizontal-results.json" -ForegroundColor White
Write-Host "  - benchmarks/comparison-report.html" -ForegroundColor White
Write-Host ""

Write-Host "Opening HTML report..." -ForegroundColor Yellow
Start-Process "benchmarks/comparison-report.html"
