/**
 * A grid with no row draws what the Directus page hands every layout for that:
 * the `no-results` and `no-items` slots, in the app's language and with their
 * buttons. Only the e2e sees whether the embedded tabular draws them.
 */
import { expect, test } from '@playwright/test';
import { COLLECTION_NAME, EMPTY_COLLECTION_NAME } from '../helper-collection';
import { apiRequest } from '../helpers/directus-api';
import { createMapGridBookmark, ensureMapGridPreset } from '../helpers/mapgrid-preset';
import { setupTestEnvironment } from '../setup';
import { GRID_PANE, login, MAP, openCollection, ROWS } from './helpers/mapgrid-page';

const EMPTY_STATE = `${GRID_PANE} .v-info`;
const NO_RECORD = { _and: [{ name: { _eq: 'no record has this name' } }] };

let bookmark = '';

test.beforeAll(async () => {
  await setupTestEnvironment();
  await ensureMapGridPreset(COLLECTION_NAME);
  await ensureMapGridPreset(EMPTY_COLLECTION_NAME);
  bookmark = await createMapGridBookmark('Nothing found', { filter: NO_RECORD });
});

test.afterAll(async () => {
  await apiRequest('DELETE', `/presets/${bookmark}`);
});

test.describe('MapGrid — a grid with no row', () => {
  test('a filter that finds nothing draws the page\'s "no results", and clearing it brings the rows', async ({
    page,
  }) => {
    await login(page);
    await page.goto(`/admin/content/${COLLECTION_NAME}?bookmark=${bookmark}`);
    await expect(page.locator(MAP)).toBeVisible({ timeout: 60_000 });

    const state = page.locator(EMPTY_STATE);
    await expect(state).toContainText('No Results', { timeout: 30_000 });

    await state.getByRole('button', { name: 'Clear Filters' }).click();

    await expect(page.locator(ROWS).first()).toBeVisible({ timeout: 30_000 });
    await expect(state).toHaveCount(0);
  });

  test('a collection without records draws the page\'s "no items"', async ({ page }) => {
    await login(page);
    await page.goto(`/admin/content/${EMPTY_COLLECTION_NAME}`);
    await expect(page.locator(MAP)).toBeVisible({ timeout: 60_000 });

    await expect(page.locator(EMPTY_STATE)).toContainText('No Items', { timeout: 30_000 });
  });

  test('a grid with rows draws none of it', async ({ page }) => {
    await login(page);
    await openCollection(page);

    await expect(page.locator(EMPTY_STATE)).toHaveCount(0);
  });
});
