# Sanitized Legacy Katalon Benchmark Artifacts

These files are sanitized copies of the original **Katalon Studio (`v10.0.1.223` / Selenium `4.22.0` / Chrome `131.0.0.0`)** execution exports recorded on **December 10, 2024** (Windows 11) for the 6-test `Scope Test` suite:

- [`20241210_021247_gui_scope_test.csv`](./20241210_021247_gui_scope_test.csv) — Step-level Katalon GUI execution export (`391.829s` total).
- [`20241210_024505_cli_scope_test.csv`](./20241210_024505_cli_scope_test.csv) — Step-level Katalon Runtime Engine (CLI) export (`386.291s` total).
- [`20241210_024505_cli_JUnit_Report.xml`](./20241210_024505_cli_JUnit_Report.xml) — Compact JUnit XML summary preserving `<testsuite>` metadata and per-testcase durations.

### Sanitization Applied
- Local Windows username paths (`C:\Users\<name>\...`), machine hostnames, local LAN IP addresses, Selenium `sessionId`, and personal name strings in test inputs were replaced with neutral placeholders (`<user>`, `<sanitized-host>`, `<sanitized-ip>`, `<FirstName>`, `<MiddleName>`, `<LastName>`).
- **Zero timestamps, durations, or step counts were altered.**
- Note: The remaining 3 historical folders in the original Katalon project (`20241206_210118`, `20241208_165154`, `20241209_220527`) contained only `execution.properties` metadata without exported CSV or JUnit XML timing files; therefore, no measured legacy timing logs exist for the 52 modular test cases outside `Scope Test`.
