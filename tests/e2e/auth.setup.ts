import { test as setup, expect } from '@playwright/test';

const ADMIN_EMAIL = process.env.TEST_ADMIN_EMAIL || 'admin@tamazirtino.ma';
const ADMIN_PASSWORD = process.env.TEST_ADMIN_PASSWORD || 'changeme';

setup('authenticate as admin', async ({ page }) => {
  // Navigate to admin login page
  await page.goto('/admin/login');

  // Wait for the login form to be visible
  await expect(page.locator('input#login-email')).toBeVisible({ timeout: 30_000 });

  // Fill in credentials
  await page.locator('input#login-email').fill(ADMIN_EMAIL);
  await page.locator('input#login-password').fill(ADMIN_PASSWORD);

  // Submit the form
  await page.locator('button[type="submit"]').click();

  // Wait for redirect to admin dashboard (success state shows "Redirecting..." then navigates)
  await expect(page).toHaveURL(/\/admin(?!\/login)/, { timeout: 30_000 });

  // Verify the dashboard loaded (Overview tab content)
  await expect(page.getByText('Welcome back')).toBeVisible({ timeout: 15_000 });

  // Save authenticated storage state
  await page.context().storageState({ path: 'tests/.auth/admin.json' });
});
