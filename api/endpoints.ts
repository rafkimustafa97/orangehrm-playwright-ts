export const API_ENDPOINTS = {
  pim: {
    employees: '/web/index.php/api/v2/pim/employees',
    employeeByNumber: (empNumber: number) =>
      `/web/index.php/api/v2/pim/employees/${empNumber}`,
  },
  pages: {
    dashboard: '/web/index.php/dashboard/index',
  },
} as const;
