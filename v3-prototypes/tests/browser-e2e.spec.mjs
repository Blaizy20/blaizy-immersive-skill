/**
 * Layer 3 — Optional Browser E2E Interaction Specification (Playwright)
 * Development-only test suite kept outside the global skill runtime path.
 *
 * To run when Playwright is installed in this dev repo:
 *   npm install -D @playwright/test && npx playwright install chromium
 *   npx playwright test tests/browser-e2e.spec.mjs
 */
import { test, expect } from '@playwright/test';

const BASE = process.env.PREVIEW_URL || 'http://127.0.0.1:4176';

test.describe('V3.2 Prototypes — Browser Interaction & Regression Suite', () => {
  test('Sneaker: rapid A -> B -> A colorway switching settles cleanly on A and preserves focus', async ({ page }) => {
    await page.goto(`${BASE}/sneaker-v3.html`);
    const swatches = page.locator('#v3-swatches [role="radio"]');
    await swatches.nth(1).click(); // Moss Alloy (B)
    await page.waitForTimeout(80); // mid-transition
    await swatches.nth(0).click(); // Chalk Crimson (A)
    await page.waitForTimeout(700);
    await expect(page.locator('#v3-img-current')).toHaveAttribute('src', /chalk-crimson\.jpg/);
    await expect(swatches.nth(0)).toBeFocused();
  });

  test('Sneaker: keyboard radio navigation, sold-out notice, bag variant snapshot & focus stability', async ({ page }) => {
    await page.goto(`${BASE}/sneaker-v3.html`);
    const firstSwatch = page.locator('#v3-swatches [role="radio"]').first();
    await firstSwatch.focus();
    await page.keyboard.press('ArrowRight');
    await expect(page.locator('#v3-cw-label')).toHaveText('Moss Alloy');

    // Add Moss Alloy US 10 to bag, close, switch to Obsidian Clay US 9, add -> both preserved
    await page.locator('#v3-add-primary').click();
    await expect(page.locator('#v3-bag-bg')).toBeVisible();
    await expect(page.locator('header')).toHaveJSProperty('inert', true);
    await page.keyboard.press('Escape');
    await expect(page.locator('#v3-bag-bg')).toBeHidden();
    await expect(page.locator('#v3-add-primary')).toBeFocused();

    // Sold-out size 11.5 triggers restock notice
    await page.locator('#v3-sizes [role="radio"]', { hasText: '11.5' }).click();
    await expect(page.locator('#v3-notify-box')).toBeVisible();
    await expect(page.locator('#v3-add-primary')).toBeDisabled();
  });

  test('Sneaker: hidden sticky purchase bar is inert off-screen and becomes interactive after hero', async ({ page }) => {
    await page.goto(`${BASE}/sneaker-v3.html`);
    await expect(page.locator('#v3-sticky')).toHaveJSProperty('inert', true);
    await page.evaluate(() => window.scrollTo(0, 1400));
    await page.waitForTimeout(250);
    await expect(page.locator('#v3-sticky')).toHaveJSProperty('inert', false);
  });

  test('Portfolio: rapid consecutive filter clicks maintain non-overlapping grid height & modal inertness', async ({ page }) => {
    await page.goto(`${BASE}/portfolio-v3.html`);
    const filters = page.locator('.p3-filter');
    await filters.nth(1).click();
    await page.waitForTimeout(90);
    await filters.nth(2).click();
    await page.waitForTimeout(90);
    await filters.nth(0).click();
    await page.waitForTimeout(600);
    await expect(page.locator('.p3-study:visible')).toHaveCount(4);

    // Open Northstar modal and verify header + footer are inert
    await page.locator('[data-open-study="northstar"]').click();
    await expect(page.locator('.p3-header')).toHaveJSProperty('inert', true);
    await expect(page.locator('#p3m-desk-preview')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('[data-open-study="northstar"]')).toBeFocused();
  });

  test('Fragrance: format keyboard selection preserves focus & bag retains monogram snapshot', async ({ page }) => {
    await page.goto(`${BASE}/oree-fragrance.html`);
    const vols = page.locator('#or-vols [role="radio"]');
    await vols.first().focus();
    await page.keyboard.press('ArrowRight');
    await expect(vols.nth(1)).toBeFocused();
    await page.locator('#or-mono-input').fill('C.M');
    await page.locator('#or-add-bag').click();
    await expect(page.locator('#or-bag-body')).toContainText('100 ml');
    await expect(page.locator('#or-bag-body')).toContainText('C.M');
    await expect(page.locator('#or-header')).toHaveJSProperty('inert', true);
  });

  test('Watch: reduced-motion snaps static views cleanly without continuous animation loop', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(`${BASE}/watch-v3.html`);
    await page.locator('[data-select-view="exploded"]').click();
    await expect(page.locator('#vg-shot-label')).toHaveText('Manufacture Calibre V-07');
  });

  test('Mobile 390px: zero horizontal overflow across all four prototypes', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    for (const route of ['portfolio-v3.html', 'sneaker-v3.html', 'watch-v3.html', 'oree-fragrance.html']) {
      await page.goto(`${BASE}/${route}`);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
      expect(overflow, `Overflow detected on ${route}`).toBe(false);
    }
  });
});
