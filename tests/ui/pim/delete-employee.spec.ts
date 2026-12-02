import { test, expect } from '../../../fixtures/pim.fixture';

test.describe('TC - HK 007: Delete Employee Journey (PIM)', () => {
  test(
    'TC 001 - Should display confirmation dialog when clicking Delete on an employee row',
    async ({ seedEmployee, pimListPage }) => {
      const seeded = await seedEmployee();

      await pimListPage.goto();
      await pimListPage.searchByCriteria({ employeeId: seeded.employeeId });
      await expect(pimListPage.rowByText(seeded.employeeId)).toBeVisible();

      await pimListPage.clickDeleteForEmployee(seeded.employeeId);

      await expect(pimListPage.deleteModal).toBeVisible();
      await expect(pimListPage.confirmYesDeleteButton).toBeVisible();
      await expect(pimListPage.cancelDeleteButton).toBeVisible();
    },
  );

  test(
    'TC 002 - Should close confirmation dialog and retain employee when clicking the X icon',
    async ({ seedEmployee, pimListPage }) => {
      const seeded = await seedEmployee();

      await pimListPage.goto();
      await pimListPage.searchByCriteria({ employeeId: seeded.employeeId });
      await pimListPage.clickDeleteForEmployee(seeded.employeeId);
      await expect(pimListPage.deleteModal).toBeVisible();

      await pimListPage.closeDeleteDialogWithX();

      await expect(pimListPage.deleteModal).toBeHidden();
      await expect(pimListPage.rowByText(seeded.employeeId)).toBeVisible();
    },
  );

  test(
    'TC 003 - Should cancel deletion and retain employee when clicking No, Cancel button',
    async ({ seedEmployee, pimListPage }) => {
      const seeded = await seedEmployee();

      await pimListPage.goto();
      await pimListPage.searchByCriteria({ employeeId: seeded.employeeId });
      await pimListPage.clickDeleteForEmployee(seeded.employeeId);
      await expect(pimListPage.deleteModal).toBeVisible();

      await pimListPage.cancelDelete();

      await expect(pimListPage.deleteModal).toBeHidden();
      await expect(pimListPage.rowByText(seeded.employeeId)).toBeVisible();
    },
  );

  test(
    'TC 004 - Should delete employee record permanently when clicking Yes, Delete button @smoke',
    async ({ seedEmployee, pimListPage }) => {
      const seeded = await seedEmployee();

      await pimListPage.goto();
      await pimListPage.searchByCriteria({ employeeId: seeded.employeeId });
      await pimListPage.clickDeleteForEmployee(seeded.employeeId);
      await expect(pimListPage.deleteModal).toBeVisible();

      await pimListPage.confirmDelete();

      await expect(pimListPage.successToast).toBeVisible();
      await expect(pimListPage.rowByText(seeded.employeeId)).toHaveCount(0);
    },
  );

  test(
    'TC 005 - Should display No Records Found when re-searching a deleted Employee ID',
    async ({ seedEmployee, pimListPage }) => {
      const seeded = await seedEmployee();

      await pimListPage.goto();
      await pimListPage.searchByCriteria({ employeeId: seeded.employeeId });
      await pimListPage.clickDeleteForEmployee(seeded.employeeId);
      await expect(pimListPage.deleteModal).toBeVisible();
      await pimListPage.confirmDelete();
      await expect(pimListPage.successToast).toBeVisible();

      // Re-search the deleted Employee ID and assert real absence (fixes legacy Katalon false-positive)
      await pimListPage.searchByCriteria({ employeeId: seeded.employeeId });

      await expect(pimListPage.recordsFoundSpan).toContainText(
        'No Records Found',
      );
      await expect(pimListPage.tableRows).toHaveCount(0);
    },
  );
});
