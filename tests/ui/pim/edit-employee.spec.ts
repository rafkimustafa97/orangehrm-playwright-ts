import { test, expect } from '../../../fixtures/pim.fixture';
import {
  generateUniqueEmployeeId,
  UPLOAD_ASSETS,
} from '../../../data/employee.factory';

test.describe('TC - EK 006: Edit Employee Journey (PIM)', () => {
  test(
    'TC 001 - Should update First Name of an existing employee @smoke',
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
    'TC 002 - Should update Middle Name of an existing employee',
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
    'TC 003 - Should update Last Name of an existing employee',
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
    'TC 004 - Should update Employee ID of an existing employee',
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
    'TC 005 - Should update employee profile picture using a valid PNG file',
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
    'TC 006 - Should reject profile picture update when uploading a document file (.docx)',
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
