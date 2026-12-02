# Playwright Framework Architecture & Agent Rules

## Core Philosophy
**"Structure first. Then let AI write the tests."**
- Never generate test specs before the core foundation (`01 tests/`, `02 pages/`, `03 fixtures/`) is built and verified.
- This file provides agent guidance; **CI/CD is the real quality gate**.

---

## Mandatory Directory Structure (8 Areas)

```text
playwright-framework/
├── tests/                  # [01 - START HERE] Specs by user journey
│   ├── ui/
│   ├── api/
│   └── e2e/
├── pages/                  # [02 - START HERE] Page Object Model (POM)
├── fixtures/               # [03 - START HERE] Auth, setup & teardown
├── data/                   # [04] Data factories & dynamic seeds
├── api/                    # [05] Request clients, schemas & endpoints
│   ├── clients/
│   └── schemas/
├── config/                 # [06] Environment URLs & project configs
├── .antigravity/           # [07] Agent rules, skills & workflows
│   ├── skills/
│   └── workflows/
├── reports/                # [08] Traces, HTML reports & screenshots
├── antigravity.md          # [07] Root agent instructions
├── playwright.config.ts    # [06] Main Playwright configuration
└── .env.example            # [06] Template for environment secrets