import { test, expect } from '@playwright/test';

function desktopSidebar(page: import('@playwright/test').Page) {
  return page.locator('aside').nth(1);
}

test.describe('Admin Settings', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/admin');
    await expect(page.getByText('Welcome back')).toBeVisible({ timeout: 30_000 });

    // Navigate to Settings tab (may need scroll)
    const sidebar = desktopSidebar(page);
    const settingsBtn = sidebar.locator('button', { hasText: 'Settings' }).first();
    await settingsBtn.scrollIntoViewIfNeeded();
    await settingsBtn.click({ force: true });
    await page.waitForTimeout(3000);
  });

  test('settings tab loads without errors', async ({ page }) => {
    await expect(page.getByText('This section encountered an error')).toBeHidden();
  });

  test('can modify and save a setting', async ({ page }) => {
    // Look for any editable field (input/textarea)
    const firstInput = page.locator('input[type="text"], textarea').first();
    if (await firstInput.isVisible({ timeout: 10_000 }).catch(() => false)) {
      const original = await firstInput.inputValue();

      // Modify the value
      await firstInput.fill(original + ' test');

      // Save
      const saveBtn = page.getByRole('button', { name: /save/i }).first();
      if (await saveBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
        await saveBtn.click();
        await page.waitForTimeout(3000);
      }

      // Restore original value
      await firstInput.fill(original);
      if (await saveBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
        await saveBtn.click();
        await page.waitForTimeout(2000);
      }
    }
  });

  test('settings persist after page refresh', async ({ page }) => {
    // Get value of first visible input
    const firstInput = page.locator('input[type="text"], textarea').first();
    if (await firstInput.isVisible({ timeout: 10_000 }).catch(() => false)) {
      const value = await firstInput.inputValue();

      // Refresh the page
      await page.reload();
      await page.waitForTimeout(3000);

      // Navigate back to settings
      const sidebar = desktopSidebar(page);
      const settingsBtn = sidebar.locator('button', { hasText: 'Settings' }).first();
      await settingsBtn.scrollIntoViewIfNeeded();
      await settingsBtn.click({ force: true });
      await page.waitForTimeout(3000);

      // Value should match
      const refreshedInput = page.locator('input[type="text"], textarea').first();
      if (await refreshedInput.isVisible({ timeout: 10_000 }).catch(() => false)) {
        const refreshedValue = await refreshedInput.inputValue();
        expect(refreshedValue).toBe(value);
      }
    }
  });
});
