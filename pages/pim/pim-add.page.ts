import { type Locator, type Page } from '@playwright/test';

export interface AddEmployeeInput {
  firstName: string;
  middleName?: string;
  lastName: string;
  employeeId?: string;
  clearEmployeeId?: boolean;
  photoFilePath?: string;
}

export class PimAddPage {
  readonly page: Page;
  readonly addEmployeeHeading: Locator;
  readonly firstNameInput: Locator;
  readonly middleNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly employeeIdInput: Locator;
  readonly fileInput: Locator;
  readonly saveButton: Locator;
  readonly cancelButton: Locator;
  readonly formLoader: Locator;

  readonly firstNameError: Locator;
  readonly lastNameError: Locator;
  readonly employeeIdError: Locator;
  readonly photoFileError: Locator;
  readonly toastContainer: Locator;
  readonly successToast: Locator;

  constructor(page: Page) {
    this.page = page;
    this.addEmployeeHeading = page.getByRole('heading', {
      name: 'Add Employee',
    });
    this.firstNameInput = page.getByPlaceholder('First Name');
    this.middleNameInput = page.getByPlaceholder('Middle Name');
    this.lastNameInput = page.getByPlaceholder('Last Name');
    this.employeeIdInput = page
      .locator('.oxd-input-group')
      .filter({ hasText: 'Employee Id' })
      .locator('input');
    this.fileInput = page.locator('input[type="file"]');
    this.saveButton = page.getByRole('button', { name: 'Save' });
    this.cancelButton = page.getByRole('button', { name: 'Cancel' });
    this.formLoader = page.locator('.oxd-form-loader');

    this.firstNameError = page
      .locator('.oxd-input-group')
      .filter({ has: page.getByPlaceholder('First Name') })
      .locator('.oxd-input-field-error-message');
    this.lastNameError = page
      .locator('.oxd-input-group')
      .filter({ has: page.getByPlaceholder('Last Name') })
      .locator('.oxd-input-field-error-message');
    this.employeeIdError = page
      .locator('.oxd-input-group')
      .filter({ hasText: 'Employee Id' })
      .locator('.oxd-input-field-error-message');
    this.photoFileError = page
      .locator('.orangehrm-employee-image')
      .locator('.oxd-input-field-error-message');

    this.toastContainer = page.locator('#oxd-toaster_1');
    this.successToast = page
      .locator('.oxd-toast--success')
      .or(page.locator('#oxd-toaster_1').filter({ hasText: /Success/i }));
  }

  async goto(): Promise<void> {
    await this.page.goto('/web/index.php/pim/addEmployee');
    await this.waitForFormReady();
  }

  async waitForFormReady(): Promise<void> {
    await this.firstNameInput.waitFor({ state: 'visible' });
    await this.formLoader.waitFor({ state: 'hidden' }).catch(() => {});
  }

  async clearAndFillInput(locator: Locator, value: string): Promise<void> {
    await locator.click();
    await locator.press('ControlOrMeta+A');
    await locator.press('Backspace');
    if (value.length > 0) {
      await locator.fill(value);
    }
  }

  async fillName(
    firstName: string,
    middleName = '',
    lastName = '',
  ): Promise<void> {
    await this.clearAndFillInput(this.firstNameInput, firstName);
    await this.clearAndFillInput(this.middleNameInput, middleName);
    await this.clearAndFillInput(this.lastNameInput, lastName);
  }

  async setEmployeeId(employeeId: string): Promise<void> {
    await this.clearAndFillInput(this.employeeIdInput, employeeId);
  }

  async appendToEmployeeId(suffix: string): Promise<void> {
    await this.employeeIdInput.click();
    await this.employeeIdInput.press('End');
    await this.employeeIdInput.pressSequentially(suffix);
  }

  async getEmployeeIdValue(): Promise<string> {
    return this.employeeIdInput.inputValue();
  }

  async uploadProfilePhoto(filePath: string): Promise<void> {
    await this.fileInput.setInputFiles(filePath);
  }

  async save(): Promise<void> {
    await this.saveButton.click();
  }

  async cancel(): Promise<void> {
    await this.cancelButton.click();
  }

  async fillForm(data: AddEmployeeInput): Promise<void> {
    await this.waitForFormReady();
    await this.fillName(data.firstName, data.middleName ?? '', data.lastName);

    if (data.employeeId !== undefined) {
      if (data.clearEmployeeId === false) {
        await this.appendToEmployeeId(data.employeeId);
      } else {
        await this.setEmployeeId(data.employeeId);
      }
    }

    if (data.photoFilePath) {
      await this.uploadProfilePhoto(data.photoFilePath);
    }
  }

  /**
   * UI Fallback Seeder: Creates an employee via the Add Employee UI and returns the assigned empNumber from redirect URL.
   */
  async createEmployeeFast(data: {
    firstName: string;
    middleName?: string;
    lastName: string;
    employeeId: string;
  }): Promise<number | undefined> {
    await this.goto();
    await this.fillForm({
      firstName: data.firstName,
      middleName: data.middleName ?? '',
      lastName: data.lastName,
      employeeId: data.employeeId,
      clearEmployeeId: true,
    });
    await this.save();
    await this.page.waitForURL(/\/pim\/viewPersonalDetails\/empNumber\/\d+/, {
      timeout: 30_000,
    });
    const match = this.page
      .url()
      .match(/\/viewPersonalDetails\/empNumber\/(\d+)/);
    return match ? Number(match[1]) : undefined;
  }
}
