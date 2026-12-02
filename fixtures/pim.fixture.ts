import { test as base, expect } from '@playwright/test';
import { DashboardPage } from '../pages/dashboard.page';
import { PimListPage } from '../pages/pim/pim-list.page';
import { PimAddPage } from '../pages/pim/pim-add.page';
import { PimEditPage } from '../pages/pim/pim-edit.page';
import { PimApiClient } from '../api/clients/pim.client';
import { attachStaticAssetCache } from './static-cache.helper';
import {
  buildUniqueEmployee,
  type EmployeeSeed,
} from '../data/employee.factory';

interface CleanupTarget {
  empNumber?: number;
  employeeId?: string;
}

export type PimFixtures = {
  staticAssetCacheHook: void;
  dashboardPage: DashboardPage;
  pimListPage: PimListPage;
  pimAddPage: PimAddPage;
  pimEditPage: PimEditPage;
  pimApiClient: PimApiClient;
  trackEmployeeForCleanup: (target: CleanupTarget) => void;
  seedEmployee: (overrides?: Partial<EmployeeSeed>) => Promise<EmployeeSeed>;
};

export const test = base.extend<PimFixtures>({
  staticAssetCacheHook: [
    async ({ context }, use) => {
      await attachStaticAssetCache(context);
      await use();
    },
    { auto: true },
  ],

  dashboardPage: async ({ page }, use) => {
    await use(new DashboardPage(page));
  },

  pimListPage: async ({ page }, use) => {
    await use(new PimListPage(page));
  },

  pimAddPage: async ({ page }, use) => {
    await use(new PimAddPage(page));
  },

  pimEditPage: async ({ page }, use) => {
    await use(new PimEditPage(page));
  },

  pimApiClient: async ({ context }, use) => {
    const client = new PimApiClient(context.request);
    await use(client);
  },

  trackEmployeeForCleanup: async ({ pimApiClient }, use) => {
    const targets: CleanupTarget[] = [];

    await use((target: CleanupTarget) => {
      targets.push(target);
    });

    // Automatic Teardown: Resolve empNumbers and batch-delete test records cleanly
    const empNumbersToDelete = new Set<number>();

    for (const target of targets) {
      if (target.empNumber) {
        empNumbersToDelete.add(target.empNumber);
      } else if (target.employeeId) {
        const found = await pimApiClient
          .findEmpNumberByEmployeeId(target.employeeId)
          .catch(() => undefined);
        if (found) {
          empNumbersToDelete.add(found);
        }
      }
    }

    if (empNumbersToDelete.size > 0) {
      await pimApiClient
        .deleteEmployees([...empNumbersToDelete])
        .catch(() => {});
    }
  },

  seedEmployee: async (
    { pimApiClient, pimAddPage, trackEmployeeForCleanup },
    use,
  ) => {
    const seeder = async (
      overrides: Partial<EmployeeSeed> = {},
    ): Promise<EmployeeSeed> => {
      const employee = buildUniqueEmployee(overrides);

      // Primary Strategy: Fast CSRF/Session-aware Internal REST API Seeding
      const apiResp = await pimApiClient
        .createEmployee({
          firstName: employee.firstName,
          middleName: employee.middleName,
          lastName: employee.lastName,
          employeeId: employee.employeeId,
        })
        .catch(() => null);

      if (apiResp && apiResp.ok()) {
        const body = (await apiResp.json()) as {
          data?: { empNumber?: number };
        };
        const empNumber = body.data?.empNumber;
        employee.empNumber = empNumber;
        trackEmployeeForCleanup({
          empNumber,
          employeeId: employee.employeeId,
        });
        return employee;
      }

      // Fallback Strategy: UI Seeding via PimAddPage if OrangeHRM internal API restricts POST
      const fallbackEmpNumber = await pimAddPage.createEmployeeFast({
        firstName: employee.firstName,
        middleName: employee.middleName,
        lastName: employee.lastName,
        employeeId: employee.employeeId,
      });
      employee.empNumber = fallbackEmpNumber;
      trackEmployeeForCleanup({
        empNumber: fallbackEmpNumber,
        employeeId: employee.employeeId,
      });
      return employee;
    };

    await use(seeder);
  },
});

export { expect };
