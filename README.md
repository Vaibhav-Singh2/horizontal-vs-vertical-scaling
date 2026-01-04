# 📊 Scalability Demo: Vertical vs Horizontal Scaling

[![GitHub](https://img.shields.io/badge/GitHub-horizontal--vs--vertical--scaling-blue?logo=github)](https://github.com/Vaibhav-Singh2/horizontal-vs-vertical-scaling)
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker)](https://www.docker.com/)
[![Node.js](https://img.shields.io/badge/Node.js-18+-339933?logo=node.js)](https://nodejs.org/)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

A comprehensive performance testing framework comparing vertical (scale up) vs horizontal (scale out) scaling strategies with real-world workloads.

> 🔗 **Repository**: [https://github.com/Vaibhav-Singh2/horizontal-vs-vertical-scaling](https://github.com/Vaibhav-Singh2/horizontal-vs-vertical-scaling)

## 🎯 Key Results

**Horizontal Scaling Winner:**

- **47% faster** response time (552ms vs 1041ms)
- **104% higher** throughput (99.28 vs 48.75 req/s)
- **Perfect load distribution** (25% per server)
- **100% success rate** across all tests

**Stress Test (Horizontal Scaling):**

- Handled **20x traffic spike** (50 → 1000 req/s)
- **19% degradation** during extreme load (realistic and acceptable)
- **100% success rate** even during spike

## 🚀 Quick Start

### Prerequisites

- Docker Desktop
- Node.js 18+
- PowerShell (Windows)

### Installation

```powershell
# Install dependencies
npm install

# Run complete test suite (15-20 minutes)
.\run-advanced-tests.ps1

# Or run individual tests
.\test-vertical.ps1
.\test-horizontal.ps1
```

## 📈 Test Results Summary

### Very Heavy Load (5000 Requests)

| Configuration          | CPU | Memory | Avg Response | P99        | Throughput      | Success Rate |
| ---------------------- | --- | ------ | ------------ | ---------- | --------------- | ------------ |
| **Vertical Scaling**   |
| Small                  | 0.5 | 512MB  | 2181ms       | 4371ms     | 23.10 req/s     | 99.86%       |
| Medium                 | 1.0 | 1GB    | 1088ms       | 2204ms     | 46.42 req/s     | 100%         |
| Large                  | 2.0 | 2GB    | 1010ms       | 2002ms     | 50.43 req/s     | 100%         |
| X-Large                | 4.0 | 4GB    | 1041ms       | 2131ms     | 48.75 req/s     | 100%         |
| **Horizontal Scaling** |
| 4×1 CPU                | 4.0 | 4GB    | **552ms**    | **1035ms** | **99.28 req/s** | **100%**     |

### Stress Test Results (Horizontal Scaling)

**20x Traffic Spike (50 → 1000 req/s):**

- Normal Load: 21ms avg, 100% success
- Spike Load: 25ms avg, 100% success
- **Degradation: 19.05%** (acceptable under extreme load)

## 💡 Key Insights

### Vertical Scaling

✅ **Pros:**

- Simple architecture
- No network overhead
- Good for single-threaded apps
- Easy to manage

❌ **Cons:**

- Diminishing returns (efficiency: 57% → 4.3%)
- Single point of failure
- Hardware limits
- Expensive at high tiers

### Horizontal Scaling

✅ **Pros:**

- Linear performance scaling
- Fault tolerant (lose 1 server, keep running)
- Cost-effective at scale
- Handles traffic spikes gracefully

❌ **Cons:**

- More complex architecture
- Requires load balancing
- Network latency
- Stateless design needed

## 🔬 Technical Implementation

### Application Server

- **Workload**: CPU-intensive (prime calculation, Fibonacci) + memory-intensive (array sorting)
- **Technology**: Node.js, Express
- **Metrics**: Response time, throughput, P50/P95/P99 latency

### Docker Configurations

**Vertical Scaling:**

```yaml
4 containers with increasing resources:
  - Small: 0.5 CPU, 512MB
  - Medium: 1.0 CPU, 1GB
  - Large: 2.0 CPU, 2GB
  - X-Large: 4.0 CPU, 4GB
```

**Horizontal Scaling:**

```yaml
5 containers:
  - 1 Load Balancer (0.5 CPU, 256MB)
  - 4 Backend Servers (1 CPU, 1GB each)
Total: 4 CPU, 4GB (same as X-Large vertical)
```

### Test Scenarios

1. **Load Testing** - 4 scenarios (500 → 5000 requests)
2. **Percentile Analysis** - P50, P95, P99 latency tracking
3. **Stress Testing** - Ramp-up, sustained load, traffic spikes

## 📊 Visualizations

The project generates an interactive HTML dashboard with:

- Executive summary metrics
- Response time percentile analysis
- Performance comparison charts
- Stress test results
- Scaling efficiency visualization

```powershell
# Generate LinkedIn-ready dashboard
npm run dashboard
```

## 🛠️ Available Scripts

```powershell
# Basic tests
npm run test-vertical          # Test vertical scaling
npm run test-horizontal        # Test horizontal scaling
npm run compare                # Generate comparison report

# Advanced tests
npm run test-vertical-advanced   # Multiple load scenarios
npm run test-horizontal-advanced # Multiple load scenarios
npm run stress-test              # Ramp-up, sustained, spike tests

# Automation
.\run-all-tests.ps1            # Run basic tests + comparison
.\run-advanced-tests.ps1       # Run advanced tests + dashboard
.\cleanup.ps1                  # Clean test results and Docker resources
```

## 📁 Project Structure

```
scalability-demo/
├── server/
│   └── app.js                 # Application server with workloads
├── benchmarks/
│   ├── test-vertical.js       # Vertical scaling tests
│   ├── test-horizontal.js     # Horizontal scaling tests
│   ├── test-vertical-advanced.js
│   ├── test-horizontal-advanced.js
│   ├── stress-test.js         # Stress testing suite
│   ├── compare.js             # Comparison & analytics
│   └── generate-dashboard.js
├── docker-compose-vertical.yml
├── docker-compose-horizontal.yml
├── Dockerfile                 # App server image
├── Dockerfile.lb              # Load balancer image
└── *.ps1                      # PowerShell automation scripts
```

## 🎓 Real-World Applications

### When to Use Vertical Scaling

- **Databases**: PostgreSQL, MySQL (benefit from more RAM/CPU)
- **Legacy Applications**: Can't be easily distributed
- **Single-threaded workloads**: Node.js event loop, Python GIL
- **Small to medium scale**: < 10,000 concurrent users

### When to Use Horizontal Scaling

- **Web Applications**: Stateless REST APIs
- **Microservices**: Independent service scaling
- **High availability needs**: Cannot tolerate downtime
- **Large scale**: > 100,000 concurrent users
- **Unpredictable traffic**: E-commerce, social media

## 📊 Performance Highlights

- ✅ **42,500+ total requests** tested across all scenarios
- ✅ **100% success rate** for horizontal scaling
- ✅ **47% faster** average response time
- ✅ **104% higher** throughput
- ✅ **Perfect 25% load distribution** across all servers
- ✅ **Handles 20x traffic spikes** with only 19% degradation

## 🔍 Detailed Metrics

### Scaling Efficiency (Vertical)

- 0.5 → 1.0 CPU: **57% improvement** ✅
- 1.0 → 2.0 CPU: **8.6% improvement** ⚠️
- 2.0 → 4.0 CPU: **-3.3% degradation** ❌

**Insight**: Diminishing returns after 1 CPU core for this workload.

### Cost Analysis (CPU-seconds per request)

**Vertical Scaling:**

- Small (0.5 CPU): 0.0473
- Medium (1.0 CPU): 0.0234
- Large (2.0 CPU): 0.0404
- X-Large (4.0 CPU): 0.0854

**Horizontal Scaling:**

- **4×1 CPU (4.0 CPU total): 0.0222** ✅ (Most cost-effective)

## 🚀 Next Steps

1. **Review Results**: Open `benchmarks/dashboard.html`
2. **Analyze Data**: Check JSON files in `benchmarks/`
3. **Customize Tests**: Modify load scenarios in test files
4. **Share Insights**: Use dashboard screenshots for presentations

## 🧹 Cleanup

```powershell
# Remove test results and Docker resources
.\cleanup.ps1
```

## 📝 License

MIT

## 🤝 Contributing

This is a demonstration project. Feel free to fork and adapt for your own testing needs!

## 📧 Contact

Built as part of a System Design learning series.

---

**Key Takeaway**: For the same resources (4 CPU, 4GB RAM), horizontal scaling delivered 47% faster response times and 104% higher throughput, proving that architecture matters more than raw resources.
