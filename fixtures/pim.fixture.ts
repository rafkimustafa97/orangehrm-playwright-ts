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

  trackEmployeeForCleanup: async ({ pimApiClient }, use, testInfo) => {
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
        try {
          const found = await pimApiClient.findEmpNumberByEmployeeId(
            target.employeeId,
          );
          if (found) {
            empNumbersToDelete.add(found);
          }
        } catch (err) {
          const msg = `Failed to look up employeeId "${target.employeeId}" during teardown: ${err instanceof Error ? err.message : String(err)}`;
          console.warn(`[pim-teardown] ${msg}`);
          testInfo.annotations.push({
            type: 'teardown-warning',
            description: msg,
          });
        }
      }
    }

    if (empNumbersToDelete.size > 0) {
      const ids = [...empNumbersToDelete];
      try {
        const deleteResp = await pimApiClient.deleteEmployees(ids);
        // HTTP 404 means the test scenario itself already deleted the employee (idempotent clean state)
        if (!deleteResp.ok() && deleteResp.status() !== 404) {
          const msg = `DELETE /pim/employees returned HTTP ${deleteResp.status()} for empNumbers [${ids.join(', ')}]`;
          console.warn(`[pim-teardown] ${msg}`);
          testInfo.annotations.push({
            type: 'teardown-warning',
            description: msg,
          });
        }
      } catch (err) {
        const msg = `Exception while deleting empNumbers [${ids.join(', ')}]: ${err instanceof Error ? err.message : String(err)}`;
        console.warn(`[pim-teardown] ${msg}`);
        testInfo.annotations.push({
          type: 'teardown-warning',
          description: msg,
        });
      }
    }
  },

  seedEmployee: async (
    { pimApiClient, pimAddPage, trackEmployeeForCleanup },
    use,
    testInfo,
  ) => {
    const seeder = async (
      overrides: Partial<EmployeeSeed> = {},
    ): Promise<EmployeeSeed> => {
      const employee = buildUniqueEmployee(overrides);

      // Primary Strategy: Fast CSRF/Session-aware Internal REST API Seeding
      let failureReason = 'unknown error';
      const apiResp = await pimApiClient
        .createEmployee({
          firstName: employee.firstName,
          middleName: employee.middleName,
          lastName: employee.lastName,
          employeeId: employee.employeeId,
        })
        .catch((err: unknown) => {
          failureReason = err instanceof Error ? err.message : String(err);
          return null;
        });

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

      if (apiResp) {
        failureReason = `HTTP ${apiResp.status()}`;
      }

      const fallbackNotice = `API seeding failed (${failureReason}) for employeeId "${employee.employeeId}"; falling back to UI PimAddPage.createEmployeeFast().`;
      console.warn(`[pim-seeder] ${fallbackNotice}`);
      testInfo.annotations.push({
        type: 'seed-fallback',
        description: fallbackNotice,
      });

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
