import { test, expect } from '../../../fixtures/base.fixture';

test.describe('TC - LP 003: Forgot Password Journey', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
    await expect(loginPage.loginHeading).toBeVisible();
  });

  test(
    'TC 001 - Klik Forgot your password dan kirim permintaan reset password @smoke',
    async ({ loginPage, forgotPasswordPage, page }) => {
      await loginPage.clickForgotPassword();

      await expect(page).toHaveURL(/\/auth\/requestPasswordResetCode/);
      await expect(forgotPasswordPage.resetPasswordHeading).toBeVisible();

      // Use dedicated reset username so it never disrupts shared Admin login rate-limits
      await forgotPasswordPage.submitReset('admin_reset_check');

      await expect(page).toHaveURL(/\/auth\/sendPasswordReset/);
      await expect(forgotPasswordPage.resetSuccessCardHeading).toBeVisible();
    },
  );

  test(
    'TC 002 - Tombol Cancel pada lupa password mengembalikan ke halaman Login',
    async ({ loginPage, forgotPasswordPage, page }) => {
      await loginPage.clickForgotPassword();

      await expect(page).toHaveURL(/\/auth\/requestPasswordResetCode/);
      await expect(forgotPasswordPage.resetPasswordHeading).toBeVisible();

      await forgotPasswordPage.fillUsername('admin');
      await forgotPasswordPage.cancel();

      await expect(page).toHaveURL(/\/auth\/login/);
      await expect(loginPage.loginHeading).toBeVisible();
    },
  );
});
