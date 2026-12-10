import { expect, test, type Page } from '@playwright/test';

const EMAIL = 'contractor@example.invalid';
const PASSWORD = 'demo-only-password-123';

async function checkLayout(page: Page, checkAccountComposition = false) {
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  const logo = page.getByRole('img', { name: 'GawaYad logo' });
  // The compact mobile workspace header keeps the logo inside the drawer.
  if (
    !(await page.getByRole('button', { name: 'Menu', exact: true }).isVisible())
  ) {
    await expect(logo).toBeVisible();
    await expect
      .poll(() =>
        logo.evaluate(
          (image: HTMLImageElement) => image.complete && image.naturalWidth > 0,
        ),
      )
      .toBe(true);
  }
  for (const input of await page.locator('input').all()) {
    await expect(input).toBeVisible();
    const box = await input.evaluate((element) => {
      const bounds = element.getBoundingClientRect();
      return {
        left: bounds.left,
        right: bounds.right,
        width: window.innerWidth,
      };
    });
    expect(box.left).toBeGreaterThanOrEqual(0);
    expect(box.right).toBeLessThanOrEqual(box.width);
  }
  if (!checkAccountComposition) return;
  const hero = await page
    .getByRole('region', {
      name: /Your contractor work, managed with clarity/i,
    })
    .boundingBox();
  const card = await page
    .getByRole('region', {
      name: /^(Log in|Contractor registration)$/,
    })
    .boundingBox();
  expect(hero).not.toBeNull();
  expect(card).not.toBeNull();
  if (!hero || !card) throw new Error('Account composition is missing');
  if ((page.viewportSize()?.width ?? 0) >= 1024) {
    expect(hero.x + hero.width).toBeLessThanOrEqual(card.x);
    expect(
      Math.abs(hero.y + hero.height / 2 - card.y - card.height / 2),
    ).toBeLessThan(2);
  } else {
    expect(hero.y + hero.height).toBeLessThanOrEqual(card.y);
  }
}

async function checkContractorSignup(page: Page) {
  await page.getByRole('button', { name: 'Sign up', exact: true }).click();
  await expect(page.getByRole('radio')).toHaveCount(0);
  await expect(page.getByText(/Homeowner|Administrator/i)).toHaveCount(0);
  await page.getByLabel('Full name').fill('Demo Person');
  await page.getByLabel('Email address').fill(EMAIL);
  await page.getByLabel('Phone number').fill('123');
  await page.getByLabel('City').fill('Quezon City');
  await page.getByLabel('Password', { exact: true }).fill(PASSWORD);
  await page.getByRole('button', { name: 'Create contractor profile' }).click();
  await expect(page.getByRole('status')).toContainText('valid phone number');
  await page.getByLabel('Phone number').fill('09175550132');
  await checkLayout(page, true);
  await page.getByRole('button', { name: 'Create contractor profile' }).click();
  await expect(page.getByRole('note')).toContainText('Demo data only');
  await expect(
    page.getByRole('heading', {
      level: 1,
      name: 'Contractor dashboard',
    }),
  ).toBeVisible();
  await expect(page.getByText('Draft').first()).toBeVisible();
  const menu = page.getByRole('button', { name: 'Menu', exact: true });
  if (await menu.isVisible()) await menu.click();
  await page.getByRole('button', { name: 'Exit demo' }).click();
  await expect(
    page.getByRole('heading', { level: 2, name: 'Log in' }),
  ).toBeFocused();
}

for (const width of [320, 768, 1024, 1440]) {
  test(`Contractor account flow and responsive layout at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    const errors: string[] = [];
    const submissions: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => {
      if (['error', 'warning'].includes(message.type()))
        errors.push(message.text());
    });
    page.on('request', (request) => {
      if (request.method() !== 'GET') submissions.push(request.method());
    });
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 2 })).toHaveText('Log in');
    await expect(page.getByText(/administrator|homeowner/i)).toHaveCount(0);
    await expect(page.getByLabel(/scenario/i)).toHaveCount(0);
    await expect(page.getByText(/Demo only/)).toBeVisible();
    await checkLayout(page, true);
    await page.keyboard.press('Tab');
    await expect(page.getByLabel('Email', { exact: true })).toBeFocused();
    await checkContractorSignup(page);
    await page.getByRole('button', { name: 'Try contractor demo' }).click();
    await expect(
      page.getByRole('heading', { level: 1, name: 'Contractor dashboard' }),
    ).toBeVisible();
    await expect(page.getByLabel(/scenario/i)).toHaveCount(0);
    await checkLayout(page);

    expect(submissions).toEqual([]);
    expect(errors).toEqual([]);
  });
}
