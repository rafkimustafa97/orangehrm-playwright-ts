import { z } from 'zod';

export const PimEmployeeDataSchema = z.object({
  empNumber: z.number().int().positive(),
  firstName: z.string().min(1),
  middleName: z.string(),
  lastName: z.string().min(1),
  employeeId: z.string().nullable(),
  terminationId: z.number().nullable().optional(),
});

export const PimSingleEmployeeResponseSchema = z.object({
  data: PimEmployeeDataSchema,
  meta: z.array(z.unknown()).or(z.record(z.string(), z.unknown())).optional(),
  rels: z.array(z.unknown()).or(z.record(z.string(), z.unknown())).optional(),
});

export const PimEmployeeListResponseSchema = z.object({
  data: z.array(PimEmployeeDataSchema),
  meta: z
    .object({
      total: z.number().int().nonnegative(),
    })
    .passthrough()
    .optional(),
  rels: z.array(z.unknown()).or(z.record(z.string(), z.unknown())).optional(),
});

export const PimDeleteEmployeesResponseSchema = z.object({
  data: z.array(z.union([z.number(), z.string()])),
  meta: z.array(z.unknown()).or(z.record(z.string(), z.unknown())).optional(),
  rels: z.array(z.unknown()).or(z.record(z.string(), z.unknown())).optional(),
});

export interface CreatePimEmployeePayload {
  firstName: string;
  middleName: string;
  lastName: string;
  employeeId: string;
  empPicture?: string | null;
}

export type PimEmployeeData = z.infer<typeof PimEmployeeDataSchema>;
