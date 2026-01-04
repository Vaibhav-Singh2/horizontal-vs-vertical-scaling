const axios = require("axios");
const chalk = require("chalk");
const fs = require("fs");

// Vertical scaling configurations to test
const VERTICAL_CONFIGS = [
  { name: "Small", url: "http://localhost:3001", cpu: "0.5", memory: "512MB" },
  { name: "Medium", url: "http://localhost:3002", cpu: "1.0", memory: "1GB" },
  { name: "Large", url: "http://localhost:3003", cpu: "2.0", memory: "2GB" },
  { name: "X-Large", url: "http://localhost:3004", cpu: "4.0", memory: "4GB" },
];

const NUM_REQUESTS = 100;
const CONCURRENT_REQUESTS = 10;

// Make a single request
async function makeRequest(url) {
  const startTime = Date.now();
  try {
    const response = await axios.get(`${url}/process`);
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

// Test a specific configuration
async function testConfiguration(config) {
  console.log(
    chalk.cyan(
      `\n  Testing ${config.name} (${config.cpu} CPU, ${config.memory})`
    )
  );

  const results = [];
  const startTime = Date.now();

  // Send requests in batches
  for (let i = 0; i < NUM_REQUESTS; i += CONCURRENT_REQUESTS) {
    const batch = [];
    for (let j = 0; j < CONCURRENT_REQUESTS && i + j < NUM_REQUESTS; j++) {
      batch.push(makeRequest(config.url));
    }
    const batchResults = await Promise.all(batch);
    results.push(...batchResults);

    if ((i + CONCURRENT_REQUESTS) % 50 === 0) {
      process.stdout.write(chalk.green("."));
    }
  }

  const totalTime = Date.now() - startTime;

  // Calculate statistics
  const successfulRequests = results.filter((r) => r.success);
  const responseTimes = successfulRequests.map((r) => r.responseTime);

  const stats = {
    config: config.name,
    cpu: config.cpu,
    memory: config.memory,
    totalRequests: NUM_REQUESTS,
    successfulRequests: successfulRequests.length,
    failedRequests: results.length - successfulRequests.length,
    totalTime,
    avgResponseTime:
      responseTimes.length > 0
        ? Math.round(
            responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length
          )
        : 0,
    minResponseTime: responseTimes.length > 0 ? Math.min(...responseTimes) : 0,
    maxResponseTime: responseTimes.length > 0 ? Math.max(...responseTimes) : 0,
    requestsPerSecond: (NUM_REQUESTS / (totalTime / 1000)).toFixed(2),
    successRate: ((successfulRequests.length / NUM_REQUESTS) * 100).toFixed(2),
  };

  console.log(chalk.green(" ✓"));
  console.log(chalk.white(`    Avg Response: ${stats.avgResponseTime}ms`));
  console.log(chalk.white(`    Throughput: ${stats.requestsPerSecond} req/s`));

  return stats;
}

// Run all tests
async function runVerticalScalingTests() {
  console.log(chalk.blue.bold("\n╔════════════════════════════════════════╗"));
  console.log(chalk.blue.bold("║   Vertical Scaling Benchmark Tests    ║"));
  console.log(chalk.blue.bold("╚════════════════════════════════════════╝\n"));

  console.log(
    chalk.yellow(
      `Testing ${NUM_REQUESTS} requests with ${CONCURRENT_REQUESTS} concurrent\n`
    )
  );

  const allResults = [];

  for (const config of VERTICAL_CONFIGS) {
    try {
      const stats = await testConfiguration(config);
      allResults.push(stats);

      // Small delay between tests
      await new Promise((resolve) => setTimeout(resolve, 2000));
    } catch (error) {
      console.log(
        chalk.red(`\n  ❌ Error testing ${config.name}: ${error.message}`)
      );
    }
  }

  // Display comparison table
  console.log(
    chalk.blue.bold("\n\n╔════════════════════════════════════════╗")
  );
  console.log(chalk.blue.bold("║         Results Comparison             ║"));
  console.log(chalk.blue.bold("╚════════════════════════════════════════╝\n"));

  console.log(
    chalk.cyan(
      "┌─────────────┬─────────┬──────────┬──────────────┬─────────────┐"
    )
  );
  console.log(
    chalk.cyan(
      "│ Config      │ CPU     │ Memory   │ Avg Time (ms)│ Throughput  │"
    )
  );
  console.log(
    chalk.cyan(
      "├─────────────┼─────────┼──────────┼──────────────┼─────────────┤"
    )
  );

  allResults.forEach((result) => {
    console.log(
      chalk.white("│ ") +
        chalk.white(result.config.padEnd(11)) +
        chalk.white(" │ ") +
        chalk.cyan(result.cpu.padEnd(7)) +
        chalk.white(" │ ") +
        chalk.cyan(result.memory.padEnd(8)) +
        chalk.white(" │ ") +
        chalk.green(result.avgResponseTime.toString().padEnd(12)) +
        chalk.white(" │ ") +
        chalk.green(result.requestsPerSecond.padEnd(11)) +
        chalk.white(" │")
    );
  });

  console.log(
    chalk.cyan(
      "└─────────────┴─────────┴──────────┴──────────────┴─────────────┘\n"
    )
  );

  // Calculate improvement
  if (allResults.length > 1) {
    const baseline = allResults[0];
    console.log(chalk.yellow.bold("📊 Performance Improvements:\n"));

    allResults.slice(1).forEach((result) => {
      const improvement = (
        ((baseline.avgResponseTime - result.avgResponseTime) /
          baseline.avgResponseTime) *
        100
      ).toFixed(2);
      const throughputImprovement = (
        ((result.requestsPerSecond - baseline.requestsPerSecond) /
          baseline.requestsPerSecond) *
        100
      ).toFixed(2);

      console.log(chalk.white(`  ${result.config} vs ${baseline.config}:`));
      console.log(
        chalk.green(
          `    Response Time: ${improvement}% ${
            improvement > 0 ? "faster" : "slower"
          }`
        )
      );
      console.log(
        chalk.green(
          `    Throughput: ${throughputImprovement}% ${
            throughputImprovement > 0 ? "higher" : "lower"
          }\n`
        )
      );
    });
  }

  // Save results
  const reportData = {
    timestamp: new Date().toISOString(),
    testConfig: {
      totalRequests: NUM_REQUESTS,
      concurrentRequests: CONCURRENT_REQUESTS,
    },
    results: allResults,
  };

  fs.writeFileSync(
    "benchmarks/vertical-results.json",
    JSON.stringify(reportData, null, 2)
  );
  console.log(
    chalk.green("  💾 Results saved to benchmarks/vertical-results.json\n")
  );
}

// Run the tests
runVerticalScalingTests().catch((error) => {
  console.error(chalk.red("\n❌ Error running tests:"), error);
});
