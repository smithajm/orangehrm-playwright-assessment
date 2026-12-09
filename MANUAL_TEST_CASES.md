# Manual Test Cases

## ORH-LC-001 — Complete employee lifecycle and ESS role validation

**Objective:** Verify administrator authentication, employee creation and update, ESS role assignment and access restrictions, and employee deletion.

**Priority:** High  
**Type:** End-to-end / role-based access  
**Environment:** OrangeHRM Open Source demo, or another configured test instance

### Preconditions

- The OrangeHRM instance is reachable.
- An administrator account is available. Use the credentials configured in `.env`.
- The tester can open a separate private/incognito browser window for the ESS login check.
- Do not run this scenario concurrently against a shared demo account.

### Test data

Use unique values for each run to avoid collisions.

| Field | Example |
|---|---|
| First name | `QA` |
| Middle name | `Lifecycle` |
| Last name | A unique suffix, such as a date/time or short UUID |
| Updated first name | `UpdatedQA` |
| ESS username | A unique username, such as `qa_<suffix>` |
| ESS password | A test-only password meeting the environment's password policy |

### Steps and expected results

| Step | Action | Expected result |
|---:|---|---|
| 1 | Open the OrangeHRM login page. Enter the configured administrator username and password, then select **Login**. | The Dashboard opens. The **Admin** and **PIM** modules are available. |
| 2 | Open **PIM** > **Add Employee**. Enter the test first, middle, and last names, then select **Save**. | The employee is created. The Personal Details page displays the entered details and an Employee ID. Record the ID for later steps. |
| 3 | Open **PIM** > **Employee List**. Search using the recorded Employee ID and select **Search**. | Exactly the newly created employee is returned. |
| 4 | Select the employee's **Edit** action. Change the first name to `UpdatedQA`, then select **Save**. Reload the details page. | A successful update is reported, and the updated first name remains displayed after reload. |
| 5 | Open **Admin** > **User Management** > **Add**. Choose **ESS** for User Role, select the updated employee in Employee Name, set Status to **Enabled**, and enter a unique username and test-only password. Select **Save**. | The user is created and appears in the System Users results. |
| 6 | Search for the new username in System Users. Review its row. | The row shows the expected username, linked employee, **ESS** user role, and **Enabled** status. |
| 7 | In a separate private/incognito window, sign in using the new ESS username and password. | The ESS user signs in successfully and can access **My Info**. **Admin** and **PIM** are not available in the navigation. |
| 8 | While signed in as ESS, navigate directly to `/web/index.php/admin/viewAdminModule`. | The ESS user cannot access Admin user management; the application redirects or denies access. |
| 9 | Return to the administrator session. In **PIM** > **Employee List**, search for the employee by Employee ID. Select the employee's **Delete** action and confirm. | A successful deletion message appears. Searching again by Employee ID returns no employee. |
| 10 | In **Admin** > **User Management**, search for the ESS username. If it still exists, delete it and confirm. | The temporary ESS account is removed. If deleting the employee already removed its account, no matching user is present. |

### Pass criteria

All expected results above are met. The test employee and temporary ESS account are removed at the end of the run.
