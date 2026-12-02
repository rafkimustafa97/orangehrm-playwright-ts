import { test, expect } from '../../../fixtures/base.fixture';
import { envConfig } from '../../../config/env.config';

test.describe('TC - OW 001: Open Website Journey', () => {
  test(
    'TC 001 - Link website benar menampilkan halaman Login OrangeHRM @smoke',
    async ({ loginPage, page }) => {
      await loginPage.gotoRoot();

      await expect(page).toHaveURL(/\/web\/index\.php\/auth\/login/);
      await expect(loginPage.loginHeading).toBeVisible();
      await expect(loginPage.usernameInput).toBeVisible();
      await expect(loginPage.passwordInput).toBeVisible();
    },
  );

  test(
    'TC 002 - Link website salah tidak menampilkan halaman Login OrangeHRM',
    async ({ loginPage, page }) => {
      await loginPage.gotoExternalUrl('https://example.com');

      await expect(page).not.toHaveURL(new RegExp(envConfig.baseUrl));
      await expect(loginPage.loginHeading).toHaveCount(0);
    },
  );
});
