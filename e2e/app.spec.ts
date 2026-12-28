import { expect, test } from '@playwright/test';

/*
 * E2E coverage for the flows the node-only unit suite cannot reach:
 * real hydration (slider/input reactivity), dock dialog, save/restore
 * persistence, and the KO mirror page.
 */

test.describe('DotWay core flows', () => {
  test('home ships SSR verdict, allocation table, macro strip, and new disclosures', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.verdict-badge')).toBeVisible();
    await expect(page.locator('table.alloc')).toBeVisible();
    await expect(page.locator('.macro-strip .macro-cell')).toHaveCount(6);
    // Track A2/A1/A4/B3 disclosures render in the initial HTML.
    await expect(page.locator('.verdict-caveat')).toContainText(/forecast/i);
    await expect(page.locator('.cash-alt-note')).toContainText(/Cash alternative/i);
    await expect(page.locator('.basis-details summary').first()).toContainText(/computed/i);
    // Track A3: ETF ≠ bond note inside the bond panel.
    await expect(page.locator('.bond-etf-note')).toContainText(/never mature/i);
  });

  test('budget input drives allocation amounts after hydration', async ({ page }) => {
    await page.goto('/');
    // td index 3 is the amount column (2 is the weight, budget-independent).
    const amountCell = page.locator('table.alloc tbody tr').first().locator('td').nth(3);
    const before = await amountCell.innerText();
    await page.fill('#dw-budget', '50000');
    await expect(amountCell).not.toHaveText(before);
  });

  test('custom sliders open the dock; bond switch to IEF updates YTM (Track A5)', async ({ page }) => {
    await page.goto('/');
    await page.locator('.dock-desktop').getByRole('button', { name: 'Custom Sliders' }).click();
    await expect(page.locator('.dock-panel')).toBeVisible();
    await page.locator('.dock-panel').getByRole('button', { name: 'Close' }).click();
    await page.locator('section[aria-label^="Bonds You Already Own"]').getByRole('button', { name: 'IEF', exact: true }).click();
    await expect(page.locator('.readonly-badge').first()).toContainText('4.92%');
  });

  test('compare-all toggle renders the 3-bond table; tax scope switches note (Track B1/B2)', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.compare-table-wrap')).toHaveCount(0);
    await page.getByRole('button', { name: 'Compare all three' }).click();
    await expect(page.locator('.compare-table-wrap table tbody tr')).toHaveCount(3);
    await expect(page.locator('.compare-table-wrap')).toContainText('AGG');
    await page.getByRole('button', { name: 'Tax-advantaged' }).click();
    await expect(page.locator('.bond-tax-note')).toContainText(/wash-sale rules generally do not/i);
  });

  test('scenario save/restore round-trips the budget via localStorage (Track B4)', async ({ page }) => {
    await page.goto('/');
    await page.fill('#dw-budget', '42000');
    await page.locator('#dw-budget').blur(); // commit the draft before saving
    await page.locator('.dock-desktop').getByRole('button', { name: 'Details' }).click();
    await page.getByRole('button', { name: 'Save scenario' }).click();
    // Deterministic assertion: the saved query string carries the budget.
    const saved = await page.evaluate(() => window.localStorage.getItem('dotway-scenario-v1'));
    expect(saved).toContain('budget=42000');
    await page.fill('#dw-budget', '1000');
    await page.locator('#dw-budget').blur();
    await page.getByRole('button', { name: 'Restore saved' }).click();
    await expect(page.locator('#dw-budget')).toHaveValue(/42,000/);
  });

  test('theme toggle switches data-theme and persists across reload', async ({ page }) => {
    await page.goto('/');
    await page.locator('.theme-toggle-btn').click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  });

  test('KO mirror page renders Korean verdict content, mobile action bar, and mobile dock summary', async ({ page }) => {
    // The mobile dock summary only renders in the fixed bottom bar (≤640px).
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/ko/');
    await expect(page.locator('.verdict-badge')).toBeVisible();
    await expect(page.locator('.cash-alt-note')).toContainText(/현금 대안/);
    await expect(page.locator('.mobile-dock-summary')).toBeVisible();
    await expect(page.locator('.dw-action-bar .chip')).toBeVisible();
    await expect(page.locator('.dw-action-bar button')).toHaveCount(2);
    await expect(page.locator('.dw-action-bar button').nth(0)).toBeVisible();
    await expect(page.locator('.dw-action-bar button').nth(1)).toBeVisible();
  });

  test('mobile layout keeps touch targets and avoids horizontal overflow', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/ko/');

    const dimensions = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }));
    expect(dimensions.scrollWidth).toBeLessThanOrEqual(dimensions.innerWidth);

    const smallTargets = await page
      .locator('button, input[type="range"], input[type="text"], summary, .dw-service-link, .dw-hub-corner')
      .evaluateAll((elements) =>
        elements
          .filter((element) => {
            const rect = element.getBoundingClientRect();
            const style = getComputedStyle(element);
            return style.display !== 'none' && style.visibility !== 'hidden' && rect.width > 0 && rect.height > 0 && (rect.width < 44 || rect.height < 44);
          })
          .map((element) => element.outerHTML.slice(0, 120)),
      );
    expect(smallTargets).toEqual([]);

    await page.locator('.chart-grid').scrollIntoViewIfNeeded();
    await expect(page.locator('.chart-grid canvas')).toHaveCount(2);
    await page.locator('.mobile-dock-bar > .btn').click();
    await expect(page.locator('.dock-panel')).toBeVisible();
    await expect(page.locator('.dock-panel')).toHaveAttribute('aria-modal', 'true');
  });

  test('charts initialize cleanly when scrolled into view', async ({ page }) => {
    await page.goto('/');
    const chartGrid = page.locator('.chart-grid');
    await chartGrid.scrollIntoViewIfNeeded();
    const canvases = chartGrid.locator('canvas');
    await expect(canvases).toHaveCount(2);
    await expect(canvases.nth(0)).toBeVisible();
    await expect(canvases.nth(1)).toBeVisible();
    await expect
      .poll(async () => {
        return canvases.evaluateAll((els) =>
          els.every((el) => {
            const c = el as HTMLCanvasElement;
            return c.width > 0 && c.height > 0;
          }),
        );
      })
      .toBe(true);
  });
});
