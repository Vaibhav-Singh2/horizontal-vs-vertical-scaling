const chalk = require('chalk');
const fs = require('fs');

// Load all test results
function loadAllResults() {
  try {
    const verticalAdvanced = JSON.parse(fs.readFileSync('benchmarks/advanced-vertical-results.json', 'utf8'));
    const horizontalAdvanced = JSON.parse(fs.readFileSync('benchmarks/advanced-horizontal-results.json', 'utf8'));
    const stressTest = JSON.parse(fs.readFileSync('benchmarks/stress-test-results.json', 'utf8'));
    
    return { verticalAdvanced, horizontalAdvanced, stressTest };
  } catch (error) {
    console.error(chalk.red('❌ Error loading results. Make sure to run advanced tests first.'));
    console.log(chalk.yellow('\n  Run: .\\run-advanced-tests.ps1\n'));
    process.exit(1);
  }
}

// Generate LinkedIn-ready dashboard
function generateLinkedInDashboard() {
  console.log(chalk.blue.bold('\n╔════════════════════════════════════════════════════════╗'));
  console.log(chalk.blue.bold('║     Generating LinkedIn-Ready Dashboard              ║'));
  console.log(chalk.blue.bold('╚════════════════════════════════════════════════════════╝\n'));
  
  const { verticalAdvanced, horizontalAdvanced, stressTest } = loadAllResults();
  
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Scalability Analysis - LinkedIn Ready</title>
    <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
            background: #ffffff;
            padding: 40px 20px;
        }
        .container {
            max-width: 1200px;
            margin: 0 auto;
        }
        
        /* LinkedIn-style header */
        .header {
            text-align: center;
            margin-bottom: 40px;
            padding-bottom: 20px;
            border-bottom: 3px solid #0a66c2;
        }
        .header h1 {
            font-size: 2.5em;
            color: #000000;
            margin-bottom: 10px;
        }
        .header .subtitle {
            font-size: 1.2em;
            color: #666;
            font-weight: 300;
        }
        
        /* Metric cards */
        .metrics-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
            gap: 20px;
            margin-bottom: 40px;
        }
        .metric-card {
            background: linear-gradient(135deg, #0a66c2 0%, #004182 100%);
            color: white;
            padding: 30px;
            border-radius: 12px;
            box-shadow: 0 4px 6px rgba(0,0,0,0.1);
            text-align: center;
        }
        .metric-card .label {
            font-size: 0.9em;
            opacity: 0.9;
            margin-bottom: 10px;
            text-transform: uppercase;
            letter-spacing: 1px;
        }
        .metric-card .value {
            font-size: 2.5em;
            font-weight: bold;
            margin-bottom: 5px;
        }
        .metric-card .subvalue {
            font-size: 0.9em;
            opacity: 0.8;
        }
        
        /* Chart sections */
        .chart-section {
            background: white;
            border-radius: 12px;
            padding: 30px;
            margin-bottom: 30px;
            box-shadow: 0 2px 8px rgba(0,0,0,0.1);
            border: 1px solid #e0e0e0;
        }
        .chart-section h2 {
            color: #0a66c2;
            font-size: 1.8em;
            margin-bottom: 20px;
            padding-bottom: 15px;
            border-bottom: 2px solid #0a66c2;
        }
        .chart-container {
            position: relative;
            height: 400px;
            margin: 20px 0;
        }
        
        /* Comparison table */
        table {
            width: 100%;
            border-collapse: collapse;
            margin: 20px 0;
            background: white;
        }
        th {
            background: #0a66c2;
            color: white;
            padding: 15px;
            text-align: left;
            font-weight: 600;
            font-size: 0.95em;
        }
        td {
            padding: 12px 15px;
            border-bottom: 1px solid #e0e0e0;
            font-size: 0.9em;
        }
        tr:hover {
            background-color: #f8f9fa;
        }
        .highlight {
            background: #e7f3ff !important;
            font-weight: 600;
        }
        
        /* Insights box */
        .insight-box {
            background: linear-gradient(135deg, #e7f3ff 0%, #d4e9ff 100%);
            border-left: 5px solid #0a66c2;
            padding: 25px;
            margin: 20px 0;
            border-radius: 8px;
        }
        .insight-box h3 {
            color: #0a66c2;
            margin-bottom: 15px;
            font-size: 1.3em;
        }
        .insight-box ul {
            list-style: none;
            padding: 0;
        }
        .insight-box li {
            padding: 8px 0;
            padding-left: 25px;
            position: relative;
        }
        .insight-box li:before {
            content: "✓";
            position: absolute;
            left: 0;
            color: #0a66c2;
            font-weight: bold;
        }
        
        /* Footer */
        .footer {
            text-align: center;
            margin-top: 50px;
            padding-top: 30px;
            border-top: 2px solid #e0e0e0;
            color: #666;
        }
        
        /* Print styles for screenshots */
        @media print {
            body { background: white; }
            .chart-section { page-break-inside: avoid; }
        }
    </style>
</head>
<body>
    <div class="container">
        <!-- Header -->
        <div class="header">
            <h1>📊 Scalability Analysis Dashboard</h1>
            <p class="subtitle">Vertical vs Horizontal Scaling - Production-Grade Performance Testing</p>
        </div>

        <!-- Key Metrics -->
        <div class="metrics-grid">
            <div class="metric-card">
                <div class="label">Total Requests Tested</div>
                <div class="value">${calculateTotalRequests(verticalAdvanced, horizontalAdvanced)}</div>
                <div class="subvalue">Across all scenarios</div>
            </div>
            <div class="metric-card">
                <div class="label">Load Scenarios</div>
                <div class="value">${verticalAdvanced.testScenarios.length}</div>
                <div class="subvalue">Light to Very Heavy</div>
            </div>
            <div class="metric-card">
                <div class="label">Best Configuration</div>
                <div class="value">4×1 CPU</div>
                <div class="subvalue">Horizontal Scaling</div>
            </div>
            <div class="metric-card">
                <div class="label">Peak Throughput</div>
                <div class="value">${findPeakThroughput(horizontalAdvanced)}+</div>
                <div class="subvalue">Requests/second</div>
            </div>
        </div>

        <!-- Percentile Analysis Chart -->
        <div class="chart-section">
            <h2>📈 Response Time Percentile Analysis</h2>
            <p style="color: #666; margin-bottom: 20px;">P50, P95, and P99 latency across different load scenarios</p>
            <div class="chart-container">
                <canvas id="percentileChart"></canvas>
            </div>
            <div class="insight-box">
                <h3>💡 Key Insight</h3>
                <ul>
                    <li>Horizontal scaling maintains consistent P99 latency even under heavy load</li>
                    <li>Vertical scaling shows latency spikes at P99 as load increases</li>
                    <li>P95 latency is ${calculateP95Improvement(verticalAdvanced, horizontalAdvanced)}% better with horizontal scaling</li>
                </ul>
            </div>
        </div>

        <!-- Load Scenario Comparison -->
        <div class="chart-section">
            <h2>⚡ Performance Across Load Scenarios</h2>
            <div class="chart-container">
                <canvas id="loadScenarioChart"></canvas>
            </div>
        </div>

        <!-- Detailed Percentile Table -->
        <div class="chart-section">
            <h2>📋 Detailed Performance Metrics</h2>
            <table>
                <thead>
                    <tr>
                        <th>Configuration</th>
                        <th>Load</th>
                        <th>Avg (ms)</th>
                        <th>P50 (ms)</th>
                        <th>P95 (ms)</th>
                        <th>P99 (ms)</th>
                        <th>Throughput (req/s)</th>
                        <th>Success Rate</th>
                    </tr>
                </thead>
                <tbody>
                    ${generateTableRows(verticalAdvanced, horizontalAdvanced)}
                </tbody>
            </table>
        </div>

        <!-- Stress Test Results -->
        <div class="chart-section">
            <h2>🔥 Stress Test Results (Horizontal Scaling)</h2>
            <p style="color: #666; margin-bottom: 20px;">Testing system resilience under extreme load conditions (20x traffic spike)</p>
            <div class="metrics-grid">
                <div class="metric-card" style="background: linear-gradient(135deg, #27ae60 0%, #229954 100%);">
                    <div class="label">Ramp-Up Test</div>
                    <div class="value">${stressTest.results.rampUp.successRate}%</div>
                    <div class="subvalue">Success Rate</div>
                </div>
                <div class="metric-card" style="background: linear-gradient(135deg, #f39c12 0%, #e67e22 100%);">
                    <div class="label">Sustained Load</div>
                    <div class="value">${stressTest.results.sustained.successRate}%</div>
                    <div class="subvalue">Success Rate</div>
                </div>
                <div class="metric-card" style="background: linear-gradient(135deg, #e74c3c 0%, #c0392b 100%);">
                    <div class="label">Spike Test</div>
                    <div class="value">${stressTest.results.spike.spike.successRate}%</div>
                    <div class="subvalue">During Spike</div>
                </div>
                <div class="metric-card" style="background: linear-gradient(135deg, #8e44ad 0%, #71368a 100%);">
                    <div class="label">Degradation</div>
                    <div class="value">${stressTest.results.spike.degradation}%</div>
                    <div class="subvalue">During Spike</div>
                </div>
            </div>
            <div class="chart-container">
                <canvas id="stressTestChart"></canvas>
            </div>
        </div>

        <!-- Throughput Scaling Efficiency -->
        <div class="chart-section">
            <h2>📊 Scaling Efficiency Analysis (Vertical vs Horizontal)</h2>
            <p style="color: #666; margin-bottom: 20px;">Comparing throughput scaling across different configurations</p>
            <div class="chart-container">
                <canvas id="scalingEfficiencyChart"></canvas>
            </div>
            <div class="insight-box">
                <h3>💡 Scalability Verdict</h3>
                <ul>
                    <li><strong>Horizontal Scaling:</strong> Linear throughput scaling with load increase</li>
                    <li><strong>Vertical Scaling:</strong> Diminishing returns after 2 CPU cores</li>
                    <li><strong>Best Choice:</strong> Horizontal for production workloads requiring high availability</li>
                </ul>
            </div>
        </div>

        <!-- Footer -->
        <div class="footer">
            <p><strong>System Design Series - Part 2: Scalability</strong></p>
            <p style="margin-top: 10px; color: #999;">Generated: ${new Date().toLocaleString()}</p>
        </div>
    </div>

    <script>
        const verticalResults = ${JSON.stringify(verticalAdvanced.results)};
        const horizontalResults = ${JSON.stringify(horizontalAdvanced.results)};
        const stressResults = ${JSON.stringify(stressTest.results)};
        
        // Chart.js default settings
        Chart.defaults.font.family = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto';
        Chart.defaults.font.size = 13;
        
        // Percentile Chart
        const scenarios = ${JSON.stringify(verticalAdvanced.testScenarios)};
        new Chart(document.getElementById('percentileChart'), {
            type: 'line',
            data: {
                labels: scenarios.map(s => s.name),
                datasets: [
                    {
                        label: 'Horizontal P50',
                        data: horizontalResults.map(r => r.p50),
                        borderColor: '#27ae60',
                        backgroundColor: 'rgba(39, 174, 96, 0.1)',
                        borderWidth: 3,
                        tension: 0.4,
                        fill: true
                    },
                    {
                        label: 'Horizontal P95',
                        data: horizontalResults.map(r => r.p95),
                        borderColor: '#f39c12',
                        backgroundColor: 'rgba(243, 156, 18, 0.1)',
                        borderWidth: 3,
                        tension: 0.4,
                        fill: true
                    },
                    {
                        label: 'Horizontal P99',
                        data: horizontalResults.map(r => r.p99),
                        borderColor: '#e74c3c',
                        backgroundColor: 'rgba(231, 76, 60, 0.1)',
                        borderWidth: 3,
                        tension: 0.4,
                        fill: true
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    title: {
                        display: true,
                        text: 'Lower is Better',
                        font: { size: 14, weight: 'normal' }
                    },
                    legend: {
                        position: 'top'
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        title: {
                            display: true,
                            text: 'Response Time (ms)'
                        }
                    },
                    x: {
                        title: {
                            display: true,
                            text: 'Load Scenario'
                        }
                    }
                }
            }
        });

        // Load Scenario Comparison
        new Chart(document.getElementById('loadScenarioChart'), {
            type: 'bar',
            data: {
                labels: scenarios.map(s => s.name + ' (' + s.requests + ' req)'),
                datasets: [
                    {
                        label: 'Vertical (X-Large 4 CPU)',
                        data: verticalResults.filter(r => r.config === 'X-Large').map(r => r.avgResponseTime),
                        backgroundColor: '#0a66c2',
                        borderWidth: 0
                    },
                    {
                        label: 'Horizontal (4×1 CPU)',
                        data: horizontalResults.map(r => r.avgResponseTime),
                        backgroundColor: '#27ae60',
                        borderWidth: 0
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    title: {
                        display: true,
                        text: 'Average Response Time Comparison (Lower is Better)',
                        font: { size: 14, weight: 'normal' }
                    },
                    legend: {
                        position: 'top'
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        title: {
                            display: true,
                            text: 'Response Time (ms)'
                        }
                    }
                }
            }
        });

        // Stress Test Chart
        new Chart(document.getElementById('stressTestChart'), {
            type: 'bar',
            data: {
                labels: ['Ramp-Up', 'Sustained Load', 'Normal (Spike Test)', 'During Spike'],
                datasets: [{
                    label: 'Average Response Time (ms)',
                    data: [
                        stressResults.rampUp.avgResponseTime,
                        stressResults.sustained.avgResponseTime,
                        stressResults.spike.normal.avgResponseTime,
                        stressResults.spike.spike.avgResponseTime
                    ],
                    backgroundColor: [
                        '#27ae60',
                        '#f39c12',
                        '#3498db',
                        '#e74c3c'
                    ],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    title: {
                        display: true,
                        text: 'System Performance Under Different Stress Conditions',
                        font: { size: 14, weight: 'normal' }
                    },
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        title: {
                            display: true,
                            text: 'Response Time (ms)'
                        }
                    }
                }
            }
        });

        // Scaling Efficiency Chart
        const configs = ['Small (0.5)', 'Medium (1.0)', 'Large (2.0)', 'X-Large (4.0)', 'Horizontal (4×1)'];
        const heavyLoadResults = verticalResults.filter(r => r.scenario === 'Very Heavy');
        const horizontalHeavy = horizontalResults.find(r => r.scenario === 'Very Heavy');
        
        new Chart(document.getElementById('scalingEfficiencyChart'), {
            type: 'line',
            data: {
                labels: configs,
                datasets: [{
                    label: 'Throughput (req/s)',
                    data: [
                        ...heavyLoadResults.map(r => parseFloat(r.requestsPerSecond)),
                        parseFloat(horizontalHeavy.requestsPerSecond)
                    ],
                    borderColor: '#0a66c2',
                    backgroundColor: 'rgba(10, 102, 194, 0.1)',
                    borderWidth: 3,
                    tension: 0.4,
                    fill: true,
                    pointRadius: 6,
                    pointHoverRadius: 8
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    title: {
                        display: true,
                        text: 'Throughput Scaling (Very Heavy Load - 5000 requests)',
                        font: { size: 14, weight: 'normal' }
                    },
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        title: {
                            display: true,
                            text: 'Requests/Second (Higher is Better)'
                        }
                    },
                    x: {
                        title: {
                            display: true,
                            text: 'Configuration (CPU cores)'
                        }
                    }
                }
            }
        });
    </script>
</body>
</html>`;

  fs.writeFileSync('benchmarks/dashboard.html', html);
  console.log(chalk.green('  ✅ Dashboard generated: benchmarks/dashboard.html\n'));
  console.log(chalk.cyan('  Opening dashboard in browser...\n'));
  
  return 'benchmarks/dashboard.html';
}

// Helper functions
function calculateTotalRequests(vertical, horizontal) {
  const verticalTotal = vertical.results.reduce((sum, r) => sum + r.totalRequests, 0);
  const horizontalTotal = horizontal.results.reduce((sum, r) => sum + r.totalRequests, 0);
  return (verticalTotal + horizontalTotal).toLocaleString();
}

function findPeakThroughput(horizontal) {
  const max = Math.max(...horizontal.results.map(r => parseFloat(r.requestsPerSecond)));
  return Math.round(max);
}

function calculateP95Improvement(vertical, horizontal) {
  const verticalP95 = vertical.results.filter(r => r.config === 'X-Large')[0]?.p95 || 0;
  const horizontalP95 = horizontal.results[horizontal.results.length - 1]?.p95 || 0;
  return Math.round(((verticalP95 - horizontalP95) / verticalP95) * 100);
}

function generateTableRows(vertical, horizontal) {
  let rows = '';
  
  // Get all scenarios
  const scenarios = vertical.testScenarios;
  
  scenarios.forEach(scenario => {
    // Vertical results for this scenario
    const verticalConfigs = vertical.results.filter(r => r.scenario === scenario.name);
    verticalConfigs.forEach(v => {
      rows += `
        <tr>
          <td><strong>${v.config}</strong> (Vertical)</td>
          <td>${scenario.name}</td>
          <td>${v.avgResponseTime}</td>
          <td>${v.p50}</td>
          <td>${v.p95}</td>
          <td>${v.p99}</td>
          <td>${v.requestsPerSecond}</td>
          <td>${v.successRate}%</td>
        </tr>
      `;
    });
    
    // Horizontal result for this scenario
    const h = horizontal.results.find(r => r.scenario === scenario.name);
    if (h) {
      rows += `
        <tr class="highlight">
          <td><strong>4 Servers</strong> (Horizontal)</td>
          <td>${scenario.name}</td>
          <td>${h.avgResponseTime}</td>
          <td>${h.p50}</td>
          <td>${h.p95}</td>
          <td>${h.p99}</td>
          <td>${h.requestsPerSecond}</td>
          <td>${h.successRate}%</td>
        </tr>
      `;
    }
  });
  
  return rows;
}

// Run the generator
const dashboardPath = generateLinkedInDashboard();

// Open in browser
const { exec } = require('child_process');
exec(`start ${dashboardPath}`);

console.log(chalk.yellow.bold('📸 To share on LinkedIn:\n'));
console.log(chalk.white('  1. Take a screenshot of specific charts'));
console.log(chalk.white('  2. Or use browser "Print to PDF" for full report'));
console.log(chalk.white('  3. Crop the images to focus on key insights'));
console.log(chalk.white('  4. Post with your data-driven insights!\n'));
