# Workflow: Adding a New Test Journey

1. **Data Layer (`04 data/`)**: Add or extend a dynamic factory so test inputs never collide across parallel workers.
2. **API Layer (`05 api/`, if applicable)**: Add endpoint constants in `api/endpoints.ts`, Zod schemas in `api/schemas/`, and client methods in `api/clients/`.
3. **Page Object (`02 pages/`)**: Define accessible locators (`getByRole`, `getByLabel`, `getByPlaceholder`) and action methods — **without `expect()`**.
4. **Fixture (`03 fixtures/`)**: Expose new Page Objects or seeding/cleanup helpers in `fixtures/`.
5. **Spec (`01 tests/`)**: Write the `.spec.ts` importing `test` and `expect` from `fixtures/`, tag critical paths with `@smoke`, and verify execution via `npx playwright test`.
