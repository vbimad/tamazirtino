import { test, expect } from '@playwright/test';

// Uses the saved auth state from auth.setup.ts (via project dependencies)

// Helper: get the desktop sidebar (the one visible on lg screens)
function desktopSidebar(page: import('@playwright/test').Page) {
  return page.locator('aside').nth(1); // desktop sidebar is the second <aside>
}

test.describe('Admin Dashboard Navigation', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/admin');
    await expect(page.getByText('Welcome back')).toBeVisible({ timeout: 30_000 });
  });

  // Sidebar tab labels from the admin dashboard
  const tabs = [
    'Overview',
    'Bookings',
    'Tours',
    'Destinations',
    'Categories',
    'Attractions',
    'Coupons',
    'Blog',
    'Newsletter',
    'Testimonials',
    'Gallery',
    'Analytics',
    'Settings',
  ];

  for (const tab of tabs) {
    test(`navigates to "${tab}" tab without errors`, async ({ page }) => {
      const sidebar = desktopSidebar(page);
      const tabButton = sidebar.locator('button', { hasText: tab }).first();

      // Scroll the button into view (some tabs are below the fold)
      await tabButton.scrollIntoViewIfNeeded();
      await tabButton.click({ force: true });

      // Wait for content to load
      await page.waitForTimeout(3000);

      // No error boundary should be visible
      await expect(page.getByText('This section encountered an error')).toBeHidden();
    });
  }

  test('Overview tab shows stats without timeout errors', async ({ page }) => {
    // Overview should be the default active tab
    await page.waitForTimeout(3000);
    await expect(page.getByText('This section encountered an error')).toBeHidden();
  });
});
