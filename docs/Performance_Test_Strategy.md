# Performance Test Strategy – DemoWebShop

> Bonus Task 4 – Performance Testing Approach

---

## 1. Which Part of the Website to Test and Why

### Primary Target: **Product Search + Category Browse + Add-to-Cart Flow**

**Reasoning:**

The search and product-listing pages are the highest-traffic entry points for any e-commerce site. A performance degradation here directly impacts conversion rates and revenue. The add-to-cart action involves session management, inventory checks, and cart state updates — making it a write-intensive operation prone to contention under load.

**Secondary Target: Checkout & Payment Flow**

The checkout flow is the most business-critical path. Even a 2-second delay at payment submission results in measurable cart abandonment. It also involves the most backend integrations (inventory, payment gateway, order management).

---

## 2. Test Scenarios

### Scenario 1 – Browse & Search (Read-heavy load)

| Parameter         | Value                  |
|-------------------|------------------------|
| Endpoint          | `/search?q=computer`, `/books` category page |
| Virtual Users     | Ramp from 10 → 500 VUs over 10 minutes |
| Steady State      | 500 concurrent users for 20 minutes |
| Think Time        | 2–5 seconds between actions |
| Test Type         | Load Test + Stress Test |

**Steps per VU:**
1. GET `/` (home page)
2. GET `/search?q={keyword}` (search for random keyword)
3. GET `/books` (browse category)
4. GET `/books?price=-25` (apply price filter)
5. GET `/product-detail-page` (view a product)

---

### Scenario 2 – Add to Cart (Mixed Read/Write)

| Parameter         | Value                  |
|-------------------|------------------------|
| Virtual Users     | Ramp from 10 → 200 VUs over 5 minutes |
| Steady State      | 200 concurrent users for 15 minutes |
| Think Time        | 1–3 seconds             |
| Test Type         | Load Test               |

**Steps per VU:**
1. POST `/login` (authenticate)
2. GET `/product/{id}` (product detail page)
3. POST `/addproducttocart/details/{id}/1` (add to cart)
4. GET `/cart` (view cart)

---

### Scenario 3 – Checkout (Critical Write Path)

| Parameter         | Value                  |
|-------------------|------------------------|
| Virtual Users     | Ramp from 5 → 50 VUs over 3 minutes |
| Steady State      | 50 concurrent users for 10 minutes |
| Think Time        | 3–6 seconds (realistic checkout pacing) |
| Test Type         | Load Test + Endurance (soak) |

**Steps per VU:**
1. POST `/login`
2. Add 2 products to cart
3. GET `/cart`
4. POST `/checkout/OpcSaveShipping`
5. POST `/checkout/OpcSaveShippingMethod`
6. POST `/checkout/OpcSavePaymentMethod`
7. POST `/checkout/OpcConfirmOrder`

---

### Scenario 4 – Spike Test (Flash Sale Simulation)

| Parameter         | Value                  |
|-------------------|------------------------|
| Virtual Users     | 10 VUs → 1000 VUs instantly (0-second ramp) |
| Duration          | 5 minutes at peak, then drop back |
| Target Pages      | Home page + search + product listing |
| Test Type         | Spike Test              |

**Purpose:** Validate system behaviour during a sudden traffic surge (e.g., a promotional campaign goes viral).

---

### Scenario 5 – Endurance/Soak Test

| Parameter         | Value                        |
|-------------------|------------------------------|
| Virtual Users     | 100 VUs steady               |
| Duration          | 4–8 hours                    |
| Target            | Full browse → cart → checkout |
| Test Type         | Soak / Endurance Test        |

**Purpose:** Detect memory leaks, connection pool exhaustion, and database degradation over time.

---

## 3. Tools

| Tool           | Purpose                                      |
|----------------|----------------------------------------------|
| **k6**         | Primary load generation (JavaScript, modern) |
| **JMeter**     | Alternative for complex distributed tests    |
| **Grafana**    | Real-time metrics dashboard                  |
| **InfluxDB**   | Metrics storage backend for k6               |

---

## 4. Key Performance Metrics & Thresholds

| Metric                    | Target (SLA)        |
|---------------------------|---------------------|
| Response time – p95       | < 2,000 ms          |
| Response time – p99       | < 4,000 ms          |
| Error rate                | < 1%                |
| Throughput                | > 200 requests/sec  |
| Time To First Byte (TTFB) | < 500 ms            |
| Max concurrent users      | 500 without degradation |

---

## 5. Environment Considerations

- Use a **dedicated staging environment** that mirrors production (same DB size, same infrastructure)
- Disable external payment gateways – use mock/stub payment services to avoid real transactions
- Pre-populate the database with realistic data (10,000+ products, 5,000+ users)
- Run tests during off-peak hours to isolate results
- Monitor server-side metrics (CPU, memory, DB query times, connection pools) in parallel

---

## 6. Entry/Exit Criteria

**Entry Criteria:**
- All functional tests pass
- Environment is stable and representative of production
- Test data is prepared

**Exit Criteria:**
- All defined scenarios have been executed
- All SLA thresholds have been met (or defects filed for misses)
- No memory leaks detected during soak test
- Performance test report has been reviewed and signed off
