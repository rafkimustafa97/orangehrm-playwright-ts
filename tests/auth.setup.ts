import { test as setup, expect } from '../fixtures/base.fixture';
import { envConfig } from '../config/env.config';
import fs from 'fs';
import path from 'path';

setup(
  'Should authenticate OrangeHRM Admin and persist storageState',
  async ({ loginPage, dashboardPage, page }) => {
    fs.mkdirSync(path.dirname(envConfig.storageStatePath), { recursive: true });

    await loginPage.goto();
    await expect(loginPage.loginHeading).toBeVisible();

    await loginPage.login(envConfig.testUser, envConfig.testPassword);

    await expect(page).toHaveURL(/\/dashboard\/index/);
    await expect(dashboardPage.headerTitle).toHaveText('Dashboard');

    await page.context().storageState({ path: envConfig.storageStatePath });
  },
);
