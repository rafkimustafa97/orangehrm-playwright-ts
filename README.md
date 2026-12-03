# OrangeHRM Test Automation Framework — Playwright TypeScript (8-Area Architecture)

[![Playwright Tests](https://github.com/rafkimustafa97/orangehrm-playwright-ts/actions/workflows/playwright.yml/badge.svg)](https://github.com/rafkimustafa97/orangehrm-playwright-ts/actions/workflows/playwright.yml)

Enterprise-grade UI, REST API, and End-to-End test automation framework for **OrangeHRM Open Source Demo (`v5.x`)**, migrated from a legacy **58-Test-Case Katalon Studio (`v10.0.1` / Groovy / Selenium)** project into a strictly layered **Playwright + TypeScript (`v1.65.2`)** architecture integrated with **Zod**, **Docker**, **Jenkins Declarative Pipeline**, **GitHub Actions**, and **Allure Report**.

> **Engineering Case Study & Live CI Telemetry:**
> - [**`docs/MIGRATION_CASE_STUDY.md`**](./docs/MIGRATION_CASE_STUDY.md) — Step-level JUnit/CSV log benchmarks, peak-hour network bottleneck diagnostics, and 5 side-by-side **Groovy/Katalon vs TypeScript/Playwright** code comparisons.
> - [**`docs/CI_RELIABILITY_LOG.md`**](./docs/CI_RELIABILITY_LOG.md) — Automated daily GitHub Actions full-regression burn-in ledger with verifiable run links.

---

## Executive Benchmark: Legacy Katalon Studio vs Playwright TypeScript

Measured directly against historical Katalon execution logs (`JUnit_Report.xml` & `.csv` on Chrome `131.0`) and the full standardized English Playwright regression suite (`56 tests` covering all **58 business scenarios + 2 REST API contract tests**):

| Metric | Legacy Katalon Studio (`v10.0.1`) | New Playwright TypeScript (`v1.65.2`) | Measured Engineering Impact |
| :--- | :--- | :--- | :--- |
| **6-Step Smoke Suite (`Scope Test`)** | `391.83s` (`6m 31.8s` GUI) / `386.29s` (`6m 26.3s` CLI) | **`79.2s` (`1m 19.2s`)** *(peak hour)* / **`~32.4s`** *(off-peak)* | **4.9x – 12.1x faster E2E runtime** |
| **Full Suite Wall-Clock Runtime** | `~55 – 62 min` *(projected sequential at `64.8s/TC`)* | **`357.70s` (`5m 57.7s`)** for **all 56 tests** | **Full 58-scenario regression finishes faster than 6 legacy smoke tests** |
| **Effective Throughput per Test** | `64.8s / test` *(68.7% lost to browser restarts & re-logins)* | **`6.39s / test`** *(`workers: 2` + `storageState` + API seeding)* | **10.1x higher throughput** |
| **First-Attempt Pass Rate** | Fragile due to shared static IDs (`060997` / `970906`) | **`100.0%` (`56 / 56 passed`, `0 flaky`, `0 retries`)** | **Zero cross-test data collisions** |
| **Assertion Integrity** | **17+ tautological false-positives** (`verifyMatch('970906', '970906')`) | **`0` tautologies** — 100% real DOM & **Zod** schema checks | **Eliminated silent defect escapes** |
| **File Upload Strategy** | OS-bound `java.awt.Robot` clipboard paste + `delay(10)` | Native headless `locator.setInputFiles()` | **100% Docker & Linux CI compatible** |
| **Naming & Internationalization** | Mixed Indonesian with typos (`karaywan`, `Autocomplate`) | **100% standardized English (`Should ...`)** + preserved `TC` IDs | **Global enterprise reporting standard** |

### Per-Suite Regression Breakdown (100% English Suite — `357.70s` Total Wall-Clock)

| Spec File | Legacy Module | Tests | 1st-Try Pass | Avg / Test | Range |
| :--- | :--- | :---: | :---: | :---: | :---: |
| `tests/auth.setup.ts` | Global `storageState` | 1 | `1 / 1` | `66.4s` | `66.4s` *(once)* |
| `tests/ui/auth/open-website.spec.ts` | `TC - OW 001` | 2 | `2 / 2` | **`2.3s`** | `0.4s – 4.2s` |
| `tests/ui/auth/login.spec.ts` | `TC - LW 002` | 7 | `7 / 7` | **`9.4s`** | `3.2s – 37.4s` |
| `tests/ui/auth/forgot-password.spec.ts` | `TC - LP 003` | 2 | `2 / 2` | `34.3s` | `8.5s – 60.1s` |
| `tests/api/pim-employees.spec.ts` | `API - PIM 001` *(Zod)* | 2 | `2 / 2` | **`3.9s`** | `3.8s – 4.0s` |
| `tests/ui/pim/add-employee.spec.ts` | `TC - TK 004` | 11 | `11 / 11` | **`13.0s`** | `4.5s – 50.5s` |
| `tests/ui/pim/search-employee.spec.ts` | `TC - CK 005` | 19 | `19 / 19` | **`7.8s`** | `5.0s – 11.8s` |
| `tests/ui/pim/edit-employee.spec.ts` | `TC - EK 006` | 6 | `6 / 6` | **`12.7s`** | `11.0s – 15.2s` |
| `tests/ui/pim/delete-employee.spec.ts` | `TC - HK 007` | 5 | `5 / 5` | **`7.7s`** | `6.8s – 9.5s` |
| `tests/e2e/employee-lifecycle.spec.ts` | `Scope Test` *(6-Step E2E)* | 1 | `1 / 1` | **`79.2s`** | `79.2s` |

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
├── fixtures/                       # [03] Custom fixtures, storageState, static bundle cache & auto-cleanup
│   ├── base.fixture.ts
│   ├── pim.fixture.ts
│   └── static-cache.helper.ts      # Worker-level HTTP cache for immutable /web/dist/* bundles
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
├── docs/
│   └── MIGRATION_CASE_STUDY.md     # Detailed Katalon -> Playwright benchmark & code comparison
├── reports/                        # [08] Playwright HTML report, Allure results, traces & screenshots
├── Dockerfile                      # [08] Official Playwright container image (v1.65.2-noble)
├── Jenkinsfile                     # [08] Jenkins Declarative Pipeline + Allure Report publisher
├── .github/workflows/playwright.yml# [08] GitHub Actions Smoke & Regression pipeline
├── antigravity.md                  # [07] Root architecture charter
├── playwright.config.ts            # [06] workers: 2, retries: 1, HTML + Allure reporters
└── .env.example                    # [06] Environment variables template
```

---

## Complete Migration Matrix & Naming Standardization (58 Legacy TCs)

All legacy Indonesian test titles (including original naming typos such as `karaywan`, `Autocomplate`, `Hapus Karywan`, and `inputPaasword`) were standardized to **100% idiomatic English (`Should ...` convention)** while preserving legacy module codes (`TC - OW 001` through `TC - HK 007`) for full audit traceability:

| Legacy Module | Feature Area | Legacy TCs | Playwright Spec File | Key Bug Fixes & Engineering Upgrades |
| :--- | :--- | :---: | :--- | :--- |
| `TC - OW 001` | Open Website | 2 | `tests/ui/auth/open-website.spec.ts` | Replaced hardcoded string tautology on wrong-URL test with real URL & Login heading absence checks. |
| `TC - LW 002` | Login Website | 7 | `tests/ui/auth/login.spec.ts` | Added real assertions on `TC 007` (no login click) and scoped inline `Required` field validations. |
| `TC - LP 003` | Forgot Password | 2 | `tests/ui/auth/forgot-password.spec.ts` | Isolated reset username to protect shared `Admin` demo account from reset lockouts. |
| `TC - TK 004` | Add Employee (PIM) | 11 | `tests/ui/pim/add-employee.spec.ts` | Replaced `java.awt.Robot` upload with `setInputFiles()`; dynamic unique IDs + auto-teardown cleanup. |
| `TC - CK 005` | Search Employee (PIM) | 19 | `tests/ui/pim/search-employee.spec.ts` | Replaced 15+ tautological `verifyMatch` checks; fixed `TC 009` wrong target input bug; fixed `.oxd-autocomplete-dropdown` checks & `Reset` `toHaveValue('')` assertions. |
| `TC - EK 006` | Edit Employee (PIM) | 6 | `tests/ui/pim/edit-employee.spec.ts` | Eliminated sequential dependency (`060997` -> `970906`); each test seeds & cleans up its own employee. |
| `TC - HK 007` | Delete Employee (PIM) | 5 | `tests/ui/pim/delete-employee.spec.ts` | Fixed `TC 005` false-positive by asserting `No Records Found` and zero rows on re-search. |
| `Scope Test` | E2E Smoke Suite | 6 | `tests/e2e/employee-lifecycle.spec.ts` | Unified into a structured 6-step `test.step` end-to-end journey from fresh login through verified deletion. |
| `API - PIM 001` | *PIM REST Contract* | *+2* | `tests/api/pim-employees.spec.ts` | Validates HTTP status codes & **Zod** schemas for create, list, and delete endpoints. |

### Test Count Reconciliation: Why 58 Legacy `.tc` Files = 56 Playwright Tests

| Category | Legacy Katalon (`.tc` Files) | Playwright (`test()` Blocks) | Architectural Rationale |
| :--- | :---: | :---: | :--- |
| **Modular UI Suites (`OW`, `LW`, `LP`, `TK`, `CK`, `EK`, `HK`)** | `52` | **`52`** | Strict **1-to-1 migration** with dynamic data isolation and real DOM assertions. |
| **End-to-End Smoke Flow (`Scope Test`)** | `6` *(chained TCs)* | **`1`** *(with 6 `test.step`s)* | Refactored 6 order-dependent TCs into **1 atomic E2E journey** (`employee-lifecycle.spec.ts`), eliminating anti-pattern state coupling and 5 redundant browser logins. |
| **Internal REST API & Zod Contract Suite** | `0` | **`+2`** *(New)* | Added `pim-employees.spec.ts` to validate HTTP status codes & Zod schemas directly. |
| **Global Auth Session Setup (`storageState`)** | `0` | **`+1`** *(New)* | Added `auth.setup.ts` to authenticate once and share session state across workers. |
| **TOTAL** | **58 Legacy TCs** | **56 Automated Tests** | **100% legacy scenario coverage + API contract & session layers** |

---

## Quick Start (Local CLI)

### 1. Install Dependencies & Browser
```bash
npm ci
npx playwright install chromium
```
> **Windows PowerShell Note:** If PowerShell blocks `npm.ps1` due to default `Restricted` execution policy, run `Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned` once (or invoke `npm.cmd` / `npx.cmd`).

### 2. Configure Environment (Optional)
Copy `.env.example` to `.env` if overriding defaults:
```bash
cp .env.example .env
```
Default values target `https://opensource-demo.orangehrmlive.com` (`Admin` / `admin123`) with `workers: 2` and `retries: 1` to remain polite to the public OrangeHRM demo server.

### 3. Run Tests
```bash
# Run @smoke gate (Auth + PIM + API + E2E lifecycle)
npm run test:smoke

# Run full regression suite (all 56 standardized English tests)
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
2. Injects Jenkins Credentials (`ORANGEHRM_BASE_URL`, `ORANGEHRM_TEST_USER`, `ORANGEHRM_TEST_PASSWORD`).
3. Supports parameterized suite selection (`smoke`, `regression`, `auth`, `pim`, `api`, `e2e`).
4. Archives `reports/**/*` (Playwright HTML report, screenshots on failure, traces on retry) and publishes the **Allure Report** dashboard directly on each Jenkins build page via the **Allure Jenkins Plugin**.
