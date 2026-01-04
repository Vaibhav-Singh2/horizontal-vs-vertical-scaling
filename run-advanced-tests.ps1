# Run Advanced Testing Suite

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Advanced Testing Suite" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "This will run comprehensive advanced tests including:" -ForegroundColor Yellow
Write-Host "  - Multiple load scenarios (500-5000 requests)" -ForegroundColor White
Write-Host "  - Percentile analysis (P50, P95, P99)" -ForegroundColor White
Write-Host "  - Statistical metrics (std dev, variance)" -ForegroundColor White
Write-Host "  - Stress testing (ramp-up, sustained, spike)" -ForegroundColor White
Write-Host ""
Write-Host "Estimated time: 15-20 minutes" -ForegroundColor Yellow
Write-Host ""

$response = Read-Host "Continue? (Y/n)"
if ($response -eq 'n' -or $response -eq 'N') {
    Write-Host "Test cancelled." -ForegroundColor Yellow
    exit 0
}

# Test 1: Advanced Vertical Scaling
Write-Host ""
Write-Host "========================================" -ForegroundColor Blue
Write-Host "  Test 1: Advanced Vertical Scaling" -ForegroundColor Blue
Write-Host "========================================" -ForegroundColor Blue
Write-Host ""

Write-Host "Starting vertical scaling containers..." -ForegroundColor Yellow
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
Write-Host "Running advanced vertical tests..." -ForegroundColor Yellow
npm run test-vertical-advanced

Write-Host ""
Write-Host "Stopping vertical scaling containers..." -ForegroundColor Yellow
docker-compose -f docker-compose-vertical.yml down

Write-Host ""
Write-Host "Waiting before next test..." -ForegroundColor Yellow
Start-Sleep -Seconds 5

# Test 2: Advanced Horizontal Scaling
Write-Host ""
Write-Host "========================================" -ForegroundColor Blue
Write-Host "  Test 2: Advanced Horizontal Scaling" -ForegroundColor Blue
Write-Host "========================================" -ForegroundColor Blue
Write-Host ""

Write-Host "Starting horizontal scaling containers..." -ForegroundColor Yellow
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
Write-Host "Running advanced horizontal tests..." -ForegroundColor Yellow
npm run test-horizontal-advanced

Write-Host ""
Write-Host "Running stress tests..." -ForegroundColor Yellow
npm run stress-test

Write-Host ""
Write-Host "Stopping horizontal scaling containers..." -ForegroundColor Yellow
docker-compose -f docker-compose-horizontal.yml down

# Summary
Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "  All Advanced Tests Complete!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""

Write-Host "Results saved to:" -ForegroundColor Cyan
Write-Host "  - benchmarks/advanced-vertical-results.json" -ForegroundColor White
Write-Host "  - benchmarks/advanced-horizontal-results.json" -ForegroundColor White
Write-Host "  - benchmarks/stress-test-results.json" -ForegroundColor White
Write-Host ""

Write-Host "Key Metrics Captured:" -ForegroundColor Yellow
Write-Host "  ✓ P50, P95, P99 latency percentiles" -ForegroundColor Green
Write-Host "  ✓ Standard deviation and variance" -ForegroundColor Green
Write-Host "  ✓ Multiple load scenarios (500-5000 requests)" -ForegroundColor Green
Write-Host "  ✓ Stress test results (ramp-up, sustained, spike)" -ForegroundColor Green
Write-Host ""

# Generate LinkedIn Dashboard
Write-Host "========================================" -ForegroundColor Blue
Write-Host "  Generating LinkedIn Dashboard" -ForegroundColor Blue
Write-Host "========================================" -ForegroundColor Blue
Write-Host ""

Write-Host "Creating LinkedIn-ready visualizations..." -ForegroundColor Yellow
npm run dashboard

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "✅ LinkedIn dashboard generated successfully!" -ForegroundColor Green
    Write-Host "   Location: benchmarks/dashboard.html" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "📸 Next Steps:" -ForegroundColor Yellow
    Write-Host "   1. Open the dashboard in your browser" -ForegroundColor White
    Write-Host "   2. Take screenshots of key charts" -ForegroundColor White
    Write-Host "   3. Share on LinkedIn with your insights!" -ForegroundColor White
    Write-Host ""
} else {
    Write-Host ""
    Write-Host "⚠️  Dashboard generation had issues, but test results are saved." -ForegroundColor Yellow
    Write-Host "   You can manually run: npm run dashboard" -ForegroundColor White
    Write-Host ""
}
