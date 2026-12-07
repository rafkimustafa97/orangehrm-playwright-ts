import { type Locator, type Page } from '@playwright/test';

export class ForgotPasswordPage {
  readonly page: Page;
  readonly resetPasswordHeading: Locator;
  readonly usernameInput: Locator;
  readonly resetPasswordButton: Locator;
  readonly cancelButton: Locator;
  readonly resetSuccessCardHeading: Locator;
  readonly resetNotSentHeading: Locator;

  constructor(page: Page) {
    this.page = page;
    this.resetPasswordHeading = page.getByRole('heading', {
      name: 'Reset Password',
    });
    this.usernameInput = page.locator('input[name="username"]');
    this.resetPasswordButton = page.getByRole('button', {
      name: 'Reset Password',
    });
    this.cancelButton = page.getByRole('button', { name: 'Cancel' });
    this.resetSuccessCardHeading = page.getByRole('heading', {
      name: /Reset Password link sent successfully/i,
    });
    this.resetNotSentHeading = page.getByRole('heading', {
      name: /Reset password link was not sent/i,
    });
  }

  async goto(): Promise<void> {
    await this.page.goto('/web/index.php/auth/requestPasswordResetCode');
  }

  async fillUsername(username: string): Promise<void> {
    await this.usernameInput.fill(username);
  }

  async submitReset(username: string): Promise<void> {
    await this.fillUsername(username);
    await this.resetPasswordButton.click();
  }

  async cancel(): Promise<void> {
    await this.cancelButton.click();
  }
}
