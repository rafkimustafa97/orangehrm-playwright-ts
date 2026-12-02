import { test, expect } from '../../../fixtures/pim.fixture';

test.describe('TC - CK 005: Cari Data Karyawan (Search Employee)', () => {
  test(
    'TC 001 - Cari default list karyawan saat Employee Name dan Employee ID kosong',
    async ({ pimListPage }) => {
      await pimListPage.goto();
      await pimListPage.searchByCriteria({
        employeeName: '',
        employeeId: '',
      });

      await expect(pimListPage.tableContainer).toBeVisible();
      await expect(pimListPage.recordsFoundSpan).toContainText(/Record(s)? Found/i);
    },
  );

  test(
    'TC 002 - Cari nama karyawan terdaftar dengan Employee Name valid @smoke',
    async ({ seedEmployee, pimListPage }) => {
      const seeded = await seedEmployee();
      const fullQuery = `${seeded.firstName} ${seeded.middleName}`;

      await pimListPage.goto();
      await pimListPage.searchByCriteria({ employeeName: fullQuery });

      await expect(pimListPage.rowByText(seeded.employeeId)).toBeVisible();
      await expect(pimListPage.rowByText(seeded.firstName)).toContainText(
        seeded.lastName,
      );
    },
  );

  test(
    'TC 003 - Cari nama karyawan tidak terdaftar (Employee Name invalid) menampilkan No Records Found',
    async ({ pimListPage }) => {
      await pimListPage.goto();
      await pimListPage.searchByCriteria({ employeeName: 'zz99_nonexistent_x1' });

      await expect(pimListPage.recordsFoundSpan).toContainText('No Records Found');
      await expect(pimListPage.tableRows).toHaveCount(0);
    },
  );

  test(
    'TC 004 - Cari dengan Employee Name valid tetapi Employee ID invalid menampilkan No Records Found',
    async ({ seedEmployee, pimListPage }) => {
      const seeded = await seedEmployee();

      await pimListPage.goto();
      await pimListPage.searchByCriteria({
        employeeName: `${seeded.firstName} ${seeded.middleName}`,
        employeeId: '99990001',
      });

      await expect(pimListPage.recordsFoundSpan).toContainText('No Records Found');
      await expect(pimListPage.tableRows).toHaveCount(0);
    },
  );

  test(
    'TC 005 - Cari dengan Employee Name invalid tetapi Employee ID valid menampilkan No Records Found',
    async ({ seedEmployee, pimListPage }) => {
      const seeded = await seedEmployee();

      await pimListPage.goto();
      await pimListPage.searchByCriteria({
        employeeName: 'zz99_nonexistent_x2',
        employeeId: seeded.employeeId,
      });

      await expect(pimListPage.recordsFoundSpan).toContainText('No Records Found');
      await expect(pimListPage.tableRows).toHaveCount(0);
    },
  );

  test(
    'TC 006 - Cari dengan Employee Name valid dan Employee ID valid menampilkan karyawan terkait',
    async ({ seedEmployee, pimListPage }) => {
      const seeded = await seedEmployee();

      await pimListPage.goto();
      await pimListPage.searchByCriteria({
        employeeName: `${seeded.firstName} ${seeded.middleName}`,
        employeeId: seeded.employeeId,
      });

      await expect(pimListPage.tableRows).toHaveCount(1);
      await expect(pimListPage.rowByText(seeded.employeeId)).toContainText(
        seeded.firstName,
      );
    },
  );

  test(
    'TC 007 - Cari karyawan berdasarkan Employee ID valid @smoke',
    async ({ seedEmployee, pimListPage }) => {
      const seeded = await seedEmployee();

      await pimListPage.goto();
      await pimListPage.searchByCriteria({
        employeeId: seeded.employeeId,
      });

      await expect(pimListPage.tableRows).toHaveCount(1);
      await expect(pimListPage.rowByText(seeded.employeeId)).toContainText(
        seeded.lastName,
      );
    },
  );

  test(
    'TC 008 - Cari karyawan berdasarkan Employee ID invalid menampilkan No Records Found',
    async ({ pimListPage }) => {
      await pimListPage.goto();
      await pimListPage.searchByCriteria({
        employeeId: '99990008',
      });

      await expect(pimListPage.recordsFoundSpan).toContainText('No Records Found');
      await expect(pimListPage.tableRows).toHaveCount(0);
    },
  );

  test(
    'TC 009 - Cari dengan Employee Name invalid dan Employee ID invalid menampilkan No Records Found',
    async ({ pimListPage }) => {
      // Fixes legacy bug where Katalon typed invalid username into inputEmployeeid twice
      await pimListPage.goto();
      await pimListPage.searchByCriteria({
        employeeName: 'zz99_nonexistent_x9',
        employeeId: '99990009',
      });

      await expect(pimListPage.employeeNameInput).toHaveValue(
        'zz99_nonexistent_x9',
      );
      await expect(pimListPage.employeeIdInput).toHaveValue('99990009');
      await expect(pimListPage.recordsFoundSpan).toContainText('No Records Found');
      await expect(pimListPage.tableRows).toHaveCount(0);
    },
  );

  test(
    'TC 010 - Cari nama karyawan menggunakan 3 huruf awal',
    async ({ seedEmployee, pimListPage }) => {
      const seeded = await seedEmployee();
      const threeChars = seeded.firstName.slice(0, 3);

      await pimListPage.goto();
      await pimListPage.searchByCriteria({ employeeName: threeChars });

      await expect(pimListPage.tableContainer).toBeVisible();
      await expect(pimListPage.recordsFoundSpan).toContainText(/Record(s)? Found/i);
    },
  );

  test(
    'TC 011 - Cari nama karyawan berdasarkan First Name unik',
    async ({ seedEmployee, pimListPage }) => {
      const seeded = await seedEmployee();

      await pimListPage.goto();
      await pimListPage.searchByCriteria({ employeeName: seeded.firstName });

      await expect(pimListPage.rowByText(seeded.employeeId)).toBeVisible();
      await expect(pimListPage.rowByText(seeded.employeeId)).toContainText(
        seeded.firstName,
      );
    },
  );

  test(
    'TC 012 - Cari nama karyawan berdasarkan Middle Name unik',
    async ({ seedEmployee, pimListPage }) => {
      const seeded = await seedEmployee();

      await pimListPage.goto();
      await pimListPage.searchByCriteria({ employeeName: seeded.middleName });

      await expect(pimListPage.rowByText(seeded.employeeId)).toBeVisible();
      await expect(pimListPage.rowByText(seeded.employeeId)).toContainText(
        seeded.middleName,
      );
    },
  );

  test(
    'TC 013 - Cari nama karyawan berdasarkan Last Name unik',
    async ({ seedEmployee, pimListPage }) => {
      const seeded = await seedEmployee();

      await pimListPage.goto();
      await pimListPage.searchByCriteria({ employeeName: seeded.lastName });

      await expect(pimListPage.rowByText(seeded.employeeId)).toBeVisible();
      await expect(pimListPage.rowByText(seeded.employeeId)).toContainText(
        seeded.lastName,
      );
    },
  );

  test(
    'TC 014 - Autocomplete nama karyawan muncul saat Employee Name menerima input valid',
    async ({ seedEmployee, pimListPage }) => {
      const seeded = await seedEmployee();

      await pimListPage.goto();
      await pimListPage.typeEmployeeNameForAutocomplete(seeded.firstName);

      await expect(pimListPage.autocompleteDropdown).toBeVisible();
      await expect(
        pimListPage.autocompleteOptions.filter({ hasText: seeded.firstName }),
      ).toBeVisible();
    },
  );

  test(
    'TC 015 - Autocomplete Employee Name menampilkan pesan No Records Found untuk input invalid',
    async ({ pimListPage }) => {
      await pimListPage.goto();
      await pimListPage.typeEmployeeNameForAutocomplete('zz99_no_match_99');

      await expect(pimListPage.autocompleteDropdown).toBeVisible();
      await expect(pimListPage.autocompleteDropdown).toContainText(
        'No Records Found',
      );
    },
  );

  test(
    'TC 016 - Tombol Reset menghapus nilai pada input Employee Name',
    async ({ pimListPage }) => {
      await pimListPage.goto();
      await pimListPage.fillEmployeeName('Rafki Mustafa');
      await expect(pimListPage.employeeNameInput).toHaveValue('Rafki Mustafa');

      await pimListPage.clickReset();

      await expect(pimListPage.employeeNameInput).toHaveValue('');
    },
  );

  test(
    'TC 017 - Tombol Reset menghapus nilai pada input Employee ID',
    async ({ pimListPage }) => {
      await pimListPage.goto();
      await pimListPage.fillEmployeeId('060997');
      await expect(pimListPage.employeeIdInput).toHaveValue('060997');

      await pimListPage.clickReset();

      await expect(pimListPage.employeeIdInput).toHaveValue('');
    },
  );

  test(
    'TC 018 - Tombol Reset menghapus nilai pada input Employee Name dan Employee ID sekaligus',
    async ({ pimListPage }) => {
      await pimListPage.goto();
      await pimListPage.fillEmployeeName('Rafki Mustafa');
      await pimListPage.fillEmployeeId('060997');
      await expect(pimListPage.employeeNameInput).toHaveValue('Rafki Mustafa');
      await expect(pimListPage.employeeIdInput).toHaveValue('060997');

      await pimListPage.clickReset();

      await expect(pimListPage.employeeNameInput).toHaveValue('');
      await expect(pimListPage.employeeIdInput).toHaveValue('');
    },
  );

  test(
    'TC 019 - Tombol Reset melakukan muat ulang (reload) daftar karyawan penuh setelah pencarian kosong',
    async ({ seedEmployee, pimListPage }) => {
      await seedEmployee();

      await pimListPage.goto();
      await pimListPage.searchByCriteria({ employeeId: '99990019' });
      await expect(pimListPage.tableRows).toHaveCount(0);

      await pimListPage.clickReset();

      await expect(pimListPage.employeeIdInput).toHaveValue('');
      await expect(pimListPage.tableContainer).toBeVisible();
      await expect(pimListPage.recordsFoundSpan).toContainText(/Record(s)? Found/i);
    },
  );
});
