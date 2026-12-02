import { test, expect } from '../../../fixtures/base.fixture';
import { envConfig } from '../../../config/env.config';

test.describe('TC - LW 002: Login Website Journey', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
    await expect(loginPage.loginHeading).toBeVisible();
  });

  test(
    'TC 001 - Login berhasil dengan kredensial valid @smoke',
    async ({ loginPage, dashboardPage, page }) => {
      await loginPage.login(envConfig.testUser, envConfig.testPassword);

      await expect(page).toHaveURL(/\/dashboard\/index/);
      await expect(dashboardPage.headerTitle).toHaveText('Dashboard');
    },
  );

  test(
    'TC 002 - Login gagal ketika username salah',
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
    'TC 003 - Login gagal ketika password salah',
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
    'TC 004 - Validasi muncul ketika username kosong',
    async ({ loginPage, page }) => {
      await loginPage.login('', envConfig.testPassword);

      await expect(page).toHaveURL(/\/auth\/login/);
      await expect(loginPage.usernameRequiredError).toHaveText('Required');
    },
  );

  test(
    'TC 005 - Validasi muncul ketika password kosong',
    async ({ loginPage, page }) => {
      await loginPage.login(envConfig.testUser, '');

      await expect(page).toHaveURL(/\/auth\/login/);
      await expect(loginPage.passwordRequiredError).toHaveText('Required');
    },
  );

  test(
    'TC 006 - Validasi muncul ketika username dan password kosong',
    async ({ loginPage, page }) => {
      await loginPage.login('', '');

      await expect(page).toHaveURL(/\/auth\/login/);
      await expect(loginPage.usernameRequiredError).toHaveText('Required');
      await expect(loginPage.passwordRequiredError).toHaveText('Required');
    },
  );

  test(
    'TC 007 - Tetap di halaman login ketika tidak klik tombol login',
    async ({ loginPage, dashboardPage, page }) => {
      await loginPage.fillCredentials('', '');

      await expect(page).toHaveURL(/\/auth\/login/);
      await expect(loginPage.loginHeading).toBeVisible();
      await expect(dashboardPage.headerTitle).toHaveCount(0);
    },
  );
});
