import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const ctx = { console, Math, Number, String, Array, Object, Infinity, NaN };
ctx.window = ctx;
ctx.globalThis = ctx;
vm.createContext(ctx);
vm.runInContext(fs.readFileSync('js/ethiosync-calculators.js', 'utf8'), ctx, { filename: 'js/ethiosync-calculators.js' });
const calc = ctx.EthioCalculators;

test('Ethiopian employment income tax bands and boundary values', () => {
  const cases = [
    [0, 0],
    [2000, 0],
    [2000.01, 0.0015],
    [2001, 0.15],
    [4000, 300],
    [4000.01, 300.002],
    [7000, 900],
    [10000, 1650],
    [14000, 2850],
    [20000, 4950],
  ];
  for (const [income, expectedTax] of cases) {
    const res = calc.calculateIncomeTax(income);
    assert.ok(res, `Expected valid result for ${income}`);
    assert.ok(Math.abs(res.tax - expectedTax) < 1e-6, `Income ${income}: expected ${expectedTax}, got ${res.tax}`);
    assert.ok(Math.abs(res.netAfterTax - (income - expectedTax)) < 1e-6);
  }
  assert.equal(calc.calculateIncomeTax(-1), null);
  assert.equal(calc.calculateIncomeTax(NaN), null);
});

test('Overtime multipliers follow Article 68', () => {
  const res = calc.calculateOvertime(100, { day: 2, night: 2, rest: 2, holiday: 2 });
  assert.equal(res.total, 1550);
  assert.equal(res.items.length, 4);
  assert.equal(calc.calculateOvertime(-5, { day: 1, night: 0, rest: 0, holiday: 0 }), null);
});

test('Annual leave entitlement matches Article 77', () => {
  assert.deepEqual(JSON.parse(JSON.stringify(calc.calculateAnnualLeave(0, 6))), { mode: 'prorata', years: 0, months: 6, days: 8 });
  assert.equal(calc.calculateAnnualLeave(1, 0).days, 16);
  assert.equal(calc.calculateAnnualLeave(2, 5).days, 16);
  assert.equal(calc.calculateAnnualLeave(3, 0).days, 17);
  assert.equal(calc.calculateAnnualLeave(4, 11).days, 17);
  assert.equal(calc.calculateAnnualLeave(5, 0).days, 18);
  assert.equal(calc.calculateAnnualLeave(1, 12), null);
  assert.equal(calc.calculateAnnualLeave(-1, 0), null);
});

test('Amharic words and Ethiopic numerals conversion', () => {
  assert.equal(calc.amharicWords(0), 'ዜሮ');
  assert.equal(calc.geezNumber(0), null);
  assert.equal(calc.geezNumber(1), '፩');
  assert.equal(calc.geezNumber(100), '፻');
  assert.equal(calc.geezNumber(10000), '፼');
  assert.equal(calc.geezNumber(100000000), '፼፼');
  assert.equal(calc.amharicWords(999999999), 'ዘጠኝ መቶ ዘጠና ዘጠኝ ሚሊዮን ዘጠኝ መቶ ዘጠና ዘጠኝ ሺህ ዘጠኝ መቶ ዘጠና ዘጠኝ');
  assert.equal(calc.geezNumber(999999999), '፱፼፼፺፱፻፺፱፼፺፱፻፺፱');
});
