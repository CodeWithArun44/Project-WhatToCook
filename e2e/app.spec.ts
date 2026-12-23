import { expect, test } from '@playwright/test';

test.describe('WhatToCook E2E & Offline PWA', () => {
  test('supports Enter key comma flow, dark default, mute persistence, 15+ ingredients, and offline reload', async ({
    page,
    context,
  }) => {
    await page.goto('/what-to-cook/');

    // Dark theme is default on first visit
    await expect(page.locator('html')).toHaveClass(/dark/);

    // Type comma-separated ingredients + aliases and press Enter
    const search = page.getByTestId('ingredient-search-input');
    await search.fill('vengayam, thakkali, yogurt, jeeragam');
    await search.press('Enter');

    // Input clears and stays focused
    await expect(search).toHaveValue('');
    await expect(search).toBeFocused();

    // Available now & Possible with 1-2 more items appear with live counts
    await expect(page.getByTestId('group-cook-now')).toBeVisible();
    await expect(page.getByTestId('cook-now-count')).toContainText('you can cook now');
    await expect(
      page.getByTestId('group-cook-now').getByTestId('recipe-card-onion-raita'),
    ).toBeVisible();
    await expect(page.getByTestId('group-almost-there')).toBeVisible();

    // Unknown ingredient shows Not found and does not add chip
    await search.fill('notanactualingredientxyz');
    await search.press('Enter');
    await expect(page.getByTestId('input-feedback')).toContainText('Not found');
    await search.fill('');

    // Backspace on empty input removes last chip (cumin_seeds), then re-add 12+ ingredients for smoothness check
    await search.press('Backspace');
    await search.fill(
      'jeeragam, rice, toor_dal, moong_dal, potato, garlic, ginger, mustard_seeds, curry_leaves, turmeric, chilli_powder, lemon, green_chilli',
    );
    await search.press('Enter');
    await expect(page.getByTestId('cook-now-count')).toContainText('you can cook now');

    // Mark favourite
    await page
      .getByTestId('group-cook-now')
      .getByTestId('fav-btn-onion-raita')
      .click();

    // Mute sound and verify it persists after reload
    await page.getByTestId('sound-mute-btn').click();
    await expect(page.getByTestId('sound-mute-btn')).toHaveAttribute('aria-pressed', 'true');

    // Open Recipe page & test servings scaler + Cook Mode
    await page
      .getByTestId('group-cook-now')
      .getByTestId('recipe-card-onion-raita')
      .getByRole('link')
      .click();
    await expect(page.getByTestId('servings-value')).toHaveText('2');
    await page.getByTestId('servings-inc').click();
    await expect(page.getByTestId('servings-value')).toHaveText('3');
    await page.getByTestId('start-cooking-btn').click();
    await expect(page.getByTestId('cook-step-counter')).toContainText('1 /');

    // Deep HashRouter reload on /pantry
    await page.getByRole('link', { name: 'My Pantry & Favourites' }).click();
    await page.reload();
    await expect(page.getByTestId('sound-mute-btn')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByTestId('favourites-section')).toContainText('Onion Tomato Raita');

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
    await expect(page.getByTestId('favourites-section')).toContainText('Onion Tomato Raita');
    await expect(page.getByText('Onion', { exact: true })).toBeVisible();
    await context.setOffline(false);
  });
});
