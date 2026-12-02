import { test as base, expect } from '@playwright/test';
import { LoginPage } from '../pages/login.page';
import { ForgotPasswordPage } from '../pages/forgot-password.page';
import { DashboardPage } from '../pages/dashboard.page';
import { attachStaticAssetCache } from './static-cache.helper';

type CleanupTask = () => Promise<void> | void;

export type BaseFixtures = {
  testSessionHook: void;
  registerCleanup: (task: CleanupTask) => void;
  loginPage: LoginPage;
  forgotPasswordPage: ForgotPasswordPage;
  dashboardPage: DashboardPage;
};

export const test = base.extend<BaseFixtures>({
  testSessionHook: [
    async ({ context }, use) => {
      // Automatic Setup: Ensure clean browser cookies & attach worker static bundle cache
      await context.clearCookies();
      await attachStaticAssetCache(context);

      await use();

      // Automatic Teardown: Clear cookies, permissions, and browser storage after test finishes
      await context.clearCookies();
      await context.clearPermissions();
      for (const page of context.pages()) {
        if (!page.isClosed()) {
          await page
            .evaluate(() => {
              window.localStorage.clear();
              window.sessionStorage.clear();
            })
            .catch(() => {
              // Ignore cross-origin or blank page storage errors during teardown
            });
        }
      }
    },
    { auto: true },
  ],

  registerCleanup: async ({}, use) => {
    const cleanupTasks: CleanupTask[] = [];

    await use((task: CleanupTask) => {
      cleanupTasks.push(task);
    });

    // Execute registered data/state cleanup tasks in LIFO order
    while (cleanupTasks.length > 0) {
      const cleanup = cleanupTasks.pop();
      if (cleanup) {
        await cleanup();
      }
    }
  },

  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },

  forgotPasswordPage: async ({ page }, use) => {
    await use(new ForgotPasswordPage(page));
  },

  dashboardPage: async ({ page }, use) => {
    await use(new DashboardPage(page));
  },
});

export { expect };
