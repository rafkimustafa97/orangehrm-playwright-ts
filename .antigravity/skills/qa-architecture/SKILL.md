---
name: qa-architecture
description: Enforces the 8-Area Playwright TypeScript architecture rules defined in antigravity.md when adding or refactoring Page Objects, Fixtures, Data Factories, API Clients, and Test Specs.
---

# QA Architecture Enforcement Skill

Follow these mandatory rules whenever modifying or extending this repository:

1. **Zero Assertions in Page Objects (`pages/`)**:
   - Page Objects MUST only expose role-first/semantic `Locator` properties and pure action methods.
   - NEVER import or invoke `expect()` inside `pages/**/*.ts`.
2. **All Assertions Live in Specs (`tests/`)**:
   - Specs MUST import `test` and `expect` from `fixtures/base.fixture.ts` (guest journeys) or `fixtures/pim.fixture.ts` (authenticated journeys).
   - Assert real DOM/API outcomes (`toHaveValue`, `toContainText`, `toHaveCount`, Zod `.safeParse`), never tautologies.
3. **Isolated Dynamic Data (`data/`)**:
   - Every test that creates, mutates, or deletes records MUST generate unique identifiers via `data/employee.factory.ts` (`buildUniqueEmployee`) or `seedEmployee()` fixture.
   - Always register created records with `trackEmployeeForCleanup()` so server state stays clean.
4. **No Hardcoded Delays**:
   - Never use `page.waitForTimeout()`. Rely on Playwright's built-in auto-waiting, URL assertions, and loader state transitions.
