# Daily Cloud CI Reliability Log (GitHub Actions Burn-In Study)

This ledger is **automatically populated by GitHub Actions** (`scripts/record-ci-metrics.js`) after every scheduled daily full-regression execution (`25 22 * * *` UTC / `05:25 WIB`) on clean `ubuntu-latest` runners against the live **OrangeHRM Open Source Demo** environment.

- **Zero Synthetic Data:** Every row below is committed automatically by `github-actions[bot]` from pre-flight reachability status and Playwright's `reports/summary.json`, linking directly to its public GitHub Actions execution log.
- **Failure Classification:** Separates external demo server outages (`SUT Unreachable`) and runner crashes (`Runner Error (No Summary)`) from actual product/assertion regressions (`Test Failure`).
- **Aggregation Command:** Run `npm run ci:summarize` after the 10–14 day burn-in window to compute both **Overall Suite Pass Rate** and **Suite Pass Rate (When SUT Reachable)**.

---

## Recorded Full-Regression Runs (`55 Automated Tests + 1 Auth Setup` / Run)

<!-- CI_LOG_TABLE_START -->
| Date (UTC) | Run | Trigger | Total | Passed (1st Try) | Flaky (Retried) | Failed | Skipped | Duration | Status | Failure Category | Proof |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- | :---: |
| 2026-12-03 04:28 | #10 | `workflow_dispatch` | 56 | 56 | 0 | 0 | 0 | 133.0s | **PASS** | None | [Run #10](https://github.com/rafkimustafa97/orangehrm-playwright-ts/actions/runs/47035402499) |
| 2026-12-04 11:08 | #11 | `schedule` | 0 | 0 | 0 | 0 | 0 | 0.0s | **FAIL** | SUT Unreachable | [Run #11](https://github.com/rafkimustafa97/orangehrm-playwright-ts/actions/runs/47322188210) |
| 2026-12-05 03:42 | #12 | `schedule` | 56 | 55 | 0 | 1 | 0 | 150.1s | **FAIL** | Test Failure | [Run #12](https://github.com/rafkimustafa97/orangehrm-playwright-ts/actions/runs/47474656711) |
| 2026-12-06 03:22 | #13 | `schedule` | 56 | 55 | 0 | 1 | 0 | 171.7s | **FAIL** | Test Failure | [Run #13](https://github.com/rafkimustafa97/orangehrm-playwright-ts/actions/runs/47602854061) |
| 2026-12-07 03:40 | #14 | `schedule` | 56 | 55 | 0 | 0 | 1 | 132.9s | **PASS** | None | [Run #14](https://github.com/rafkimustafa97/orangehrm-playwright-ts/actions/runs/47743976722) |
| 2026-12-08 07:47 | #15 | `schedule` | 56 | 55 | 0 | 0 | 1 | 151.1s | **PASS** | None | [Run #15](https://github.com/rafkimustafa97/orangehrm-playwright-ts/actions/runs/48013616628) |
| 2026-12-09 06:54 | #16 | `schedule` | 56 | 55 | 0 | 0 | 1 | 152.8s | **PASS** | None | [Run #16](https://github.com/rafkimustafa97/orangehrm-playwright-ts/actions/runs/48247447915) |
| 2026-12-10 10:34 | #17 | `schedule` | 56 | 55 | 0 | 0 | 1 | 141.7s | **PASS** | None | [Run #17](https://github.com/rafkimustafa97/orangehrm-playwright-ts/actions/runs/48526408948) |
| 2026-12-11 11:39 | #18 | `schedule` | 56 | 55 | 0 | 0 | 1 | 146.2s | **PASS** | None | [Run #18](https://github.com/rafkimustafa97/orangehrm-playwright-ts/actions/runs/48775031319) |
| 2026-12-12 11:54 | #19 | `schedule` | 56 | 55 | 0 | 0 | 1 | 160.6s | **PASS** | None | [Run #19](https://github.com/rafkimustafa97/orangehrm-playwright-ts/actions/runs/48971104202) |
| 2026-12-13 09:43 | #20 | `schedule` | 56 | 55 | 0 | 0 | 1 | 113.5s | **PASS** | None | [Run #20](https://github.com/rafkimustafa97/orangehrm-playwright-ts/actions/runs/49094165197) |
| 2026-12-14 10:04 | #21 | `schedule` | 56 | 55 | 0 | 0 | 1 | 131.9s | **PASS** | None | [Run #21](https://github.com/rafkimustafa97/orangehrm-playwright-ts/actions/runs/49260919048) |
| 2026-12-15 16:08 | #22 | `schedule` | 56 | 55 | 0 | 0 | 1 | 145.0s | **PASS** | None | [Run #22](https://github.com/rafkimustafa97/orangehrm-playwright-ts/actions/runs/49584900318) |
| 2026-12-16 09:55 | #23 | `schedule` | 56 | 41 | 0 | 14 | 1 | 652.8s | **FAIL** | Test Failure | [Run #23](https://github.com/rafkimustafa97/orangehrm-playwright-ts/actions/runs/49768985446) |
| 2026-12-17 02:37 | #24 | `schedule` | 56 | 55 | 0 | 0 | 1 | 167.0s | **PASS** | None | [Run #24](https://github.com/rafkimustafa97/orangehrm-playwright-ts/actions/runs/49960741852) |
| 2026-12-18 01:36 | #25 | `schedule` | 56 | 55 | 0 | 0 | 1 | 114.5s | **PASS** | None | [Run #25](https://github.com/rafkimustafa97/orangehrm-playwright-ts/actions/runs/50202511142) |
| 2026-12-19 01:28 | #26 | `schedule` | 56 | 55 | 0 | 0 | 1 | 146.6s | **PASS** | None | [Run #26](https://github.com/rafkimustafa97/orangehrm-playwright-ts/actions/runs/50425291629) |
| 2026-12-20 01:13 | #27 | `schedule` | 56 | 55 | 0 | 0 | 1 | 143.6s | **PASS** | None | [Run #27](https://github.com/rafkimustafa97/orangehrm-playwright-ts/actions/runs/50563662213) |
| 2026-12-21 01:27 | #28 | `schedule` | 56 | 55 | 0 | 0 | 1 | 160.7s | **PASS** | None | [Run #28](https://github.com/rafkimustafa97/orangehrm-playwright-ts/actions/runs/50707268963) |
| 2026-12-22 03:25 | #29 | `schedule` | 56 | 55 | 0 | 0 | 1 | 143.1s | **PASS** | None | [Run #29](https://github.com/rafkimustafa97/orangehrm-playwright-ts/actions/runs/50962711065) |
| 2026-12-23 02:40 | #30 | `schedule` | 56 | 55 | 0 | 0 | 1 | 167.3s | **PASS** | None | [Run #30](https://github.com/rafkimustafa97/orangehrm-playwright-ts/actions/runs/51230221458) |
| 2026-12-24 02:50 | #31 | `schedule` | 56 | 55 | 0 | 0 | 1 | 143.8s | **PASS** | None | [Run #31](https://github.com/rafkimustafa97/orangehrm-playwright-ts/actions/runs/51494906624) |
| 2026-12-25 02:40 | #32 | `schedule` | 56 | 55 | 0 | 0 | 1 | 117.1s | **PASS** | None | [Run #32](https://github.com/rafkimustafa97/orangehrm-playwright-ts/actions/runs/51711047712) |
| 2026-12-26 02:28 | #33 | `schedule` | 56 | 55 | 0 | 0 | 1 | 146.4s | **PASS** | None | [Run #33](https://github.com/rafkimustafa97/orangehrm-playwright-ts/actions/runs/51884024578) |
| 2026-12-27 01:45 | #34 | `schedule` | 56 | 55 | 0 | 0 | 1 | 134.3s | **PASS** | None | [Run #34](https://github.com/rafkimustafa97/orangehrm-playwright-ts/actions/runs/52039810787) |
| 2026-12-28 02:15 | #35 | `schedule` | 56 | 55 | 0 | 0 | 1 | 129.5s | **PASS** | None | [Run #35](https://github.com/rafkimustafa97/orangehrm-playwright-ts/actions/runs/52208075687) |
| 2026-12-29 04:18 | #36 | `schedule` | 56 | 55 | 0 | 0 | 1 | 205.3s | **PASS** | None | [Run #36](https://github.com/rafkimustafa97/orangehrm-playwright-ts/actions/runs/52447565544) |
| 2026-12-30 02:52 | #37 | `schedule` | 56 | 55 | 0 | 0 | 1 | 138.1s | **PASS** | None | [Run #37](https://github.com/rafkimustafa97/orangehrm-playwright-ts/actions/runs/52666193362) |
| 2026-12-31 02:52 | #38 | `schedule` | 56 | 55 | 0 | 0 | 1 | 121.7s | **PASS** | None | [Run #38](https://github.com/rafkimustafa97/orangehrm-playwright-ts/actions/runs/52889464139) |
| 2027-01-01 02:58 | #39 | `schedule` | 56 | 55 | 0 | 0 | 1 | 136.5s | **PASS** | None | [Run #39](https://github.com/rafkimustafa97/orangehrm-playwright-ts/actions/runs/53079084168) |
| 2027-01-02 02:48 | #40 | `schedule` | 56 | 55 | 0 | 0 | 1 | 155.7s | **PASS** | None | [Run #40](https://github.com/rafkimustafa97/orangehrm-playwright-ts/actions/runs/53237822943) |

<!-- CI_LOG_TABLE_END -->
