const axios = require("axios");
const chalk = require("chalk");
const fs = require("fs");

const LOAD_BALANCER_URL = "http://localhost:3000";

// Stress test configuration
const STRESS_TEST_CONFIG = {
  rampUp: {
    name: "Ramp-Up Test",
    description: "Gradually increase load from 0 to 100 req/s",
    duration: 60000, // 1 minute
    startRate: 1,
    endRate: 100,
    steps: 10,
  },
  sustained: {
    name: "Sustained Load Test",
    description: "Maintain constant high load",
    duration: 120000, // 2 minutes
    requestsPerSecond: 50,
  },
  spike: {
    name: 'Spike Test',
    description: 'Extreme traffic burst to test system limits',
    normalLoad: 50,       // Baseline: 50 req/s
    spikeLoad: 1000,      // Extreme spike: 1000 req/s (20x normal load!)
    spikeDuration: 15000, // 15 seconds of spike
    totalDuration: 90000  // 1.5 minutes total test
  },
};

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
      timestamp: Date.now(),
      serverId: response.data.serverId,
    };
  } catch (error) {
    return {
      success: false,
      responseTime: Date.now() - startTime,
      timestamp: Date.now(),
      error: error.message,
    };
  }
}

// Ramp-up test
async function runRampUpTest() {
  console.log(
    chalk.blue.bold(
      `\n╔════════════════════════════════════════════════════════╗`
    )
  );
  console.log(
    chalk.blue.bold(
      `║              ${STRESS_TEST_CONFIG.rampUp.name.padEnd(36)} ║`
    )
  );
  console.log(
    chalk.blue.bold(
      `╚════════════════════════════════════════════════════════╝\n`
    )
  );
  console.log(chalk.yellow(STRESS_TEST_CONFIG.rampUp.description + "\n"));

  const config = STRESS_TEST_CONFIG.rampUp;
  const stepDuration = config.duration / config.steps;
  const results = [];
  const startTime = Date.now();

  for (let step = 0; step < config.steps; step++) {
    const currentRate =
      config.startRate +
      ((config.endRate - config.startRate) / config.steps) * step;
    const requestsInStep = Math.round(currentRate * (stepDuration / 1000));

    console.log(
      chalk.cyan(
        `  Step ${step + 1}/${config.steps}: ${Math.round(
          currentRate
        )} req/s (${requestsInStep} requests)`
      )
    );

    const stepStartTime = Date.now();
    const stepResults = [];

    // Send requests for this step
    while (
      Date.now() - stepStartTime < stepDuration &&
      stepResults.length < requestsInStep
    ) {
      const result = await makeRequest();
      stepResults.push(result);
      results.push(result);

      // Small delay to control rate
      const delay = stepDuration / requestsInStep - 10;
      if (delay > 0) {
        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    }

    const successRate = (
      (stepResults.filter((r) => r.success).length / stepResults.length) *
      100
    ).toFixed(2);
    const avgResponse =
      stepResults.filter((r) => r.success).length > 0
        ? Math.round(
            stepResults
              .filter((r) => r.success)
              .reduce((sum, r) => sum + r.responseTime, 0) /
              stepResults.filter((r) => r.success).length
          )
        : 0;

    console.log(
      chalk.green(
        `    ✓ Success: ${successRate}% | Avg Response: ${avgResponse}ms\n`
      )
    );
  }

  const totalTime = Date.now() - startTime;

  return analyzeResults(results, "Ramp-Up", totalTime);
}

// Sustained load test
async function runSustainedLoadTest() {
  console.log(
    chalk.blue.bold(
      `\n╔════════════════════════════════════════════════════════╗`
    )
  );
  console.log(
    chalk.blue.bold(
      `║           ${STRESS_TEST_CONFIG.sustained.name.padEnd(39)} ║`
    )
  );
  console.log(
    chalk.blue.bold(
      `╚════════════════════════════════════════════════════════╝\n`
    )
  );
  console.log(chalk.yellow(STRESS_TEST_CONFIG.sustained.description + "\n"));

  const config = STRESS_TEST_CONFIG.sustained;
  const results = [];
  const startTime = Date.now();
  const targetRequests = Math.round(
    (config.duration / 1000) * config.requestsPerSecond
  );

  console.log(
    chalk.cyan(
      `  Maintaining ${config.requestsPerSecond} req/s for ${
        config.duration / 1000
      } seconds\n`
    )
  );

  let requestsSent = 0;
  const interval = 1000 / config.requestsPerSecond;

  while (
    Date.now() - startTime < config.duration &&
    requestsSent < targetRequests
  ) {
    const batchStart = Date.now();
    const result = await makeRequest();
    results.push(result);
    requestsSent++;

    if (requestsSent % 100 === 0) {
      process.stdout.write(chalk.green("."));
    }

    // Maintain rate
    const elapsed = Date.now() - batchStart;
    if (elapsed < interval) {
      await new Promise((resolve) => setTimeout(resolve, interval - elapsed));
    }
  }

  console.log(chalk.green(" ✓\n"));

  const totalTime = Date.now() - startTime;

  return analyzeResults(results, "Sustained Load", totalTime);
}

// Spike test
async function runSpikeTest() {
  console.log(
    chalk.blue.bold(
      `\n╔════════════════════════════════════════════════════════╗`
    )
  );
  console.log(
    chalk.blue.bold(
      `║                ${STRESS_TEST_CONFIG.spike.name.padEnd(36)} ║`
    )
  );
  console.log(
    chalk.blue.bold(
      `╚════════════════════════════════════════════════════════╝\n`
    )
  );
  console.log(chalk.yellow(STRESS_TEST_CONFIG.spike.description + "\n"));

  const config = STRESS_TEST_CONFIG.spike;
  const results = [];
  const startTime = Date.now();

  console.log(
    chalk.cyan(
      `  Normal: ${config.normalLoad} req/s | Spike: ${config.spikeLoad} req/s\n`
    )
  );

  while (Date.now() - startTime < config.totalDuration) {
    const elapsed = Date.now() - startTime;
    const inSpike = elapsed % 30000 < config.spikeDuration; // Spike every 30 seconds
    const currentRate = inSpike ? config.spikeLoad : config.normalLoad;

    if (
      (inSpike && results.length === 0) ||
      (results.length > 0 && !results[results.length - 1].inSpike && inSpike)
    ) {
      console.log(chalk.red("  🔥 SPIKE STARTED"));
    } else if (
      !inSpike &&
      results.length > 0 &&
      results[results.length - 1].inSpike
    ) {
      console.log(chalk.green("  ✓ Spike ended\n"));
    }

    const result = await makeRequest();
    result.inSpike = inSpike;
    results.push(result);

    // Control rate
    const delay = 1000 / currentRate - 10;
    if (delay > 0) {
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }

  console.log("");

  const totalTime = Date.now() - startTime;

  // Analyze normal vs spike performance
  const normalResults = results.filter((r) => !r.inSpike);
  const spikeResults = results.filter((r) => r.inSpike);

  console.log(chalk.yellow.bold("📊 Spike Analysis:\n"));
  console.log(chalk.white(`  Normal Load (${config.normalLoad} req/s):`));
  const normalStats = analyzeResults(normalResults, "Normal", totalTime, false);
  console.log(
    chalk.cyan(
      `    Avg Response: ${normalStats.avgResponseTime}ms | Success: ${normalStats.successRate}%\n`
    )
  );

  console.log(chalk.white(`  Spike Load (${config.spikeLoad} req/s):`));
  const spikeStats = analyzeResults(spikeResults, "Spike", totalTime, false);
  console.log(
    chalk.red(
      `    Avg Response: ${spikeStats.avgResponseTime}ms | Success: ${spikeStats.successRate}%\n`
    )
  );

  const degradation = (
    ((spikeStats.avgResponseTime - normalStats.avgResponseTime) /
      normalStats.avgResponseTime) *
    100
  ).toFixed(2);
  console.log(
    chalk.yellow(`  Performance degradation during spike: ${degradation}%\n`)
  );

  return { normal: normalStats, spike: spikeStats, degradation };
}

// Analyze results
function analyzeResults(results, testName, totalTime, display = true) {
  const successfulRequests = results.filter((r) => r.success);
  const responseTimes = successfulRequests.map((r) => r.responseTime);

  if (responseTimes.length === 0) {
    return { testName, error: "All requests failed" };
  }

  const avgResponseTime = Math.round(
    responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length
  );
  const minResponseTime = Math.min(...responseTimes);
  const maxResponseTime = Math.max(...responseTimes);
  const p95 = calculatePercentile(responseTimes, 95);
  const p99 = calculatePercentile(responseTimes, 99);

  const stats = {
    testName,
    totalRequests: results.length,
    successfulRequests: successfulRequests.length,
    failedRequests: results.length - successfulRequests.length,
    totalTime,
    avgResponseTime,
    minResponseTime,
    maxResponseTime,
    p95,
    p99,
    requestsPerSecond: (results.length / (totalTime / 1000)).toFixed(2),
    successRate: ((successfulRequests.length / results.length) * 100).toFixed(
      2
    ),
  };

  if (display) {
    console.log(chalk.yellow.bold("\n📊 Test Results:\n"));
    console.log(chalk.white(`  Total Requests: ${stats.totalRequests}`));
    console.log(
      chalk.green(
        `  Successful: ${stats.successfulRequests} (${stats.successRate}%)`
      )
    );
    console.log(chalk.red(`  Failed: ${stats.failedRequests}`));
    console.log(chalk.cyan(`  Avg Response: ${stats.avgResponseTime}ms`));
    console.log(chalk.cyan(`  P95: ${stats.p95}ms | P99: ${stats.p99}ms`));
    console.log(
      chalk.cyan(
        `  Min: ${stats.minResponseTime}ms | Max: ${stats.maxResponseTime}ms`
      )
    );
    console.log(
      chalk.green(`  Throughput: ${stats.requestsPerSecond} req/s\n`)
    );
  }

  return stats;
}

// Calculate percentile
function calculatePercentile(arr, percentile) {
  const sorted = [...arr].sort((a, b) => a - b);
  const index = Math.ceil((percentile / 100) * sorted.length) - 1;
  return sorted[index];
}

// Run all stress tests
async function runAllStressTests() {
  console.log(
    chalk.blue.bold(
      "\n╔════════════════════════════════════════════════════════╗"
    )
  );
  console.log(
    chalk.blue.bold(
      "║            Comprehensive Stress Testing Suite          ║"
    )
  );
  console.log(
    chalk.blue.bold(
      "╚════════════════════════════════════════════════════════╝\n"
    )
  );

  const results = {};

  // Test 1: Ramp-up
  results.rampUp = await runRampUpTest();
  await new Promise((resolve) => setTimeout(resolve, 5000));

  // Test 2: Sustained load
  results.sustained = await runSustainedLoadTest();
  await new Promise((resolve) => setTimeout(resolve, 5000));

  // Test 3: Spike
  results.spike = await runSpikeTest();

  // Save results
  const reportData = {
    timestamp: new Date().toISOString(),
    results,
  };

  fs.writeFileSync(
    "benchmarks/stress-test-results.json",
    JSON.stringify(reportData, null, 2)
  );
  console.log(
    chalk.green("  💾 Results saved to benchmarks/stress-test-results.json\n")
  );

  // Summary
  console.log(
    chalk.blue.bold(
      "\n╔════════════════════════════════════════════════════════╗"
    )
  );
  console.log(
    chalk.blue.bold(
      "║                  Stress Test Summary                   ║"
    )
  );
  console.log(
    chalk.blue.bold(
      "╚════════════════════════════════════════════════════════╝\n"
    )
  );

  console.log(chalk.yellow("  System Performance Under Stress:\n"));
  console.log(
    chalk.white(`  ✅ Ramp-Up: ${results.rampUp.successRate}% success rate`)
  );
  console.log(
    chalk.white(
      `  ✅ Sustained: ${results.sustained.successRate}% success rate`
    )
  );
  console.log(
    chalk.white(
      `  ✅ Spike: ${results.spike.spike.successRate}% success during spikes\n`
    )
  );

  console.log(chalk.green("  All stress tests completed successfully!\n"));
}

// Run the tests
runAllStressTests().catch((error) => {
  console.error(chalk.red("\n❌ Error running stress tests:"), error);
  process.exit(1);
});
