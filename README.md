# OrangeHRM Playwright Assessment

TypeScript end-to-end automation for the OrangeHRM Open Source demo. It covers administrator authentication, employee creation and update, assigning and checking the ESS role, verifying ESS access restrictions, and deleting the test user and employee.

## Requirements

- Node.js 20 or newer
- npm
- Network access to the configured OrangeHRM instance

## Setup

```powershell
npm install
npx playwright install chromium
Copy-Item .env.example .env
```

The demo credentials are provided by OrangeHRM and are defaults in the project. Set `BASE_URL`, `ORANGEHRM_USERNAME`, and `ORANGEHRM_PASSWORD` in `.env` to target another compatible environment. `TEST_ENV` currently supports `demo`; unsupported names fail explicitly. Never commit `.env` or private credentials.

## Execution

```cmd
npm test
npm run test:smoke
npm run test:headed
npm run typecheck
npm run report
```

To run the lifecycle test in headed mode from Windows Command Prompt:

```cmd
cd /d "C:\Users\smithaj\OneDrive - Reflections Info Systems PVT LTD\Desktop\Learning\PlaywrightAssessment"
npm run test:headed
```

The `test:headed` npm script runs `playwright test --headed`. The test carries `@smoke` and `@lifecycle` tags and can be selected with `--grep`, for example `npx playwright test --grep @lifecycle`. CI mode enables retries, parallel workers, and `forbidOnly`; local runs use one worker to avoid collisions on shared demo data.

For a step-by-step manual review of the same employee lifecycle, see [MANUAL_TEST_CASES.md](./MANUAL_TEST_CASES.md).

## Reports and artifacts

Playwright emits an HTML report at `artifacts/html-report` and test output at `artifacts/test-results`. Screenshots, videos, and traces are retained on test failure. These generated artifacts are excluded from Git; run the suite to produce them, then use `npm run report` to view the HTML report.

## Design decisions

- **Page Object Model:** `src/pages` separates login, PIM, and Admin workflows from scenario assertions.
- **Environment configuration:** dotenv-backed config centralizes the target URL and credentials; the demo values are safe public defaults.
- **Reusable behavior:** page objects own UI navigation, form interactions, and operation-specific verification.
- **Role-based coverage:** the test creates an ESS account linked to the employee, confirms the assigned role in Admin, logs in as ESS in an isolated browser context, and checks that Admin/PIM navigation is unavailable. The manual test case includes the direct-URL access check.
- **Observability:** the Playwright HTML reporter, failure-only screenshots/videos/traces, and `artifacts/` output directory support local and CI diagnosis.
- **Shared demo safety:** generated unique records reduce collisions, and the scenario removes its user and employee when its run completes.
