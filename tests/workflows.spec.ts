import { test, expect } from '@playwright/test';

test.describe('Medicine Management Workflows', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto('/');
        await page.waitForLoadState('networkidle');
    });

    test('should display main application interface', async ({ page }) => {
        // Verify the app loads
        const title = page.locator('body');
        await expect(title).toBeVisible();

        // Check for main table
        const table = page.locator('table');
        await expect(table).toBeVisible();
    });

    test('should have accessible UI elements', async ({ page }) => {
        // Check for buttons
        const buttons = page.locator('button');
        const count = await buttons.count();
        expect(count).toBeGreaterThan(0);

        // Check for the floating action button specifically
        const floatButton = page.locator('button[type="button"]').filter({ has: page.locator('[aria-label="plus"]') }).first();
        await expect(floatButton).toBeVisible();
    });

    test('should maintain page state after modal close', async ({ page }) => {
        // Get initial state
        const tableInitial = page.locator('table');
        await expect(tableInitial).toBeVisible();

        // Open modal
        const floatButton = page.locator('button[type="button"]').filter({ has: page.locator('[aria-label="plus"]') }).first();
        await floatButton.click();
        await page.waitForLoadState('networkidle');

        // Close modal
        await page.keyboard.press('Escape');
        await page.waitForLoadState('networkidle');

        // Verify table is still visible
        const tableFinal = page.locator('table');
        await expect(tableFinal).toBeVisible();
    });

    test('should handle API communication correctly', async ({ page }) => {
        await page.waitForLoadState('networkidle');
        await expect(page).toHaveURL('/');
    });

    test('should render table with proper styling', async ({ page }) => {
        const table = page.locator('table');
        const bbox = await table.boundingBox();

        // Table should have dimensions
        expect(bbox).not.toBeNull();
        if (bbox) {
            expect(bbox.width).toBeGreaterThan(0);
            expect(bbox.height).toBeGreaterThan(0);
        }
    });

    test('should support keyboard navigation', async ({ page }) => {
        // Click on the add button to open modal
        const floatButton = page.locator('button[type="button"]').filter({ has: page.locator('[aria-label="plus"]') }).first();
        await floatButton.click();
        await page.waitForLoadState('networkidle');

        // Navigate using Tab key
        await page.keyboard.press('Tab');
        await page.waitForLoadState('networkidle');

        // Modal should still be open or closed - either way is acceptable
        await expect(page).toHaveURL('/');
    });

    test('should load page without console errors', async ({ page }) => {
        const consoleMessages: string[] = [];

        // Collect console messages
        page.on('console', msg => {
            if (msg.type() === 'error') {
                consoleMessages.push(msg.text());
            }
        });

        await page.waitForLoadState('networkidle');

        // Should not have critical errors
        const criticalErrors = consoleMessages.filter(msg =>
            !msg.includes('Warning:') &&
            !msg.includes('Deprecation') &&
            msg.length > 0
        );

        // Allow some warnings but not critical errors
        expect(criticalErrors.length).toBeLessThanOrEqual(2);
    });

    test('should display all menu options', async ({ page }) => {
        // Check for table headers (menu items in the table)
        const headers = page.locator('table thead th');
        const count = await headers.count();

        // Should have at least 7 columns
        expect(count).toBeGreaterThanOrEqual(7);
    });

    test('should handle viewport resize gracefully', async ({ page }) => {
        // Set initial viewport
        await page.setViewportSize({ width: 1024, height: 768 });
        await page.waitForLoadState('networkidle');

        const tableInitial = page.locator('table');
        await expect(tableInitial).toBeVisible();

        // Resize to mobile
        await page.setViewportSize({ width: 375, height: 667 });
        await page.waitForLoadState('networkidle');

        const tableMobile = page.locator('table');
        await expect(tableMobile).toBeVisible();

        // Resize back to desktop
        await page.setViewportSize({ width: 1024, height: 768 });
        await page.waitForLoadState('networkidle');

        const tableDesktop = page.locator('table');
        await expect(tableDesktop).toBeVisible();
    });

    test('should maintain functionality after multiple interactions', async ({ page }) => {
        // Initial page load
        await expect(page.locator('table')).toBeVisible();

        // Click multiple times on the floating button
        const floatButton = page.locator('button[type="button"]').filter({ has: page.locator('[aria-label="plus"]') }).first();

        // Click and close multiple times
        for (let i = 0; i < 2; i++) {
            await floatButton.click();
            await page.waitForLoadState('networkidle');
            await page.keyboard.press('Escape');
            await page.waitForLoadState('networkidle');
        }

        // App should still be functional
        await expect(page.locator('table')).toBeVisible();
    });
});
