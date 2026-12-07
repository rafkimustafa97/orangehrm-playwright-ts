# Engineering Case Study: Migrating 58 Legacy Katalon Studio Tests to Playwright TypeScript

## 1. Executive Summary

This case study documents the re-architecture of a UI automation project targeting **OrangeHRM Open Source Demo (`v5.x`)**—migrating **58 legacy Katalon Studio (`v10.0.1` / Groovy / Selenium `4.22.0`)** test cases into a layered **8-Area Playwright TypeScript (`v1.65.2`)** automation framework integrated with **Zod** response schema validation, **Docker**, **Jenkins Declarative Pipeline**, **GitHub Actions**, and **Allure Report**.

### Key Engineering Outcomes

| Metric | Legacy Katalon Studio (`v10.0.1`) | Playwright TypeScript (`v1.65.2`) | Comparison & Attribution |
| :--- | :--- | :--- | :--- |
| **6-Step Smoke Lifecycle (`Scope Test`)** | **`391.83s`** (`6m 31.8s` GUI) / **`386.29s`** (`6m 26.3s` CLI) `[Measured — 6 chained TCs]` | **`79.2s`** (`1m 19.2s`) `[Measured — 1 consolidated 6-step E2E test]` | **`4.9x` faster `[Measured]`** *(primarily from consolidating 6 browser restarts/logins into 1 session)* |
| **Full Suite Wall-Clock Runtime** | **`~52.1 min`** (`3,127.4s` at `53.92s/TC`; `~39.2–62.7 min` range) `[Projected — 58 TCs, 1 worker]` | **`357.70s`** (`5m 57.7s`) for `56` entries (`55` tests + `1` setup) `[Measured — 2 workers]` | Parallelism (`workers: 2`) + `storageState` + API seeding + worker static-bundle cache |
| **Cumulative Sequential Sum** | No full-suite CSV/XML exists *(only 6-TC `Scope Test` measured)* | **`633.2s`** (`55` tests) / **`699.6s`** (incl. `66.4s` setup) `[Projected / Estimated]` | *Estimated by summing durations from a `workers: 2` run — NOT a measured `workers: 1` run* |
| **1-Worker Mean Time per Test** | **`53.92s / TC`** `[Measured — 11 non-outlier Scope TCs]` *(or `64.84s / TC` incl. `179.47s` outlier)* | **`11.51s / test`** (`633.2s / 55` tests) `[Projected / Estimated 1-worker]` *(2-worker amortized: `6.39s / entry`)* | **`4.7x` estimated per-test reduction** *(architecture & caching; plus `~1.96x` from `2` workers)* |
| **First-Attempt Pass Rate** | Shared static IDs (`060997` / `970906`) caused cross-suite state coupling | **`100.0%`** (`56 / 56` entries passed, `0` flaky, `0` retries triggered; `retries: 1` configured) `[Measured — 1 local run, Dec 2, 2026]` | Longitudinal cloud CI tracking configured in [`docs/CI_RELIABILITY_LOG.md`](./CI_RELIABILITY_LOG.md) |
| **False-Positive Assertions** | **36 tautological `verifyMatch` calls** across 32 scripts | **`0` tautologies** — real DOM & Zod response schema assertions | **Replaced tautological false-positives** |
| **File Upload Compatibility** | Windows/GUI-only (`java.awt.Robot` clipboard paste) | **Cross-platform headless** (`locator.setInputFiles()`) | **Docker & Linux CI compatible** |
| **Test Naming & Traceability** | Mixed Indonesian with typos (`karaywan`, `Autocomplate`) | **Standardized English (`Should ...`)** + preserved `TC` IDs | **Consistent English reporting & ID traceability** |

---

## 2. Empirical Performance Benchmark

### 2.1 Legacy Katalon Baseline (`[Measured]` from Sanitized `JUnit_Report.xml` & CSV Logs)

Two complete historical Katalon runs (recorded on **December 10, 2024**, `02:13–02:53 WIB`, Windows 11, Chrome `131.0.0.0`, Katalon Engine `10.0.1.223`, Selenium `4.22.0`; sanitized copies committed in [`docs/benchmarks/legacy-katalon/`](./benchmarks/legacy-katalon/)) executed the 6-test **`Scope Test`** suite:

| Legacy Katalon Test Case (`Scope Test`) | GUI Run (`20241210_021247`) `[Measured]` | CLI Engine Run (`20241210_024505`) `[Measured]` | Primary Bottleneck Observed in CSV Log |
| :--- | :---: | :---: | :--- |
| `TC 001 Login berhasil` | `60.16s` | `179.47s` *(cold-start outlier)* | Cold Chrome launch (`129s` in CLI) + `Timeout '0' is invalid` warning |
| `TC 001 Membuka fitur PIM` | `51.72s` | `42.18s` | `45.19s` (GUI) / `36.86s` (CLI) closing previous Chrome & re-logging in |
| `TC 002 Buat data karyawan` | `52.62s` | `48.56s` | `30.19s` (GUI) / `24.12s` (CLI) re-logging in + `delay(3)` + no save assertion |
| `TC 004 Mengubah Employee id karyawan` | `95.04s` | `44.66s` | `66.02s` (GUI) / `25.42s` (CLI) re-login/PIM nav + `delay(2)` + `delay(3)` |
| `TC 004 Tekan tombol Yes untuk hapus data` | `72.36s` | `36.72s` | `48.28s` (GUI) / `24.01s` (CLI) re-login/PIM nav + `delay(2)` + `delay(3)` |
| `TC 005 Validasi data yang dihapus` | `58.61s` | `30.48s` | `36.14s` (GUI) / `21.16s` (CLI) re-login/PIM nav + `delay(5)` + tautological check |
| **Suite Total (6 Test Cases)** | **`391.83s` (`6m 31.8s`)** | **`386.29s` (`6m 26.3s`)** | **`269.27s` (`68.72%` GUI) / `291.45s` (`75.45%` CLI) spent in `callTestCase` open/login/PIM steps** |

**Key Bottleneck & Projection Analysis:**
- **Measured Overhead:** Step-level CSV timestamps show **`68.72%` of GUI runtime (`269.27s` of `391.83s`)**—or `71.68%` (`280.86s`) including `closeBrowser()`—was spent restarting Chrome and repeating Admin login/PIM navigation via `WebUI.callTestCase()`, plus **`18s` coded (`19.05s` elapsed)** in static `WebUI.delay()` calls.
- **Outlier Sensitivity & Full-Suite Projections (`[Projected / Estimated]`):** Because the other 3 historical report folders in the legacy project contained only `execution.properties` metadata without CSV/JUnit timing files, full 58-TC sequential runtime can only be projected from `Scope Test`:
  1. **Selected Baseline — Combined 11 Non-Outlier Runs (`53.92s / TC`):** Excluding the single `179.47s` CLI `TC 001` cold-start outlier (`593.12s / 11` TCs) projects **`~52.1 min` (`3,127.4s`)** for 58 TCs (`~54.8 min` for the 61 entries in `AutomationOrange.ts`, which prepends `TK 004 / TC 002` three times).
  2. **CLI Non-Outlier Lower Bound (`40.52s / TC` across remaining 5 CLI TCs):** Projects **`~39.2 min` (`2,350.1s`)** for 58 TCs.
  3. **Unadjusted Mean Including Outlier (`64.84s / TC` across all 12 runs):** Projects **`~62.7 min` (`3,760.9s`)** for 58 TCs.
  *(Caveat: 11 of the 52 modular TCs test login/open-URL flows without PIM table navigation and would likely run faster than CRUD TCs, whereas 4 photo-upload TCs include `14s` of hardcoded `sleep`/`delay`.)*

---

### 2.2 Playwright TypeScript Full Regression Benchmark (100% English Suite)

Measured on **December 2, 2026 (`20:19–20:25 WIB`, `13:19 UTC` peak traffic)** on a local Windows machine (Chrome for Testing `159.0`) against `https://opensource-demo.orangehrmlive.com` with `workers: 2`, `retries: 1`, and worker-scoped `/web/dist/*` static asset caching enabled:

| Playwright Spec File | Legacy Module | Entries | 1st-Try Pass `[Measured]` | Suite Sum `[Measured]` | Avg / Entry `[Measured]` | Min – Max `[Measured]` |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| `tests/auth.setup.ts` *(Precondition)* | Global `storageState` | 1 | `1 / 1` (100%) | `66.4s` | `66.4s` | `66.4s` *(once)* |
| `tests/ui/auth/open-website.spec.ts` | `TC - OW 001` | 2 | `2 / 2` (100%) | `4.7s` | **`2.3s`** | `0.4s – 4.2s` |
| `tests/ui/auth/login.spec.ts` | `TC - LW 002` | 7 | `7 / 7` (100%) | `66.1s` | **`9.4s`** | `3.2s – 37.4s` |
| `tests/ui/auth/forgot-password.spec.ts` | `TC - LP 003` | 2 | `2 / 2` (100%) | `68.6s` | `34.3s` | `8.5s – 60.1s` |
| `tests/api/pim-employees.spec.ts` | `API - PIM 001` *(Zod)* | 2 | `2 / 2` (100%) | `7.8s` | **`3.9s`** | `3.8s – 4.0s` |
| `tests/ui/pim/add-employee.spec.ts` | `TC - TK 004` | 11 | `11 / 11` (100%) | `143.3s` | **`13.0s`** | `4.5s – 50.5s` |
| `tests/ui/pim/search-employee.spec.ts` | `TC - CK 005` | 19 | `19 / 19` (100%) | `148.4s` | **`7.8s`** | `5.0s – 11.8s` |
| `tests/ui/pim/edit-employee.spec.ts` | `TC - EK 006` | 6 | `6 / 6` (100%) | `76.3s` | **`12.7s`** | `11.0s – 15.2s` |
| `tests/ui/pim/delete-employee.spec.ts` | `TC - HK 007` | 5 | `5 / 5` (100%) | `38.7s` | **`7.7s`** | `6.8s – 9.5s` |
| `tests/e2e/employee-lifecycle.spec.ts` | `Scope Test` (6 Steps) | 1 | `1 / 1` (100%) | `79.2s` | **`79.2s`** | `79.2s` |
| **CUMULATIVE SUM (`[Projected 1w]`)** | **55 Tests + 1 Setup** | **56** | — | **`699.6s`** *(`633.2s` excl. setup)* | **`11.51s / test`** *(excl. setup)* | *Estimated sum, NOT a `workers: 1` run* |
| **WALL-CLOCK TOTAL (`[Measured 2w]`)** | **55 Tests + 1 Setup** | **56** | **`56 / 56` (100%)** | — | **`6.39s / entry`** *(amortized 2w)* | **`357.70s` (`5m 57.7s`)** |

#### Speedup Attribution & Methodology Assumptions
1. **Single 1-Worker Comparison Methodology:** Comparing the outlier-adjusted legacy mean (**`53.92s / TC` `[Measured]`**) against the estimated per-test duration of the **55 automated Playwright tests** (**`11.51s / test` `[Projected]`** = `633.2s / 55`, excluding `auth.setup.ts`; `12.49s / entry` if `auth.setup.ts` is included) yields a **`4.7x` estimated single-worker reduction**. Note that `633.2s` (`699.6s` with setup) is an **arithmetic sum of durations recorded during a `workers: 2` run**, not an independent `workers: 1` execution.
2. **Where the Gains Come From:**
   - **Session Reuse (`storageState`) & Step Consolidation:** Eliminates the `~68.7%–75.5%` browser-restart and UI re-login overhead per test.
   - **Worker Static-Bundle Caching (`static-cache.helper.ts`):** Avoids re-downloading `3.25 MB` of uncompressed Vue bundles across 56 ephemeral contexts during peak-hour bandwidth throttling.
   - **Fast API Data Seeding (`seedEmployee()`) & Zero Static Sleeps:** Seeds test records in `~2–4s` via REST instead of `~15–25s` UI forms and removes hardcoded `WebUI.delay()` calls.
   - **Parallel Execution (`workers: 2`):** Compresses `699.6s` cumulative test duration into **`357.70s` wall-clock (`1.96x` concurrency factor)**.
3. **Non-Equivalent Conditions Caveat:** Measurements were captured on different dates (`Dec 2024` vs `Dec 2026`), browser versions (`Chrome 131` vs `Chrome 159`), and server load windows (`02:13 WIB` off-peak vs `20:19 WIB` peak UTC) against a shared third-party public demo server. Ongoing daily Linux CI measurements are tracked separately in [`docs/CI_RELIABILITY_LOG.md`](./CI_RELIABILITY_LOG.md).

#### Test Count Reconciliation (`58 Legacy .tc Files` -> `55 Automated Tests + 1 Setup = 56 Entries`)

| Category | Legacy Katalon (`.tc` Files) | Playwright Entries | Architectural Rationale |
| :--- | :---: | :---: | :--- |
| **Modular UI Suites (`OW`, `LW`, `LP`, `TK`, `CK`, `EK`, `HK`)** | `52` | **`52` tests** | **1-to-1 migration** with dynamic data isolation and real DOM assertions. |
| **End-to-End Smoke Flow (`Scope Test`)** | `6` *(chained TCs)* | **`1` test** *(with 6 `test.step`s)* | Consolidated 6 order-dependent TCs into **1 atomic E2E journey** (`employee-lifecycle.spec.ts`), removing state coupling and 5 redundant browser logins. |
| **Internal REST API CRUD & Zod Schema Tests** | `0` | **`+2` tests** *(New)* | Added `pim-employees.spec.ts` (`API 001` CRUD + Zod schema check; `API 002` fixture seeder check). |
| **Subtotal: Automated Functional & API Tests** | **`58` Legacy TCs** | **`55` Automated Tests** | **100% legacy scenario coverage (`53` UI/E2E) + `2` API tests** |
| **Global Auth Session Precondition (`storageState`)** | `0` | **`+1` setup** *(New)* | `auth.setup.ts` authenticates once and persists session state (counted by Playwright CLI in total entries). |
| **PLAYWRIGHT RUNNER TOTAL** | **`58` Legacy TCs** | **`56` Entries (`55` + `1`)** | Reported by `npx playwright test` as `56 passed` |

---

### 2.3 Network Diagnostics: Solving Peak-Hour Uncompressed Bundle Throttling

During benchmark profiling at peak global traffic hours (`13:00 UTC`), HTTP inspection of `opensource-demo.orangehrmlive.com` (`nginx/1.18.0`) revealed a notable infrastructure constraint:
- OrangeHRM serves `/web/dist/js/chunk-vendors.js` (`1,670.4 KiB` / `1.71 MB` decimal) and `/web/dist/js/app.js` (`1,507.6 KiB` / `1.54 MB` decimal) **uncompressed (without `gzip` or `br`)**—totaling **`3.25 MB`** (`3,178.0 KiB`) of static JS bundles.
- Under peak load, the demo server throttles per-connection bandwidth to `~30 KB/s` (`~35s–58s` for a cold download). Because Playwright isolates each test inside a fresh incognito `BrowserContext` with an empty HTTP cache, 56 entries would otherwise transfer **`~182 MB`** of identical webpack bundles.
- **Engineering Solution (`fixtures/static-cache.helper.ts`)**: We implemented a worker-scoped HTTP cache interceptor for immutable `/web/dist/*` and `/web/images/*` assets. Each worker fetches the live bundles from OrangeHRM once and serves subsequent context loads from memory, while **all `/web/index.php/*` HTML documents, SSR CSRF tokens, cookies, and `/api/v2/*` REST endpoints hit the live server untouched**. To prevent masking static bundle regressions when testing asset deployments directly, the cache can be bypassed via `DISABLE_STATIC_ASSET_CACHE=true`.

---

## 3. Side-by-Side Code & Architecture Comparisons

### 3.1 Test Naming & Internationalization Standardization

Legacy test cases mixed Indonesian phrases with inconsistent capitalization and spelling errors across folders, object names, and suites (`Hapus Karywan.ts`, `inputPaasword.rs`, `toasSuccess.rs`, `TC 012 tombol cancel tambah karaywan`, `TC 014 Autocomplate nama karywan`). All 56 Playwright entries (`55` tests + `1` setup) were standardized into **idiomatic English (`Should ...` BDD style)** while preserving original module and test IDs for backward traceability:

```text
# Legacy Katalon Naming (Indonesian + Typos)
Test Cases/TC - TK 004/TC 012 tombol cancel tambah karaywan
Test Cases/TC - CK 005/TC 014 Autocomplate nama karywan muncul saat Username menerima value
Test Suites/Hapus Karywan.ts

# New Playwright Naming (Standardized English + Full ID Traceability)
TC - TK 004: Add Employee Journey (PIM) › TC 012 - Should return to Employee List when clicking Cancel on Add Employee form
TC - CK 005: Search Employee Journey (PIM) › TC 014 - Should display matching employee suggestion in Employee Name autocomplete dropdown
TC - HK 007: Delete Employee Journey (PIM)
```

---

### 3.2 Selector Resilience & Strict Zero-Assertion POM

55 out of 58 Katalon `.rs` objects used XPath selectors (`51` relying on positional DOM paths or button indexes, and `4` using ID-based XPaths), alongside `1` CSS, `1` IMAGE, and `1` BASIC object—coupled with `0` timeouts that logged repeated `Timeout '0' is invalid` warnings:

```xml
<!-- Legacy Katalon Object Repository (Delete Employee/buttonDelete.rs & PIM/inputFirstname.rs) -->
<selectorMethod>XPATH</selectorMethod>
<value>(//button[@type='button'])[7]</value>
<!-- and -->
<value>//*[@id="app"]/div[1]/div[2]/div[2]/div/div/form/div[1]/div[2]/div[1]/div[1]/div/div/div[2]/div[1]/div[2]/input</value>
```

```typescript
// New Playwright Page Object (pages/pim/pim-list.page.ts) — Role-First, Scoped & Zero expect()
this.searchButton = page.getByRole('button', { name: 'Search' });
this.tableContainer = page.getByRole('table');

deleteButtonInRow(rowText: string): Locator {
  return this.rowByText(rowText)
    .first()
    .locator('button')
    .filter({ has: this.page.locator('i.bi-trash') });
}
```

---

### 3.3 Headless & Docker-Ready File Uploads vs OS-Level `java.awt.Robot`

Legacy photo upload tests (`TC - TK 004 / TC 010–011` and `TC - EK 006 / TC 005–006`) manipulated the Windows system clipboard and simulated physical OS keystrokes (`CTRL+V`, `ENTER`) with a hardcoded `C:\Users\<user>\...` path and 12 seconds of `sleep`/`delay`—making execution inside Docker, Linux CI, or headless browsers impossible:

```groovy
// Legacy Katalon (Scripts/TC - TK 004/TC 010 Tambah karyawan dengan foto/Script1733632143341.groovy — path sanitized)
String filePath = 'C:\\Users\\<user>\\git\\automationTest\\Screenshots\\test_upload.png'
StringSelection filePathSelection = new StringSelection(filePath)
Toolkit.getDefaultToolkit().getSystemClipboard().setContents(filePathSelection, null)

Robot robot = new Robot()
Thread.sleep(2000)
robot.keyPress(KeyEvent.VK_CONTROL)
robot.keyPress(KeyEvent.VK_V)
robot.keyRelease(KeyEvent.VK_V)
robot.keyRelease(KeyEvent.VK_CONTROL)
robot.keyPress(KeyEvent.VK_ENTER)
robot.keyRelease(KeyEvent.VK_ENTER)
WebUI.delay(10)
```

```typescript
// New Playwright (pages/pim/pim-add.page.ts & data/employee.factory.ts)
export const UPLOAD_ASSETS = {
  validAvatarPng: path.resolve(__dirname, './assets/test_upload.png'),
  invalidDocumentDocx: path.resolve(__dirname, './assets/test_doc.docx'),
} as const;

async uploadProfilePhoto(filePath: string): Promise<void> {
  await this.fileInput.setInputFiles(filePath);
}
```

---

### 3.4 Eliminating False-Positive Tautologies & Input Target Bugs

Static audit of the legacy Groovy scripts uncovered **36 tautological `verifyMatch` calls across 32 scripts** (`OW 001`: 1, `CK 005`: 21 across 18 scripts, `EK 006`: 6, `HK 007`: 5, `Scope Test`: 3) where `WebUI.getText(...)` return values were discarded (and returned `""` on `<input>` tags anyway) followed by comparing a hardcoded string literal against itself—meaning the assertion **always evaluated true even if deletion or search failed**. Additionally, `CK 005 / TC 009` typed the invalid username into `inputEmployeeid` twice:

```groovy
// Legacy Katalon Bug #1: Tautological False-Positive (TC - HK 007 / TC 005 Validasi data yang dihapus)
WebUI.setText(findTestObject('Search Employee/inputEmployeeid'), '970906')
WebUI.click(findTestObject('Search Employee/buttonSearch'))
WebUI.getText(findTestObject('Search Employee/inputEmployeeid')) // Return value ignored!
WebUI.verifyMatch('970906', '970906', false)                     // Always TRUE!

// Legacy Katalon Bug #2: Wrong Input Target (TC - CK 005 / TC 009)
WebUI.click(findTestObject('Search Employee/inputUsername'))
WebUI.setText(findTestObject('Search Employee/inputEmployeeid'), 'xx231xx') // Typed into Employee ID!
WebUI.setText(findTestObject('Search Employee/inputEmployeeid'), '52353')   // Immediately overwritten!
```

```typescript
// New Playwright Spec (tests/ui/pim/delete-employee.spec.ts — TC 005)
await pimListPage.searchByCriteria({ employeeId: seeded.employeeId });

await expect(pimListPage.recordsFoundSpan).toContainText('No Records Found');
await expect(pimListPage.tableRows).toHaveCount(0);
```

---

### 3.5 Session Reuse, Fast API Seeding & Annotated Fallback/Teardown

Legacy suites hardcoded Employee IDs (`060997`, `970906`, `65456453`)—causing mismatch failures when `Cari data karyawan.ts` seeded `65456453` in setup but searched for `060997` in tests. In Playwright:
1. **`tests/auth.setup.ts`** logs in once and saves `playwright/.auth/admin.json` (`storageState`).
2. **`data/employee.factory.ts`** generates collision-free Employee IDs (`<=10` chars) and unique names per test.
3. **`fixtures/pim.fixture.ts`** seeds test employees via **`PimApiClient`** (if internal endpoints reject POST, it logs a warning, attaches a `seed-fallback` report annotation via `testInfo.annotations`, and falls back to `PimAddPage.createEmployeeFast()`), then batch-deletes created employees in teardown (recording a `teardown-warning` annotation if cleanup fails):

```typescript
// New Playwright Isolated Test Pattern (tests/ui/pim/edit-employee.spec.ts)
test('TC 001 - Should update First Name of an existing employee @smoke', async ({
  seedEmployee,
  pimListPage,
  pimEditPage,
}) => {
  const seeded = await seedEmployee(); // Created via API & registered for teardown deletion
  const updatedFirstName = `KafiEdit${seeded.employeeId.slice(-3)}`;

  await pimListPage.goto();
  await pimListPage.searchByCriteria({ employeeId: seeded.employeeId });
  await pimListPage.clickEditForEmployee(seeded.employeeId);
  await pimEditPage.waitForPersonalDetailsReady();
  await pimEditPage.updateFirstName(updatedFirstName);

  await expect(pimEditPage.successToast).toBeVisible();
  await expect(pimEditPage.firstNameInput).toHaveValue(updatedFirstName);
});
```

---

## 4. DevOps, Containerization & Reporting Modernization

- **Secret Hygiene**: The legacy Katalon reference archive contained a `github_action.yml` snippet with a plaintext Katalon TestOps token; that legacy archive was excluded via `.gitignore` from inception (never committed to this repository's Git history). Configuration now reads from `.env`, Jenkins Credentials, and GitHub Actions Secrets (with fallback defaults to OrangeHRM's public demo credentials `Admin` / `admin123` when secrets are unset).
- **Reproducible Execution (`Dockerfile`)**: Built on official `mcr.microsoft.com/playwright:v1.65.2-noble` for consistent execution across Windows, macOS, Linux, and CI agents.
- **Containerized CI/CD (`Jenkinsfile` + `.github/workflows/playwright.yml`)**: Parameterized suite execution (`smoke`, `regression`, `auth`, `pim`, `api`, `e2e`) with pre-flight SUT availability checks, failure-category telemetry, **Allure Report** publishing, and Playwright trace/screenshot archiving.
