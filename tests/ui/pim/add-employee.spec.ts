import { test, expect } from '../../../fixtures/pim.fixture';
import {
  buildUniqueEmployee,
  generateUniqueEmployeeId,
  UPLOAD_ASSETS,
} from '../../../data/employee.factory';

test.describe('TC - TK 004: Tambah Data Karyawan (Add Employee)', () => {
  test(
    'TC 001 - Membuka fitur PIM dari menu navigasi @smoke',
    async ({ dashboardPage, pimListPage, page }) => {
      await page.goto('/web/index.php/dashboard/index');
      await expect(dashboardPage.headerTitle).toHaveText('Dashboard');

      await dashboardPage.openPimModule();

      await expect(page).toHaveURL(/\/pim\/viewEmployeeList/);
      await expect(pimListPage.pimHeaderTitle).toHaveText('PIM');
      await expect(pimListPage.addButton).toBeVisible();
    },
  );

  test(
    'TC 002 - Buat data karyawan baru dengan data valid @smoke',
    async ({ pimListPage, pimAddPage, pimEditPage, trackEmployeeForCleanup, page }) => {
      const employee = buildUniqueEmployee();
      trackEmployeeForCleanup({ employeeId: employee.employeeId });

      await pimListPage.goto();
      await pimListPage.clickAddEmployee();
      await expect(pimAddPage.addEmployeeHeading).toBeVisible();

      await pimAddPage.fillForm({
        firstName: employee.firstName,
        middleName: employee.middleName,
        lastName: employee.lastName,
        employeeId: employee.employeeId,
      });
      await pimAddPage.save();

      await expect(pimAddPage.successToast).toBeVisible();
      await expect(page).toHaveURL(/\/pim\/viewPersonalDetails\/empNumber\/\d+/);
      await expect(pimEditPage.personalDetailsHeading).toBeVisible();
    },
  );

  test(
    'TC 003 - Validasi muncul ketika First Name karyawan kosong',
    async ({ pimAddPage }) => {
      const employee = buildUniqueEmployee();

      await pimAddPage.goto();
      await pimAddPage.fillForm({
        firstName: '',
        middleName: employee.middleName,
        lastName: employee.lastName,
        employeeId: employee.employeeId,
      });
      await pimAddPage.save();

      await expect(pimAddPage.firstNameError).toHaveText('Required');
    },
  );

  test(
    'TC 005 - Berhasil menyimpan karyawan ketika Middle Name kosong (opsional)',
    async ({ pimAddPage, pimEditPage, trackEmployeeForCleanup, page }) => {
      const employee = buildUniqueEmployee({ middleName: '' });
      trackEmployeeForCleanup({ employeeId: employee.employeeId });

      await pimAddPage.goto();
      await pimAddPage.fillForm({
        firstName: employee.firstName,
        middleName: '',
        lastName: employee.lastName,
        employeeId: employee.employeeId,
      });
      await pimAddPage.save();

      await expect(pimAddPage.successToast).toBeVisible();
      await expect(page).toHaveURL(/\/pim\/viewPersonalDetails\/empNumber\/\d+/);
      await expect(pimEditPage.personalDetailsHeading).toBeVisible();
    },
  );

  test(
    'TC 006 - Validasi muncul ketika Last Name karyawan kosong',
    async ({ pimAddPage }) => {
      const employee = buildUniqueEmployee();

      await pimAddPage.goto();
      await pimAddPage.fillForm({
        firstName: employee.firstName,
        middleName: employee.middleName,
        lastName: '',
        employeeId: employee.employeeId,
      });
      await pimAddPage.save();

      await expect(pimAddPage.lastNameError).toHaveText('Required');
    },
  );

  test(
    'TC 007 - Validasi muncul ketika Employee ID karyawan duplikat',
    async ({ seedEmployee, pimAddPage }) => {
      const existingEmployee = await seedEmployee();
      const duplicateCandidate = buildUniqueEmployee({
        employeeId: existingEmployee.employeeId,
      });

      await pimAddPage.goto();
      await pimAddPage.fillForm({
        firstName: duplicateCandidate.firstName,
        middleName: duplicateCandidate.middleName,
        lastName: duplicateCandidate.lastName,
        employeeId: existingEmployee.employeeId,
      });
      await pimAddPage.save();

      await expect(pimAddPage.employeeIdError).toContainText(
        'Employee Id already exists',
      );
    },
  );

  test(
    'TC 008 - Berhasil menyimpan karyawan dengan Employee ID tepat 10 karakter',
    async ({ pimAddPage, pimEditPage, trackEmployeeForCleanup, page }) => {
      const tenCharId = generateUniqueEmployeeId(10);
      const employee = buildUniqueEmployee({ employeeId: tenCharId });
      trackEmployeeForCleanup({ employeeId: tenCharId });

      await pimAddPage.goto();
      await pimAddPage.fillForm({
        firstName: employee.firstName,
        middleName: employee.middleName,
        lastName: employee.lastName,
        employeeId: tenCharId,
      });

      await expect(pimAddPage.employeeIdInput).toHaveValue(tenCharId);
      const currentIdValue = await pimAddPage.getEmployeeIdValue();
      expect(currentIdValue.length).toBe(10);

      await pimAddPage.save();

      await expect(pimAddPage.successToast).toBeVisible();
      await expect(page).toHaveURL(/\/pim\/viewPersonalDetails\/empNumber\/\d+/);
      await expect(pimEditPage.personalDetailsHeading).toBeVisible();
    },
  );

  test(
    'TC 009 - Validasi muncul ketika Employee ID lebih dari 10 karakter',
    async ({ pimAddPage }) => {
      const twelveCharId = generateUniqueEmployeeId(12);
      const employee = buildUniqueEmployee();

      await pimAddPage.goto();
      await pimAddPage.fillForm({
        firstName: employee.firstName,
        middleName: employee.middleName,
        lastName: employee.lastName,
        employeeId: twelveCharId,
      });

      await expect(pimAddPage.employeeIdError).toContainText(
        'Should not exceed 10 characters',
      );
    },
  );

  test(
    'TC 010 - Berhasil tambah karyawan dengan foto profil PNG valid',
    async ({ pimAddPage, pimEditPage, trackEmployeeForCleanup, page }) => {
      const employee = buildUniqueEmployee();
      trackEmployeeForCleanup({ employeeId: employee.employeeId });

      await pimAddPage.goto();
      await pimAddPage.fillForm({
        firstName: employee.firstName,
        middleName: employee.middleName,
        lastName: employee.lastName,
        employeeId: employee.employeeId,
        photoFilePath: UPLOAD_ASSETS.validAvatarPng,
      });
      await pimAddPage.save();

      await expect(pimAddPage.successToast).toBeVisible();
      await expect(page).toHaveURL(/\/pim\/viewPersonalDetails\/empNumber\/\d+/);
      await expect(pimEditPage.personalDetailsHeading).toBeVisible();
    },
  );

  test(
    'TC 011 - Validasi penolakan saat upload foto karyawan dengan file dokumen (.docx)',
    async ({ pimAddPage }) => {
      const employee = buildUniqueEmployee();

      await pimAddPage.goto();
      await pimAddPage.fillForm({
        firstName: employee.firstName,
        middleName: employee.middleName,
        lastName: employee.lastName,
        employeeId: employee.employeeId,
        photoFilePath: UPLOAD_ASSETS.invalidDocumentDocx,
      });

      await expect(pimAddPage.photoFileError).toContainText(
        'File type not allowed',
      );
    },
  );

  test(
    'TC 012 - Tombol Cancel pada form tambah karyawan mengembalikan ke daftar PIM',
    async ({ pimListPage, pimAddPage, page }) => {
      await pimListPage.goto();
      await pimListPage.clickAddEmployee();
      await expect(pimAddPage.addEmployeeHeading).toBeVisible();

      await pimAddPage.cancel();

      await expect(page).toHaveURL(/\/pim\/viewEmployeeList/);
      await expect(pimListPage.pimHeaderTitle).toHaveText('PIM');
    },
  );
});
