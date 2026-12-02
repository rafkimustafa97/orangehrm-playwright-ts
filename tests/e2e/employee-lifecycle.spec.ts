import { test, expect } from '../../fixtures/pim.fixture';
import { LoginPage } from '../../pages/login.page';
import { envConfig } from '../../config/env.config';
import {
  buildUniqueEmployee,
  generateUniqueEmployeeId,
} from '../../data/employee.factory';

test.describe('Scope Test: End-to-End Employee Lifecycle Journey', () => {
  // Multi-page 6-step E2E journey on public OrangeHRM demo server gets a 2-minute budget
  test.setTimeout(120_000);

  // Start with clean cookies so Step 1 truly exercises fresh UI Login end-to-end
  test.use({ storageState: { cookies: [], origins: [] } });

  test(
    'E2E 001 - Should complete full employee lifecycle from Admin login through verified deletion @smoke',
    async ({
      page,
      dashboardPage,
      pimListPage,
      pimAddPage,
      pimEditPage,
      trackEmployeeForCleanup,
    }) => {
      const loginPage = new LoginPage(page);
      const initialEmployee = buildUniqueEmployee();
      const updatedEmployeeId = generateUniqueEmployeeId(8);

      trackEmployeeForCleanup({ employeeId: initialEmployee.employeeId });
      trackEmployeeForCleanup({ employeeId: updatedEmployeeId });

      await test.step('Step 1 (Scope TC 001a): Authenticate as Admin via Login page', async () => {
        await loginPage.goto();
        await expect(loginPage.loginHeading).toBeVisible();
        await loginPage.login(envConfig.testUser, envConfig.testPassword);
        await expect(page).toHaveURL(/\/dashboard\/index/);
        await expect(dashboardPage.headerTitle).toHaveText('Dashboard');
      });

      await test.step('Step 2 (Scope TC 001b): Open PIM module from sidebar navigation', async () => {
        await dashboardPage.openPimModule();
        await expect(page).toHaveURL(/\/pim\/viewEmployeeList/);
        await expect(pimListPage.pimHeaderTitle).toHaveText('PIM');
      });

      await test.step('Step 3 (Scope TC 002): Create a new employee with unique Employee ID', async () => {
        await pimListPage.clickAddEmployee();
        await expect(pimAddPage.addEmployeeHeading).toBeVisible();
        await pimAddPage.fillForm({
          firstName: initialEmployee.firstName,
          middleName: initialEmployee.middleName,
          lastName: initialEmployee.lastName,
          employeeId: initialEmployee.employeeId,
        });
        await pimAddPage.save();
        await expect(pimAddPage.successToast).toBeVisible();
        await expect(pimEditPage.personalDetailsHeading).toBeVisible();
      });

      await test.step('Step 4 (Scope TC 004a): Search created employee and update Employee ID', async () => {
        await pimListPage.goto();
        await pimListPage.searchByCriteria({
          employeeId: initialEmployee.employeeId,
        });
        await expect(
          pimListPage.rowByText(initialEmployee.employeeId),
        ).toBeVisible();

        await pimListPage.clickEditForEmployee(initialEmployee.employeeId);
        await pimEditPage.waitForPersonalDetailsReady();
        await pimEditPage.updateEmployeeId(updatedEmployeeId);

        await expect(pimEditPage.successToast).toBeVisible();
        await expect(pimEditPage.employeeIdInput).toHaveValue(
          updatedEmployeeId,
        );
      });

      await test.step('Step 5 (Scope TC 004b): Search by updated Employee ID and confirm deletion', async () => {
        await pimListPage.goto();
        await pimListPage.searchByCriteria({ employeeId: updatedEmployeeId });
        await expect(pimListPage.rowByText(updatedEmployeeId)).toBeVisible();

        await pimListPage.clickDeleteForEmployee(updatedEmployeeId);
        await expect(pimListPage.deleteModal).toBeVisible();
        await pimListPage.confirmDelete();

        await expect(pimListPage.successToast).toBeVisible();
      });

      await test.step('Step 6 (Scope TC 005): Re-search deleted Employee ID and verify No Records Found', async () => {
        await pimListPage.searchByCriteria({ employeeId: updatedEmployeeId });
        await expect(pimListPage.recordsFoundSpan).toContainText(
          'No Records Found',
        );
        await expect(pimListPage.tableRows).toHaveCount(0);
      });
    },
  );
});
