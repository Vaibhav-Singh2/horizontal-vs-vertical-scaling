# Clean Test Results and Temporary Files

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Cleanup Script" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "This will remove:" -ForegroundColor Yellow
Write-Host "  - All benchmark result files (*.json)" -ForegroundColor White
Write-Host "  - Generated HTML reports (*.html)" -ForegroundColor White
Write-Host "  - Docker containers and images" -ForegroundColor White
Write-Host "  - Node modules (optional)" -ForegroundColor White
Write-Host ""

$response = Read-Host "Continue? (Y/n)"
if ($response -eq 'n' -or $response -eq 'N') {
    Write-Host "Cleanup cancelled." -ForegroundColor Yellow
    exit 0
}

# Stop and remove all Docker containers
Write-Host ""
Write-Host "Stopping Docker containers..." -ForegroundColor Yellow

docker-compose -f docker-compose-vertical.yml down 2>$null
docker-compose -f docker-compose-horizontal.yml down 2>$null

Write-Host "✓ Docker containers stopped" -ForegroundColor Green

# Remove benchmark results
Write-Host ""
Write-Host "Removing benchmark results..." -ForegroundColor Yellow

$resultsFiles = @(
    "benchmarks\vertical-results.json",
    "benchmarks\horizontal-results.json",
    "benchmarks\advanced-vertical-results.json",
    "benchmarks\advanced-horizontal-results.json",
    "benchmarks\stress-test-results.json"
)

foreach ($file in $resultsFiles) {
    if (Test-Path $file) {
        Remove-Item $file -Force
        Write-Host "  ✓ Removed $file" -ForegroundColor Green
    }
}

# Remove HTML reports
Write-Host ""
Write-Host "Removing HTML reports..." -ForegroundColor Yellow

$htmlFiles = @(
    "benchmarks\comparison-report.html",
    "benchmarks\dashboard.html",
    "benchmarks\benchmark-report.html"
)

foreach ($file in $htmlFiles) {
    if (Test-Path $file) {
        Remove-Item $file -Force
        Write-Host "  ✓ Removed $file" -ForegroundColor Green
    }
}

# Optional: Remove node_modules
Write-Host ""
$removeNodeModules = Read-Host "Remove node_modules? (y/N)"
if ($removeNodeModules -eq 'y' -or $removeNodeModules -eq 'Y') {
    Write-Host "Removing node_modules..." -ForegroundColor Yellow
    if (Test-Path "node_modules") {
        Remove-Item "node_modules" -Recurse -Force
        Write-Host "  ✓ Removed node_modules" -ForegroundColor Green
    }
}

# Optional: Remove Docker images
Write-Host ""
$removeImages = Read-Host "Remove Docker images? (y/N)"
if ($removeImages -eq 'y' -or $removeImages -eq 'Y') {
    Write-Host "Removing Docker images..." -ForegroundColor Yellow
    docker rmi scalability-demo-app1 scalability-demo-app2 scalability-demo-app3 scalability-demo-app4 scalability-demo-loadbalancer 2>$null
    Write-Host "  ✓ Docker images removed" -ForegroundColor Green
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "  Cleanup Complete!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""

Write-Host "To run tests again:" -ForegroundColor Cyan
Write-Host "  npm install" -ForegroundColor White
Write-Host "  .\run-all-tests.ps1" -ForegroundColor White
Write-Host "  or" -ForegroundColor White
Write-Host "  .\run-advanced-tests.ps1" -ForegroundColor White
Write-Host ""
