import { expect, test, type Page } from '@playwright/test';
import tips from '../src/data/tips.json';

const plTips = tips.tips.map((t) => t.text.pl);
const noteButton = (page: Page) => page.getByRole('button', { name: 'Notatka mechanika' });

// The sheet ignores toggles mid-animation, so wait until the button stops moving.
async function settled(page: Page) {
  let prev = NaN;
  await expect
    .poll(async () => {
      const y = (await noteButton(page).boundingBox())?.y ?? NaN;
      const still = y === prev;
      prev = y;
      return still;
    })
    .toBe(true);
}

// The visible tip is the one tip text that appears on the page.
async function visibleTip(page: Page): Promise<string> {
  for (const tip of plTips) {
    if (await page.getByText(tip, { exact: true }).isVisible()) return tip;
  }
  throw new Error('no known tip visible');
}

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Ustawienia' })).toBeVisible();
});

test('main screen renders data-driven content', async ({ page }) => {
  for (const name of ['Škoda Octavia Combi 2019', 'Toyota Yaris Hybrid 2017', 'Škoda Fabia 2026']) {
    await expect(page.getByRole('radio', { name })).toBeVisible();
  }
  await expect(page.getByText('Klocki hamulcowe (przód) — wkrótce')).toBeVisible();
  await expect(page.getByText(/2\s?340\s?km/).first()).toBeVisible();
});

test('selecting a car changes the screen', async ({ page }) => {
  const octavia = page.getByRole('radio', { name: 'Škoda Octavia Combi 2019' });
  const yaris = page.getByRole('radio', { name: 'Toyota Yaris Hybrid 2017' });
  await yaris.click();
  await expect(yaris).toHaveAttribute('aria-checked', 'true');
  await expect(page.getByText('Przegląd roczny — po terminie')).toBeVisible();
  await expect(page.getByText('Klocki hamulcowe (przód) — wkrótce')).toHaveCount(0);
  await expect(octavia).toHaveAttribute('aria-checked', 'false');
  await page.getByRole('radio', { name: 'Škoda Fabia 2026' }).click();
  await expect(page.getByText('Brak historii serwisowej')).toBeVisible();
});

test('drawer opens with tip, image and chart, then closes', async ({ page }) => {
  const btn = noteButton(page);
  await expect(btn).toHaveAttribute('aria-expanded', 'false');
  await btn.click();
  await expect(btn).toHaveAttribute('aria-expanded', 'true');
  await expect(page.getByText('NOTATKA MECHANIKA', { exact: true })).toBeVisible();
  await expect.poll(() => visibleTip(page).catch(() => '')).not.toBe('');
  await expect(page.getByRole('img', { name: 'Škoda Octavia Combi 2019' })).toBeVisible();
  await expect(page.getByText(/Jeździsz ~.*km \/ mies\./)).toBeVisible();
  await settled(page);

  await btn.click();
  await expect(btn).toHaveAttribute('aria-expanded', 'false');
  // the sheet slides off-screen (stays mounted), so check the viewport, not the DOM
  await expect(page.getByText('NOTATKA MECHANIKA', { exact: true })).not.toBeInViewport();
});

test('chart conclusion agrees with an overdue sticker', async ({ page }) => {
  // Yaris: service date has passed but km are still left — the chart must not promise a future service
  await page.getByRole('radio', { name: 'Toyota Yaris Hybrid 2017' }).click();
  await expect(page.getByText('SERWIS PO TERMINIE')).toBeVisible();
  await noteButton(page).click();
  await expect(page.getByText('Serwis jest już po terminie')).toBeVisible();
  await expect(page.getByText(/serwis za ~/)).toHaveCount(0);
});

test('random tip differs between opens', async ({ page }) => {
  const btn = noteButton(page);
  await btn.click();
  await expect(btn).toHaveAttribute('aria-expanded', 'true');
  await settled(page);
  let first = '';
  await expect.poll(async () => (first = await visibleTip(page).catch(() => ''))).not.toBe('');
  await btn.click();
  await expect(btn).toHaveAttribute('aria-expanded', 'false');
  await settled(page);
  await btn.click();
  await expect(btn).toHaveAttribute('aria-expanded', 'true');
  await expect.poll(() => visibleTip(page).catch(() => first)).not.toBe(first);
});

test('language switch translates the screen', async ({ page }) => {
  await page.getByRole('button', { name: 'Ustawienia' }).click();
  await page.getByRole('radio', { name: 'English' }).click();
  await expect(page.getByText('Front brake pads due soon')).toBeVisible();
});
