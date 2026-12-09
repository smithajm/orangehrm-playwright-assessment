import 'dotenv/config';

const environments = {
  demo: 'https://opensource-demo.orangehrmlive.com',
} as const;

export type TestEnvironment = keyof typeof environments;

function getTestEnvironment(): TestEnvironment {
  const value = process.env.TEST_ENV ?? 'demo';
  if (!Object.prototype.hasOwnProperty.call(environments, value)) {
    throw new Error(`Unsupported TEST_ENV "${value}". Expected: ${Object.keys(environments).join(', ')}`);
  }
  return value as TestEnvironment;
}

const testEnvironment = getTestEnvironment();

export const environment = {
  name: testEnvironment,
  baseUrl: process.env.BASE_URL ?? environments[testEnvironment],
  username: process.env.ORANGEHRM_USERNAME ?? 'Admin',
  password: process.env.ORANGEHRM_PASSWORD ?? 'admin123',
};
