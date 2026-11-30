const { test, expect } = require('@playwright/test');

test('holiday planner renders corrected EC 2017 Nineveh and Fasika dates', async ({ page }) => {
  await page.goto('/ethiopian-holidays.html');
  await page.locator('#hol-year').fill('2017');
  await page.locator('#hol-year').dispatchEvent('change');
  const nineveh = page.locator('#hol-output tr').filter({ hasText: 'Nineveh' });
  const fasika = page.locator('#hol-output tr').filter({ has: page.getByText('Fasika · Ethiopian Easter', { exact: true }) });
  await expect(nineveh).toHaveCount(1);
  await expect(nineveh).toContainText('10 Feb 2025');
  await expect(nineveh).toContainText('Mon');
  await expect(fasika).toHaveCount(1);
  await expect(fasika).toContainText('20 Apr 2025');
  await expect(fasika).toContainText('Sun');
});

test('holiday search supports Amharic and keeps the empty state visible', async ({ page }) => {
  await page.goto('/ethiopian-holidays.html?lang=am');
  await page.locator('#hol-search').fill('ፋሲካ');
  await expect(page.locator('#hol-output tr')).toHaveCount(1);
  await expect(page.locator('#hol-output')).toContainText('ፋሲካ');
  await page.locator('#hol-search').fill('no-such-holiday');
  await expect(page.locator('#hol-empty')).toBeVisible();
  await expect(page.locator('.holiday-table')).toBeHidden();
});

test('income tax boundaries and Amharic rerendering use the shared calculation', async ({ page }) => {
  await page.goto('/ethiopia-income-tax-calculator.html');
  await page.locator('#tax-income').fill('20000');
  await page.locator('#tax-calc').click();
  await expect(page.locator('#tax-result')).toContainText('ETB 4,950.00');
  await expect(page.locator('#tax-result')).toContainText('ETB 15,050.00');
  await page.locator('.language-toggle').click();
  await expect(page.locator('#tax-result')).toContainText('የተገመተ የሥራ ገቢ ግብር');
  await expect(page.locator('#tax-result')).toContainText('ETB 4,950.00');
});

test('overtime totals all four multiplier categories', async ({ page }) => {
  await page.goto('/ethiopia-overtime-calculator.html');
  await page.locator('#ot-rate').fill('100');
  for (const id of ['ot-day', 'ot-night', 'ot-rest', 'ot-holiday']) await page.locator(`#${id}`).fill('2');
  await page.locator('#ot-calc').click();
  await expect(page.locator('#ot-result')).toContainText('ETB 1,550.00');
  await expect(page.locator('#ot-result tbody tr')).toHaveCount(4);
  await page.locator('.language-toggle').click();
  await expect(page.locator('#ot-result')).toContainText('የተገመተ የተጨማሪ ሥራ ክፍያ');
});

test('annual leave handles full entitlement and first-year pro-rata estimates', async ({ page }) => {
  await page.goto('/ethiopia-annual-leave-calculator.html');
  await page.locator('#leave-years').fill('3');
  await page.locator('#leave-months').fill('0');
  await page.locator('#leave-calc').click();
  await expect(page.locator('#leave-result')).toContainText('17 working days');
  await page.locator('#leave-years').fill('0');
  await page.locator('#leave-months').fill('6');
  await page.locator('#leave-calc').click();
  await expect(page.locator('#leave-result')).toContainText('8.00 working days');
  await page.locator('.language-toggle').click();
  await expect(page.locator('#leave-result')).toContainText('ቀላል ተመጣጣኝ ግምት');
});

test('date conversion handles known anchors and localizes existing results', async ({ page }) => {
  await page.goto('/ethiopian-date-converter.html');
  await page.locator('#et-y').fill('2017');
  await page.locator('#et-m').selectOption('1');
  await page.locator('#et-d').fill('1');
  await page.locator('#to-greg').click();
  await expect(page.locator('#greg-result')).toContainText('11 September 2024');
  await page.locator('#greg-date').fill('2025-04-20');
  await page.locator('#to-eth').click();
  await expect(page.locator('#eth-result')).toContainText('Miyazya 12, 2017 EC');
  await page.locator('.language-toggle').click();
  await expect(page.locator('#greg-result')).toContainText('ሴፕቴምበር');
  await expect(page.locator('#eth-result')).toContainText('ሚያዝያ');
});

test('age calculator validates dates and rerenders populated results', async ({ page }) => {
  await page.goto('/ethiopian-age-calculator.html');
  await page.locator('#age-y').fill('2000');
  await page.locator('#age-m').selectOption('1');
  await page.locator('#age-d').fill('1');
  await page.locator('#age-calc').click();
  await expect(page.locator('#age-result')).toContainText('Age:');
  await expect(page.locator('#age-result')).toContainText('Born (Gregorian):');
  await expect(page.locator('#age-result')).toContainText('Wednesday, 12 September 2007');
  await page.locator('.language-toggle').click();
  await expect(page.locator('#age-result')).toContainText('ዕድሜ:');
});

test('number and text tools retain values while switching languages', async ({ page }) => {
  await page.goto('/amharic-numbers.html');
  await page.locator('#num-input').fill('123');
  await page.locator('#num-convert').click();
  await expect(page.locator('#num-result')).toContainText('አንድ መቶ ሀያ ሶስት');
  await expect(page.locator('#num-result')).toContainText('፻፳፫');
  await page.locator('.language-toggle').click();
  await expect(page.locator('#num-result')).toContainText('የኢትዮጵያ አሃዞች');

  await page.goto('/amharic-text-tools.html?lang=en');
  await page.locator('#txt-input').fill('ሰላም   ልጅ\nሰላም   ልጅ');
  await expect(page.locator('#txt-stats')).toContainText('2');
  await page.locator('#txt-unique').click();
  await expect(page.locator('#txt-input')).toHaveValue('ሰላም   ልጅ');
  await page.locator('.language-toggle').click();
  await expect(page.locator('#txt-stats')).toContainText('ቃላት');
});
