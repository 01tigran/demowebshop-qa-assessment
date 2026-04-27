# DemoWebShop QA Automation Suite

> Senior QA Automation Engineer Technical Assessment  
> **Website under test:** https://demowebshop.tricentis.com

---

## 📁 Repository Structure

```
qa-automation-project/
├── playwright-tests/           # Task 1 – UI Automation
│   ├── pages/                  # Page Object Model classes
│   │   ├── BasePage.ts
│   │   ├── LoginPage.ts
│   │   ├── ProductPage.ts
│   │   ├── CartPage.ts
│   │   └── CheckoutPage.ts
│   ├── tests/
│   │   └── placeOrder.spec.ts  # Main test suite
│   ├── data/
│   │   └── testData.json       # External test data
│   ├── reports/                # Generated after test run
│   ├── playwright.config.ts
│   ├── package.json
│   ├── .env.example            # Template – copy to .env
│   └── .gitignore
├── postman/                    # Task 2 – API Automation
│   └── PetStore_API_Collection.postman_collection.json
├── manual-test-cases/          # Task 3 – Manual Testing
│   └── DemoWebShop_Manual_TestCases.xlsx
├── docs/                       # Bonus Task
│   ├── Bonus_AI_Acceleration_Document.docx
│   └── Performance_Test_Strategy.md
└── README.md
```

---

## Task 1 – UI Automation with Playwright (TypeScript)

### Prerequisites

| Requirement | Version |
|-------------|---------|
| Node.js     | ≥ 18.x  |
| npm         | ≥ 9.x   |

### Installation

```bash
cd playwright-tests
npm install
npx playwright install chromium
```

### Environment Variables

The project uses environment variables for credentials. **Never commit real credentials.**

1. Copy the example file:
   ```bash
   cp .env.example .env
   ```

2. Edit `.env` and fill in your values:

   ```
   BASE_URL=https://demowebshop.tricentis.com
   TEST_USER_EMAIL=your_email@example.com
   TEST_USER_PASSWORD=your_password_here
   ```

#### How to obtain credentials

1. Go to https://demowebshop.tricentis.com/register
2. Register a free account with any email and password
3. Use those credentials as `TEST_USER_EMAIL` and `TEST_USER_PASSWORD`

> **Note:** Tests `TC-01` and `TC-03` require valid credentials. `TC-02` and `TC-04` work without login (guest mode) and will run regardless.

### Running Tests

```bash
# Run all tests (headless)
npm test

# Run tests in headed mode (browser visible)
npm run test:headed

# Run a specific test file
npx playwright test tests/placeOrder.spec.ts

# Run with debug mode
npm run test:debug

# View the HTML report
npm run report
```

### Test Cases

| TC ID  | Description                                          | Login Required |
|--------|------------------------------------------------------|----------------|
| TC-01  | User can log in successfully                         | ✅ Yes          |
| TC-02  | Add multiple products to cart & verify price calcs   | ❌ No           |
| TC-03  | Full E2E: place order with multiple products         | ✅ Yes          |
| TC-04  | Price calculation correct for single product qty > 1 | ❌ No           |

### Price Calculation Verification

The suite verifies:
- **Unit price × quantity = subtotal** for each cart item (±0.01 tolerance)
- **Sum of all subtotals = order total** is logged and checked

### Reports

After running, HTML reports are generated at:
```
playwright-tests/reports/html-report/index.html
```

Screenshots and videos on failure are stored at:
```
playwright-tests/reports/test-results/
```

---

## Task 2 – API Automation with Postman

### Collection Location
```
postman/PetStore_API_Collection.postman_collection.json
```

### Import Steps

1. Open Postman
2. Click **Import** (top left)
3. Select the JSON file above
4. The collection **"PetStore API – QA Assessment"** will appear

### Test Coverage (20 test cases)

#### POST `/pet` (10 cases)
| TC | Scenario |
|----|----------|
| TC-POST-01 | Add pet with all valid fields |
| TC-POST-02 | Add pet with minimum required fields |
| TC-POST-03 | Add pet with status 'pending' |
| TC-POST-04 | Add pet with status 'sold' |
| TC-POST-05 | Multiple photo URLs |
| TC-POST-06 | Multiple tags |
| TC-POST-07 | Explicit numeric ID |
| TC-POST-08 | Invalid Content-Type (negative) |
| TC-POST-09 | Empty body (negative) |
| TC-POST-10 | Response time & headers assertion |

#### GET `/pet/{petId}` (10 cases)
| TC | Scenario |
|----|----------|
| TC-GET-01 | Fetch by valid ID (saved from POST) |
| TC-GET-02 | Fetch by known static ID |
| TC-GET-03 | Non-existent ID → 404 (negative) |
| TC-GET-04 | String ID (negative) |
| TC-GET-05 | Negative ID (negative) |
| TC-GET-06 | Zero ID (edge case) |
| TC-GET-07 | Full response schema validation |
| TC-GET-08 | Response time & Content-Type assertion |
| TC-GET-09 | Decimal ID (negative) |
| TC-GET-10 | SQL injection in ID (security) |

### Running the Collection

- **In Postman:** Use the **Collection Runner** (Run button)
- **Via CLI (Newman):**
  ```bash
  npm install -g newman
  newman run postman/PetStore_API_Collection.postman_collection.json
  ```

---

## Task 3 – Manual Test Cases

### File Location
```
manual-test-cases/DemoWebShop_Manual_TestCases.xlsx
```

### Test Case Summary

| TC ID  | Scenario                    | Priority |
|--------|-----------------------------|----------|
| TC-001 | User Authentication         | Critical |
| TC-002 | Product Search              | High     |
| TC-003 | Multi-product Order + Price | Critical |
| TC-004 | User Registration           | High     |
| TC-005 | Category Filter & Navigation| High     |

Each test case includes: preconditions, numbered test steps, expected results, priority, severity, and status.

---

## Bonus Task – AI Acceleration Document

```
docs/Bonus_AI_Acceleration_Document.docx
```

Covers:
- Which AI tools were used (Claude, GitHub Copilot)
- Stage-by-stage breakdown of AI assistance
- Actual prompt examples used
- Time savings estimate (~75–80%)
- Quality improvements from AI assistance

---

## Performance Test Strategy

```
docs/Performance_Test_Strategy.md
```

Describes the performance testing approach for DemoWebShop including target pages, test types, load parameters, and success metrics.

---

## Notes

- All credentials and API keys are loaded from environment variables — no secrets are committed to this repository
- The `.env` file is listed in `.gitignore`
- Test data is loaded from `playwright-tests/data/testData.json` (external file)
- Reports are excluded from git via `.gitignore` (generated on each run)
