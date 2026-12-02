import { type Locator, type Page } from '@playwright/test';

export class DashboardPage {
  readonly page: Page;
  readonly headerTitle: Locator;
  readonly pimMenuLink: Locator;
  readonly userDropdownTab: Locator;

  constructor(page: Page) {
    this.page = page;
    this.headerTitle = page.locator('.oxd-topbar-header-breadcrumb-module');
    this.pimMenuLink = page.getByRole('link', { name: 'PIM' });
    this.userDropdownTab = page.locator('.oxd-userdropdown-tab');
  }

  async openPimModule(): Promise<void> {
    await this.pimMenuLink.click();
  }
}
