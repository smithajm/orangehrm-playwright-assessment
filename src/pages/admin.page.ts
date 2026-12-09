import { expect, type Locator, type Page } from '@playwright/test';

export class AdminPage {
  constructor(private readonly page: Page) {}

  async createEssUser(
    employeeAutocompleteName: string,
    employeeDisplayName: string,
    username: string,
    password: string,
  ): Promise<void> {
    await this.page.goto('/web/index.php/admin/viewAdminModule');
    await expect(this.page.getByRole('heading', { name: 'System Users' })).toBeVisible();
    await this.page.getByRole('button', { name: 'Add' }).click();
    await expect(this.page.getByRole('heading', { name: 'Add User' })).toBeVisible();

    await this.selectField('User Role', 'ESS');
    const employeeField = this.field('Employee Name').getByPlaceholder('Type for hints...');
    await employeeField.fill(employeeAutocompleteName);
    await this.page.getByText(employeeAutocompleteName, { exact: true }).last().click();
    await this.selectField('Status', 'Enabled');
    await this.field('Username').locator('input').fill(username);
    await this.field('Password').locator('input').fill(password);
    await this.field('Confirm Password').locator('input').fill(password);
    await this.page.getByRole('button', { name: 'Save' }).click();
    await expect(this.page.getByRole('heading', { name: 'System Users' })).toBeVisible();
    await this.searchUser(username);

    const userRow = this.userRow(username);
    await expect(userRow).toBeVisible();
    await expect(userRow).toContainText('ESS');
    await expect(userRow).toContainText(employeeDisplayName);
  }

  async deleteUser(username: string): Promise<void> {
    await this.page.goto('/web/index.php/admin/viewAdminModule');
    await this.searchUser(username);
    const row = this.userRow(username);
    await expect(row).toBeVisible();
    await this.removeUser(row);
    await this.searchUser(username);
    await expect(this.userRow(username)).toHaveCount(0);
  }

  async deleteUserIfPresent(username: string): Promise<void> {
    await this.page.goto('/web/index.php/admin/viewAdminModule');
    await this.searchUser(username);
    const row = this.userRow(username);
    const noRecords = this.page.locator('span.oxd-text--span').filter({ hasText: 'No Records Found' });
    await expect(row.or(noRecords)).toBeVisible();
    if (!(await row.isVisible())) {
      return;
    }
    await this.removeUser(row);
    await this.searchUser(username);
    await expect(this.userRow(username)).toHaveCount(0);
  }

  private async removeUser(row: Locator): Promise<void> {
    await row.locator('button:has(.bi-trash)').click();
    await expect(this.page.getByText('Are you Sure?', { exact: true })).toBeVisible();
    await this.page.getByRole('button', { name: 'Yes, Delete' }).click();
    await expect(this.page.getByText('Successfully Deleted', { exact: false })).toBeVisible();
  }

  private field(label: string): Locator {
    return this.page.locator('.oxd-input-group').filter({ hasText: label }).first();
  }

  private async selectField(label: string, option: string): Promise<void> {
    await this.field(label).locator('.oxd-select-text').click();
    await this.page.getByRole('option', { name: option, exact: true }).click();
  }

  private async searchUser(username: string): Promise<void> {
    const usernameField = this.field('Username').locator('input');
    await usernameField.fill(username);
    await this.page.getByRole('button', { name: 'Search' }).click();
  }

  private userRow(username: string): Locator {
    return this.page.locator('.oxd-table-row').filter({ hasText: username });
  }
}
