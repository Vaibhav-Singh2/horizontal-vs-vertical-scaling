const express = require("express");
const app = express();

const PORT = process.env.PORT || 3000;
const SERVER_ID = process.env.SERVER_ID || "server-1";

// Track metrics
let requestCount = 0;
let totalProcessingTime = 0;

// CPU-intensive: Calculate prime numbers
function isPrime(num) {
  if (num <= 1) return false;
  if (num <= 3) return true;
  if (num % 2 === 0 || num % 3 === 0) return false;

  for (let i = 5; i * i <= num; i += 6) {
    if (num % i === 0 || num % (i + 2) === 0) return false;
  }
  return true;
}

function findPrimes(limit) {
  const primes = [];
  for (let i = 2; i <= limit; i++) {
    if (isPrime(i)) {
      primes.push(i);
    }
  }
  return primes;
}

// CPU-intensive: Fibonacci calculation
function fibonacci(n) {
  if (n <= 1) return n;
  let a = 0,
    b = 1;
  for (let i = 2; i <= n; i++) {
    const temp = a + b;
    a = b;
    b = temp;
  }
  return b;
}

// Memory-intensive: Sort large array
function sortLargeArray(size) {
  const arr = [];
  for (let i = 0; i < size; i++) {
    arr.push(Math.random() * 1000000);
  }
  arr.sort((a, b) => b - a);
  return {
    size: arr.length,
    max: arr[0],
    min: arr[arr.length - 1],
    median: arr[Math.floor(arr.length / 2)],
  };
}

// Main processing endpoint
app.get("/process", async (req, res) => {
  const startTime = Date.now();
  requestCount++;

  try {
    // CPU-intensive work
    const primes = findPrimes(10000);
    const fib = fibonacci(1000);
    const sortResult = sortLargeArray(50000);

    const processingTime = Date.now() - startTime;
    totalProcessingTime += processingTime;

    res.json({
      serverId: SERVER_ID,
      requestNumber: requestCount,
      processingTime,
      avgProcessingTime: Math.round(totalProcessingTime / requestCount),
      results: {
        primesFound: primes.length,
        largestPrime: primes[primes.length - 1],
        fibonacci1000: fib,
        arrayStats: sortResult,
      },
      memoryUsage: process.memoryUsage(),
      cpuUsage: process.cpuUsage(),
    });
  } catch (error) {
    res.status(500).json({
      serverId: SERVER_ID,
      error: error.message,
    });
  }
});

// Health check
app.get("/health", (req, res) => {
  res.json({
    status: "healthy",
    serverId: SERVER_ID,
    uptime: process.uptime(),
    requestCount,
    avgProcessingTime:
      requestCount > 0 ? Math.round(totalProcessingTime / requestCount) : 0,
    memoryUsage: process.memoryUsage(),
  });
});

// Metrics endpoint
app.get("/metrics", (req, res) => {
  res.json({
    serverId: SERVER_ID,
    requestCount,
    totalProcessingTime,
    avgProcessingTime:
      requestCount > 0 ? Math.round(totalProcessingTime / requestCount) : 0,
    uptime: process.uptime(),
    memoryUsage: process.memoryUsage(),
    cpuUsage: process.cpuUsage(),
  });
});

app.listen(PORT, () => {
  console.log(`🚀 ${SERVER_ID} running on port ${PORT}`);
  console.log(`   Health: http://localhost:${PORT}/health`);
  console.log(`   Process: http://localhost:${PORT}/process`);
  console.log(`   Metrics: http://localhost:${PORT}/metrics`);
});
