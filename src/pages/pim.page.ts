import { expect, type Locator, type Page } from '@playwright/test';

export type Employee = {
  firstName: string;
  middleName: string;
  lastName: string;
};

export class PimPage {
  constructor(private readonly page: Page) {}

  async createEmployee(employee: Employee): Promise<string> {
    await this.page.goto('/web/index.php/pim/addEmployee');
    await this.page.locator('input[name="firstName"]').fill(employee.firstName);
    await this.page.locator('input[name="middleName"]').fill(employee.middleName);
    await this.page.locator('input[name="lastName"]').fill(employee.lastName);
    await this.page.getByRole('button', { name: 'Save' }).click();
    await expect(this.page.getByRole('heading', { name: 'Personal Details' })).toBeVisible();
    await expect(this.page.locator('input[name="firstName"]')).toHaveValue(employee.firstName);
    return this.page.locator('.oxd-input-group').filter({ hasText: 'Employee Id' }).locator('input').inputValue();
  }

  async updateEmployee(employeeId: string, updatedFirstName: string): Promise<void> {
    await this.openEmployeeList();
    await this.searchEmployeeId(employeeId);
    const row = this.employeeRow(employeeId);
    await expect(row).toBeVisible();
    await row.getByRole('button').first().click();
    await expect(this.page.getByRole('heading', { name: 'Personal Details' })).toBeVisible();
    const firstNameField = this.page.locator('input[name="firstName"]');
    await firstNameField.click();
    await firstNameField.press('Control+A');
    await firstNameField.pressSequentially(updatedFirstName, { delay: 80 });
    await firstNameField.press('Tab');
    await expect(firstNameField).toHaveValue(updatedFirstName);
    const updateResponse = this.page.waitForResponse((response) =>
      response.url().includes('/api/v2/pim/employees/')
      && ['PUT', 'PATCH'].includes(response.request().method()),
    );
    await this.page.locator('form').filter({ has: firstNameField }).getByRole('button', { name: 'Save' }).click();
    const response = await updateResponse;
    expect(response.ok()).toBeTruthy();
    const responseBody: { data?: { firstName?: string } } = await response.json();
    expect(responseBody.data?.firstName).toBe(updatedFirstName);
    await expect(this.page.getByText('Successfully Updated', { exact: false })).toBeVisible();
    await this.page.reload();
    await expect(this.page.getByRole('heading', { name: 'Personal Details' })).toBeVisible();
    await expect(firstNameField).toHaveValue(updatedFirstName);
  }

  async deleteEmployee(employeeId: string): Promise<void> {
    await this.openEmployeeList();
    await this.searchEmployeeId(employeeId);
    const row = this.employeeRow(employeeId);
    await expect(row).toBeVisible();
    await this.removeEmployee(row);
    await this.searchEmployeeId(employeeId);
    await expect(this.employeeRow(employeeId)).toHaveCount(0);
  }

  async deleteEmployeeIfPresent(employeeId: string): Promise<void> {
    await this.openEmployeeList();
    await this.searchEmployeeId(employeeId);
    const row = this.employeeRow(employeeId);
    const noRecords = this.noRecordsMessage();
    await expect(row.or(noRecords)).toBeVisible();
    if (!(await row.isVisible())) {
      return;
    }
    await this.removeEmployee(row);
    await this.searchEmployeeId(employeeId);
    await expect(this.employeeRow(employeeId)).toHaveCount(0);
  }

  private async removeEmployee(row: Locator): Promise<void> {
    await row.getByRole('button').last().click();
    await this.confirmDeletion();
  }

  private async openEmployeeList(): Promise<void> {
    const employeeListResponse = this.page.waitForResponse((response) => {
      const requestUrl = new URL(response.url());
      return requestUrl.pathname.endsWith('/api/v2/pim/employees')
        && !requestUrl.searchParams.has('employeeId');
    });
    await this.page.goto('/web/index.php/pim/viewEmployeeList');
    await expect(this.page.getByRole('heading', { name: 'Employee Information' })).toBeVisible();
    const response = await employeeListResponse;
    expect(response.ok()).toBeTruthy();
    await expect(this.page.getByText(/\(\d+\) Records Found/)).toBeVisible();
    const filterArea = this.page.locator('.oxd-table-filter-area');
    if (!(await filterArea.isVisible())) {
      await this.page.locator('.oxd-table-filter-header-options button').last().click();
      await expect(filterArea).toBeVisible();
    }
  }

  private async searchEmployeeId(employeeId: string): Promise<void> {
    await this.page.locator('.oxd-input-group').filter({ hasText: 'Employee Id' }).locator('input').fill(employeeId);
    const employeeResponse = this.page.waitForResponse((response) => {
      const requestUrl = new URL(response.url());
      return requestUrl.pathname.endsWith('/api/v2/pim/employees')
        && requestUrl.searchParams.get('employeeId') === employeeId;
    });
    await this.page.getByRole('button', { name: 'Search' }).click();
    const response = await employeeResponse;
    expect(response.ok()).toBeTruthy();
    await expect(
      this.employeeRow(employeeId).or(this.noRecordsMessage()),
    ).toBeVisible();
  }

  private noRecordsMessage(): Locator {
    return this.page.locator('span.oxd-text--span').filter({ hasText: 'No Records Found' });
  }

  private employeeRow(employeeId: string): Locator {
    return this.page.locator('.oxd-table-row').filter({ hasText: employeeId });
  }

  private async confirmDeletion(): Promise<void> {
    await expect(this.page.getByText('Are you Sure?', { exact: true })).toBeVisible();
    await this.page.getByRole('button', { name: 'Yes, Delete' }).click();
    await expect(this.page.getByText('Successfully Deleted', { exact: false })).toBeVisible();
  }
}
