import { test, expect } from '@playwright/test';

// These tests use a FRESH browser context (no saved auth state)
test.use({ storageState: { cookies: [], origins: [] } });

test.describe('Admin Login Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/admin/login');
    await expect(page.locator('input#login-email')).toBeVisible({ timeout: 30_000 });
  });

  test('renders login form correctly', async ({ page }) => {
    // Check heading
    await expect(page.getByText('Login to your Account')).toBeVisible();
    // Check inputs
    await expect(page.locator('input#login-email')).toBeVisible();
    await expect(page.locator('input#login-password')).toBeVisible();
    // Check submit button
    await expect(page.locator('button[type="submit"]')).toHaveText('Login');
  });

  test('shows error for empty email', async ({ page }) => {
    await page.locator('button[type="submit"]').click();
    await expect(page.getByText('Email is required')).toBeVisible();
  });

  test('shows error for invalid email format', async ({ page }) => {
    // "test@test" passes HTML5 type="email" validation but fails the JS regex
    // (which requires a dot in the domain: [^\s@]+@[^\s@]+\.[^\s@]+)
    await page.locator('input#login-email').fill('test@test');
    await page.locator('input#login-password').fill('password123');
    await page.locator('button[type="submit"]').click();
    await expect(page.getByText('valid email')).toBeVisible();
  });

  test('shows error for short password', async ({ page }) => {
    await page.locator('input#login-email').fill('admin@test.com');
    await page.locator('input#login-password').fill('12345');
    await page.locator('button[type="submit"]').click();
    await expect(page.getByText('at least 6 characters')).toBeVisible();
  });

  test('shows error for invalid credentials', async ({ page }) => {
    await page.locator('input#login-email').fill('wrong@test.com');
    await page.locator('input#login-password').fill('wrongpassword');
    await page.locator('button[type="submit"]').click();

    // Wait for the error response (Supabase call)
    await expect(page.locator('.bg-red-50')).toBeVisible({ timeout: 15_000 });
  });

  test('successful login redirects to dashboard', async ({ page }) => {
    const email = process.env.TEST_ADMIN_EMAIL || 'admin@tamazirtino.ma';
    const password = process.env.TEST_ADMIN_PASSWORD || 'changeme';

    await page.locator('input#login-email').fill(email);
    await page.locator('input#login-password').fill(password);
    await page.locator('button[type="submit"]').click();

    // Should show success state then redirect
    await expect(page).toHaveURL(/\/admin(?!\/login)/, { timeout: 30_000 });
  });
});
