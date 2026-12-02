import { randomUUID } from 'crypto';
import path from 'path';

export interface EmployeeSeed {
  empNumber?: number;
  firstName: string;
  middleName: string;
  lastName: string;
  employeeId: string;
}

export const UPLOAD_ASSETS = {
  validAvatarPng: path.resolve(__dirname, './assets/test_upload.png'),
  invalidDocumentDocx: path.resolve(__dirname, './assets/test_doc.docx'),
} as const;

/**
 * Generates an alphanumeric/numeric unique Employee ID (default 8 chars, <= 10 char limit in OrangeHRM).
 */
export function generateUniqueEmployeeId(length = 8): string {
  const digits = `${Date.now()}${Math.floor(1000 + Math.random() * 9000)}`;
  const raw = digits.slice(-Math.max(4, Math.min(length, 15)));
  return raw.padStart(length, '9').slice(0, length);
}

/**
 * Generates a unique employee record per invocation so parallel/repeated runs never collide.
 */
export function buildUniqueEmployee(
  overrides: Partial<EmployeeSeed> = {},
): EmployeeSeed {
  const shortTag = randomUUID().replace(/-/g, '').slice(0, 6).toUpperCase();

  return {
    firstName: `Rafki${shortTag.slice(0, 3)}`,
    middleName: `Mustafa${shortTag.slice(3, 6)}`,
    lastName: `Kafi${shortTag}`,
    employeeId: generateUniqueEmployeeId(8),
    ...overrides,
  };
}
