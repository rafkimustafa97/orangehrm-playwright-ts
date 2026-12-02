import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../.env'), quiet: true });

export type EnvironmentName = 'local' | 'dev' | 'staging' | 'prod';

export interface EnvironmentConfig {
  env: EnvironmentName;
  baseUrl: string;
  apiBaseUrl: string;
  testUser: string;
  testPassword: string;
  storageStatePath: string;
}

const DEFAULT_ENV_URLS: Record<
  EnvironmentName,
  { baseUrl: string; apiBaseUrl: string }
> = {
  local: {
    baseUrl: 'http://localhost:8080',
    apiBaseUrl: 'http://localhost:8080',
  },
  dev: {
    baseUrl: 'https://opensource-demo.orangehrmlive.com',
    apiBaseUrl: 'https://opensource-demo.orangehrmlive.com',
  },
  staging: {
    baseUrl: 'https://opensource-demo.orangehrmlive.com',
    apiBaseUrl: 'https://opensource-demo.orangehrmlive.com',
  },
  prod: {
    baseUrl: 'https://opensource-demo.orangehrmlive.com',
    apiBaseUrl: 'https://opensource-demo.orangehrmlive.com',
  },
};

function resolveEnvironmentName(rawEnv?: string): EnvironmentName {
  const normalized = (rawEnv ?? 'staging').toLowerCase();
  if (
    normalized === 'local' ||
    normalized === 'dev' ||
    normalized === 'staging' ||
    normalized === 'prod'
  ) {
    return normalized;
  }
  return 'staging';
}

const activeEnv = resolveEnvironmentName(process.env.TEST_ENV);
const defaults = DEFAULT_ENV_URLS[activeEnv];

export const envConfig: EnvironmentConfig = {
  env: activeEnv,
  baseUrl: (process.env.BASE_URL ?? defaults.baseUrl).replace(/\/$/, ''),
  apiBaseUrl: (process.env.API_BASE_URL ?? defaults.apiBaseUrl).replace(/\/$/, ''),
  testUser: process.env.TEST_USER ?? 'Admin',
  testPassword: process.env.TEST_PASSWORD ?? 'admin123',
  storageStatePath: path.resolve(__dirname, '../playwright/.auth/admin.json'),
};
