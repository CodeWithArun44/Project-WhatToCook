import { expect, test } from '@playwright/test';

test.describe('WhatToCook Update 4 E2E', () => {
  test('keyboard combobox navigation: arrows, W/S in list mode, typing wheat/spinach, wrap-around, Escape, Enter', async ({
    page,
  }) => {
    await page.goto('/what-to-cook/');
    const search = page.getByTestId('ingredient-search-input');

    // Typing "wheat" and "spinach" works normally without W/S hijacking
    await search.fill('wheat');
    await expect(search).toHaveValue('wheat');
    await expect(page.getByRole('listbox')).toBeVisible();
    await expect(page.getByTestId('suggestions-live-region')).toContainText('suggestions');

    // Enter list mode with ArrowDown, test W/S and wrap-around
    await search.press('ArrowDown');
    const firstOpt = page.getByRole('option').first();
    await expect(firstOpt).toHaveAttribute('aria-selected', 'true');

    // Wrap around backwards with ArrowUp -> last option
    await search.press('ArrowUp');
    const lastOpt = page.getByRole('option').last();
    await expect(lastOpt).toHaveAttribute('aria-selected', 'true');

    // S moves down (wraps back to first), W moves up (wraps to last)
    await search.press('s');
    await expect(firstOpt).toHaveAttribute('aria-selected', 'true');
    await search.press('w');
    await expect(lastOpt).toHaveAttribute('aria-selected', 'true');

    // Escape closes list and returns focus to input
    await search.press('Escape');
    await expect(page.getByRole('listbox')).toHaveCount(0);
    await expect(search).toBeFocused();

    // Typing "spinach" works and Enter adds highlighted suggestion via ArrowDown + Enter
    await search.fill('spinach');
    await expect(search).toHaveValue('spinach');
    await search.press('ArrowDown');
    await search.press('Enter');
    await expect(page.getByTestId('pantry-chips')).toContainText('Spinach');
  });

  test('shopping list drawer, fly-to-cart badge, quantity edit persistence, cooking mode, and offline reload', async ({
    page,
    context,
  }) => {
    await page.goto('/what-to-cook/');
    const search = page.getByTestId('ingredient-search-input');

    // Add onion, tomato, egg -> matches cook_now and almost_there recipes
    await search.fill('onion, tomato, egg');
    await search.press('Enter');
    await expect(
      page.getByTestId('group-cook-now').getByTestId('recipe-card-tomato-egg-stirfry'),
    ).toBeVisible();

    // Add a missing ingredient from "Possible with 1-2 more items" card -> updates cart badge
    const firstMissingAddBtn = page
      .getByTestId('group-almost-there')
      .locator('[data-testid^="card-add-shop-"]')
      .first();
    await firstMissingAddBtn.click();
    await expect(page.getByTestId('header-cart-badge')).toHaveText('1');

    // Open Shopping Drawer, edit quantity, reload, verify persistence
    await page.getByTestId('header-cart-btn').click();
    await expect(page.getByTestId('shopping-drawer')).toBeVisible();
    const qtyInput = page.locator('[data-testid^="shopping-qty-"]').first();
    await qtyInput.fill('3 packs');
    await page.keyboard.press('Escape');

    await page.reload();
    await expect(page.getByTestId('header-cart-badge')).toHaveText('1');
    await page.getByTestId('header-cart-btn').click();
    await expect(page.locator('[data-testid^="shopping-qty-"]').first()).toHaveValue('3 packs');
    await page.keyboard.press('Escape');

    // Phone viewport + offline reload via Service Worker
    await page.setViewportSize({ width: 390, height: 844 });
    await page.evaluate(async () => {
      if ('serviceWorker' in navigator) {
        await navigator.serviceWorker.ready;
      }
    });
    await context.setOffline(true);
    await page.reload();
    await expect(page.getByTestId('offline-indicator')).toBeVisible();
    await expect(page.getByTestId('header-cart-badge')).toHaveText('1');
    await context.setOffline(false);
  });

  test('top recipe search bar (fuzzy + shortcut), A-Z catalogue, and 6+ step cook mode with SVG scene', async ({
    page,
  }) => {
    await page.goto('/what-to-cook/');

    // "/" shortcut focuses top search bar, fuzzy "panner" finds Paneer dishes
    await page.locator('h1').click();
    await page.keyboard.press('/');
    const topSearch = page.getByTestId('top-search-input');
    await expect(topSearch).toBeFocused();
    await topSearch.fill('panner');
    await expect(page.getByTestId('top-search-dropdown')).toBeVisible();
    await expect(page.getByTestId('top-search-dropdown')).toContainText('Paneer');

    // ArrowDown + Enter opens highlighted recipe
    await page.waitForTimeout(200);
    await topSearch.press('ArrowDown');
    await expect(
      page.getByTestId('top-search-dropdown').getByRole('option').first(),
    ).toHaveAttribute('aria-selected', 'true');
    await topSearch.press('Enter');
    await expect(page.getByTestId('start-cooking-btn')).toBeVisible();

    // Cook mode shows >= 6 steps and an SVG scene
    await page.getByTestId('start-cooking-btn').click();
    await expect(page.getByTestId('cook-step-counter')).toContainText('Step 1 of');
    const counterText = await page.getByTestId('cook-step-counter').innerText();
    const totalSteps = Number(counterText.split('of ')[1]);
    expect(totalSteps).toBeGreaterThanOrEqual(6);
    await expect(page.locator('[data-testid^="cook-scene-"]')).toBeVisible();

    // A-Z Recipes catalogue
    await page.getByTestId('nav-recipes-link').click();
    await expect(page.getByTestId('catalogue-count')).toContainText('2234 recipes');
    await page.getByTestId('jump-P').click();
    await expect(page.getByTestId('letter-group-P')).toBeVisible();

    // Cuisines browser & Quick Access
    await page.getByTestId('nav-cuisines-link').click();
    await expect(page.getByTestId('cuisine-card-Italian')).toBeVisible();
    await page.getByTestId('nav-quick-link').click();
    await page.getByTestId('quick-hub-card-rush').click();
    await expect(page.getByTestId('quick-access-count')).toBeVisible();
  });
});
