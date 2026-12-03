# OrangeHRM Test Automation Framework — Playwright TypeScript (8-Area Architecture)

[![Playwright Tests](https://github.com/rafkimustafa97/orangehrm-playwright-ts/actions/workflows/playwright.yml/badge.svg)](https://github.com/rafkimustafa97/orangehrm-playwright-ts/actions/workflows/playwright.yml)

Structured UI, REST API, and End-to-End test automation framework for **OrangeHRM Open Source Demo (`v5.x`)**, migrated from a legacy **58-Test-Case Katalon Studio (`v10.0.1` / Groovy / Selenium)** project into a layered **Playwright + TypeScript (`v1.65.2`)** architecture integrated with **Zod** response schema validation, **Docker**, **Jenkins Declarative Pipeline**, **GitHub Actions**, and **Allure Report**.

> **Engineering Case Study & Live CI Telemetry:**
> - [**`docs/MIGRATION_CASE_STUDY.md`**](./docs/MIGRATION_CASE_STUDY.md) — Step-level JUnit/CSV log benchmarks, peak-hour network bottleneck diagnostics, and 5 side-by-side **Groovy/Katalon vs TypeScript/Playwright** code comparisons.
> - [**`docs/CI_RELIABILITY_LOG.md`**](./docs/CI_RELIABILITY_LOG.md) — Automated daily GitHub Actions full-regression burn-in ledger with verifiable run links.

---

## Benchmark Comparison: Legacy Katalon Studio vs Playwright TypeScript

Compared against sanitized historical Katalon logs in [`docs/benchmarks/legacy-katalon/`](./docs/benchmarks/legacy-katalon/) (`JUnit_Report.xml` & `.csv`, Dec 10, 2024, Chrome `131.0`, 1 sequential browser) and the local Playwright full regression run (`55 automated tests + 1 auth setup project = 56 Playwright entries`, Dec 2, 2026, Chrome for Testing `159.0`, `workers: 2`):

| Metric | Legacy Katalon Studio (`v10.0.1`) | Playwright TypeScript (`v1.65.2`) | Comparison & Attribution |
| :--- | :--- | :--- | :--- |
| **6-Step Smoke Flow (`Scope Test`)** | **`391.83s`** (`6m 31.8s` GUI) / **`386.29s`** (`6m 26.3s` CLI) `[Measured — 6 chained TCs]` | **`79.2s`** (`1m 19.2s`) `[Measured — 1 consolidated 6-step E2E test]` | **`4.9x` faster `[Measured]`** *(primarily from consolidating 6 browser launches/logins into 1 session)* |
| **Full Suite Wall-Clock Runtime** | **`~52.1 min`** (`3,127.4s` at `53.92s/TC` outlier-adjusted; `~39.2–62.7 min` range) `[Projected — 58 TCs, 1 worker]` | **`357.70s`** (`5m 57.7s`) for `56` entries (`55` tests + `1` setup) `[Measured — 2 workers]` | Parallel execution (`workers: 2`) + `storageState` + API seeding + static bundle cache |
| **Cumulative Sequential Sum** | No full-suite log exists *(only 6-TC `Scope Test` measured)* | **`633.2s`** (`55` tests) / **`699.6s`** (incl. `66.4s` setup) `[Projected / Estimated]` | *Estimated by summing durations from a `workers: 2` run — NOT a measured `workers: 1` run* |
| **1-Worker Mean Time per Test** | **`53.92s / TC`** `[Measured — 11 non-outlier Scope TCs]` *(or `64.84s / TC` incl. `179.47s` cold-start outlier)* | **`11.51s / test`** (`633.2s / 55` tests) `[Projected / Estimated 1-worker]` *(2-worker amortized: `6.39s / entry`)* | **`4.7x` estimated per-test reduction** *(architecture & caching; plus `~1.96x` from `2` workers)* |
| **First-Attempt Pass Rate** | Shared static IDs (`060997` / `970906`) caused cross-suite state coupling | **`100.0%`** (`56 / 56` entries passed, `0` flaky, `0` retries triggered; `retries: 1` configured) `[Measured — 1 local run]` | Longitudinal cloud stability tracked in [`docs/CI_RELIABILITY_LOG.md`](./docs/CI_RELIABILITY_LOG.md) |
| **Assertion Integrity** | **36 tautological `verifyMatch` calls** across 32 scripts (`verifyMatch('970906', '970906')`) | **`0` tautologies** — real DOM state & **Zod** response schema checks | **Replaced tautological false-positives** |
| **File Upload Strategy** | OS-bound `java.awt.Robot` clipboard paste + `delay(10)` | Native headless `locator.setInputFiles()` | **Docker & Linux CI compatible** |
| **Naming & Internationalization** | Mixed Indonesian with typos (`karaywan`, `Autocomplate`) | **Standardized English (`Should ...`)** + preserved `TC` IDs | **Consistent English reporting & ID traceability** |

> **Methodology & Non-Equivalent Conditions Note:**
> 1. **1-Worker Comparison Methodology:** Compares the arithmetic mean of the **11 non-outlier legacy `Scope Test` runs (`53.92s/TC`)**—excluding a single `179.47s` CLI cold-start outlier (`TC 001`)—against the **estimated per-test mean of the 55 automated Playwright tests (`11.51s/test` = `633.2s / 55`)**, excluding `auth.setup.ts` (`66.4s`). Note that `633.2s` (`699.6s` with setup) is **estimated by summing test durations from a `workers: 2` run**, not from an actual `workers: 1` run.
> 2. **Projected Full Legacy Runtime:** No CSV/JUnit timing logs exist for the 52 modular Katalon TCs; `~52.1 min` (`58 × 53.92s`) is a linear projection (`~39.2 min` using the 5-TC CLI non-outlier mean of `40.52s/TC`; `~62.7 min` using the unadjusted 12-TC mean of `64.84s/TC`). Simpler auth/negative modular TCs without PIM navigation would execute faster than CRUD TCs.
> 3. **Environmental Differences:** Legacy logs were recorded on Dec 10, 2024 (`02:13–02:53 WIB`, off-peak) on Chrome `131`, whereas the Playwright run was recorded on Dec 2, 2026 (`20:19–20:25 WIB`, peak UTC traffic) on Chrome for Testing `159` with worker-scoped `/web/dist/*` static asset caching enabled. Speed gains stem primarily from architectural changes (`storageState`, API seeding, static bundle caching, removal of `18s` hardcoded `WebUI.delay()`, and `2` parallel workers), not raw browser-driver speed alone.

### Per-Suite Breakdown (`55 Automated Tests + 1 Auth Setup = 56 Entries` — `357.70s` `[Measured]` 2-Worker Wall-Clock)

| Spec File | Legacy Module | Entries | 1st-Try Pass | Suite Sum `[Measured]` | Avg / Entry | Range |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| `tests/auth.setup.ts` *(Precondition)* | Global `storageState` | 1 | `1 / 1` | `66.4s` | `66.4s` | `66.4s` *(once)* |
| `tests/ui/auth/open-website.spec.ts` | `TC - OW 001` | 2 | `2 / 2` | `4.7s` | **`2.3s`** | `0.4s – 4.2s` |
| `tests/ui/auth/login.spec.ts` | `TC - LW 002` | 7 | `7 / 7` | `66.1s` | **`9.4s`** | `3.2s – 37.4s` |
| `tests/ui/auth/forgot-password.spec.ts` | `TC - LP 003` | 2 | `2 / 2` | `68.6s` | `34.3s` | `8.5s – 60.1s` |
| `tests/api/pim-employees.spec.ts` | `API - PIM 001` *(Zod)* | 2 | `2 / 2` | `7.8s` | **`3.9s`** | `3.8s – 4.0s` |
| `tests/ui/pim/add-employee.spec.ts` | `TC - TK 004` | 11 | `11 / 11` | `143.3s` | **`13.0s`** | `4.5s – 50.5s` |
| `tests/ui/pim/search-employee.spec.ts` | `TC - CK 005` | 19 | `19 / 19` | `148.4s` | **`7.8s`** | `5.0s – 11.8s` |
| `tests/ui/pim/edit-employee.spec.ts` | `TC - EK 006` | 6 | `6 / 6` | `76.3s` | **`12.7s`** | `11.0s – 15.2s` |
| `tests/ui/pim/delete-employee.spec.ts` | `TC - HK 007` | 5 | `5 / 5` | `38.7s` | **`7.7s`** | `6.8s – 9.5s` |
| `tests/e2e/employee-lifecycle.spec.ts` | `Scope Test` *(6-Step E2E)* | 1 | `1 / 1` | `79.2s` | **`79.2s`** | `79.2s` |
| **TOTAL (`55` Tests + `1` Setup)** | **58 Legacy Scenarios + 2 API** | **56** | **`56 / 56`** | **`699.6s`** *(`633.2s` excl. setup)* | **`11.51s`** *(excl. setup)* | **`357.70s` Wall-Clock (`2w`)** |

---

## 8-Area Project Architecture (`antigravity.md`)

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
│   │   └── pim-employees.spec.ts   # Internal OrangeHRM PIM REST API CRUD & Zod schema validation (2 TCs)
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
│   └── static-cache.helper.ts      # Worker-level HTTP cache (/web/dist/*); opt-out via DISABLE_STATIC_ASSET_CACHE=true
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
│   ├── MIGRATION_CASE_STUDY.md     # Katalon -> Playwright benchmark & code comparison
│   ├── CI_RELIABILITY_LOG.md       # Daily GitHub Actions regression telemetry ledger
│   └── benchmarks/legacy-katalon/  # Sanitized historical Katalon JUnit XML & CSV exports
├── scripts/                        # CI metrics parser & burn-in summary aggregator
├── reports/                        # [08] JSON summary, HTML report, Allure results, traces & screenshots
├── Dockerfile                      # [08] Official Playwright container image (v1.65.2-noble)
├── Jenkinsfile                     # [08] Jenkins Declarative Pipeline + Allure Report publisher
├── .github/workflows/playwright.yml# [08] GitHub Actions Smoke & Scheduled Regression pipeline
├── antigravity.md                  # [07] Root architecture charter
├── playwright.config.ts            # [06] workers: 2, retries: 1, JSON + HTML + Allure reporters
└── .env.example                    # [06] Environment variables template
```

---

## Complete Migration Matrix & Naming Standardization (58 Legacy TCs)

All legacy Indonesian test titles (including original naming typos such as `karaywan`, `Autocomplate`, `Hapus Karywan`, and `inputPaasword`) were standardized to **idiomatic English (`Should ...` convention)** while preserving legacy module codes (`TC - OW 001` through `TC - HK 007`) for audit traceability:

| Legacy Module | Feature Area | Legacy TCs | Playwright Spec File | Key Bug Fixes & Engineering Upgrades |
| :--- | :--- | :---: | :--- | :--- |
| `TC - OW 001` | Open Website | 2 | `tests/ui/auth/open-website.spec.ts` | Replaced hardcoded string tautology on wrong-URL test (`1` tautological `verifyMatch`) with real URL & Login heading absence checks. |
| `TC - LW 002` | Login Website | 7 | `tests/ui/auth/login.spec.ts` | Added real assertions on `TC 007` (no login click) and scoped inline `Required` field validations. |
| `TC - LP 003` | Forgot Password | 2 | `tests/ui/auth/forgot-password.spec.ts` | Isolated reset username to protect shared `Admin` demo account from reset lockouts. |
| `TC - TK 004` | Add Employee (PIM) | 11 | `tests/ui/pim/add-employee.spec.ts` | Replaced `java.awt.Robot` upload with `setInputFiles()`; dynamic unique IDs + auto-teardown cleanup. |
| `TC - CK 005` | Search Employee (PIM) | 19 | `tests/ui/pim/search-employee.spec.ts` | Replaced `21` tautological `verifyMatch` calls across `18` scripts; fixed `TC 009` wrong target input bug; fixed `.oxd-autocomplete-dropdown` checks & `Reset` `toHaveValue('')` assertions. |
| `TC - EK 006` | Edit Employee (PIM) | 6 | `tests/ui/pim/edit-employee.spec.ts` | Replaced `6` tautological `verifyMatch` calls and eliminated sequential dependency (`060997` -> `970906`); each test seeds & cleans up its own employee. |
| `TC - HK 007` | Delete Employee (PIM) | 5 | `tests/ui/pim/delete-employee.spec.ts` | Replaced `5` tautological `verifyMatch` calls; fixed `TC 005` false-positive by asserting `No Records Found` and zero rows on re-search. |
| `Scope Test` | E2E Smoke Suite | 6 | `tests/e2e/employee-lifecycle.spec.ts` | Replaced `3` tautological `verifyMatch` calls and unified 6 chained TCs into a 6-step `test.step` E2E journey. |
| `API - PIM 001` | *PIM REST CRUD & Schema* | *+2* | `tests/api/pim-employees.spec.ts` | Validates HTTP status codes & **Zod** response schemas on create/list/delete and fixture seeding. |

### Test Count Reconciliation: Why 58 Legacy `.tc` Files = 55 Automated Tests + 1 Setup (`56` Entries)

| Category | Legacy Katalon (`.tc` Files) | Playwright Entries | Architectural Rationale |
| :--- | :---: | :---: | :--- |
| **Modular UI Suites (`OW`, `LW`, `LP`, `TK`, `CK`, `EK`, `HK`)** | `52` | **`52` tests** | **1-to-1 migration** with dynamic data isolation and real DOM assertions. |
| **End-to-End Smoke Flow (`Scope Test`)** | `6` *(chained TCs)* | **`1` test** *(with 6 `test.step`s)* | Consolidated 6 order-dependent TCs into **1 atomic E2E journey** (`employee-lifecycle.spec.ts`), removing state coupling and 5 redundant browser logins. |
| **Internal REST API CRUD & Zod Schema Tests** | `0` | **`+2` tests** *(New)* | Added `pim-employees.spec.ts` (`API 001` CRUD + Zod schema check; `API 002` fixture seeder check). |
| **Subtotal: Automated Functional & API Tests** | **`58` Legacy TCs** | **`55` Automated Tests** | **100% legacy scenario coverage (`53` UI/E2E) + `2` API tests** |
| **Global Auth Session Precondition (`storageState`)** | `0` | **`+1` setup** *(New)* | `auth.setup.ts` authenticates once and persists session state (counted by Playwright CLI in total entries). |
| **PLAYWRIGHT RUNNER TOTAL** | **`58` Legacy TCs** | **`56` Entries (`55` + `1`)** | Reported by `npx playwright test` as `56 passed` |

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

# Run full regression suite (55 automated tests + 1 auth setup)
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
