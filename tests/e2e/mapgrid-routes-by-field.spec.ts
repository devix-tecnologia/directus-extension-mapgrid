/**
 * Task 036: the records joined into routes by a field, in the order of the time.
 *
 * The newest 25 readings of the seed are of three plates, which is what a page
 * of a real collection looks like: several vehicles mixed in one list.
 */
import { expect, type Page, test } from '@playwright/test';
import { ensureLprCollection } from '../helpers/lpr-collection';
import { setupTestEnvironment } from '../setup';
import { cameraOn, openLpr } from './helpers/lpr-page';
import { HEADERS, MAP_PANE, ROWS } from './helpers/mapgrid-page';

const ROUTES = `${MAP_PANE} [data-route]`;
const PLATES_ON_THE_PAGE = ['PPX8F41', 'QRS5A12', 'RQP4C58'];

/** Wide enough for the three municipalities the readings are in. */
const camera = cameraOn('LPR-22283', 10);

const routeKeys = async (page: Page): Promise<string[]> =>
  (
    await page
      .locator(ROUTES)
      .evaluateAll((routes) => routes.map((route) => route.getAttribute('data-route') ?? ''))
  ).sort();

/** Where each route starts and ends, which says the order its records were joined in. */
const routeEnds = (page: Page): Promise<Record<string, string>> =>
  page.locator(ROUTES).evaluateAll((routes) =>
    Object.fromEntries(
      routes.map((route) => {
        const legs = Array.from(route.querySelectorAll('.map-routes__line'));
        const first = legs[0]?.getAttribute('points')?.split(' ')[0];
        const lastLeg = legs[legs.length - 1]?.getAttribute('points')?.split(' ') ?? [];
        const last = lastLeg[lastLeg.length - 1];
        return [route.getAttribute('data-route') ?? '', `${first} → ${last}`];
      })
    )
  );

const openWithRoutes = (
  page: Page,
  query: Record<string, unknown> = {},
  options: Record<string, unknown> = {}
) =>
  openLpr(page, {
    options: {
      routeField: 'plate',
      playbackTimeField: 'captured_at',
      cameraTracking: 'off',
      trailLength: 0,
      map: { geometryField: 'location', cameraOptions: camera },
      ...options,
    },
    query: { sort: ['-captured_at'], ...query },
  });

test.beforeAll(async () => {
  await setupTestEnvironment();
  await ensureLprCollection();
});

test.describe('MapGrid — the routes', () => {
  test('draws one route per plate on the page', async ({ page }) => {
    await openWithRoutes(page);

    await expect.poll(() => routeKeys(page), { timeout: 30_000 }).toEqual(PLATES_ON_THE_PAGE);
  });

  test('draws none while no field joins the records', async ({ page }) => {
    await openWithRoutes(page, {}, { routeField: '' });

    await expect(page.locator(ROWS).first()).toBeVisible();
    await expect(page.locator(`${MAP_PANE} [data-routes]`)).toHaveCount(0);
  });

  test('joins by a field that is not a column of the grid', async ({ page }) => {
    await openWithRoutes(page, { fields: ['captured_at', 'equipment_label'] });

    await expect.poll(() => routeKeys(page), { timeout: 30_000 }).toEqual(PLATES_ON_THE_PAGE);
    const headers = (await page.locator(HEADERS).allInnerTexts()).join(' ').toLowerCase();
    expect(headers).not.toContain('plate');
  });

  test('keeps each route in time order when the grid is turned around', async ({
    page,
    browser,
  }) => {
    await openWithRoutes(page);
    await expect.poll(() => routeKeys(page), { timeout: 30_000 }).toEqual(PLATES_ON_THE_PAGE);
    const newestFirst = await routeEnds(page);

    const context = await browser.newContext({ viewport: page.viewportSize() });
    const oldestFirst = await context.newPage();
    await openWithRoutes(oldestFirst, { sort: ['captured_at'], page: 2 });
    await expect.poll(() => routeKeys(oldestFirst), { timeout: 30_000 }).toContain('QRS5A12');

    expect((await routeEnds(oldestFirst)).QRS5A12).toBe(newestFirst.QRS5A12);
    await context.close();
  });

  test('marks the route of the record that is clicked', async ({ page }) => {
    await openWithRoutes(page);
    await expect.poll(() => routeKeys(page), { timeout: 30_000 }).toEqual(PLATES_ON_THE_PAGE);

    await page.locator(ROWS, { hasText: 'QRS5A12' }).first().click();

    await expect(page.locator(`${MAP_PANE} [data-route="QRS5A12"]`)).toHaveClass(
      /map-routes__route--current/
    );
    await expect(page.locator(`${MAP_PANE} [data-route="RQP4C58"]`)).toHaveClass(
      /map-routes__route--aside/
    );
  });
});
