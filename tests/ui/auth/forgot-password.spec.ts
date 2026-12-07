import { test, expect } from '../../../fixtures/base.fixture';

test.describe('TC - LP 003: Forgot Password Journey', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
    await expect(loginPage.loginHeading).toBeVisible();
  });

  test(
    'TC 001 - Should submit password reset request and display confirmation message @smoke',
    async ({ loginPage, forgotPasswordPage, page }) => {
      await loginPage.clickForgotPassword();

      await expect(page).toHaveURL(/\/auth\/requestPasswordResetCode/);
      await expect(forgotPasswordPage.resetPasswordHeading).toBeVisible();

      // Use dedicated reset username so it never disrupts shared Admin login rate-limits
      await forgotPasswordPage.submitReset('admin_reset_check');

      await expect(page).toHaveURL(/\/auth\/sendPasswordReset/);
      await expect(
        forgotPasswordPage.resetSuccessCardHeading.or(
          forgotPasswordPage.resetNotSentHeading,
        ),
      ).toBeVisible();
      if (await forgotPasswordPage.resetNotSentHeading.isVisible()) {
        test.info().annotations.push({
          type: 'sut-application-error',
          description: 'Demo server returned "Reset password link was not sent"',
        });
        throw new Error(
          'SUT_APPLICATION_ERROR: demo server returned "Reset password link was not sent"',
        );
      }
      await expect(forgotPasswordPage.resetSuccessCardHeading).toBeVisible();
    },
  );

  test(
    'TC 002 - Should return to Login page when clicking Cancel on Reset Password form',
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
