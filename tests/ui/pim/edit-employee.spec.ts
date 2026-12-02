import { test, expect } from '../../../fixtures/pim.fixture';
import {
  generateUniqueEmployeeId,
  UPLOAD_ASSETS,
} from '../../../data/employee.factory';

test.describe('TC - EK 006: Edit Data Karyawan (Edit Employee)', () => {
  test(
    'TC 001 - Mengubah First Name karyawan yang terdaftar @smoke',
    async ({ seedEmployee, pimListPage, pimEditPage }) => {
      const seeded = await seedEmployee();
      const updatedFirstName = `KafiEdit${seeded.employeeId.slice(-3)}`;

      await pimListPage.goto();
      await pimListPage.searchByCriteria({ employeeId: seeded.employeeId });
      await expect(pimListPage.rowByText(seeded.employeeId)).toBeVisible();

      await pimListPage.clickEditForEmployee(seeded.employeeId);
      await pimEditPage.waitForPersonalDetailsReady();

      await pimEditPage.updateFirstName(updatedFirstName);

      await expect(pimEditPage.successToast).toBeVisible();
      await expect(pimEditPage.firstNameInput).toHaveValue(updatedFirstName);
    },
  );

  test(
    'TC 002 - Mengubah Middle Name karyawan yang terdaftar',
    async ({ seedEmployee, pimListPage, pimEditPage }) => {
      const seeded = await seedEmployee();
      const updatedMiddleName = `Abdullah${seeded.employeeId.slice(-3)}`;

      await pimListPage.goto();
      await pimListPage.searchByCriteria({ employeeId: seeded.employeeId });
      await pimListPage.clickEditForEmployee(seeded.employeeId);
      await pimEditPage.waitForPersonalDetailsReady();

      await pimEditPage.updateMiddleName(updatedMiddleName);

      await expect(pimEditPage.successToast).toBeVisible();
      await expect(pimEditPage.middleNameInput).toHaveValue(updatedMiddleName);
    },
  );

  test(
    'TC 003 - Mengubah Last Name karyawan yang terdaftar',
    async ({ seedEmployee, pimListPage, pimEditPage }) => {
      const seeded = await seedEmployee();
      const updatedLastName = `MustafaEdit${seeded.employeeId.slice(-3)}`;

      await pimListPage.goto();
      await pimListPage.searchByCriteria({ employeeId: seeded.employeeId });
      await pimListPage.clickEditForEmployee(seeded.employeeId);
      await pimEditPage.waitForPersonalDetailsReady();

      await pimEditPage.updateLastName(updatedLastName);

      await expect(pimEditPage.successToast).toBeVisible();
      await expect(pimEditPage.lastNameInput).toHaveValue(updatedLastName);
    },
  );

  test(
    'TC 004 - Mengubah Employee ID karyawan yang terdaftar',
    async ({
      seedEmployee,
      trackEmployeeForCleanup,
      pimListPage,
      pimEditPage,
    }) => {
      const seeded = await seedEmployee();
      const updatedEmployeeId = generateUniqueEmployeeId(8);
      trackEmployeeForCleanup({
        empNumber: seeded.empNumber,
        employeeId: updatedEmployeeId,
      });

      await pimListPage.goto();
      await pimListPage.searchByCriteria({ employeeId: seeded.employeeId });
      await pimListPage.clickEditForEmployee(seeded.employeeId);
      await pimEditPage.waitForPersonalDetailsReady();

      await pimEditPage.updateEmployeeId(updatedEmployeeId);

      await expect(pimEditPage.successToast).toBeVisible();
      await expect(pimEditPage.employeeIdInput).toHaveValue(updatedEmployeeId);
    },
  );

  test(
    'TC 005 - Mengubah Foto Profil karyawan menggunakan file PNG valid',
    async ({ seedEmployee, pimListPage, pimEditPage }) => {
      const seeded = await seedEmployee();

      await pimListPage.goto();
      await pimListPage.searchByCriteria({ employeeId: seeded.employeeId });
      await pimListPage.clickEditForEmployee(seeded.employeeId);
      await pimEditPage.waitForPersonalDetailsReady();

      await pimEditPage.openChangeProfilePicture();
      await expect(pimEditPage.changeProfilePictureHeading).toBeVisible();

      await pimEditPage.selectNewProfileFile(UPLOAD_ASSETS.validAvatarPng);
      await pimEditPage.saveNewProfilePhoto();

      await expect(pimEditPage.successToast).toBeVisible();
    },
  );

  test(
    'TC 006 - Validasi penolakan saat mengubah Foto Profil karyawan dengan file dokumen (.docx)',
    async ({ seedEmployee, pimListPage, pimEditPage }) => {
      const seeded = await seedEmployee();

      await pimListPage.goto();
      await pimListPage.searchByCriteria({ employeeId: seeded.employeeId });
      await pimListPage.clickEditForEmployee(seeded.employeeId);
      await pimEditPage.waitForPersonalDetailsReady();

      await pimEditPage.openChangeProfilePicture();
      await expect(pimEditPage.changeProfilePictureHeading).toBeVisible();

      await pimEditPage.selectNewProfileFile(UPLOAD_ASSETS.invalidDocumentDocx);

      await expect(pimEditPage.photoFileError).toContainText(
        'File type not allowed',
      );
    },
  );
});
