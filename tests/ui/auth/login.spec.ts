import { test, expect } from '../../../fixtures/base.fixture';
import { envConfig } from '../../../config/env.config';

test.describe('TC - LW 002: Login Website Journey', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
    await expect(loginPage.loginHeading).toBeVisible();
  });

  test(
    'TC 001 - Should log in successfully with valid Admin credentials @smoke',
    async ({ loginPage, dashboardPage, page }) => {
      await loginPage.login(envConfig.testUser, envConfig.testPassword);

      await expect(page).toHaveURL(/\/dashboard\/index/);
      await expect(dashboardPage.headerTitle).toHaveText('Dashboard');
    },
  );

  test(
    'TC 002 - Should reject login and display alert when username is invalid',
    async ({ loginPage, page }) => {
      await loginPage.login('adm_invalid', envConfig.testPassword);

      await expect(page).toHaveURL(/\/auth\/login/);
      await expect(loginPage.invalidCredentialsAlert).toBeVisible();
      await expect(loginPage.invalidCredentialsAlert).toContainText(
        'Invalid credentials',
      );
    },
  );

  test(
    'TC 003 - Should reject login and display alert when password is invalid',
    async ({ loginPage, page }) => {
      await loginPage.login(envConfig.testUser, 'wrong_password_123');

      await expect(page).toHaveURL(/\/auth\/login/);
      await expect(loginPage.invalidCredentialsAlert).toBeVisible();
      await expect(loginPage.invalidCredentialsAlert).toContainText(
        'Invalid credentials',
      );
    },
  );

  test(
    'TC 004 - Should display Required validation error when username is empty',
    async ({ loginPage, page }) => {
      await loginPage.login('', envConfig.testPassword);

      await expect(page).toHaveURL(/\/auth\/login/);
      await expect(loginPage.usernameRequiredError).toHaveText('Required');
    },
  );

  test(
    'TC 005 - Should display Required validation error when password is empty',
    async ({ loginPage, page }) => {
      await loginPage.login(envConfig.testUser, '');

      await expect(page).toHaveURL(/\/auth\/login/);
      await expect(loginPage.passwordRequiredError).toHaveText('Required');
    },
  );

  test(
    'TC 006 - Should display Required validation errors when both username and password are empty',
    async ({ loginPage, page }) => {
      await loginPage.login('', '');

      await expect(page).toHaveURL(/\/auth\/login/);
      await expect(loginPage.usernameRequiredError).toHaveText('Required');
      await expect(loginPage.passwordRequiredError).toHaveText('Required');
    },
  );

  test(
    'TC 007 - Should remain on Login page when Login button is not clicked',
    async ({ loginPage, dashboardPage, page }) => {
      await loginPage.fillCredentials('', '');

      await expect(page).toHaveURL(/\/auth\/login/);
      await expect(loginPage.loginHeading).toBeVisible();
      await expect(dashboardPage.headerTitle).toHaveCount(0);
    },
  );
});
