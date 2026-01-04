const axios = require("axios");
const chalk = require("chalk");
const fs = require("fs");

const LOAD_BALANCER_URL = "http://localhost:3000";
const NUM_REQUESTS = 100;
const CONCURRENT_REQUESTS = 10;

// Make a single request
async function makeRequest() {
  const startTime = Date.now();
  try {
    const response = await axios.get(`${LOAD_BALANCER_URL}/process`);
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

// Run horizontal scaling test
async function runHorizontalScalingTest() {
  console.log(chalk.blue.bold("\n╔════════════════════════════════════════╗"));
  console.log(chalk.blue.bold("║  Horizontal Scaling Benchmark Test    ║"));
  console.log(chalk.blue.bold("╚════════════════════════════════════════╝\n"));

  console.log(
    chalk.yellow(
      `Testing ${NUM_REQUESTS} requests with ${CONCURRENT_REQUESTS} concurrent\n`
    )
  );
  console.log(chalk.cyan("  Testing Load Balanced (4 servers @ 1 CPU each)"));

  const results = [];
  const serverDistribution = {};
  const startTime = Date.now();

  // Send requests in batches
  for (let i = 0; i < NUM_REQUESTS; i += CONCURRENT_REQUESTS) {
    const batch = [];
    for (let j = 0; j < CONCURRENT_REQUESTS && i + j < NUM_REQUESTS; j++) {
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

    if ((i + CONCURRENT_REQUESTS) % 50 === 0) {
      process.stdout.write(chalk.green("."));
    }
  }

  const totalTime = Date.now() - startTime;

  // Calculate statistics
  const successfulRequests = results.filter((r) => r.success);
  const responseTimes = successfulRequests.map((r) => r.responseTime);

  const stats = {
    config: "Horizontal (4 servers)",
    totalServers: 4,
    cpuPerServer: "1.0",
    memoryPerServer: "1GB",
    totalCPU: "4.0",
    totalMemory: "4GB",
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
    serverDistribution,
  };

  console.log(chalk.green(" ✓\n"));
  console.log(chalk.white(`  Avg Response: ${stats.avgResponseTime}ms`));
  console.log(chalk.white(`  Throughput: ${stats.requestsPerSecond} req/s`));
  console.log(chalk.white(`  Success Rate: ${stats.successRate}%\n`));

  // Display server distribution
  console.log(chalk.yellow.bold("📊 Server Distribution:\n"));
  Object.entries(serverDistribution).forEach(([server, count]) => {
    const percentage = ((count / NUM_REQUESTS) * 100).toFixed(2);
    const bar = "█".repeat(Math.round(percentage / 2));
    console.log(
      chalk.cyan(`  ${server}: ${bar} ${percentage}% (${count} requests)`)
    );
  });

  // Save results
  const reportData = {
    timestamp: new Date().toISOString(),
    testConfig: {
      totalRequests: NUM_REQUESTS,
      concurrentRequests: CONCURRENT_REQUESTS,
    },
    results: stats,
  };

  fs.writeFileSync(
    "benchmarks/horizontal-results.json",
    JSON.stringify(reportData, null, 2)
  );
  console.log(
    chalk.green("\n  💾 Results saved to benchmarks/horizontal-results.json\n")
  );
}

// Run the test
runHorizontalScalingTest().catch((error) => {
  console.error(chalk.red("\n❌ Error running test:"), error);
});
