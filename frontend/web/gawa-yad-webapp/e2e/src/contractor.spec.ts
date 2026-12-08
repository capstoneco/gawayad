import { expect, test, type Page } from '@playwright/test';

const WIDTHS = [320, 768, 1024, 1440];
// WebKit on macOS uses Option-Tab to include buttons in keyboard navigation.
const NEXT_CONTROL_KEY = { chromium: 'Tab', firefox: 'Tab', webkit: 'Alt+Tab' };

async function checkWorkspaceLayout(page: Page) {
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  for (const input of await page.locator('input:visible').all()) {
    const bounds = await input.boundingBox();
    expect(bounds).not.toBeNull();
    const viewportWidth = page.viewportSize()?.width ?? 0;
    if (bounds) {
      expect(bounds.x).toBeGreaterThanOrEqual(0);
      expect(bounds.x + bounds.width).toBeLessThanOrEqual(viewportWidth);
    }
  }
}

async function captureWorkspaceScreenshot(
  page: Page,
  width: number,
  browserName: string,
  screen = 'dashboard',
) {
  if (browserName !== 'chromium') return;
  if (screen.startsWith('screening')) {
    await page
      .getByRole('heading', { level: 1 })
      .press(process.platform === 'darwin' ? 'Meta+ArrowUp' : 'Control+Home');
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  }
  const projectScreenshots: Record<string, string> = {
    'screening-320': '/tmp/gawayad-screening-mobile.png',
    'screening-768': '/tmp/gawayad-screening-tablet.png',
    'screening-1024': '/tmp/gawayad-screening-1024.png',
    'screening-1440': '/tmp/gawayad-screening-desktop.png',
    'screening-error-320': '/tmp/gawayad-screening-error-mobile.png',
    'screening-error-1440': '/tmp/gawayad-screening-error-desktop.png',
    'screening-pending-1440': '/tmp/gawayad-screening-pending.png',
    'screening-follow-up-320': '/tmp/gawayad-screening-follow-up-mobile.png',
    'screening-follow-up-1440': '/tmp/gawayad-screening-follow-up-desktop.png',
    'screening-records-1440': '/tmp/gawayad-screening-records.png',
    'profile-320': '/tmp/gawayad-profile-mobile.png',
    'profile-768': '/tmp/gawayad-profile-tablet.png',
    'profile-1024': '/tmp/gawayad-profile-1024.png',
    'profile-1440': '/tmp/gawayad-profile-desktop.png',
    'profile-business-1440': '/tmp/gawayad-profile-business.png',
    'profile-areas-1440': '/tmp/gawayad-profile-areas.png',
    'profile-projects-1440': '/tmp/gawayad-profile-projects.png',
    'profile-error-320': '/tmp/gawayad-profile-error-mobile.png',
    'profile-error-1440': '/tmp/gawayad-profile-error-desktop.png',
    'inspection-320': '/tmp/gawayad-inspection-mobile.png',
    'inspection-768': '/tmp/gawayad-inspection-tablet.png',
    'inspection-1024': '/tmp/gawayad-inspection-1024.png',
    'inspection-1440': '/tmp/gawayad-inspection-desktop.png',
    'inspection-history-1440': '/tmp/gawayad-inspection-history.png',
    'inspection-rework-320': '/tmp/gawayad-inspection-rework-mobile.png',
    'inspection-rework-1440': '/tmp/gawayad-inspection-rework-desktop.png',
    'closure-320': '/tmp/gawayad-closure-mobile.png',
    'closure-768': '/tmp/gawayad-closure-tablet.png',
    'closure-1024': '/tmp/gawayad-closure-1024.png',
    'closure-1440': '/tmp/gawayad-closure-desktop.png',
    'closure-detail-320': '/tmp/gawayad-closure-detail-mobile.png',
    'closure-detail-1440': '/tmp/gawayad-closure-detail-desktop.png',
    'closure-submitted-1440': '/tmp/gawayad-closure-submitted.png',
    'payments-320': '/tmp/gawayad-payments-mobile.png',
    'payments-768': '/tmp/gawayad-payments-tablet.png',
    'payments-1024': '/tmp/gawayad-payments-1024.png',
    'payments-1440': '/tmp/gawayad-payments-desktop.png',
    'payments-empty-1440': '/tmp/gawayad-payments-empty.png',
    'projects-320': '/tmp/gawayad-projects-reference-mobile.png',
    'projects-1024': '/tmp/gawayad-projects-reference-tablet.png',
    'projects-1440': '/tmp/gawayad-projects-reference-desktop.png',
    'project-detail-1440': '/tmp/gawayad-projects-reference-detail.png',
    'project-empty-1440': '/tmp/gawayad-projects-reference-empty.png',
  };
  const projectPath = projectScreenshots[`${screen}-${width}`];
  if (projectPath) {
    await page.screenshot({ path: projectPath, fullPage: true });
    return;
  }
  if (![320, 1440].includes(width)) return;
  const device = width === 320 ? 'mobile' : 'desktop';
  await page.screenshot({
    path: `/tmp/gawayad-aligned-${device}-${screen}.png`,
    fullPage: true,
  });
}

async function openSection(page: Page, section: string, title: RegExp) {
  const menu = page.getByRole('button', { name: 'Menu' });
  if (await menu.isVisible()) {
    if ((await menu.getAttribute('aria-expanded')) === 'false')
      await menu.click();
  }
  const navigationButton = page
    .getByRole('navigation', {
      name: 'Contractor workspace',
      includeHidden: true,
    })
    .getByRole('button', {
      name: section,
      exact: true,
      includeHidden: true,
    });
  await navigationButton.click();
  await expect(
    page.getByRole('heading', { level: 1, name: title }),
  ).toBeVisible();
  await expect(
    page.getByRole('banner').getByText(section, { exact: true }),
  ).toBeVisible();
  await expect(page.getByRole('note')).toContainText('Demo data only');
  await expect(navigationButton).toHaveAttribute('aria-current', 'page');
}

async function checkPaymentNavigation(page: Page, width: number) {
  await checkWorkspaceLayout(page);
  if (width >= 768) {
    const sidebar = await page.getByRole('complementary').boundingBox();
    expect(sidebar).not.toBeNull();
    expect(sidebar?.width).toBe(232);
  }
  await expect(
    page
      .getByRole('table', { name: 'Milestone payments' })
      .getByRole('columnheader'),
  ).toHaveCount(5);
}

function opportunityCard(page: Page, title: string) {
  return page
    .getByRole('article')
    .filter({ has: page.getByRole('heading', { level: 2, name: title }) });
}

async function captureOpportunityScreenshot(
  page: Page,
  width: number,
  browserName: string,
  screen: 'list' | 'menu' | 'details' | 'empty',
) {
  if (browserName !== 'chromium') return;
  const paths: Record<string, string> = {
    'list-320': '/tmp/gawayad-opportunities-mobile.png',
    'list-1440': '/tmp/gawayad-opportunities-desktop.png',
    'menu-320': '/tmp/gawayad-opportunities-menu.png',
    'details-1440': '/tmp/gawayad-opportunities-details.png',
    'empty-1440': '/tmp/gawayad-opportunities-empty.png',
  };
  const path = paths[`${screen}-${width}`];
  if (path) await page.screenshot({ path, fullPage: true });
}

async function manageProject(page: Page, title: string) {
  await page
    .getByRole('listitem')
    .filter({ has: page.getByRole('heading', { level: 2, name: title }) })
    .getByRole('button', { name: 'Manage milestones', exact: true })
    .click();
}

async function selectScenario(page: Page, scenario: string) {
  const controls = page.locator('details').filter({
    has: page.getByText('Developer preview · External fixture states only', {
      exact: true,
    }),
  });
  if (
    !(await controls.evaluate(
      (details) => (details as HTMLDetailsElement).open,
    ))
  ) {
    await controls.locator('summary').click();
  }
  await page.getByLabel('Mock external-state scenario').selectOption(scenario);
}

async function setFile(
  page: Page,
  index: number,
  name: string,
  mimeType: string,
) {
  await page
    .locator('input[type="file"]')
    .nth(index)
    .setInputFiles({
      name,
      mimeType,
      buffer: Buffer.from('mock file metadata only'),
    });
}

for (const width of WIDTHS) {
  test(`contractor MVP journey and responsive layout at ${width}px`, async ({
    page,
    browserName,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    const errors: string[] = [];
    const writes: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => {
      if (['error', 'warning'].includes(message.type()))
        errors.push(message.text());
    });
    page.on('request', (request) => {
      if (request.method() !== 'GET') writes.push(request.method());
    });

    await page.goto('/');
    await expect(page.getByRole('heading', { level: 2 })).toHaveText('Log in');
    await expect(page.getByText(/administrator|homeowner/i)).toHaveCount(0);
    await expect(page.getByLabel(/scenario/i)).toHaveCount(0);
    await page.getByRole('button', { name: 'Try contractor demo' }).click();
    await expect(
      page.getByRole('heading', { level: 1, name: /^Contractor dashboard$/i }),
    ).toBeVisible();
    await expect(page.getByLabel(/scenario/i)).toHaveCount(0);
    await checkWorkspaceLayout(page);
    await captureWorkspaceScreenshot(page, width, browserName);

    await openSection(page, 'Profile', /^Profile$/i);
    await expect(
      page.getByRole('heading', { level: 1, name: 'Profile' }),
    ).toBeFocused();
    await expect(page.getByRole('tab')).toHaveCount(4);
    await expect(page.locator('input[type="file"]')).toHaveCount(0);
    await checkWorkspaceLayout(page);
    await captureWorkspaceScreenshot(page, width, browserName, 'profile');
    await page.keyboard.press(NEXT_CONTROL_KEY[browserName]);
    await expect(
      page.getByRole('tab', { name: 'Contact', exact: true }),
    ).toBeFocused();
    await page.keyboard.press('ArrowRight');
    await expect(
      page.getByRole('tab', { name: 'Business', exact: true }),
    ).toBeFocused();
    await expect(
      page.getByRole('tabpanel', { name: 'Business', exact: true }),
    ).toBeVisible();
    await checkWorkspaceLayout(page);
    await captureWorkspaceScreenshot(
      page,
      width,
      browserName,
      'profile-business',
    );
    await page
      .getByRole('textbox', { name: 'Business name', exact: true })
      .fill('   ');
    await page.getByRole('tab', { name: 'Contact', exact: true }).click();
    await page.getByRole('button', { name: 'Save profile' }).click();
    await expect(
      page.getByRole('textbox', { name: 'Business name', exact: true }),
    ).toBeFocused();
    await expect(page.getByRole('alert')).toHaveText(
      'Enter a value, not just spaces.',
    );
    await checkWorkspaceLayout(page);
    const businessTop = await page
      .getByRole('textbox', { name: 'Business name', exact: true })
      .evaluate((input) => input.getBoundingClientRect().top);
    const yearsTop = await page
      .getByRole('spinbutton', { name: 'Years in operation', exact: true })
      .evaluate((input) => input.getBoundingClientRect().top);
    expect(Math.abs(businessTop - yearsTop) <= 1).toBe(width >= 768);
    await captureWorkspaceScreenshot(page, width, browserName, 'profile-error');
    await page.getByRole('button', { name: 'Cancel', exact: true }).click();
    await expect(
      page.getByRole('textbox', { name: 'Business name', exact: true }),
    ).toHaveValue('Santos Residential Works');
    await page.getByRole('tab', { name: 'Service areas', exact: true }).click();
    await checkWorkspaceLayout(page);
    await captureWorkspaceScreenshot(page, width, browserName, 'profile-areas');
    await page.getByRole('tab', { name: 'Projects', exact: true }).click();
    await checkWorkspaceLayout(page);
    await captureWorkspaceScreenshot(
      page,
      width,
      browserName,
      'profile-projects',
    );
    await page.getByRole('button', { name: 'Add project example' }).click();
    await page
      .getByRole('region', { name: 'Project example 2', exact: true })
      .getByRole('textbox', { name: 'Project description', exact: true })
      .fill('Draft extension');
    await page.getByRole('button', { name: 'Save profile' }).click();
    await expect(page.getByRole('alert')).toContainText(
      'Each project example needs',
    );
    await expect(
      page
        .getByRole('region', { name: 'Project example 2', exact: true })
        .getByRole('textbox', { name: 'Location', exact: true }),
    ).toBeFocused();
    await page
      .getByRole('button', { name: 'Remove project example 2', exact: true })
      .click();
    await expect(
      page.getByRole('button', { name: 'Add project example' }),
    ).toBeFocused();
    await expect(
      page.getByRole('region', { name: 'Project example 2', exact: true }),
    ).toHaveCount(0);

    await openSection(page, 'Payments', /^Payments$/i);
    await expect(
      page.getByRole('heading', { level: 1, name: 'Payments' }),
    ).toBeFocused();
    await checkPaymentNavigation(page, width);
    await captureWorkspaceScreenshot(page, width, browserName, 'payments');
    await page.getByRole('button', { name: 'Paid 2', exact: true }).click();
    await expect(
      page.getByText('Structural framing', { exact: true }),
    ).toHaveCount(0);
    await expect(
      page.getByRole('cell', { name: '2026-10-13', exact: true }),
    ).toBeVisible();
    await page.getByRole('button', { name: 'Open 3', exact: true }).click();
    await expect(
      page.getByText('Awaiting homeowner review', { exact: true }),
    ).toBeVisible();
    await expect(
      page.getByText('Site preparation & foundation', { exact: true }),
    ).toHaveCount(0);
    await page.getByRole('button', { name: 'On hold 0', exact: true }).click();
    await expect(page.getByRole('status')).toContainText(
      'No milestones on hold',
    );
    await expect(page.getByRole('table')).toHaveCount(0);
    await captureWorkspaceScreenshot(
      page,
      width,
      browserName,
      'payments-empty',
    );
    await page.getByRole('button', { name: 'All 5', exact: true }).click();
    await expect(
      page.getByRole('table', { name: 'Milestone payments' }),
    ).toBeVisible();
    await checkWorkspaceLayout(page);

    await openSection(page, 'Closure', /^Closure$/i);
    await expect(
      page.getByRole('heading', { level: 1, name: 'Closure' }),
    ).toBeFocused();
    const closureCards = page.getByRole('list', { name: 'Closed projects' });
    await expect(closureCards.getByRole('listitem')).toHaveCount(1);
    await expect(closureCards.getByText('Sampaguita family home')).toHaveCount(
      0,
    );
    await checkWorkspaceLayout(page);
    await captureWorkspaceScreenshot(page, width, browserName, 'closure');
    await page.keyboard.press(NEXT_CONTROL_KEY[browserName]);
    await expect(
      page.getByRole('button', {
        name: 'View closure for Lilac bungalow extension',
      }),
    ).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(
      page.getByRole('heading', { level: 2, name: 'Lilac bungalow extension' }),
    ).toBeFocused();
    await expect(page.getByText(/Passed · 19 August 2026/i)).toBeVisible();
    await expect(
      page.getByText(/North wall paint touch-up completed/i),
    ).toBeVisible();
    await expect(
      page.getByText(/Keys and care notes handed over/i),
    ).toBeVisible();
    await checkWorkspaceLayout(page);
    await captureWorkspaceScreenshot(
      page,
      width,
      browserName,
      'closure-detail',
    );
    await page.getByRole('button', { name: 'Submit feedback' }).click();
    await expect(page.getByText('Write a short comment.')).toBeVisible();
    await expect(page.getByLabel('Feedback', { exact: true })).toBeFocused();
    await page.getByLabel('Feedback', { exact: true }).fill('   ');
    await page.getByRole('button', { name: 'Submit feedback' }).click();
    await expect(page.getByText('Write a short comment.')).toBeVisible();
    await page
      .getByLabel('Feedback', { exact: true })
      .fill('A clear and careful handover.');
    await page.getByRole('button', { name: 'Submit feedback' }).click();
    await expect(
      page.getByText(/not a public rating or ranking/i),
    ).toBeVisible();
    await expect(
      page.getByRole('button', { name: 'Submit feedback' }),
    ).toHaveCount(0);
    await captureWorkspaceScreenshot(
      page,
      width,
      browserName,
      'closure-submitted',
    );
    await page.getByRole('button', { name: /back to closure/i }).click();
    await expect(
      page.getByRole('button', {
        name: 'View closure for Lilac bungalow extension',
      }),
    ).toBeFocused();
    await expect(page.getByText('Submitted', { exact: true })).toBeVisible();

    await openSection(page, 'Inspections', /^Inspections$/i);
    await expect(
      page.getByRole('heading', { level: 1, name: 'Inspections' }),
    ).toBeFocused();
    await expect(
      page
        .getByRole('list', { name: 'Project milestones' })
        .getByRole('listitem'),
    ).toHaveCount(4);
    await expect(
      page.getByRole('button', { name: /add corrections/i }),
    ).toHaveCount(0);
    await checkWorkspaceLayout(page);
    await captureWorkspaceScreenshot(page, width, browserName, 'inspection');
    await page.keyboard.press(NEXT_CONTROL_KEY[browserName]);
    await expect(page.getByLabel('Assigned project')).toBeFocused();
    await page.keyboard.press(NEXT_CONTROL_KEY[browserName]);
    const reportToggle = page.getByRole('button', {
      name: 'Reports & history for Site preparation & foundation',
    });
    await expect(reportToggle).toBeFocused();
    await page.keyboard.press('Enter');
    const reportHistory = page.getByRole('region', {
      name: 'Reports & history for Site preparation & foundation',
    });
    await expect(
      reportHistory.getByText('foundation-inspection.jpg'),
    ).toBeVisible();
    await expect(
      reportHistory.getByText('foundation-progress.jpg'),
    ).toBeVisible();
    await checkWorkspaceLayout(page);
    await captureWorkspaceScreenshot(
      page,
      width,
      browserName,
      'inspection-history',
    );
    await page.keyboard.press('Enter');
    await expect(page.getByText('foundation-inspection.jpg')).toHaveCount(0);
    await page.getByLabel('Assigned project').selectOption('project-lilac');
    await expect(
      page
        .getByRole('list', { name: 'Project milestones' })
        .getByRole('listitem'),
    ).toHaveCount(1);
    await expect(
      page.getByRole('button', { name: /add corrections/i }),
    ).toHaveCount(0);
    await page
      .getByLabel('Assigned project')
      .selectOption('project-sampaguita');
    await expect(
      page
        .getByRole('list', { name: 'Project milestones' })
        .getByRole('listitem'),
    ).toHaveCount(4);

    await openSection(page, 'Projects', /^My projects$/i);
    await checkWorkspaceLayout(page);
    await captureWorkspaceScreenshot(page, width, browserName, 'projects');
    await page
      .getByRole('searchbox', { name: /search assigned projects/i })
      .fill('no assigned match');
    await expect(
      page.getByRole('heading', { name: 'No assigned projects match' }),
    ).toBeVisible();
    await checkWorkspaceLayout(page);
    await captureWorkspaceScreenshot(page, width, browserName, 'project-empty');
    await page.getByRole('button', { name: /clear filters/i }).click();
    await manageProject(page, 'Sampaguita family home');
    await expect(
      page.getByRole('heading', {
        level: 2,
        name: 'Sampaguita family home',
      }),
    ).toBeFocused();
    await page.getByRole('button', { name: /back to projects/i }).click();
    await expect(
      page.getByRole('heading', { level: 1, name: 'My projects' }),
    ).toBeFocused();
    await manageProject(page, 'Sampaguita family home');
    await checkWorkspaceLayout(page);
    await captureWorkspaceScreenshot(
      page,
      width,
      browserName,
      'project-detail',
    );

    await page.goto('/?preview=1');
    await page.getByRole('button', { name: 'Try contractor demo' }).click();
    await expect(page.getByRole('note')).toContainText('Demo data only');
    await expect(
      page.getByRole('heading', {
        level: 1,
        name: /^Contractor dashboard$/i,
      }),
    ).toBeVisible();
    await checkWorkspaceLayout(page);
    await openSection(page, 'Profile', /^Profile$/i);
    await page.getByRole('tab', { name: 'Business', exact: true }).click();
    await page.getByLabel(/business name/i).fill('Updated Demo Builders');
    await page.getByRole('button', { name: 'Save profile' }).click();
    await expect(page.getByRole('status')).toContainText('Profile saved');

    await selectScenario(page, 'Draft application');
    await openSection(page, 'Screening', /^Screening$/i);
    await expect(
      page.getByRole('heading', { level: 1, name: 'Screening' }),
    ).toBeFocused();
    await expect(page.getByText('0 of 3 ready')).toBeVisible();
    await page.getByRole('button', { name: 'Submit for review' }).click();
    await expect(page.getByRole('alert')).toHaveCount(3);
    await expect(page.getByLabel(/Choose PCAB license/i)).toBeFocused();
    await checkWorkspaceLayout(page);
    await captureWorkspaceScreenshot(
      page,
      width,
      browserName,
      'screening-error',
    );
    await setFile(page, 0, 'invalid.exe', 'application/octet-stream');
    await expect(
      page.getByText('Choose a PDF, JPEG or PNG file.'),
    ).toBeVisible();
    await setFile(page, 0, 'pcab.pdf', 'application/pdf');
    await setFile(page, 1, 'registration.jpg', 'image/jpeg');
    await setFile(page, 2, 'identity.png', 'image/png');
    await captureWorkspaceScreenshot(page, width, browserName, 'screening');
    await page.getByRole('button', { name: 'Submit for review' }).click();
    await expect(
      page.getByText('Pending review', { exact: true }).first(),
    ).toBeVisible();
    await expect(
      page.getByText(/filename\/type\/size|demo metadata only/i).first(),
    ).toBeVisible();

    await expect(
      page.getByRole('status').filter({ hasText: 'Documents submitted.' }),
    ).toContainText('Status is now Pending review.');
    await expect(page.locator('input[type="file"]')).toHaveCount(0);
    await captureWorkspaceScreenshot(
      page,
      width,
      browserName,
      'screening-pending',
    );
    await selectScenario(page, 'More information requested');
    await expect(page.getByText('3 of 3 ready')).toBeVisible();
    await expect(
      page.getByRole('region', { name: 'Application status' }),
    ).toContainText('clearer government ID');
    await setFile(page, 2, 'clearer-identity.png', 'image/png');
    await checkWorkspaceLayout(page);
    await captureWorkspaceScreenshot(
      page,
      width,
      browserName,
      'screening-follow-up',
    );
    await page.getByRole('button', { name: 'Update and resubmit' }).click();
    await expect(
      page.getByRole('status').filter({ hasText: 'Documents submitted.' }),
    ).toContainText('Status is now Pending review.');
    const records = page.getByRole('region', { name: 'Records' });
    await expect(records.getByText('clearer-identity.png')).toBeVisible();
    await expect(
      records.getByRole('button', { name: /remove|delete|approve|reject/i }),
    ).toHaveCount(0);
    const originalRecord = records
      .locator('details')
      .filter({ has: page.getByText('Record 1', { exact: true }) });
    await originalRecord.locator('summary').click();
    await expect(originalRecord.getByText('pcab.pdf')).toBeVisible();
    await captureWorkspaceScreenshot(
      page,
      width,
      browserName,
      'screening-records',
    );
    await openSection(page, 'Opportunities', /^My opportunities$/i);
    await captureOpportunityScreenshot(page, width, browserName, 'list');
    await page
      .getByRole('searchbox', { name: /search opportunities/i })
      .fill('not in the shortlist');
    await expect(
      page.getByRole('heading', { name: 'No matching opportunities' }),
    ).toBeVisible();
    await captureOpportunityScreenshot(page, width, browserName, 'empty');
    await page.getByRole('button', { name: 'Clear filters' }).click();
    await opportunityCard(page, 'Two-storey home renovation')
      .getByRole('button', { name: 'Details' })
      .click();
    await expect(
      page.getByRole('heading', {
        level: 1,
        name: 'Two-storey home renovation',
      }),
    ).toBeFocused();
    await expect(page.getByLabel(/quoted price/i)).toHaveCount(0);
    await captureOpportunityScreenshot(page, width, browserName, 'details');
    await page.getByRole('button', { name: 'Prepare quote' }).click();
    await expect(page.getByLabel(/quoted price/i)).toBeFocused();
    await page.getByLabel(/quoted price/i).fill('1950000');
    await page.getByLabel(/Inclusions/i).fill('Kitchen and bathroom upgrades');
    await page.getByLabel(/Exclusions/i).fill('Furniture and permits');
    await page.getByLabel(/Proposed start date/i).fill('2027-02-15');
    await page.getByLabel(/Proposed end date/i).fill('2027-07-15');
    await page
      .getByRole('button', { name: 'Review and submit quotation' })
      .click();
    await page.getByRole('button', { name: 'Confirm submit' }).click();
    await expect(page.getByText(/This response is read-only/i)).toBeVisible();
    await openSection(page, 'Quotations', /^My quotations$/i);
    await expect(page.getByText('₱1,950,000')).toBeVisible();

    await openSection(page, 'Projects', /^My projects$/i);
    await page
      .getByRole('searchbox', { name: /search assigned projects/i })
      .fill('no assigned match');
    await expect(
      page.getByRole('heading', { name: 'No assigned projects match' }),
    ).toBeVisible();
    await page.getByRole('button', { name: /clear filters/i }).click();
    await page.getByRole('button', { name: 'Active', exact: true }).click();
    await manageProject(page, 'Sampaguita family home');
    await expect(
      page.getByRole('heading', {
        level: 2,
        name: 'Sampaguita family home',
      }),
    ).toBeFocused();
    await page
      .getByRole('row', { name: /Interior finishes/ })
      .getByRole('button', { name: 'View details' })
      .click();
    await expect(
      page.getByRole('heading', { level: 2, name: 'Interior finishes' }),
    ).toBeFocused();
    await page
      .getByRole('button', { name: /back to project details/i })
      .click();
    await expect(
      page.getByRole('heading', {
        level: 2,
        name: 'Sampaguita family home',
      }),
    ).toBeFocused();
    await page
      .getByRole('row', { name: /Interior finishes/ })
      .getByRole('button', { name: 'View details' })
      .click();
    await expect(
      page.getByRole('heading', { level: 2, name: 'Interior finishes' }),
    ).toBeFocused();
    await page
      .getByLabel(/Progress summary/i)
      .fill('Interior work is ready for inspection.');
    await setFile(page, 0, 'progress.jpg', 'image/jpeg');
    await page
      .getByRole('button', { name: 'Submit completion request' })
      .click();
    await expect(
      page.getByText('Completion request submitted for review.'),
    ).toBeVisible();

    await selectScenario(page, 'Rework required');
    await openSection(page, 'Inspections', /^Inspections$/i);
    await expect(
      page.getByText(/Add the specified bracket at the stair landing/i),
    ).toBeVisible();
    await captureWorkspaceScreenshot(
      page,
      width,
      browserName,
      'inspection-rework',
    );
    await page
      .getByRole('button', { name: 'Add corrections for Structural framing' })
      .click();
    await expect(
      page.getByLabel(/Correction summary for Structural framing/i),
    ).toBeFocused();
    await page
      .getByLabel(/Correction summary for Structural framing/i)
      .fill('Stair bracket installed.');
    await page
      .getByRole('button', { name: 'Confirm reinspection request' })
      .click();
    await expect(
      page.getByText('Attach at least one progress photo.'),
    ).toBeVisible();
    await expect(
      page.getByLabel(/Correction summary for Structural framing/i),
    ).toHaveValue('Stair bracket installed.');
    await setFile(page, 0, 'invalid.exe', 'application/octet-stream');
    await expect(
      page.getByText('Choose a PDF, JPEG or PNG file.'),
    ).toBeVisible();
    await setFile(page, 0, 'corrected.jpg', 'image/jpeg');
    await page
      .getByRole('button', { name: 'Confirm reinspection request' })
      .click();
    await expect(
      page.getByText('Correction evidence submitted for reinspection.'),
    ).toBeVisible();

    await expect(
      page.getByRole('heading', { level: 2, name: 'Structural framing' }),
    ).toBeFocused();
    await page
      .getByRole('button', { name: 'Reports & history for Structural framing' })
      .click();
    const correctedHistory = page.getByRole('region', {
      name: 'Reports & history for Structural framing',
    });
    await expect(
      correctedHistory.getByText('Stair bracket installed.', { exact: true }),
    ).toBeVisible();
    await expect(correctedHistory.getByText('corrected.jpg')).toBeVisible();
    await expect(
      correctedHistory.getByText('inspection-stair-landing.jpg'),
    ).toBeVisible();
    await expect(
      page.getByRole('button', {
        name: /add corrections|confirm reinspection/i,
      }),
    ).toHaveCount(0);

    await selectScenario(page, 'Payment on hold');
    await openSection(page, 'Payments', /^Payments$/i);
    await checkWorkspaceLayout(page);
    await expect(page.getByText(/On hold \/ dispute/)).toBeVisible();
    await expect(page.getByText(/Read-only mock records/i)).toBeVisible();
    await expect(
      page.getByRole('button', { name: /approve|clear dispute|mark paid/i }),
    ).toHaveCount(0);

    await openSection(page, 'Closure', /^Closure$/i);
    await page
      .getByRole('button', {
        name: 'View closure for Lilac bungalow extension',
      })
      .click();
    await expect(page.getByText(/Passed · 19 August 2026/i)).toBeVisible();
    await page
      .getByRole('textbox', { name: 'Feedback', exact: true })
      .fill('Careful workmanship and a clear handover.');
    await page.getByRole('button', { name: 'Submit feedback' }).click();
    await expect(
      page.getByText(/not a public rating or ranking/i),
    ).toBeVisible();
    await checkWorkspaceLayout(page);

    expect(writes).toEqual([]);
    expect(errors).toEqual([]);
  });
}

test('mobile keyboard navigation keeps each focused destination fully visible', async ({
  page,
  browserName,
}) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Try contractor demo' }).click();
  await expect(
    page.getByRole('heading', { level: 1, name: 'Contractor dashboard' }),
  ).toBeVisible();
  const navigation = page.getByRole('navigation', {
    name: 'Contractor workspace',
    includeHidden: true,
  });
  const menu = page.getByRole('button', { name: 'Menu' });
  await expect(menu).toHaveAttribute('aria-expanded', 'false');
  await expect(navigation).toBeHidden();
  await menu.focus();
  await page.keyboard.press('Enter');
  await expect(menu).toHaveAttribute('aria-expanded', 'true');
  await expect(navigation).toBeVisible();
  await captureOpportunityScreenshot(page, 320, browserName, 'menu');
  await navigation
    .getByRole('button', { name: 'Overview', exact: true })
    .focus();
  for (const section of [
    'Overview',
    'Projects',
    'Opportunities',
    'Quotations',
    'Inspections',
    'Payments',
    'Closure',
    'Profile',
    'Screening',
  ]) {
    const button = navigation.getByRole('button', {
      name: section,
      exact: true,
    });
    await expect(button).toBeFocused();
    expect(
      await button.evaluate((element) => {
        const bounds = element.getBoundingClientRect();
        const navigationBounds = element
          .closest('nav')
          ?.getBoundingClientRect();
        return (
          navigationBounds !== undefined &&
          bounds.left >= navigationBounds.left &&
          bounds.right <= navigationBounds.right
        );
      }),
    ).toBe(true);
    expect((await button.boundingBox())?.height).toBeGreaterThanOrEqual(40);
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
    await page.keyboard.press(NEXT_CONTROL_KEY[browserName]);
  }
  await page.keyboard.press('Escape');
  await expect(menu).toHaveAttribute('aria-expanded', 'false');
  await expect(menu).toBeFocused();
  const opportunities = navigation.getByRole('button', {
    name: 'Opportunities',
    exact: true,
    includeHidden: true,
  });
  await openSection(page, 'Opportunities', /^My opportunities$/i);
  await expect(opportunities).toHaveAttribute('aria-current', 'page');
  const projects = navigation.getByRole('button', {
    name: 'Projects',
    exact: true,
    includeHidden: true,
  });
  await openSection(page, 'Projects', /^My projects$/i);
  await expect(projects).toHaveAttribute('aria-current', 'page');
});

test('desktop navigation sidebar scrolls to every link and Exit demo at short heights', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1024, height: 320 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Try contractor demo' }).click();
  await expect(
    page.getByRole('heading', { level: 1, name: 'Contractor dashboard' }),
  ).toBeVisible();

  const sidebar = page.locator('aside');
  expect(
    await sidebar.evaluate(
      (element) => element.scrollHeight > element.clientHeight,
    ),
  ).toBe(true);
  const screening = page
    .getByRole('navigation', { name: 'Contractor workspace' })
    .getByRole('button', { name: 'Screening', exact: true });
  await screening.focus();
  await expect(screening).toBeFocused();
  expect(
    await sidebar.evaluate((element) => element.scrollTop),
  ).toBeGreaterThan(0);

  const exit = page.getByRole('button', { name: 'Exit demo' });
  await exit.focus();
  await expect(exit).toBeFocused();
  const bounds = await exit.boundingBox();
  const sidebarBounds = await sidebar.boundingBox();
  expect(bounds).not.toBeNull();
  expect(sidebarBounds).not.toBeNull();
  expect(bounds?.y).toBeGreaterThanOrEqual(sidebarBounds?.y ?? 0);
  expect((bounds?.y ?? 0) + (bounds?.height ?? 0)).toBeLessThanOrEqual(
    (sidebarBounds?.y ?? 0) + (sidebarBounds?.height ?? 0),
  );
});

test('loads workspace and quote scripts only on demand with visible loading states', async ({
  page,
}) => {
  const workspaceRequests: string[] = [];
  const quoteRequests: string[] = [];
  const workspaceGate: { release: () => void } = { release: () => undefined };
  const quoteGate: { release: () => void } = { release: () => undefined };
  const workspaceReady = new Promise<void>((resolve) => {
    workspaceGate.release = resolve;
  });
  const quoteReady = new Promise<void>((resolve) => {
    quoteGate.release = resolve;
  });
  const workspaceScript = /contractor-workspace(?:-[^/]+\.js|\.tsx)(?:\?|$)/;
  const quoteScript = /quote-form(?:-[^/]+\.js|\.tsx)(?:\?|$)/;
  page.on('request', (request) => {
    if (request.resourceType() !== 'script') return;
    if (workspaceScript.test(request.url()))
      workspaceRequests.push(request.url());
    if (quoteScript.test(request.url())) quoteRequests.push(request.url());
  });
  await page.route(workspaceScript, async (route) => {
    await workspaceReady;
    await route.continue();
  });
  await page.route(quoteScript, async (route) => {
    await quoteReady;
    await route.continue();
  });
  try {
    await page.goto('/');
    await expect(
      page.getByRole('button', { name: 'Try contractor demo' }),
    ).toBeVisible();
    expect(workspaceRequests).toHaveLength(0);
    expect(quoteRequests).toHaveLength(0);
    await page.getByRole('button', { name: 'Try contractor demo' }).click();
    await expect(
      page
        .getByRole('status', { name: '' })
        .filter({ hasText: 'Loading view' }),
    ).toBeVisible();
    expect(workspaceRequests).toHaveLength(1);
    workspaceGate.release();
    await expect(
      page.getByRole('heading', { level: 1, name: 'Contractor dashboard' }),
    ).toBeVisible();
    await openSection(page, 'Opportunities', /^My opportunities$/i);
    await expect(
      page.getByRole('heading', { level: 1, name: 'My opportunities' }),
    ).toBeVisible();
    await opportunityCard(page, 'Two-storey home renovation')
      .getByRole('button', { name: 'Details' })
      .click();
    await expect(
      page.getByRole('heading', {
        level: 1,
        name: 'Two-storey home renovation',
      }),
    ).toBeFocused();
    expect(quoteRequests).toHaveLength(0);
    await page.getByRole('button', { name: 'Prepare quote' }).click();
    await expect(
      page.getByText('Loading view…', { exact: true }),
    ).toBeVisible();
    expect(quoteRequests).toHaveLength(1);
    quoteGate.release();
    await expect(page.getByLabel(/quoted price/i)).toBeFocused();
  } finally {
    workspaceGate.release();
    quoteGate.release();
  }
});

test('shows a recovery action when the quotation script cannot load', async ({
  page,
}) => {
  await page.route(/quote-form(?:-[^/]+\.js|\.tsx)(?:\?|$)/, (route) =>
    route.abort(),
  );
  await page.goto('/');
  await page.getByRole('button', { name: 'Try contractor demo' }).click();
  await expect(
    page.getByRole('heading', { level: 1, name: 'Contractor dashboard' }),
  ).toBeVisible();
  await openSection(page, 'Opportunities', /^My opportunities$/i);
  await opportunityCard(page, 'Two-storey home renovation')
    .getByRole('button', { name: 'Quote', exact: true })
    .click();
  await expect(page.getByRole('alert')).toContainText(
    'This view could not load',
  );
  await expect(page.getByRole('button', { name: 'Reload page' })).toBeVisible();
  await page.getByRole('button', { name: 'Reload page' }).click();
  await expect(
    page.getByRole('button', { name: 'Try contractor demo' }),
  ).toBeVisible();
});

test('loads the Payment script only on navigation and announces loading', async ({
  page,
}) => {
  const requests: string[] = [];
  const gate: { release: () => void } = { release: () => undefined };
  const ready = new Promise<void>((resolve) => {
    gate.release = resolve;
  });
  const script = /payments-screen(?:-[^/]+\.js|\.tsx)(?:\?|$)/;
  page.on('request', (request) => {
    if (request.resourceType() === 'script' && script.test(request.url()))
      requests.push(request.url());
  });
  await page.route(script, async (route) => {
    await ready;
    await route.continue();
  });
  try {
    await page.goto('/');
    await page.getByRole('button', { name: 'Try contractor demo' }).click();
    await expect(
      page.getByRole('heading', { level: 1, name: 'Contractor dashboard' }),
    ).toBeVisible();
    expect(requests).toHaveLength(0);
    await page
      .getByRole('navigation', { name: 'Contractor workspace' })
      .getByRole('button', { name: 'Payments', exact: true })
      .click();
    await expect(
      page.getByText('Loading view…', { exact: true }),
    ).toBeVisible();
    expect(requests).toHaveLength(1);
    gate.release();
    await expect(
      page.getByRole('heading', { level: 1, name: 'Payments' }),
    ).toBeFocused();
    await expect(
      page.getByRole('table', { name: 'Milestone payments' }),
    ).toBeVisible();
  } finally {
    gate.release();
  }
});

test('shows Payment load recovery without blocking workspace navigation', async ({
  page,
}) => {
  await page.route(/payments-screen(?:-[^/]+\.js|\.tsx)(?:\?|$)/, (route) =>
    route.abort(),
  );
  await page.goto('/');
  await page.getByRole('button', { name: 'Try contractor demo' }).click();
  await expect(
    page.getByRole('heading', { level: 1, name: 'Contractor dashboard' }),
  ).toBeVisible();
  await page
    .getByRole('navigation', { name: 'Contractor workspace' })
    .getByRole('button', { name: 'Payments', exact: true })
    .click();
  await expect(page.getByRole('alert')).toContainText(
    'This view could not load',
  );
  await expect(page.getByRole('button', { name: 'Reload page' })).toBeVisible();
  await expect(
    page.getByText('Reload to try again. Demo changes will reset.'),
  ).toBeVisible();
  await openSection(page, 'Overview', /^Contractor dashboard$/i);
});

test('loads the Closure script only on navigation and announces loading', async ({
  page,
}) => {
  const requests: string[] = [];
  const gate: { release: () => void } = { release: () => undefined };
  const ready = new Promise<void>((resolve) => {
    gate.release = resolve;
  });
  const script = /closure-screen(?:-[^/]+\.js|\.tsx)(?:\?|$)/;
  page.on('request', (request) => {
    if (request.resourceType() === 'script' && script.test(request.url()))
      requests.push(request.url());
  });
  await page.route(script, async (route) => {
    await ready;
    await route.continue();
  });
  try {
    await page.goto('/');
    await page.getByRole('button', { name: 'Try contractor demo' }).click();
    await expect(
      page.getByRole('heading', { level: 1, name: 'Contractor dashboard' }),
    ).toBeVisible();
    expect(requests).toHaveLength(0);
    await page
      .getByRole('navigation', { name: 'Contractor workspace' })
      .getByRole('button', { name: 'Closure', exact: true })
      .click();
    await expect(
      page.getByText('Loading view…', { exact: true }),
    ).toBeVisible();
    expect(requests).toHaveLength(1);
    gate.release();
    await expect(
      page.getByRole('heading', { level: 1, name: 'Closure' }),
    ).toBeFocused();
    await expect(
      page.getByRole('list', { name: 'Closed projects' }),
    ).toBeVisible();
  } finally {
    gate.release();
  }
});

test('shows Closure load recovery without blocking workspace navigation', async ({
  page,
}) => {
  await page.route(/closure-screen(?:-[^/]+\.js|\.tsx)(?:\?|$)/, (route) =>
    route.abort(),
  );
  await page.goto('/');
  await page.getByRole('button', { name: 'Try contractor demo' }).click();
  await expect(
    page.getByRole('heading', { level: 1, name: 'Contractor dashboard' }),
  ).toBeVisible();
  await page
    .getByRole('navigation', { name: 'Contractor workspace' })
    .getByRole('button', { name: 'Closure', exact: true })
    .click();
  await expect(page.getByRole('alert')).toContainText(
    'This view could not load',
  );
  await expect(page.getByRole('button', { name: 'Reload page' })).toBeVisible();
  await expect(
    page.getByText('Reload to try again. Demo changes will reset.'),
  ).toBeVisible();
  await openSection(page, 'Payments', /^Payments$/i);
});

test('loads the Inspections script only on navigation and announces loading', async ({
  page,
}) => {
  const requests: string[] = [];
  const gate: { release: () => void } = { release: () => undefined };
  const ready = new Promise<void>((resolve) => {
    gate.release = resolve;
  });
  const script = /inspections-screen(?:-[^/]+\.js|\.tsx)(?:\?|$)/;
  page.on('request', (request) => {
    if (request.resourceType() === 'script' && script.test(request.url()))
      requests.push(request.url());
  });
  await page.route(script, async (route) => {
    await ready;
    await route.continue();
  });
  try {
    await page.goto('/');
    await page.getByRole('button', { name: 'Try contractor demo' }).click();
    await expect(
      page.getByRole('heading', { level: 1, name: 'Contractor dashboard' }),
    ).toBeVisible();
    expect(requests).toHaveLength(0);
    await page
      .getByRole('navigation', { name: 'Contractor workspace' })
      .getByRole('button', { name: 'Inspections', exact: true })
      .click();
    await expect(
      page.getByText('Loading view…', { exact: true }),
    ).toBeVisible();
    expect(requests).toHaveLength(1);
    gate.release();
    await expect(
      page.getByRole('heading', { level: 1, name: 'Inspections' }),
    ).toBeFocused();
    await expect(
      page.getByRole('list', { name: 'Project milestones' }),
    ).toBeVisible();
  } finally {
    gate.release();
  }
});

test('shows Inspections load recovery without blocking workspace navigation', async ({
  page,
}) => {
  await page.route(/inspections-screen(?:-[^/]+\.js|\.tsx)(?:\?|$)/, (route) =>
    route.abort(),
  );
  await page.goto('/');
  await page.getByRole('button', { name: 'Try contractor demo' }).click();
  await expect(
    page.getByRole('heading', { level: 1, name: 'Contractor dashboard' }),
  ).toBeVisible();
  await page
    .getByRole('navigation', { name: 'Contractor workspace' })
    .getByRole('button', { name: 'Inspections', exact: true })
    .click();
  await expect(page.getByRole('alert')).toContainText(
    'This view could not load',
  );
  await expect(page.getByRole('button', { name: 'Reload page' })).toBeVisible();
  await expect(
    page.getByText('Reload to try again. Demo changes will reset.'),
  ).toBeVisible();
  await openSection(page, 'Payments', /^Payments$/i);
});

test('loads the Profile script only on navigation and announces loading', async ({
  page,
}) => {
  const requests: string[] = [];
  const gate: { release: () => void } = { release: () => undefined };
  const ready = new Promise<void>((resolve) => {
    gate.release = resolve;
  });
  const script = /profile-screen(?:-[^/]+\.js|\.tsx)(?:\?|$)/;
  page.on('request', (request) => {
    if (request.resourceType() === 'script' && script.test(request.url()))
      requests.push(request.url());
  });
  await page.route(script, async (route) => {
    await ready;
    await route.continue();
  });
  try {
    await page.goto('/');
    await page.getByRole('button', { name: 'Try contractor demo' }).click();
    await expect(
      page.getByRole('heading', { level: 1, name: 'Contractor dashboard' }),
    ).toBeVisible();
    expect(requests).toHaveLength(0);
    await page
      .getByRole('navigation', { name: 'Contractor workspace' })
      .getByRole('button', { name: 'Profile', exact: true })
      .click();
    await expect(
      page.getByText('Loading view…', { exact: true }),
    ).toBeVisible();
    expect(requests).toHaveLength(1);
    gate.release();
    await expect(
      page.getByRole('heading', { level: 1, name: 'Profile' }),
    ).toBeFocused();
    await expect(page.getByRole('tabpanel', { name: 'Contact' })).toBeVisible();
  } finally {
    gate.release();
  }
});

test('shows Profile load recovery without blocking workspace navigation', async ({
  page,
}) => {
  await page.route(/profile-screen(?:-[^/]+\.js|\.tsx)(?:\?|$)/, (route) =>
    route.abort(),
  );
  await page.goto('/');
  await page.getByRole('button', { name: 'Try contractor demo' }).click();
  await expect(
    page.getByRole('heading', { level: 1, name: 'Contractor dashboard' }),
  ).toBeVisible();
  await page
    .getByRole('navigation', { name: 'Contractor workspace' })
    .getByRole('button', { name: 'Profile', exact: true })
    .click();
  await expect(page.getByRole('alert')).toContainText(
    'This view could not load',
  );
  await expect(page.getByRole('button', { name: 'Reload page' })).toBeVisible();
  await expect(
    page.getByText('Reload to try again. Demo changes will reset.'),
  ).toBeVisible();
  await openSection(page, 'Inspections', /^Inspections$/i);
});

test('loads the Screening script only on navigation and announces loading', async ({
  page,
}) => {
  const requests: string[] = [];
  const gate: { release: () => void } = { release: () => undefined };
  const ready = new Promise<void>((resolve) => {
    gate.release = resolve;
  });
  const script = /screening-screen(?:-[^/]+\.js|\.tsx)(?:\?|$)/;
  page.on('request', (request) => {
    if (request.resourceType() === 'script' && script.test(request.url()))
      requests.push(request.url());
  });
  await page.route(script, async (route) => {
    await ready;
    await route.continue();
  });
  try {
    await page.goto('/');
    await page.getByRole('button', { name: 'Try contractor demo' }).click();
    await expect(
      page.getByRole('heading', { level: 1, name: 'Contractor dashboard' }),
    ).toBeVisible();
    expect(requests).toHaveLength(0);
    await page
      .getByRole('navigation', { name: 'Contractor workspace' })
      .getByRole('button', { name: 'Screening', exact: true })
      .click();
    await expect(
      page.getByText('Loading view…', { exact: true }),
    ).toBeVisible();
    expect(requests).toHaveLength(1);
    gate.release();
    await expect(
      page.getByRole('heading', { level: 1, name: 'Screening' }),
    ).toBeFocused();
    await expect(page.getByRole('region', { name: 'Records' })).toBeVisible();
  } finally {
    gate.release();
  }
});

test('shows Screening load recovery without blocking workspace navigation', async ({
  page,
}) => {
  await page.route(/screening-screen(?:-[^/]+\.js|\.tsx)(?:\?|$)/, (route) =>
    route.abort(),
  );
  await page.goto('/');
  await page.getByRole('button', { name: 'Try contractor demo' }).click();
  await expect(
    page.getByRole('heading', { level: 1, name: 'Contractor dashboard' }),
  ).toBeVisible();
  await page
    .getByRole('navigation', { name: 'Contractor workspace' })
    .getByRole('button', { name: 'Screening', exact: true })
    .click();
  await expect(page.getByRole('alert')).toContainText(
    'This view could not load',
  );
  await expect(page.getByRole('button', { name: 'Reload page' })).toBeVisible();
  await expect(
    page.getByText('Reload to try again. Demo changes will reset.'),
  ).toBeVisible();
  await openSection(page, 'Inspections', /^Inspections$/i);
});
