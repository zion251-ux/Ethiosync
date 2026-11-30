const { test, expect } = require('@playwright/test');

const pages = [
  'index.html', 'about.html', 'app.html', 'blog.html', 'games.html', 'privacy.html', 'resources.html', 'terms.html',
  'amharic-keyboard.html', 'amharic-numbers.html', 'amharic-text-tools.html', 'currency-converter.html',
  'ethiopia-annual-leave-calculator.html', 'ethiopia-income-tax-calculator.html', 'ethiopia-overtime-calculator.html',
  'ethiopian-age-calculator.html', 'ethiopian-baby-names.html', 'ethiopian-calendar.html',
  'ethiopian-date-converter.html', 'ethiopian-holidays.html', 'time-in-ethiopia.html'
];

async function blockThirdParty(page) {
  await page.route('**/*', (route) => {
    const url = new URL(route.request().url());
    if (url.origin === 'http://127.0.0.1:8765') return route.continue();
    return route.abort();
  });
}

test('English and Amharic homepage search include localized tool metadata', async ({ page }) => {
  await page.goto('/index.html');
  await page.locator('#hero-search').fill('tax');
  await expect(page.locator('a.tool-card[href^="ethiopia-income-tax-calculator.html"]')).toBeVisible();
  await expect(page.locator('a.tool-card[href^="ethiopian-calendar.html"]')).toBeHidden();

  await page.goto('/index.html?lang=am');
  await page.locator('#hero-search').fill('ግብር');
  await expect(page.locator('a.tool-card[href^="ethiopia-income-tax-calculator.html"]')).toBeVisible();
  await expect(page.locator('a.tool-card[href^="ethiopian-calendar.html"]')).toBeHidden();
});

test('category filters expose pressed state and combine with search', async ({ page }) => {
  await page.goto('/index.html');
  const finance = page.locator('.chip[data-cat="finance"]');
  await finance.click();
  await expect(finance).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.chip[data-cat="all"]')).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('.tool-card[data-cat="finance"]:visible')).toHaveCount(4);
  await expect(page.locator('.tool-card[data-cat="calendar"]:visible')).toHaveCount(0);
  await page.locator('#hero-search').fill('overtime');
  await expect(page.locator('.tool-card[data-cat="finance"]:visible')).toHaveCount(1);
});

test('language selection updates metadata and persists without duplicate history entries', async ({ page }) => {
  await page.goto('/index.html');
  const historyLength = await page.evaluate(() => history.length);
  await page.locator('.language-toggle').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'am');
  expect(await page.evaluate(() => history.length)).toBe(historyLength);
  await expect(page).toHaveURL(/lang=am/);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://ethiosync.cyou/?lang=am');
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content', 'https://ethiosync.cyou/?lang=am');
  await expect(page.locator('.language-toggle')).toHaveAttribute('aria-label', /EN/);
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('lang', 'am');
  await page.locator('.language-toggle').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://ethiosync.cyou/');
});

test('theme preference survives reload and blocked storage does not prevent toggling', async ({ page }) => {
  await page.goto('/index.html');
  await page.locator('.theme-toggle').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

  await page.addInitScript(() => {
    Storage.prototype.getItem = () => { throw new Error('Storage blocked'); };
    Storage.prototype.setItem = () => { throw new Error('Storage blocked'); };
  });
  await page.goto('/index.html');
  await expect(page.locator('html')).not.toHaveAttribute('data-theme', 'dark');
  await page.locator('.theme-toggle').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

test('mobile navigation is operable and every public page fits a 375px viewport', async ({ page }) => {
  test.setTimeout(120000);
  await page.setViewportSize({ width: 375, height: 812 });
  await blockThirdParty(page);
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));

  for (const name of pages) {
    await page.goto(`/${name}`);
    await expect(page.locator('h1')).toBeVisible();
    const dimensions = await page.evaluate(() => ({ width: document.documentElement.scrollWidth, viewport: window.innerWidth }));
    expect(dimensions.width, `${name} must not overflow horizontally`).toBeLessThanOrEqual(dimensions.viewport + 1);
    await expect(page.locator('footer')).toContainText('hello@ethiosync.cyou');
  }

  await page.goto('/index.html');
  const toggle = page.locator('.nav-toggle');
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('.mobile-nav')).toHaveClass(/open/);
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  expect(errors).toEqual([]);
});

test('suspended APK cannot be downloaded from the app page', async ({ page }) => {
  await page.goto('/app.html');
  await expect(page.locator('a[href$="EthioSync.apk"]')).toHaveCount(0);
  await expect(page.locator('body')).toContainText('Direct APK temporarily paused');
  await expect(page.locator('body')).toContainText('production signing');
  const response = await page.request.get('/downloads/EthioSync.apk');
  expect(response.status()).toBe(404);
});
