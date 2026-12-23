import { expect, test } from '@playwright/test';

test.describe('WhatToCook E2E & Offline PWA', () => {
  test('matches ingredients by alias, scales servings, runs cook mode, toggles EN/TA & dark mode, and persists offline', async ({
    page,
    context,
  }) => {
    await page.goto('/what-to-cook/');

    // Pick ingredients using alias "vengayam" -> Onion, and "yogurt" -> Curd
    const search = page.getByTestId('ingredient-search-input');
    await search.fill('vengayam');
    await page.getByTestId('suggestion-onion').click();
    await search.fill('yogurt');
    await page.getByTestId('suggestion-curd').click();

    // Onion Tomato Raita needs curd + onion + tomato + cumin_seeds (+ optional coriander) => Cook now!
    await search.fill('thakkali');
    await page.getByTestId('suggestion-tomato').click();
    await search.fill('jeeragam');
    await page.getByTestId('suggestion-cumin_seeds').click();

    await expect(
      page.getByTestId('group-cook-now').getByTestId('recipe-card-onion-raita'),
    ).toBeVisible();

    // Mark favourite
    await page
      .getByTestId('group-cook-now')
      .getByTestId('fav-btn-onion-raita')
      .click();

    // Open Recipe page & test servings scaler
    await page
      .getByTestId('group-cook-now')
      .getByTestId('recipe-card-onion-raita')
      .getByRole('link')
      .click();
    await expect(page.getByTestId('servings-value')).toHaveText('2');
    await page.getByTestId('servings-inc').click();
    await expect(page.getByTestId('servings-value')).toHaveText('3');

    // Start Cooking Mode
    await page.getByTestId('start-cooking-btn').click();
    await expect(page.getByTestId('cook-step-counter')).toContainText('1 /');

    // Toggle Tamil language and Dark Mode
    await page.getByTestId('lang-toggle').click();
    await page.getByTestId('dark-mode-toggle').click();
    await expect(page.locator('html')).toHaveClass(/dark/);
    await page.getByTestId('lang-toggle').click(); // back to EN

    // Deep HashRouter reload on /pantry
    await page.getByRole('link', { name: 'My Pantry & Favourites' }).click();
    await page.reload();
    await expect(page.getByTestId('favourites-section')).toContainText('Onion Tomato Raita');

    // Wait for service worker, go offline, reload, and verify pantry + favourites remain
    await page.evaluate(async () => {
      if ('serviceWorker' in navigator) {
        await navigator.serviceWorker.ready;
      }
    });
    await context.setOffline(true);
    await page.reload();
    await expect(page.getByTestId('offline-indicator')).toBeVisible();
    await expect(page.getByTestId('favourites-section')).toContainText('Onion Tomato Raita');
    await expect(page.getByText('Onion', { exact: true })).toBeVisible();
    await context.setOffline(false);
  });
});
