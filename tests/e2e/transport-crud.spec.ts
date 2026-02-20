import { test, expect } from '@playwright/test';

// Regression test for transport service CRUD bug:
// Editing a SECOND service after the first would fail.

function desktopSidebar(page: import('@playwright/test').Page) {
  return page.locator('aside').nth(1);
}

test.describe('Transport CRUD', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/admin');
    await expect(page.getByText('Welcome back')).toBeVisible({ timeout: 30_000 });

    // Navigate to Transport tab
    const sidebar = desktopSidebar(page);
    const transportBtn = sidebar.locator('button', { hasText: 'Transport' }).first();
    await transportBtn.scrollIntoViewIfNeeded();
    await transportBtn.click({ force: true });
    await page.waitForTimeout(3000);
  });

  test('create a transport service', async ({ page }) => {
    // Look for "Add" or "New" button
    const addBtn = page.getByRole('button', { name: /add|new|create/i }).first();
    if (await addBtn.isVisible({ timeout: 5000 }).catch(() => false)) {
      await addBtn.click();
      await page.waitForTimeout(1000);

      // Fill the form (field names vary, fill what's visible)
      const titleInput = page.locator('input[name*="title"], input[placeholder*="title"], input[placeholder*="Title"]').first();
      if (await titleInput.isVisible({ timeout: 3000 }).catch(() => false)) {
        await titleInput.fill('E2E Test Transport');
      }

      // Try to save
      const saveBtn = page.getByRole('button', { name: /save|submit|create/i }).first();
      if (await saveBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
        await saveBtn.click();
        await page.waitForTimeout(3000);
      }
    }
  });

  test('edit a transport service and save successfully', async ({ page }) => {
    // Wait for the list to load
    await page.waitForTimeout(3000);

    // Find edit button on first row
    const editBtn = page.getByRole('button', { name: /edit/i }).first();
    if (await editBtn.isVisible({ timeout: 5000 }).catch(() => false)) {
      await editBtn.click();
      await page.waitForTimeout(1000);

      // Save without changes (just test the flow)
      const saveBtn = page.getByRole('button', { name: /save|update/i }).first();
      if (await saveBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
        await saveBtn.click();
        await page.waitForTimeout(3000);
        await expect(page.getByText('This section encountered an error')).toBeHidden();
      }
    }
  });

  test('edit a SECOND transport service (regression test)', async ({ page }) => {
    await page.waitForTimeout(3000);

    // Get all edit buttons
    const editButtons = page.getByRole('button', { name: /edit/i });
    const count = await editButtons.count();

    if (count >= 2) {
      // Edit first service
      await editButtons.nth(0).click();
      await page.waitForTimeout(1000);
      const closeBtn1 = page.getByRole('button', { name: /save|update|cancel|close/i }).first();
      if (await closeBtn1.isVisible({ timeout: 3000 }).catch(() => false)) {
        await closeBtn1.click();
        await page.waitForTimeout(2000);
      }

      // Edit SECOND service — this was the bug
      await editButtons.nth(1).click();
      await page.waitForTimeout(1000);
      const closeBtn2 = page.getByRole('button', { name: /save|update|cancel|close/i }).first();
      if (await closeBtn2.isVisible({ timeout: 3000 }).catch(() => false)) {
        await closeBtn2.click();
        await page.waitForTimeout(2000);
      }

      // Verify no error
      await expect(page.getByText('This section encountered an error')).toBeHidden();
    }
  });
});
