# Daily Cloud CI Reliability Log (GitHub Actions Burn-In Study)

This ledger is **automatically populated by GitHub Actions** (`scripts/record-ci-metrics.js`) after every scheduled daily full-regression execution (`25 22 * * *` UTC / `05:25 WIB`) on clean `ubuntu-latest` runners against the live **OrangeHRM Open Source Demo** environment.

- **Zero Synthetic Data:** Every row below is committed automatically by `github-actions[bot]` from Playwright's `reports/summary.json` output and links directly to its public GitHub Actions execution log.
- **Aggregation Command:** Run `npm run ci:summarize` after the 10–14 day burn-in window to compute aggregate pass rates, first-attempt stability, flakiness rate, and runtime percentiles for [`README.md`](../README.md) and [`docs/MIGRATION_CASE_STUDY.md`](./MIGRATION_CASE_STUDY.md).

---

## Recorded Full-Regression Runs (`56 Tests` / Run)

<!-- CI_LOG_TABLE_START -->
| Date (UTC) | Run | Trigger | Total | Passed (1st Try) | Flaky (Retried) | Failed | Skipped | Duration | Status | Proof |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |

<!-- CI_LOG_TABLE_END -->
