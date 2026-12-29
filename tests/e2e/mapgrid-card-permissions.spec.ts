/** Task 038: the card opens with what the person can read, and leaves out the rest. */
import { expect, type Page, test } from '@playwright/test';
import { ensureLprCollection, ensureLprMapGrid, LPR_COLLECTION } from '../helpers/lpr-collection';
import {
  ensureRestrictedUser,
  fieldsSeenBy,
  type RestrictedUser,
} from '../helpers/restricted-user';
import { setupTestEnvironment } from '../setup';
import { login, MAP, ROWS } from './helpers/mapgrid-page';

const CARD = '[data-capture-card]';
const LABELS = `${CARD} .capture-card__fields dt`;

const READ_BY_ALL = ['id', 'plate', 'captured_at', 'location', 'municipality'];

const openWithCard = async (page: Page, user: RestrictedUser): Promise<void> => {
  await ensureLprMapGrid({
    options: {
      showCard: true,
      cameraTracking: 'off',
      cardImageField: 'photo',
      cardRows: [
        { template: '{{plate}}' },
        { label: 'Municipality', template: '{{municipality}}' },
        { label: 'Neighbourhood', template: '{{neighbourhood}}' },
        { label: 'Place', template: '{{neighbourhood}}, {{municipality}}' },
      ],
    },
    query: { fields: ['plate', 'captured_at', 'municipality', 'neighbourhood'] },
  });
  await login(page, true, user);
  await page.goto(`/admin/content/${LPR_COLLECTION}`);
  await expect(page.locator(MAP)).toBeVisible({ timeout: 60_000 });
  await expect(page.locator(ROWS).first()).toBeVisible({ timeout: 60_000 });
  await page.locator(ROWS).first().click();
};

/** The requests for records Directus refuses: one forbidden field refuses the whole of it. */
const refusedRecordRequests = (page: Page): string[] => {
  const refused: string[] = [];
  page.on('response', (response) => {
    if (response.status() === 403 && response.url().includes('/items/')) {
      refused.push(decodeURIComponent(response.url()));
    }
  });
  return refused;
};

const labels = async (page: Page): Promise<string[]> =>
  (await page.locator(LABELS).allInnerTexts()).map((label) => label.trim());

test.beforeAll(async () => {
  await setupTestEnvironment();
  await ensureLprCollection();
});

test.describe('MapGrid — the card for someone who cannot read every field', () => {
  test('Directus tells the app only the fields the person reads', async () => {
    const user = await ensureRestrictedUser('no-neighbourhood', [
      { collection: LPR_COLLECTION, fields: [...READ_BY_ALL, 'photo'] },
      { collection: 'directus_files', fields: ['*'] },
    ]);

    const seen = await fieldsSeenBy(user, LPR_COLLECTION);

    expect(seen).toContain('municipality');
    expect(seen).not.toContain('neighbourhood');
  });

  test('opens without the line of a field the person cannot read', async ({ page }) => {
    const user = await ensureRestrictedUser('no-neighbourhood', [
      { collection: LPR_COLLECTION, fields: [...READ_BY_ALL, 'photo'] },
      { collection: 'directus_files', fields: ['*'] },
    ]);

    const refused = refusedRecordRequests(page);
    await openWithCard(page, user);

    await expect(page.locator(CARD)).toBeVisible({ timeout: 30_000 });
    await expect(page.locator(`${CARD} [data-capture-title]`)).toHaveText('RQP4C58');
    await expect.poll(() => labels(page)).toContain('Municipality');
    // the map's own template names fields this person does not read
    expect(refused).toEqual([]);
    expect(await labels(page)).toContain('Coordinates');
    await expect
      .poll(() =>
        page
          .locator(`${CARD} [data-capture-photo] img`)
          .evaluate((image) => (image as HTMLImageElement).naturalWidth)
      )
      .toBeGreaterThan(0);
    expect(await labels(page)).not.toContain('Neighbourhood');
    expect(await labels(page)).not.toContain('Place');
  });

  test('opens without the photo for someone who reads neither its field nor the files', async ({
    page,
  }) => {
    const user = await ensureRestrictedUser('no-photo', [
      { collection: LPR_COLLECTION, fields: [...READ_BY_ALL, 'neighbourhood'] },
    ]);

    await openWithCard(page, user);

    await expect(page.locator(CARD)).toBeVisible({ timeout: 30_000 });
    await expect(page.locator(`${CARD} [data-capture-title]`)).toHaveText('RQP4C58');
    await expect.poll(() => labels(page)).toContain('Neighbourhood');
    await expect(page.locator(`${CARD} [data-capture-photo]`)).toHaveCount(0);
  });
});
