const { test, expect } = require('@playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;

const currencies = [
  { iso_code: 'USD', name: 'US Dollar', type: 'currency' },
  { iso_code: 'ETB', name: 'Ethiopian Birr', type: 'currency' },
  { iso_code: 'EUR', name: 'Euro', type: 'currency' },
  { iso_code: 'GBP', name: 'British Pound', type: 'currency' },
  { iso_code: 'CNY', name: 'Chinese Yuan', type: 'currency' },
  { iso_code: 'INR', name: 'Indian Rupee', type: 'currency' }
];

async function mockCurrencies(page) {
  await page.route('https://api.frankfurter.dev/v2/currencies', (route) => route.fulfill({ json: currencies }));
}

test('currency converter renders dated reference-rate success states', async ({ page }) => {
  await mockCurrencies(page);
  await page.route('https://api.frankfurter.dev/v2/rate/**', (route) => route.fulfill({ json: { rate: 150, date: '2026-11-27' } }));
  await page.goto('/currency-converter.html');
  await expect(page.locator('#cc-result')).toBeVisible();
  await expect(page.locator('#cc-res-amount')).toHaveText('Br 15,000.00 ETB');
  await expect(page.locator('#cc-res-date')).toContainText('Reference rate dated 2026-11-27');
  await expect(page.locator('#conv-status-text')).toContainText('reference codes available');
  await expect(page.locator('.quick-card').first()).toHaveAttribute('type', 'button');
});

test('currency converter exposes failures and recovers controls', async ({ page }) => {
  await mockCurrencies(page);
  await page.route('https://api.frankfurter.dev/v2/rate/**', (route) => route.fulfill({ status: 503, body: 'unavailable' }));
  await page.goto('/currency-converter.html');
  await expect(page.locator('#conv-status-text')).toHaveText('Could not fetch rate. Try again.');
  await expect(page.locator('#cc-result')).toBeHidden();
  await expect(page.locator('#cc-convert')).toBeEnabled();
});

for (const name of ['index.html', 'ethiopia-income-tax-calculator.html', 'app.html', 'privacy.html']) {
  test(`${name} has no automatically detectable WCAG A/AA violations`, async ({ page }) => {
    await page.route('**/*', (route) => {
      const url = new URL(route.request().url());
      return url.origin === 'http://127.0.0.1:8765' ? route.continue() : route.abort();
    });
    await page.goto(`/${name}`);
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
    expect(results.violations).toEqual([]);
  });
}
