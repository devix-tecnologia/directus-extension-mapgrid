/**
 * The height the MapGrid takes when it opens: all of the window below where it
 * starts, shared between the map and the grid.
 *
 * Only the e2e sees this one. The Directus 11 shell mounts with the navigation
 * stacked above the content and lays the panes side by side a frame later, so a
 * layout that measured where it starts once, at mount, kept a height short by
 * the navigation's — more collections and bookmarks, shorter layout.
 */
import { expect, type Page, test } from '@playwright/test';
import { COLLECTION_NAME } from '../helper-collection';
import { createMapGridBookmark, deleteAllPresetsFor } from '../helpers/mapgrid-preset';
import { setupTestEnvironment } from '../setup';
import { GRID_PANE, login, MAP, MAP_PANE } from './helpers/mapgrid-page';

const LAYOUT = '.mapgrid-layout';
const CONTAINER = '.mapgrid-container';
const NO_RECORD = { _and: [{ name: { _eq: 'no record has this name' } }] };

interface Bookmarks {
  empty: string;
  full: string;
  shared: string;
}

const bookmarks: Bookmarks = { empty: '', full: '', shared: '' };

/** Waits for the map alone: a grid that found nothing draws no table. */
const mapIsUp = (page: Page): Promise<void> =>
  expect(page.locator(MAP)).toBeVisible({ timeout: 60_000 });

const openBookmark = async (page: Page, id: string): Promise<void> => {
  await page.goto(`/admin/content/${COLLECTION_NAME}?bookmark=${id}`);
  await mapIsUp(page);
};

/** What is left of the window under the layout; zero when it takes it all. */
const leftUnder = (page: Page): Promise<number> =>
  page.evaluate((selector) => {
    const layout = document.querySelector(selector);
    if (!layout) return Number.NaN;
    return Math.round(window.innerHeight - layout.getBoundingClientRect().bottom);
  }, LAYOUT);

const ICONS_ONLY = 80;

/** Collapsed, the right sidebar keeps its width and goes past the window: only its icons are left in sight. */
const expectSidebarCollapsed = (page: Page): Promise<void> =>
  expect
    .poll(
      async () => {
        const left = (await page.locator('#sidebar').boundingBox())?.x ?? Number.NaN;
        return (page.viewportSize()?.width ?? Number.NaN) - left;
      },
      { timeout: 15_000 }
    )
    .toBeLessThanOrEqual(ICONS_ONLY);

/** The bands left around the panes, inside the shell's content area. */
const bandsAround = (page: Page): Promise<{ left: number; right: number; bottom: number }> =>
  page.evaluate((selector) => {
    const container = document.querySelector(selector);
    const area = container?.closest('main') ?? container?.parentElement?.parentElement;
    if (!container || !area) return { left: Number.NaN, right: Number.NaN, bottom: Number.NaN };
    const inner = container.getBoundingClientRect();
    const outer = area.getBoundingClientRect();
    return {
      left: Math.round(inner.left - outer.left),
      right: Math.round(outer.right - inner.right),
      bottom: Math.round(window.innerHeight - inner.bottom),
    };
  }, CONTAINER);

const heightOf = async (page: Page, selector: string): Promise<number> =>
  (await page.locator(selector).boundingBox())?.height ?? 0;

const expectWholeHeight = async (page: Page): Promise<void> => {
  await expect.poll(() => leftUnder(page), { timeout: 15_000 }).toBe(0);
  const window = page.viewportSize()?.height ?? 0;
  expect(await heightOf(page, LAYOUT)).toBeGreaterThan(window * 0.85);
};

test.beforeAll(async () => {
  await setupTestEnvironment();
  await deleteAllPresetsFor(COLLECTION_NAME);
  bookmarks.empty = await createMapGridBookmark('Nothing found', { filter: NO_RECORD });
  bookmarks.full = await createMapGridBookmark('Every record');
  bookmarks.shared = await createMapGridBookmark('Map at 55%', { options: { mapShare: 0.55 } });
});

test.afterAll(async () => {
  await deleteAllPresetsFor(COLLECTION_NAME);
});

test.describe('MapGrid — the height it opens with', () => {
  test('a global bookmark whose filter finds nothing opens on the whole height', async ({
    page,
  }) => {
    await login(page);
    await openBookmark(page, bookmarks.empty);

    await expectWholeHeight(page);
  });

  test('with records in the grid, it opens on the whole height', async ({ page }) => {
    await login(page);
    await openBookmark(page, bookmarks.full);

    await expectWholeHeight(page);
  });

  test('on a first visit, when the sidebar is collapsed on the way in, it opens on the whole height', async ({
    page,
  }) => {
    await login(page, false);
    await openBookmark(page, bookmarks.full);

    await expectSidebarCollapsed(page);
    await expectWholeHeight(page);
  });

  test('reloading on the bookmark keeps the whole height', async ({ page }) => {
    await login(page);
    await openBookmark(page, bookmarks.empty);
    await page.reload();
    await mapIsUp(page);

    await expectWholeHeight(page);
  });

  test('going from one bookmark to another in the navigation keeps the whole height', async ({
    page,
  }) => {
    await login(page);
    await openBookmark(page, bookmarks.full);
    await page.getByRole('link', { name: 'Nothing found' }).click();
    await page.waitForURL(new RegExp(`bookmark=${bookmarks.empty}`));
    await mapIsUp(page);

    await expectWholeHeight(page);
  });

  test('the map and the grid reach the edges of the content area, with no band around them', async ({
    page,
  }) => {
    await login(page);
    await openBookmark(page, bookmarks.full);
    await expectWholeHeight(page);

    await expect.poll(() => bandsAround(page)).toEqual({ left: 0, right: 0, bottom: 0 });
  });

  test('the grid takes about 30% of that height when the bookmark stores no share', async ({
    page,
  }) => {
    await login(page);
    await openBookmark(page, bookmarks.full);
    await expectWholeHeight(page);

    const container = await heightOf(page, CONTAINER);
    expect((await heightOf(page, GRID_PANE)) / container).toBeCloseTo(0.3, 1);
    expect(await heightOf(page, MAP_PANE)).toBeGreaterThan(container * 0.55);
  });

  test('the share a bookmark stores is the one it opens with', async ({ page }) => {
    await login(page);
    await openBookmark(page, bookmarks.shared);
    await expectWholeHeight(page);

    const container = await heightOf(page, CONTAINER);
    expect((await heightOf(page, GRID_PANE)) / container).toBeCloseTo(0.45, 1);
  });
});
