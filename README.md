# OrangeHRM Test Automation Framework — Playwright TypeScript (8-Area Architecture)

Enterprise-grade UI, API, and End-to-End test automation framework for **OrangeHRM Open Source Demo**, migrated from a legacy **58-Test-Case Katalon Studio (Groovy/Selenium)** project into a strictly layered **Playwright + TypeScript** architecture integrated with **Docker**, **Jenkins Declarative Pipeline**, **GitHub Actions**, and **Allure Report**.

---

## Key Highlights & Engineering Upgrades Over Legacy Katalon

| Capability | Legacy Katalon (`automationTest`) | New Playwright TS Framework |
| :--- | :--- | :--- |
| **Language & Typing** | Groovy (untyped scripts) | **TypeScript** + **Zod** runtime schema validation |
| **Selector Strategy** | 55/58 brittle positional XPaths (`//*[@id="app"]/div[1]/...`) | **Role-first & semantic locators** (`getByRole`, `getByPlaceholder`, scoped `.oxd-*` groups) |
| **Auth Performance** | Full UI login repeated before every single test case | **Global `storageState` setup** (`auth.setup.ts`) reused across all authenticated specs |
| **Test Data Isolation** | Hardcoded static IDs (`060997`, `970906`, `65456453`) causing cross-suite collisions | **Dynamic factory (`employee.factory.ts`)** + **CSRF/Session-aware API seeder** + automatic teardown cleanup |
| **File Upload** | OS-level `java.awt.Robot` clipboard paste + `delay(10)` (broken in headless/CI) | Native headless-ready `locator.setInputFiles()` using `data/assets/` |
| **Assertion Quality** | Multiple tautological `verifyMatch('060997', '060997')` false-positives | **100% real DOM & API contract assertions** (`toHaveValue`, `toContainText`, `toHaveCount`, Zod) |
| **Reporting & CI/CD** | Katalon TestOps uploader with hardcoded token | **Dual HTML + Allure Report**, **Dockerfile**, **Jenkinsfile**, & **GitHub Actions** |

---

## Mandatory 8-Area Architecture (`antigravity.md`)

**"Structure first. Then let AI write the tests."**

```text
orangehrm-playwright-ts/
├── tests/                          # [01] Test Specs organized by user journey (ALL expect() live here)
│   ├── auth.setup.ts               # Authenticates Admin once & saves playwright/.auth/admin.json
│   ├── ui/
│   │   ├── auth/
│   │   │   ├── open-website.spec.ts      # TC - OW 001 (2 TCs)
│   │   │   ├── login.spec.ts             # TC - LW 002 (7 TCs)
│   │   │   └── forgot-password.spec.ts   # TC - LP 003 (2 TCs)
│   │   └── pim/
│   │       ├── add-employee.spec.ts      # TC - TK 004 (11 TCs)
│   │       ├── search-employee.spec.ts   # TC - CK 005 (19 TCs)
│   │       ├── edit-employee.spec.ts     # TC - EK 006 (6 TCs)
│   │       └── delete-employee.spec.ts   # TC - HK 007 (5 TCs)
│   ├── api/
│   │   └── pim-employees.spec.ts   # Internal OrangeHRM PIM REST API contract & Zod validation (2 TCs)
│   └── e2e/
│       └── employee-lifecycle.spec.ts    # Scope Test full 6-step E2E Employee Lifecycle (@smoke)
├── pages/                          # [02] Page Object Model (Pure locators & actions — ZERO expect())
│   ├── login.page.ts
│   ├── forgot-password.page.ts
│   ├── dashboard.page.ts
│   └── pim/
│       ├── pim-add.page.ts
│       ├── pim-list.page.ts
│       └── pim-edit.page.ts
├── fixtures/                       # [03] Custom fixtures, storageState, fast API/UI seeding & auto-cleanup
│   ├── base.fixture.ts
│   └── pim.fixture.ts
├── data/                           # [04] Dynamic unique data factories & file upload test assets
│   ├── employee.factory.ts
│   └── assets/
│       ├── test_upload.png
│       └── test_doc.docx
├── api/                            # [05] Session/CSRF-aware API clients, endpoints & Zod schemas
│   ├── endpoints.ts
│   ├── clients/
│   │   └── pim.client.ts
│   └── schemas/
│       └── employee.schema.ts
├── config/                         # [06] Multi-environment configuration (.env + dotenv)
│   └── env.config.ts
├── .antigravity/                   # [07] Agent rules, QA architecture skill & workflows
│   ├── skills/qa-architecture/SKILL.md
│   └── workflows/add-new-spec.md
├── reports/                        # [08] Playwright HTML report, Allure results, traces & screenshots
├── Dockerfile                      # [08] Official Playwright container image (v1.65.2-noble)
├── Jenkinsfile                     # [08] Jenkins Declarative Pipeline + Allure Report publisher
├── .github/workflows/playwright.yml# [08] GitHub Actions Smoke & Regression pipeline
├── antigravity.md                  # [07] Root architecture charter
├── playwright.config.ts            # [06] workers: 2, retries: 1, HTML + Allure reporters
└── .env.example                    # [06] Environment variables template
```

---

## Complete Migration Matrix (All 58 Legacy Test Cases)

| Legacy Module | Feature Area | Legacy TCs | Playwright Spec File | Key Bug Fixes & Improvements |
| :--- | :--- | :---: | :--- | :--- |
| `TC - OW 001` | Open Website | 2 | `tests/ui/auth/open-website.spec.ts` | Replaced hardcoded string tautology on wrong URL test with real URL & Login heading absence checks. |
| `TC - LW 002` | Login Website | 7 | `tests/ui/auth/login.spec.ts` | Added real assertions on `TC 007` (no login click) and inline `Required` field validations. |
| `TC - LP 003` | Forgot Password | 2 | `tests/ui/auth/forgot-password.spec.ts` | Isolated reset username to protect shared `Admin` demo account from reset lockouts. |
| `TC - TK 004` | Add Employee (PIM) | 11 | `tests/ui/pim/add-employee.spec.ts` | Replaced `java.awt.Robot` upload with `setInputFiles()`; dynamic unique IDs + auto-teardown cleanup. |
| `TC - CK 005` | Search Employee (PIM) | 19 | `tests/ui/pim/search-employee.spec.ts` | Replaced 15+ tautological `verifyMatch` checks; fixed `TC 009` wrong target input bug; fixed `.oxd-autocomplete-dropdown` checks & `Reset` `toHaveValue('')` assertions. |
| `TC - EK 006` | Edit Employee (PIM) | 6 | `tests/ui/pim/edit-employee.spec.ts` | Eliminated sequential dependency (`060997` -> `970906`); each test seeds & cleans up its own employee. |
| `TC - HK 007` | Delete Employee (PIM) | 5 | `tests/ui/pim/delete-employee.spec.ts` | Fixed `TC 005` false-positive by asserting `No Records Found` and zero rows on re-search. |
| `Scope Test` | E2E Smoke Suite | 6 | `tests/e2e/employee-lifecycle.spec.ts` | Unified into a structured 6-step `test.step` end-to-end journey from fresh login through verified deletion. |
| *New API Suite* | *PIM REST Contract* | *+2* | `tests/api/pim-employees.spec.ts` | Validates status codes & Zod schemas for create, list, and delete endpoints. |

---

## Quick Start (Local CLI)

### 1. Install Dependencies & Browser
```bash
npm ci
npx playwright install chromium
```

### 2. Configure Environment (Optional)
Copy `.env.example` to `.env` if overriding defaults:
```bash
cp .env.example .env
```
Default values target `https://opensource-demo.orangehrmlive.com` (`Admin` / `admin123`) with `workers: 2` and `retries: 1` to stay polite to the public OrangeHRM demo server.

### 3. Run Tests
```bash
# Run @smoke gate (Auth + PIM + API + E2E lifecycle)
npm run test:smoke

# Run full suite (all migrated UI, API, and E2E specs)
npm test

# Run specific layers
npm run test:auth
npm run test:pim
npm run test:api
npm run test:e2e
```

### 4. View Reports (Playwright HTML & Allure)
```bash
# Open Playwright HTML Report
npm run report

# Generate & open interactive Allure Dashboard locally
npm run allure:generate
npm run allure:open
```

---

## Running with Docker

```bash
# Build image
docker build -t orangehrm-playwright-ts .

# Run @smoke suite inside container and mount local reports/ folder
docker run --rm --ipc=host -v "$(pwd)/reports:/app/reports" orangehrm-playwright-ts npm run test:smoke
```

---

## CI/CD Integration: Jenkins + Allure Dashboard

The root `Jenkinsfile` provides a ready-to-run **Declarative Pipeline**:
1. Spins up `mcr.microsoft.com/playwright:v1.65.2-noble` via the Jenkins Docker Pipeline plugin.
2. Reads Jenkins Credentials (`ORANGEHRM_BASE_URL`, `ORANGEHRM_TEST_USER`, `ORANGEHRM_TEST_PASSWORD`).
3. Supports parameterized suite selection (`smoke`, `regression`, `auth`, `pim`, `api`, `e2e`).
4. Archives `reports/**/*` (Playwright HTML report, screenshots on failure, traces on retry) and publishes the **Allure Report** dashboard directly on each Jenkins build page via the **Allure Jenkins Plugin**.
