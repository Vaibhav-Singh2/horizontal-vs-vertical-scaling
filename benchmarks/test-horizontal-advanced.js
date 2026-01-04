const axios = require("axios");
const chalk = require("chalk");
const fs = require("fs");

const LOAD_BALANCER_URL = "http://localhost:3000";

// Advanced test scenarios
const TEST_SCENARIOS = [
  { name: "Light", requests: 500, concurrent: 10 },
  { name: "Medium", requests: 1000, concurrent: 20 },
  { name: "Heavy", requests: 2000, concurrent: 40 },
  { name: "Very Heavy", requests: 5000, concurrent: 100 },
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
async function makeRequest() {
  const startTime = Date.now();
  try {
    const response = await axios.get(`${LOAD_BALANCER_URL}/process`, {
      timeout: 10000,
    });
    return {
      success: true,
      responseTime: Date.now() - startTime,
      serverId: response.data.serverId,
    };
  } catch (error) {
    return {
      success: false,
      responseTime: Date.now() - startTime,
      error: error.message,
    };
  }
}

// Test with a specific scenario
async function testScenario(scenario) {
  console.log(
    chalk.cyan(
      `\n  Testing ${scenario.name} Load (${scenario.requests} requests, ${scenario.concurrent} concurrent)`
    )
  );

  const results = [];
  const serverDistribution = {};
  const startTime = Date.now();

  // Send requests in batches
  for (let i = 0; i < scenario.requests; i += scenario.concurrent) {
    const batch = [];
    for (let j = 0; j < scenario.concurrent && i + j < scenario.requests; j++) {
      batch.push(makeRequest());
    }
    const batchResults = await Promise.all(batch);
    results.push(...batchResults);

    // Track server distribution
    batchResults.forEach((result) => {
      if (result.success && result.serverId) {
        serverDistribution[result.serverId] =
          (serverDistribution[result.serverId] || 0) + 1;
      }
    });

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
    scenario: scenario.name,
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
    serverDistribution,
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

// Run advanced horizontal scaling tests
async function runAdvancedHorizontalTests() {
  console.log(
    chalk.blue.bold(
      "\n╔════════════════════════════════════════════════════════╗"
    )
  );
  console.log(
    chalk.blue.bold("║    Advanced Horizontal Scaling Benchmark Tests        ║")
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

    try {
      const stats = await testScenario(scenario);
      if (stats) {
        allResults.push(stats);
      }

      // Small delay between tests
      await new Promise((resolve) => setTimeout(resolve, 2000));
    } catch (error) {
      console.log(chalk.red(`\n  ❌ Error: ${error.message}`));
    }
  }

  // Display results
  displayResults(allResults);

  // Save results
  const reportData = {
    timestamp: new Date().toISOString(),
    testScenarios: TEST_SCENARIOS,
    results: allResults,
  };

  fs.writeFileSync(
    "benchmarks/advanced-horizontal-results.json",
    JSON.stringify(reportData, null, 2)
  );
  console.log(
    chalk.green(
      "\n  💾 Results saved to benchmarks/advanced-horizontal-results.json\n"
    )
  );
}

// Display results
function displayResults(results) {
  console.log(
    chalk.blue.bold(
      "\n\n╔════════════════════════════════════════════════════════╗"
    )
  );
  console.log(
    chalk.blue.bold("║         Horizontal Scaling Results Summary            ║")
  );
  console.log(
    chalk.blue.bold(
      "╚════════════════════════════════════════════════════════╝\n"
    )
  );

  console.log(
    chalk.cyan(
      "┌──────────────┬──────────┬─────────┬─────────┬─────────┬─────────┬─────────────┐"
    )
  );
  console.log(
    chalk.cyan(
      "│ Scenario     │ Avg (ms) │ P50     │ P95     │ P99     │ Std Dev │ Throughput  │"
    )
  );
  console.log(
    chalk.cyan(
      "├──────────────┼──────────┼─────────┼─────────┼─────────┼─────────┼─────────────┤"
    )
  );

  results.forEach((result) => {
    console.log(
      chalk.white("│ ") +
        chalk.white(result.scenario.padEnd(12)) +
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
      "└──────────────┴──────────┴─────────┴─────────┴─────────┴─────────┴─────────────┘"
    )
  );

  // Display server distribution for each scenario
  console.log(chalk.yellow.bold("\n\n📊 Server Distribution Analysis:\n"));

  results.forEach((result) => {
    console.log(chalk.white(`  ${result.scenario} Load:`));
    Object.entries(result.serverDistribution).forEach(([server, count]) => {
      const percentage = ((count / result.totalRequests) * 100).toFixed(2);
      const bar = "█".repeat(Math.round(percentage / 2));
      console.log(
        chalk.cyan(`    ${server}: ${bar} ${percentage}% (${count} requests)`)
      );
    });
    console.log("");
  });

  // Scalability analysis
  console.log(chalk.yellow.bold("💡 Scalability Insights:\n"));

  if (results.length >= 2) {
    const light = results[0];
    const heavy = results[results.length - 1];

    const loadIncrease = (
      ((heavy.totalRequests - light.totalRequests) / light.totalRequests) *
      100
    ).toFixed(0);
    const throughputIncrease = (
      ((parseFloat(heavy.requestsPerSecond) -
        parseFloat(light.requestsPerSecond)) /
        parseFloat(light.requestsPerSecond)) *
      100
    ).toFixed(2);
    const responseIncrease = (
      ((heavy.avgResponseTime - light.avgResponseTime) /
        light.avgResponseTime) *
      100
    ).toFixed(2);

    console.log(
      chalk.white(
        `  Load Increase: ${light.scenario} → ${heavy.scenario} (+${loadIncrease}%)`
      )
    );
    console.log(
      chalk.green(`    Throughput scaled by: ${throughputIncrease}%`)
    );
    console.log(
      chalk.cyan(`    Response time increased by: ${responseIncrease}%`)
    );
    console.log(
      chalk.yellow(
        `    Scaling efficiency: ${(
          (parseFloat(throughputIncrease) / parseFloat(loadIncrease)) *
          100
        ).toFixed(1)}%\n`
      )
    );
  }
}

// Run the tests
runAdvancedHorizontalTests().catch((error) => {
  console.error(chalk.red("\n❌ Error running tests:"), error);
  process.exit(1);
});
