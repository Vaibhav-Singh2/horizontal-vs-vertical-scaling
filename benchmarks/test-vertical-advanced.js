const axios = require("axios");
const chalk = require("chalk");
const fs = require("fs");

// Advanced test scenarios with multiple load levels
const TEST_SCENARIOS = [
  { name: "Light", requests: 500, concurrent: 10 },
  { name: "Medium", requests: 1000, concurrent: 20 },
  { name: "Heavy", requests: 2000, concurrent: 40 },
  { name: "Very Heavy", requests: 5000, concurrent: 100 },
];

// Vertical scaling configurations
const VERTICAL_CONFIGS = [
  { name: "Small", url: "http://localhost:3001", cpu: "0.5", memory: "512MB" },
  { name: "Medium", url: "http://localhost:3002", cpu: "1.0", memory: "1GB" },
  { name: "Large", url: "http://localhost:3003", cpu: "2.0", memory: "2GB" },
  { name: "X-Large", url: "http://localhost:3004", cpu: "4.0", memory: "4GB" },
];

// Calculate percentiles
function calculatePercentile(arr, percentile) {
  const sorted = [...arr].sort((a, b) => a - b);
  const index = Math.ceil((percentile / 100) * sorted.length) - 1;
  return sorted[index];
}

// Calculate standard deviation
function calculateStdDev(arr, mean) {
  const squareDiffs = arr.map((value) => Math.pow(value - mean, 2));
  const avgSquareDiff = squareDiffs.reduce((a, b) => a + b, 0) / arr.length;
  return Math.sqrt(avgSquareDiff);
}

// Make a single request
async function makeRequest(url) {
  const startTime = Date.now();
  try {
    const response = await axios.get(`${url}/process`, { timeout: 10000 });
    return {
      success: true,
      responseTime: Date.now() - startTime,
      data: response.data,
    };
  } catch (error) {
    return {
      success: false,
      responseTime: Date.now() - startTime,
      error: error.message,
    };
  }
}

// Test a specific configuration with a scenario
async function testConfigurationWithScenario(config, scenario) {
  console.log(
    chalk.cyan(
      `\n  Testing ${config.name} - ${scenario.name} Load (${scenario.requests} requests, ${scenario.concurrent} concurrent)`
    )
  );

  const results = [];
  const startTime = Date.now();

  // Send requests in batches
  for (let i = 0; i < scenario.requests; i += scenario.concurrent) {
    const batch = [];
    for (let j = 0; j < scenario.concurrent && i + j < scenario.requests; j++) {
      batch.push(makeRequest(config.url));
    }
    const batchResults = await Promise.all(batch);
    results.push(...batchResults);

    if ((i + scenario.concurrent) % 100 === 0) {
      process.stdout.write(chalk.green("."));
    }
  }

  const totalTime = Date.now() - startTime;

  // Calculate statistics
  const successfulRequests = results.filter((r) => r.success);
  const responseTimes = successfulRequests.map((r) => r.responseTime);

  if (responseTimes.length === 0) {
    console.log(chalk.red(" ✗ All requests failed"));
    return null;
  }

  const avgResponseTime =
    responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length;
  const stdDev = calculateStdDev(responseTimes, avgResponseTime);

  const stats = {
    config: config.name,
    scenario: scenario.name,
    cpu: config.cpu,
    memory: config.memory,
    totalRequests: scenario.requests,
    successfulRequests: successfulRequests.length,
    failedRequests: results.length - successfulRequests.length,
    totalTime,
    avgResponseTime: Math.round(avgResponseTime),
    minResponseTime: Math.min(...responseTimes),
    maxResponseTime: Math.max(...responseTimes),
    p50: calculatePercentile(responseTimes, 50),
    p95: calculatePercentile(responseTimes, 95),
    p99: calculatePercentile(responseTimes, 99),
    stdDev: Math.round(stdDev),
    requestsPerSecond: (scenario.requests / (totalTime / 1000)).toFixed(2),
    successRate: (
      (successfulRequests.length / scenario.requests) *
      100
    ).toFixed(2),
  };

  console.log(chalk.green(" ✓"));
  console.log(
    chalk.white(
      `    Avg: ${stats.avgResponseTime}ms | P95: ${stats.p95}ms | P99: ${stats.p99}ms`
    )
  );
  console.log(
    chalk.white(
      `    Throughput: ${stats.requestsPerSecond} req/s | Success: ${stats.successRate}%`
    )
  );

  return stats;
}

// Run comprehensive vertical scaling tests
async function runAdvancedVerticalTests() {
  console.log(
    chalk.blue.bold(
      "\n╔════════════════════════════════════════════════════════╗"
    )
  );
  console.log(
    chalk.blue.bold("║     Advanced Vertical Scaling Benchmark Tests         ║")
  );
  console.log(
    chalk.blue.bold(
      "╚════════════════════════════════════════════════════════╝\n"
    )
  );

  const allResults = [];

  for (const scenario of TEST_SCENARIOS) {
    console.log(
      chalk.yellow.bold(`\n📊 Running ${scenario.name} Load Scenario\n`)
    );

    for (const config of VERTICAL_CONFIGS) {
      try {
        const stats = await testConfigurationWithScenario(config, scenario);
        if (stats) {
          allResults.push(stats);
        }

        // Small delay between tests
        await new Promise((resolve) => setTimeout(resolve, 2000));
      } catch (error) {
        console.log(
          chalk.red(`\n  ❌ Error testing ${config.name}: ${error.message}`)
        );
      }
    }
  }

  // Display comprehensive results
  displayAdvancedResults(allResults);

  // Save results
  const reportData = {
    timestamp: new Date().toISOString(),
    testScenarios: TEST_SCENARIOS,
    results: allResults,
  };

  fs.writeFileSync(
    "benchmarks/advanced-vertical-results.json",
    JSON.stringify(reportData, null, 2)
  );
  console.log(
    chalk.green(
      "\n  💾 Results saved to benchmarks/advanced-vertical-results.json\n"
    )
  );

  return allResults;
}

// Display advanced results
function displayAdvancedResults(results) {
  console.log(
    chalk.blue.bold(
      "\n\n╔════════════════════════════════════════════════════════╗"
    )
  );
  console.log(
    chalk.blue.bold(
      "║              Advanced Results Summary                  ║"
    )
  );
  console.log(
    chalk.blue.bold(
      "╚════════════════════════════════════════════════════════╝\n"
    )
  );

  // Group by scenario
  const scenarios = [...new Set(results.map((r) => r.scenario))];

  scenarios.forEach((scenario) => {
    const scenarioResults = results.filter((r) => r.scenario === scenario);

    console.log(chalk.yellow.bold(`\n📊 ${scenario} Load Scenario:\n`));
    console.log(
      chalk.cyan(
        "┌─────────────┬──────────┬─────────┬─────────┬─────────┬─────────┬─────────────┐"
      )
    );
    console.log(
      chalk.cyan(
        "│ Config      │ Avg (ms) │ P50     │ P95     │ P99     │ Std Dev │ Throughput  │"
      )
    );
    console.log(
      chalk.cyan(
        "├─────────────┼──────────┼─────────┼─────────┼─────────┼─────────┼─────────────┤"
      )
    );

    scenarioResults.forEach((result) => {
      console.log(
        chalk.white("│ ") +
          chalk.white(result.config.padEnd(11)) +
          chalk.white(" │ ") +
          chalk.green(result.avgResponseTime.toString().padEnd(8)) +
          chalk.white(" │ ") +
          chalk.cyan(result.p50.toString().padEnd(7)) +
          chalk.white(" │ ") +
          chalk.yellow(result.p95.toString().padEnd(7)) +
          chalk.white(" │ ") +
          chalk.red(result.p99.toString().padEnd(7)) +
          chalk.white(" │ ") +
          chalk.gray(result.stdDev.toString().padEnd(7)) +
          chalk.white(" │ ") +
          chalk.green(result.requestsPerSecond.padEnd(11)) +
          chalk.white(" │")
      );
    });

    console.log(
      chalk.cyan(
        "└─────────────┴──────────┴─────────┴─────────┴─────────┴─────────┴─────────────┘"
      )
    );
  });

  // Performance insights
  console.log(chalk.yellow.bold("\n\n💡 Performance Insights:\n"));

  scenarios.forEach((scenario) => {
    const scenarioResults = results.filter((r) => r.scenario === scenario);
    const best = scenarioResults.reduce((prev, curr) =>
      curr.avgResponseTime < prev.avgResponseTime ? curr : prev
    );
    const worst = scenarioResults.reduce((prev, curr) =>
      curr.avgResponseTime > prev.avgResponseTime ? curr : prev
    );

    const improvement = (
      ((worst.avgResponseTime - best.avgResponseTime) / worst.avgResponseTime) *
      100
    ).toFixed(2);

    console.log(chalk.white(`  ${scenario} Load:`));
    console.log(
      chalk.green(
        `    Best: ${best.config} (${best.avgResponseTime}ms avg, ${best.p99}ms P99)`
      )
    );
    console.log(
      chalk.red(
        `    Worst: ${worst.config} (${worst.avgResponseTime}ms avg, ${worst.p99}ms P99)`
      )
    );
    console.log(chalk.cyan(`    Improvement: ${improvement}%\n`));
  });
}

// Run the tests
runAdvancedVerticalTests().catch((error) => {
  console.error(chalk.red("\n❌ Error running tests:"), error);
  process.exit(1);
});
