import { type Locator, type Page } from '@playwright/test';

export class PimListPage {
  readonly page: Page;
  readonly pimHeaderTitle: Locator;
  readonly addButton: Locator;
  readonly employeeNameInput: Locator;
  readonly autocompleteDropdown: Locator;
  readonly autocompleteOptions: Locator;
  readonly employeeIdInput: Locator;
  readonly searchButton: Locator;
  readonly resetButton: Locator;
  readonly tableLoader: Locator;
  readonly tableContainer: Locator;
  readonly tableRows: Locator;
  readonly recordsFoundSpan: Locator;

  readonly deleteModal: Locator;
  readonly confirmYesDeleteButton: Locator;
  readonly cancelDeleteButton: Locator;
  readonly closeDeleteModalButton: Locator;

  readonly toastContainer: Locator;
  readonly successToast: Locator;
  readonly infoNoRecordsToast: Locator;

  constructor(page: Page) {
    this.page = page;
    this.pimHeaderTitle = page.locator('.oxd-topbar-header-breadcrumb-module');
    this.addButton = page.getByRole('button', { name: 'Add' });

    this.employeeNameInput = page
      .locator('.oxd-input-group')
      .filter({ hasText: 'Employee Name' })
      .locator('input');
    this.autocompleteDropdown = page.locator('.oxd-autocomplete-dropdown');
    this.autocompleteOptions = page.locator(
      '.oxd-autocomplete-dropdown .oxd-autocomplete-option',
    );
    this.employeeIdInput = page
      .locator('.oxd-input-group')
      .filter({ hasText: 'Employee Id' })
      .locator('input');

    this.searchButton = page.getByRole('button', { name: 'Search' });
    this.resetButton = page.getByRole('button', { name: 'Reset' });

    this.tableLoader = page.locator('.oxd-table-loader');
    this.tableContainer = page.locator('.orangehrm-employee-list .oxd-table');
    this.tableRows = page.locator('.oxd-table-body .oxd-table-card');
    this.recordsFoundSpan = page
      .locator('.orangehrm-horizontal-padding span.oxd-text')
      .first();

    this.deleteModal = page.locator('.oxd-dialog-container-default--inner');
    this.confirmYesDeleteButton = page.getByRole('button', {
      name: /Yes,\s*Delete/i,
    });
    this.cancelDeleteButton = page.getByRole('button', {
      name: /No,\s*Cancel/i,
    });
    this.closeDeleteModalButton = page.locator('.oxd-dialog-close-button');

    this.toastContainer = page.locator('#oxd-toaster_1');
    this.successToast = page
      .locator('.oxd-toast--success')
      .or(page.locator('#oxd-toaster_1').filter({ hasText: /Success/i }));
    this.infoNoRecordsToast = page
      .locator('.oxd-toast--info')
      .or(
        page
          .locator('#oxd-toaster_1')
          .filter({ hasText: /No Records Found/i }),
      );
  }

  async goto(): Promise<void> {
    await this.page.goto('/web/index.php/pim/viewEmployeeList');
    await this.waitForTableReady();
  }

  async waitForTableReady(): Promise<void> {
    await this.employeeNameInput.waitFor({ state: 'visible' });
    await this.tableLoader.waitFor({ state: 'hidden' }).catch(() => {});
  }

  async clickAddEmployee(): Promise<void> {
    await this.addButton.click();
  }

  async fillEmployeeName(name: string): Promise<void> {
    await this.employeeNameInput.click();
    await this.employeeNameInput.press('ControlOrMeta+A');
    await this.employeeNameInput.press('Backspace');
    if (name.length > 0) {
      await this.employeeNameInput.fill(name);
    }
  }

  async typeEmployeeNameForAutocomplete(query: string): Promise<void> {
    await this.fillEmployeeName('');
    await this.employeeNameInput.pressSequentially(query, { delay: 50 });
  }

  async fillEmployeeId(employeeId: string): Promise<void> {
    await this.employeeIdInput.click();
    await this.employeeIdInput.press('ControlOrMeta+A');
    await this.employeeIdInput.press('Backspace');
    if (employeeId.length > 0) {
      await this.employeeIdInput.fill(employeeId);
    }
  }

  async clickSearch(): Promise<void> {
    await this.searchButton.click();
    await this.tableLoader.waitFor({ state: 'hidden' }).catch(() => {});
  }

  async clickReset(): Promise<void> {
    await this.resetButton.click();
    await this.tableLoader.waitFor({ state: 'hidden' }).catch(() => {});
  }

  async searchByCriteria(criteria: {
    employeeName?: string;
    employeeId?: string;
  }): Promise<void> {
    if (criteria.employeeName !== undefined) {
      await this.fillEmployeeName(criteria.employeeName);
    }
    if (criteria.employeeId !== undefined) {
      await this.fillEmployeeId(criteria.employeeId);
    }
    await this.clickSearch();
  }

  rowByText(text: string): Locator {
    return this.tableRows.filter({ hasText: text });
  }

  editButtonInRow(rowText: string): Locator {
    return this.rowByText(rowText)
      .first()
      .locator('button')
      .filter({ has: this.page.locator('i.bi-pencil-fill') });
  }

  deleteButtonInRow(rowText: string): Locator {
    return this.rowByText(rowText)
      .first()
      .locator('button')
      .filter({ has: this.page.locator('i.bi-trash') });
  }

  async clickEditForEmployee(identifierText: string): Promise<void> {
    await this.editButtonInRow(identifierText).click();
  }

  async clickDeleteForEmployee(identifierText: string): Promise<void> {
    await this.deleteButtonInRow(identifierText).click();
  }

  async confirmDelete(): Promise<void> {
    await this.confirmYesDeleteButton.click();
  }

  async cancelDelete(): Promise<void> {
    await this.cancelDeleteButton.click();
  }

  async closeDeleteDialogWithX(): Promise<void> {
    await this.closeDeleteModalButton.click();
  }
}
