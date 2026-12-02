import { test, expect } from '../../../fixtures/pim.fixture';

test.describe('TC - HK 007: Hapus Data Karyawan (Delete Employee)', () => {
  test(
    'TC 001 - Muncul modal konfirmasi sebelum hapus karyawan',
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
    'TC 002 - Tekan ikon X menutup modal konfirmasi dan data karyawan tetap ada',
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
    'TC 003 - Tekan tombol No, Cancel membatalkan hapus data karyawan',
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
    'TC 004 - Tekan tombol Yes, Delete berhasil menghapus data karyawan @smoke',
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
    'TC 005 - Validasi pencarian ulang data karyawan yang sudah dihapus menampilkan No Records Found',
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
