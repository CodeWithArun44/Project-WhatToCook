import { expect, test } from '@playwright/test';

test.describe('WhatToCook E2E & Offline PWA', () => {
  test('returns distinct results per ingredient set, expands how-to-cook, runs cook mode, and works offline', async ({
    page,
    context,
  }) => {
    await page.goto('/what-to-cook/');

    // Dark theme is default on first visit
    await expect(page.locator('html')).toHaveClass(/dark/);

    // Set 1: onion + tomato + curd + cumin_seeds -> Onion Tomato Raita
    const search = page.getByTestId('ingredient-search-input');
    await search.fill('vengayam, thakkali, yogurt, jeeragam');
    await search.press('Enter');

    await expect(search).toHaveValue('');
    await expect(search).toBeFocused();
    await expect(page.getByTestId('cook-now-count')).toContainText('you can cook now');
    await expect(
      page.getByTestId('group-cook-now').getByTestId('recipe-card-onion-raita'),
    ).toBeVisible();

    // Test "How to cook" inline preview on card
    await page
      .getByTestId('group-cook-now')
      .getByTestId('how-to-cook-btn-onion-raita')
      .click();
    await expect(
      page.getByTestId('group-cook-now').getByTestId('steps-preview-onion-raita'),
    ).toBeVisible();

    // Set 2: Clear pantry and test {bread, egg} -> Simple Egg Toast (completely different results!)
    await page.getByRole('link', { name: 'My Pantry & Favourites' }).click();
    await page.getByRole('button', { name: 'Clear pantry' }).click();
    await page.getByRole('link', { name: 'Find Recipes' }).click();

    await search.fill('bread, egg');
    await search.press('Enter');
    await expect(
      page.getByTestId('group-cook-now').getByTestId('recipe-card-simple-egg-toast'),
    ).toBeVisible();
    await expect(
      page.getByTestId('group-cook-now').getByTestId('recipe-card-onion-raita'),
    ).toHaveCount(0);

    // Unknown ingredient shows Not found
    await search.fill('notanactualingredientxyz');
    await search.press('Enter');
    await expect(page.getByTestId('input-feedback')).toContainText('Not found');
    await search.fill('');

    // Mute sound & verify persistence
    await page.getByTestId('sound-mute-btn').click();
    await expect(page.getByTestId('sound-mute-btn')).toHaveAttribute('aria-pressed', 'true');

    // Mark favourite & open recipe page
    await page
      .getByTestId('group-cook-now')
      .getByTestId('fav-btn-simple-egg-toast')
      .click();
    await page
      .getByTestId('group-cook-now')
      .getByTestId('recipe-card-simple-egg-toast')
      .getByRole('link')
      .click();

    await expect(page.getByTestId('servings-value')).toHaveText('1');
    await page.getByTestId('servings-inc').click();
    await expect(page.getByTestId('servings-value')).toHaveText('2');

    // Start Cooking Mode and advance to celebration on last step
    await page.getByTestId('start-cooking-btn').click();
    await expect(page.getByTestId('cook-step-counter')).toContainText('1 /');
    await page.getByTestId('cook-next-btn').click();
    await expect(page.getByTestId('cook-celebration')).toBeVisible();

    // Phone viewport check (bottom nav visible)
    await page.setViewportSize({ width: 390, height: 844 });
    await page
      .getByRole('navigation', { name: 'Mobile bottom navigation' })
      .getByRole('link', { name: 'My Pantry & Favourites' })
      .click();
    await expect(page.getByTestId('favourites-section')).toContainText('Simple Egg Toast');

    // Offline reload via Service Worker
    await page.evaluate(async () => {
      if ('serviceWorker' in navigator) {
        await navigator.serviceWorker.ready;
      }
    });
    await context.setOffline(true);
    await page.reload();
    await expect(page.getByTestId('offline-indicator')).toBeVisible();
    await expect(page.getByTestId('sound-mute-btn')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByTestId('favourites-section')).toContainText('Simple Egg Toast');
    await context.setOffline(false);
  });
});
