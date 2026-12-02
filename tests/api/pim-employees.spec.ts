import { test, expect } from '../../fixtures/pim.fixture';
import { buildUniqueEmployee } from '../../data/employee.factory';
import {
  PimDeleteEmployeesResponseSchema,
  PimEmployeeListResponseSchema,
  PimSingleEmployeeResponseSchema,
} from '../../api/schemas/employee.schema';

test.describe('API - PIM 001: Internal PIM Employees REST Contract', () => {
  test(
    'API 001 - Should create, list, and delete an employee with valid status codes and Zod schemas @smoke',
    async ({ pimApiClient, trackEmployeeForCleanup }) => {
      const candidate = buildUniqueEmployee();

      // 1. Create employee via CSRF/session-aware PIM API client
      const createResp = await pimApiClient.createEmployee({
        firstName: candidate.firstName,
        middleName: candidate.middleName,
        lastName: candidate.lastName,
        employeeId: candidate.employeeId,
      });

      expect(createResp.status()).toBe(200);

      const createBody: unknown = await createResp.json();
      const parsedCreate = PimSingleEmployeeResponseSchema.safeParse(createBody);
      expect(
        parsedCreate.success,
        parsedCreate.success ? '' : JSON.stringify(parsedCreate.error.issues),
      ).toBe(true);

      if (!parsedCreate.success) {
        return;
      }

      const createdEmpNumber = parsedCreate.data.data.empNumber;
      trackEmployeeForCleanup({ empNumber: createdEmpNumber });

      expect(parsedCreate.data.data.firstName).toBe(candidate.firstName);
      expect(parsedCreate.data.data.middleName).toBe(candidate.middleName);
      expect(parsedCreate.data.data.lastName).toBe(candidate.lastName);
      expect(parsedCreate.data.data.employeeId).toBe(candidate.employeeId);

      // 2. Query employee list filtered by unique employeeId and validate Zod list contract
      const listResp = await pimApiClient.listEmployees({
        employeeId: candidate.employeeId,
      });
      expect(listResp.status()).toBe(200);

      const listBody: unknown = await listResp.json();
      const parsedList = PimEmployeeListResponseSchema.safeParse(listBody);
      expect(
        parsedList.success,
        parsedList.success ? '' : JSON.stringify(parsedList.error.issues),
      ).toBe(true);

      if (parsedList.success) {
        expect(
          parsedList.data.data.some(
            (emp) => emp.empNumber === createdEmpNumber,
          ),
        ).toBe(true);
      }

      // 3. Delete employee via API and validate delete contract
      const deleteResp = await pimApiClient.deleteEmployees([createdEmpNumber]);
      expect(deleteResp.status()).toBe(200);

      const deleteBody: unknown = await deleteResp.json();
      const parsedDelete =
        PimDeleteEmployeesResponseSchema.safeParse(deleteBody);
      expect(
        parsedDelete.success,
        parsedDelete.success ? '' : JSON.stringify(parsedDelete.error.issues),
      ).toBe(true);
    },
  );

  test(
    'API 002 - Should seed an isolated employee via fixture helper and resolve unique empNumber',
    async ({ seedEmployee, pimApiClient }) => {
      const seeded = await seedEmployee();

      expect(seeded.empNumber).toBeDefined();
      expect(seeded.employeeId.length).toBeLessThanOrEqual(10);

      const foundEmpNumber = await pimApiClient.findEmpNumberByEmployeeId(
        seeded.employeeId,
      );
      expect(foundEmpNumber).toBe(seeded.empNumber);
    },
  );
});
