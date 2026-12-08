import { expect, test, type Page } from '@playwright/test';

const car = (page: Page, name: string) => page.getByRole('radio', { name });
const OCTAVIA = 'Škoda Octavia Combi 2019';
const YARIS = 'Toyota Yaris Hybrid 2017';
const FABIA = 'Škoda Fabia 2026';

// Drag inside the car content (below the header, above the drawer bar, away from the 24 px edges).
async function drag(page: Page, dx: number, dy = 0) {
  const x = 300;
  const y = 450;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + dx, y + dy, { steps: 10 });
  await page.mouse.up();
}

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await expect(car(page, OCTAVIA)).toHaveAttribute('aria-checked', 'true');
});

test('swipe left/right changes car, clamped at the ends', async ({ page }) => {
  await drag(page, -180);
  await expect(car(page, YARIS)).toHaveAttribute('aria-checked', 'true');
  await expect(page.getByText('Przegląd roczny — po terminie')).toBeVisible();

  await drag(page, -180);
  await expect(car(page, FABIA)).toHaveAttribute('aria-checked', 'true');
  await expect(page.getByText('Brak historii serwisowej')).toBeVisible();

  await drag(page, -180);
  await expect(car(page, FABIA)).toHaveAttribute('aria-checked', 'true');

  await drag(page, 180);
  await expect(car(page, YARIS)).toHaveAttribute('aria-checked', 'true');
  await expect(page.getByText('Przegląd roczny — po terminie')).toBeVisible();
});

// Negative cases: the pan must not fire, so assert the state stays put after the drag.
test('short drag does not change car', async ({ page }) => {
  await drag(page, -30);
  await expect(car(page, OCTAVIA)).toHaveAttribute('aria-checked', 'true');
  await expect(page.getByText('Klocki hamulcowe (przód) — wkrótce')).toBeVisible();
});

test('mostly vertical drag does not change car', async ({ page }) => {
  await drag(page, -80, 200);
  await expect(car(page, OCTAVIA)).toHaveAttribute('aria-checked', 'true');
  await expect(page.getByText('Klocki hamulcowe (przód) — wkrótce')).toBeVisible();
});
