# Engineering Case Study: Migrating 58 Legacy Katalon Studio Tests to Playwright TypeScript

## 1. Executive Summary

This case study documents the end-to-end re-architecture of an enterprise UI automation project targeting **OrangeHRM Open Source Demo (`v5.x`)**—migrating **58 legacy Katalon Studio (`v10.0.1` / Groovy / Selenium `4.22.0`)** test cases into a strictly layered **8-Area Playwright TypeScript (`v1.65.2`)** automation framework integrated with **Zod** API contract validation, **Docker**, **Jenkins Declarative Pipeline**, **GitHub Actions**, and **Allure Report**.

### Key Engineering Outcomes

| Metric | Legacy Katalon Studio (`v10.0.1`) | New Playwright TypeScript (`v1.65.2`) | Measured Impact |
| :--- | :--- | :--- | :--- |
| **6-Step Smoke Lifecycle (`Scope Test`)** | `391.83s` (`6m 31.8s` GUI) / `386.29s` (`6m 26.3s` CLI) | **`79.2s` (`1m 19.2s`)** *(peak hour)* / **`~32.4s`** *(off-peak)* | **4.9x – 12.1x faster** |
| **Full Suite Wall-Clock Runtime** | `~55 – 62 min` *(projected sequential for 58 TCs at 64.8s/TC)* | **`357.70s` (`5m 57.7s`)** for **all 56 tests** *(58 scenarios + 2 API)* | **Entire suite runs faster than 6 legacy smoke tests** |
| **Effective Throughput per Test** | `64.8s / test` *(1 sequential browser)* | **`6.39s / test`** *(`workers: 2` + `storageState` + API seeding)* | **10.1x higher throughput** |
| **First-Attempt Pass Rate** | Fragile due to shared static IDs (`060997` / `970906`) | **`100.0%` (`56 / 56 passed`, `0 flaky`, `0 retries`)** | **Zero cross-test data collisions** |
| **False-Positive Assertions** | **17+ tautological checks** (`verifyMatch('970906', '970906')`) | **`0` tautologies** — 100% real DOM & Zod schema assertions | **Eliminated silent test escapes** |
| **File Upload Compatibility** | Windows/GUI-only (`java.awt.Robot` clipboard paste) | **Cross-platform headless** (`locator.setInputFiles()`) | **100% Docker & Linux CI ready** |
| **Test Naming & Traceability** | Mixed Indonesian with typos (`karaywan`, `Autocomplate`) | **100% standardized English (`Should ...`)** + preserved `TC` IDs | **Enterprise & international standard** |

---

## 2. Empirical Performance Benchmark

### 2.1 Legacy Katalon Baseline (From Official `JUnit_Report.xml` & CSV Logs)

Two complete historical Katalon runs (recorded on **December 10, 2024**, Windows 11, Chrome `131.0.0.0`, Katalon Engine `10.0.1.223`, Selenium `4.22.0`) executed the 6-test **`Scope Test`** suite:

| Legacy Katalon Test Case (`Scope Test`) | GUI Run (`20241210_021247`) | CLI Engine Run (`20241210_024505`) | Primary Bottleneck Observed in CSV Log |
| :--- | :---: | :---: | :--- |
| `TC 001 Login berhasil` | `60.16s` | `179.47s` | Cold Chrome launch + `Timeout '0' is invalid` warning |
| `TC 001 Membuka fitur PIM` | `51.72s` | `42.18s` | `45.19s` spent closing previous Chrome & logging in again |
| `TC 002 Buat data karyawan` | `52.62s` | `48.56s` | `30.19s` spent re-logging in + `delay(3)` + no save assertion |
| `TC 004 Mengubah Employee id karyawan` | `95.04s` | `44.66s` | `66.02s` re-login/PIM nav + `delay(2)` + `delay(3)` |
| `TC 004 Tekan tombol Yes untuk hapus data` | `72.36s` | `36.72s` | `48.28s` re-login/PIM nav + `delay(2)` + `delay(3)` |
| `TC 005 Validasi data yang dihapus` | `58.61s` | `30.48s` | `36.14s` re-login/PIM nav + `delay(5)` + tautological check |
| **Total (Only 6 Test Cases)** | **`391.83s` (`6m 31.8s`)** | **`386.29s` (`6m 26.3s`)** | **`~269s` (`68.7%`) wasted on repeated browser restarts & UI logins** |

**Key Bottleneck Finding:** Step-level CSV timestamps proved that **68.7% of Katalon's runtime** was spent tearing down Chrome, launching a new WebDriver session, and repeating the Admin login flow via `WebUI.callTestCase()`, compounded by **`18 seconds`** of hardcoded `WebUI.delay()` calls in a 6-test suite alone. Running the full `AutomationOrange.ts` collection (58 sequential test cases + 3 suite-level setup test cases) required **~55–62 minutes**.

---

### 2.2 New Playwright TypeScript Full Regression Benchmark (100% English Suite)

Executing the complete **56-test Playwright suite** (covering all **58 legacy business scenarios** plus **2 internal REST API contract tests**) against the live public OrangeHRM server with `workers: 2`:

| Playwright Spec File | Legacy Module | Tests | Pass Rate (1st Try) | Suite Sum | Avg / Test | Min – Max |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| `tests/auth.setup.ts` | Global `storageState` | 1 | `1 / 1` (100%) | `66.4s` | `66.4s` | `66.4s` *(once)* |
| `tests/ui/auth/open-website.spec.ts` | `TC - OW 001` | 2 | `2 / 2` (100%) | `4.7s` | **`2.3s`** | `0.4s – 4.2s` |
| `tests/ui/auth/login.spec.ts` | `TC - LW 002` | 7 | `7 / 7` (100%) | `66.1s` | **`9.4s`** | `3.2s – 37.4s` |
| `tests/ui/auth/forgot-password.spec.ts` | `TC - LP 003` | 2 | `2 / 2` (100%) | `68.6s` | `34.3s` | `8.5s – 60.1s` |
| `tests/api/pim-employees.spec.ts` | *New Zod API Suite* | 2 | `2 / 2` (100%) | `7.8s` | **`3.9s`** | `3.8s – 4.0s` |
| `tests/ui/pim/add-employee.spec.ts` | `TC - TK 004` | 11 | `11 / 11` (100%) | `143.3s` | **`13.0s`** | `4.5s – 50.5s` |
| `tests/ui/pim/search-employee.spec.ts` | `TC - CK 005` | 19 | `19 / 19` (100%) | `148.4s` | **`7.8s`** | `5.0s – 11.8s` |
| `tests/ui/pim/edit-employee.spec.ts` | `TC - EK 006` | 6 | `6 / 6` (100%) | `76.3s` | **`12.7s`** | `11.0s – 15.2s` |
| `tests/ui/pim/delete-employee.spec.ts` | `TC - HK 007` | 5 | `5 / 5` (100%) | `38.7s` | **`7.7s`** | `6.8s – 9.5s` |
| `tests/e2e/employee-lifecycle.spec.ts` | `Scope Test` (6 Steps) | 1 | `1 / 1` (100%) | `79.2s` | **`79.2s`** | `79.2s` |
| **FULL REGRESSION TOTAL** | **All 58 TCs + 2 API** | **56** | **`56 / 56` (100%)** | *Parallel (2w)* | **`6.39s` eff.** | **`357.70s` (`5m 57.7s`)** |

#### Test Count Reconciliation (`58 Legacy .tc Files` -> `56 Playwright Tests`)

| Category | Legacy Katalon (`.tc` Files) | Playwright (`test()` Blocks) | Architectural Rationale |
| :--- | :---: | :---: | :--- |
| **Modular UI Suites (`OW`, `LW`, `LP`, `TK`, `CK`, `EK`, `HK`)** | `52` | **`52`** | Strict **1-to-1 migration** with dynamic data isolation and real DOM assertions. |
| **End-to-End Smoke Flow (`Scope Test`)** | `6` *(chained TCs)* | **`1`** *(with 6 `test.step`s)* | Refactored 6 order-dependent TCs into **1 atomic E2E journey** (`employee-lifecycle.spec.ts`), eliminating anti-pattern state coupling and 5 redundant browser logins. |
| **Internal REST API & Zod Contract Suite** | `0` | **`+2`** *(New)* | Added `pim-employees.spec.ts` to validate HTTP status codes & Zod schemas directly. |
| **Global Auth Session Setup (`storageState`)** | `0` | **`+1`** *(New)* | Added `auth.setup.ts` to authenticate once and share session state across workers. |
| **TOTAL** | **58 Legacy TCs** | **56 Automated Tests** | **100% legacy scenario coverage + API contract & session layers** |

---

### 2.3 Network Diagnostics: Solving Peak-Hour Uncompressed Bundle Throttling

During benchmark profiling at peak global traffic hours (`13:00 UTC`), HTTP inspection of `opensource-demo.orangehrmlive.com` (`nginx/1.18.0`) revealed a critical infrastructure constraint:
- OrangeHRM serves `/web/dist/js/chunk-vendors.js` (`1,710 KB`) and `/web/dist/js/app.js` (`1,508 KB`) **uncompressed (without `gzip` or `br`)**—totaling **`3.25 MB`** of static assets.
- Under peak load, the demo server throttles per-connection bandwidth to `~30 KB/s` (`~35s–58s` for a cold download). Because Playwright isolates each test inside a fresh incognito `BrowserContext` with an empty HTTP cache, 56 tests would normally re-download **`~182 MB`** of identical webpack bundles.
- **Engineering Solution (`fixtures/static-cache.helper.ts`)**: We implemented a worker-scoped HTTP cache interceptor exclusively for immutable `/web/dist/*` and `/web/images/*` build assets. Each worker fetches the live bundles from OrangeHRM once and serves subsequent context loads from memory in `<5 ms`, while **100% of `/web/index.php/*` HTML documents, SSR CSRF tokens, cookies, and `/api/v2/*` REST endpoints hit the live server untouched**. This mirrors real browser HTTP caching, saves `~175 MB` of charity demo bandwidth per run, and eliminated peak-hour navigation timeouts completely.

---

## 3. Side-by-Side Code & Architecture Comparisons

### 3.1 Test Naming & Internationalization Standardization

Legacy test cases mixed Indonesian phrases with inconsistent capitalization and spelling errors across folders, object names, and suites (`Hapus Karywan.ts`, `inputPaasword.rs`, `toasSuccess.rs`, `TC 012 tombol cancel tambah karaywan`, `TC 014 Autocomplate nama karywan`). All 56 tests were standardized into **idiomatic English (`Should ...` BDD style)** while preserving original module and test IDs for 100% backward traceability:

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

55 out of 58 Katalon `.rs` files used deep positional XPaths or brittle button indexes, coupled with `0` timeouts that spammed `Timeout '0' is invalid`:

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

Legacy photo upload tests (`TC - TK 004 / TC 010–011` and `TC - EK 006 / TC 005–006`) manipulated the Windows system clipboard and simulated physical OS keystrokes (`CTRL+V`, `ENTER`) with a hardcoded `C:\Users\rafki\...` path and 12 seconds of `sleep`/`delay`—making execution inside Docker, Linux CI, or headless browsers impossible:

```groovy
// Legacy Katalon (Scripts/TC - TK 004/TC 010 Tambah karyawan dengan foto/Script1733632143341.groovy)
String filePath = 'C:\\Users\\rafki\\git\\automationTest\\Screenshots\\test_upload.png'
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

Code audit of the legacy Groovy scripts uncovered **17+ false-positive assertions** across `OW 001`, `CK 005`, `HK 007`, and `Scope Test` where `WebUI.getText(...)` return values were discarded (and returned `""` on `<input>` tags anyway) followed by comparing a hardcoded string literal against itself—meaning the test **always passed even if deletion or search completely failed**. Additionally, `CK 005 / TC 009` accidentally typed the invalid username into `inputEmployeeid` twice:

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

### 3.5 Session Reuse, Fast API Seeding & Automatic Teardown

Legacy suites hardcoded Employee IDs (`060997`, `970906`, `65456453`)—causing mismatch failures when `Cari data karyawan.ts` seeded `65456453` in setup but searched for `060997` in tests. In Playwright:
1. **`tests/auth.setup.ts`** logs in once and saves `playwright/.auth/admin.json` (`storageState`).
2. **`data/employee.factory.ts`** generates collision-free Employee IDs (`<=10` chars) and unique names per test.
3. **`fixtures/pim.fixture.ts`** seeds test employees in `~1–3s` via **`PimApiClient`** (with automatic fallback to `PimAddPage.createEmployeeFast()` if internal endpoints restrict POST) and automatically batch-deletes all created employees in teardown:

```typescript
// New Playwright Isolated Test Pattern (tests/ui/pim/edit-employee.spec.ts)
test('TC 001 - Should update First Name of an existing employee @smoke', async ({
  seedEmployee,
  pimListPage,
  pimEditPage,
}) => {
  const seeded = await seedEmployee(); // Created via API in ~2s & auto-registered for teardown deletion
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

- **Secret Hygiene**: Replaced legacy `github_action.yml` (which committed a plaintext Katalon TestOps token) with `.env` + Jenkins Credentials + GitHub Actions Secrets, enforcing `.gitignore` rules on `resource-data/`, `.env`, and `reports/`.
- **Reproducible Execution (`Dockerfile`)**: Built on official `mcr.microsoft.com/playwright:v1.65.2-noble` for zero-drift execution across Windows, macOS, Linux, and CI agents.
- **Enterprise CI/CD (`Jenkinsfile` + `.github/workflows/playwright.yml`)**: Parameterized suite execution (`smoke`, `regression`, `auth`, `pim`, `api`, `e2e`) with automatic **Allure Report** dashboard publishing and Playwright trace/screenshot archiving.
