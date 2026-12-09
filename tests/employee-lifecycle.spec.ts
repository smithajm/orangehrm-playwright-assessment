import { expect, test } from '@playwright/test';
import { randomUUID } from 'node:crypto';
import { AdminPage } from '../src/pages/admin.page.js';
import { LoginPage } from '../src/pages/login.page.js';
import { PimPage } from '../src/pages/pim.page.js';

test('@smoke @lifecycle completes employee create, role validation, update, and deletion', async ({
  page,
  browser,
}) => {
  const suffix = randomUUID().slice(0, 8);
  const employee = {
    firstName: 'QA',
    middleName: 'Lifecycle',
    lastName: suffix,
  };
  const updatedFirstName = 'UpdatedQA';
  const updatedFullName = `${updatedFirstName} ${employee.middleName} ${employee.lastName}`;
  const updatedEmployeeDisplayName = `${updatedFirstName} ${employee.lastName}`;
  const username = `qa_${suffix}`;
  const userPassword = `Qa@${suffix}aA1`;
  const login = new LoginPage(page);
  const pim = new PimPage(page);
  const admin = new AdminPage(page);
  let employeeCreated = false;
  let employeeId = '';
  let userCreated = false;

  await test.step('1. Authenticate as an administrator', async () => {
    await login.open();
    await login.login();
    await expect(page.getByRole('link', { name: 'Admin' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'PIM' })).toBeVisible();
  });

  try {
    await test.step('2. Create a new employee', async () => {
      employeeId = await pim.createEmployee(employee);
      employeeCreated = true;
    });

    await test.step('3. Update the employee profile', async () => {
      await pim.updateEmployee(employeeId, updatedFirstName);
      await expect(page.locator('input[name="firstName"]')).toHaveValue(updatedFirstName);
    });

    await test.step('4. Assign and verify the ESS user role', async () => {
      await admin.createEssUser(updatedFullName, updatedEmployeeDisplayName, username, userPassword);
      userCreated = true;
    });

    await test.step('5. Validate ESS access restrictions', async () => {
      const essContext = await browser.newContext();
      try {
        const essPage = await essContext.newPage();
        const essLogin = new LoginPage(essPage);
        await essLogin.open();
        await essLogin.login(username, userPassword);
        await expect(essPage.getByRole('link', { name: 'My Info' })).toBeVisible();
        await expect(essPage.getByRole('link', { name: 'Admin' })).toHaveCount(0);
        await expect(essPage.getByRole('link', { name: 'PIM' })).toHaveCount(0);
      } finally {
        await essContext.close();
      }
    });

    await test.step('6. Delete the employee and associated test user', async () => {
      await pim.deleteEmployee(employeeId);
      employeeCreated = false;
      await admin.deleteUserIfPresent(username);
      userCreated = false;
    });
  } finally {
    if (userCreated) {
      await admin.deleteUserIfPresent(username);
    }
    if (employeeCreated) {
      await pim.deleteEmployeeIfPresent(employeeId);
    }
  }
});
