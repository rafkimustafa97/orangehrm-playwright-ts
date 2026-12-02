import { type Locator, type Page } from '@playwright/test';

export class PimEditPage {
  readonly page: Page;
  readonly personalDetailsHeading: Locator;
  readonly changeProfilePictureHeading: Locator;
  readonly firstNameInput: Locator;
  readonly middleNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly employeeIdInput: Locator;
  readonly personalDetailsSaveButton: Locator;
  readonly profileAvatarWrapper: Locator;
  readonly photoFileInput: Locator;
  readonly photoSaveButton: Locator;
  readonly photoFileError: Locator;
  readonly formLoader: Locator;
  readonly successToast: Locator;

  constructor(page: Page) {
    this.page = page;
    this.personalDetailsHeading = page.getByRole('heading', {
      name: 'Personal Details',
    });
    this.changeProfilePictureHeading = page.getByRole('heading', {
      name: 'Change Profile Picture',
    });

    this.firstNameInput = page.getByPlaceholder('First Name');
    this.middleNameInput = page.getByPlaceholder('Middle Name');
    this.lastNameInput = page.getByPlaceholder('Last Name');
    this.employeeIdInput = page
      .locator('.oxd-input-group')
      .filter({ hasText: 'Employee Id' })
      .locator('input');

    this.personalDetailsSaveButton = page
      .locator('form')
      .first()
      .getByRole('button', { name: 'Save' });

    this.profileAvatarWrapper = page.locator('.orangehrm-edit-employee-image');
    this.photoFileInput = page.locator('input[type="file"]');
    this.photoSaveButton = page.getByRole('button', { name: 'Save' });
    this.photoFileError = page.locator('.oxd-input-field-error-message');

    this.formLoader = page.locator('.oxd-form-loader');
    this.successToast = page
      .locator('.oxd-toast--success')
      .or(page.locator('#oxd-toaster_1').filter({ hasText: /Success/i }));
  }

  async gotoPersonalDetails(empNumber: number): Promise<void> {
    await this.page.goto(
      `/web/index.php/pim/viewPersonalDetails/empNumber/${empNumber}`,
    );
    await this.waitForPersonalDetailsReady();
  }

  async waitForPersonalDetailsReady(): Promise<void> {
    await this.personalDetailsHeading.waitFor({ state: 'visible' });
    await this.formLoader.waitFor({ state: 'hidden' }).catch(() => {});
  }

  async clearAndFillInput(locator: Locator, value: string): Promise<void> {
    await this.formLoader.waitFor({ state: 'hidden' }).catch(() => {});
    await locator.click();
    await locator.press('ControlOrMeta+A');
    await locator.press('Backspace');
    if (value.length > 0) {
      await locator.fill(value);
    }
  }

  async updateFirstName(firstName: string): Promise<void> {
    await this.clearAndFillInput(this.firstNameInput, firstName);
    await this.personalDetailsSaveButton.click();
  }

  async updateMiddleName(middleName: string): Promise<void> {
    await this.clearAndFillInput(this.middleNameInput, middleName);
    await this.personalDetailsSaveButton.click();
  }

  async updateLastName(lastName: string): Promise<void> {
    await this.clearAndFillInput(this.lastNameInput, lastName);
    await this.personalDetailsSaveButton.click();
  }

  async updateEmployeeId(employeeId: string): Promise<void> {
    await this.clearAndFillInput(this.employeeIdInput, employeeId);
    await this.personalDetailsSaveButton.click();
  }

  async openChangeProfilePicture(): Promise<void> {
    await this.profileAvatarWrapper.click();
    await this.changeProfilePictureHeading.waitFor({ state: 'visible' });
    await this.formLoader.waitFor({ state: 'hidden' }).catch(() => {});
  }

  async selectNewProfileFile(filePath: string): Promise<void> {
    await this.photoFileInput.setInputFiles(filePath);
  }

  async saveNewProfilePhoto(): Promise<void> {
    await this.photoSaveButton.click();
  }
}
