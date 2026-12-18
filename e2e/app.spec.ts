import { expect, test } from '@playwright/test';

test.describe('AttendSafe E2E & Offline PWA', () => {
  test('supports full CRUD, marking, dark mode, deep HashRouter reload, and offline reload', async ({
    page,
    context,
  }) => {
    page.on('pageerror', (err) => console.error('PAGEERROR:', err));
    await page.goto('/attend-safe/');

    // Add a subject
    await page.getByRole('link', { name: 'Subjects' }).click();
    await page.getByTestId('subject-name-input').fill('Algorithms');
    await page.getByTestId('subject-code-input').fill('CS302');
    await page.getByTestId('subject-target-input').fill('75');
    await page.getByTestId('save-subject-btn').click();
    await expect(page.getByText('CS302')).toBeVisible();

    // Add a 2-period lab in Timetable
    await page.getByRole('link', { name: 'Timetable' }).click();
    await page.getByTestId('tt-lab-checkbox').check();
    await page.getByTestId('tt-lab-periods').selectOption('2');
    await page.getByTestId('add-slot-btn').click();
    await expect(page.getByText('Lab (2 periods)')).toBeVisible();

    // Log an ad-hoc attendance record
    await page.getByRole('link', { name: 'Daily Mark' }).click();
    await page.getByTestId('add-adhoc-record-btn').click();

    // Verify Dashboard shows 100.0% and Safe
    await page.getByRole('link', { name: 'Dashboard' }).click();
    await expect(page.getByTestId('overall-percentage')).toHaveText('100.0%');
    await expect(page.getByTestId('subject-card-CS302')).toBeVisible();

    // Toggle dark mode
    await page.getByTestId('dark-mode-toggle').click();
    await expect(page.locator('html')).toHaveClass(/dark/);

    // Navigate to deep HashRouter page and reload
    await page.getByRole('link', { name: 'Planner' }).click();
    await page.reload();
    await expect(page.getByRole('heading', { name: 'Smart Planner' })).toBeVisible();

    // Wait for service worker registration, then go offline and reload
    await page.evaluate(async () => {
      if ('serviceWorker' in navigator) {
        await navigator.serviceWorker.ready;
      }
    });
    await context.setOffline(true);
    await page.reload();
    await expect(page.getByTestId('offline-indicator')).toBeVisible();
    await page.getByRole('link', { name: 'Dashboard' }).click();
    await expect(page.getByTestId('subject-card-CS302')).toBeVisible();
    await expect(page.getByTestId('overall-percentage')).toHaveText('100.0%');
    await context.setOffline(false);
  });

  test('exports JSON backup and generates downloadable PNG summary card', async ({
    page,
  }) => {
    page.on('pageerror', (err) => console.error('PAGEERROR:', err));
    await page.goto('/attend-safe/');
    await page.getByRole('link', { name: 'Subjects' }).click();
    await page.getByTestId('subject-name-input').fill('Networks');
    await page.getByTestId('subject-code-input').fill('CS401');
    await page.getByTestId('save-subject-btn').click();

    await page.getByRole('link', { name: 'Backup' }).click();
    const jsonDownloadPromise = page.waitForEvent('download');
    await page.getByTestId('export-json-btn').click();
    const jsonDownload = await jsonDownloadPromise;
    expect(jsonDownload.suggestedFilename()).toMatch(/^attendsafe-backup-.*\.json$/);

    const pngDownloadPromise = page.waitForEvent('download');
    await page.getByTestId('download-png-btn').click();
    const pngDownload = await pngDownloadPromise;
    expect(pngDownload.suggestedFilename()).toBe('attendsafe-summary-card.png');
  });
});
