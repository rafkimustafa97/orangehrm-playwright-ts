import { test, expect } from '../../../fixtures/pim.fixture';

test.describe('TC - CK 005: Search Employee Journey (PIM)', () => {
  test(
    'TC 001 - Should display default employee list when searching with empty Employee Name and Employee ID',
    async ({ pimListPage }) => {
      await pimListPage.goto();
      await pimListPage.searchByCriteria({
        employeeName: '',
        employeeId: '',
      });

      await expect(pimListPage.tableContainer).toBeVisible();
      await expect(pimListPage.recordsFoundSpan).toContainText(
        /Record(s)? Found/i,
      );
    },
  );

  test(
    'TC 002 - Should find registered employee when searching by valid Employee Name @smoke',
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
    'TC 003 - Should display No Records Found when searching by unregistered Employee Name',
    async ({ pimListPage }) => {
      await pimListPage.goto();
      await pimListPage.searchByCriteria({
        employeeName: 'zz99_nonexistent_x1',
      });

      await expect(pimListPage.recordsFoundSpan).toContainText(
        'No Records Found',
      );
      await expect(pimListPage.tableRows).toHaveCount(0);
    },
  );

  test(
    'TC 004 - Should display No Records Found when Employee Name is valid but Employee ID is invalid',
    async ({ seedEmployee, pimListPage }) => {
      const seeded = await seedEmployee();

      await pimListPage.goto();
      await pimListPage.searchByCriteria({
        employeeName: `${seeded.firstName} ${seeded.middleName}`,
        employeeId: '99990001',
      });

      await expect(pimListPage.recordsFoundSpan).toContainText(
        'No Records Found',
      );
      await expect(pimListPage.tableRows).toHaveCount(0);
    },
  );

  test(
    'TC 005 - Should display No Records Found when Employee Name is invalid but Employee ID is valid',
    async ({ seedEmployee, pimListPage }) => {
      const seeded = await seedEmployee();

      await pimListPage.goto();
      await pimListPage.searchByCriteria({
        employeeName: 'zz99_nonexistent_x2',
        employeeId: seeded.employeeId,
      });

      await expect(pimListPage.recordsFoundSpan).toContainText(
        'No Records Found',
      );
      await expect(pimListPage.tableRows).toHaveCount(0);
    },
  );

  test(
    'TC 006 - Should return matching employee when both Employee Name and Employee ID are valid',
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
    'TC 007 - Should find registered employee when searching by valid Employee ID @smoke',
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
    'TC 008 - Should display No Records Found when searching by invalid Employee ID',
    async ({ pimListPage }) => {
      await pimListPage.goto();
      await pimListPage.searchByCriteria({
        employeeId: '99990008',
      });

      await expect(pimListPage.recordsFoundSpan).toContainText(
        'No Records Found',
      );
      await expect(pimListPage.tableRows).toHaveCount(0);
    },
  );

  test(
    'TC 009 - Should display No Records Found when both Employee Name and Employee ID are invalid',
    async ({ pimListPage }) => {
      // Fixes legacy Katalon bug where invalid name was accidentally typed into Employee ID input twice
      await pimListPage.goto();
      await pimListPage.searchByCriteria({
        employeeName: 'zz99_nonexistent_x9',
        employeeId: '99990009',
      });

      await expect(pimListPage.employeeNameInput).toHaveValue(
        'zz99_nonexistent_x9',
      );
      await expect(pimListPage.employeeIdInput).toHaveValue('99990009');
      await expect(pimListPage.recordsFoundSpan).toContainText(
        'No Records Found',
      );
      await expect(pimListPage.tableRows).toHaveCount(0);
    },
  );

  test(
    'TC 010 - Should return matching records when searching Employee Name with a 3-character prefix',
    async ({ seedEmployee, pimListPage }) => {
      const seeded = await seedEmployee();
      const threeChars = seeded.firstName.slice(0, 3);

      await pimListPage.goto();
      await pimListPage.searchByCriteria({ employeeName: threeChars });

      await expect(pimListPage.tableContainer).toBeVisible();
      await expect(pimListPage.recordsFoundSpan).toContainText(
        /Record(s)? Found/i,
      );
    },
  );

  test(
    'TC 011 - Should find employee when searching by unique First Name',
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
    'TC 012 - Should find employee when searching by unique Middle Name',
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
    'TC 013 - Should find employee when searching by unique Last Name',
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
    'TC 014 - Should display matching employee suggestion in Employee Name autocomplete dropdown',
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
    'TC 015 - Should display No Records Found inside Employee Name autocomplete dropdown for unmatched query',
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
    'TC 016 - Should clear Employee Name input value when clicking Reset button',
    async ({ pimListPage }) => {
      await pimListPage.goto();
      await pimListPage.fillEmployeeName('Rafki Mustafa');
      await expect(pimListPage.employeeNameInput).toHaveValue('Rafki Mustafa');

      await pimListPage.clickReset();

      await expect(pimListPage.employeeNameInput).toHaveValue('');
    },
  );

  test(
    'TC 017 - Should clear Employee ID input value when clicking Reset button',
    async ({ pimListPage }) => {
      await pimListPage.goto();
      await pimListPage.fillEmployeeId('060997');
      await expect(pimListPage.employeeIdInput).toHaveValue('060997');

      await pimListPage.clickReset();

      await expect(pimListPage.employeeIdInput).toHaveValue('');
    },
  );

  test(
    'TC 018 - Should clear both Employee Name and Employee ID input values when clicking Reset button',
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
    'TC 019 - Should reload full employee list after clicking Reset from an empty search result',
    async ({ seedEmployee, pimListPage }) => {
      await seedEmployee();

      await pimListPage.goto();
      await pimListPage.searchByCriteria({ employeeId: '99990019' });
      await expect(pimListPage.tableRows).toHaveCount(0);

      await pimListPage.clickReset();

      await expect(pimListPage.employeeIdInput).toHaveValue('');
      await expect(pimListPage.tableContainer).toBeVisible();
      await expect(pimListPage.recordsFoundSpan).toContainText(
        /Record(s)? Found/i,
      );
    },
  );
});
