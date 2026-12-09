'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const core = require('../js/ethiosync-core.js');
const holidays = require('../js/ethiopian-holidays.js');
const calc = require('../js/ethiosync-calculators.js');

function gregorian(jdn) {
  const g = core.etJdnToGreg(jdn);
  return `${g.year}-${String(g.month).padStart(2, '0')}-${String(g.day).padStart(2, '0')}`;
}

function weekday(jdn) {
  const g = core.etJdnToGreg(jdn);
  return new Date(Date.UTC(g.year, g.month - 1, g.day)).getUTCDay();
}

test('Gregorian conversion round-trips every day from 1900 through 2100', () => {
  const start = core.etGregToJdn(1900, 1, 1);
  const end = core.etGregToJdn(2100, 12, 31);
  assert.equal(end - start + 1, 73414);
  for (let jdn = start; jdn <= end; jdn++) {
    const g = core.etJdnToGreg(jdn);
    assert.equal(core.etGregToJdn(g.year, g.month, g.day), jdn);
  }
});

test('Ethiopian leap years and Pagume lengths are correct', () => {
  assert.equal(core.etIsEthLeap(2015), true);
  assert.equal(core.etIsEthLeap(2016), false);
  assert.equal(core.etEthMonthDays(2015, 13), 6);
  assert.equal(core.etEthMonthDays(2016, 13), 5);
  assert.equal(core.etValidEth(2015, 13, 6), true);
  assert.equal(core.etValidEth(2016, 13, 6), false);
  assert.equal(gregorian(core.etEthToJdn(2000, 1, 1)), '2007-09-12');
});

test('reviewed Nineveh and Fasika fixtures and offsets remain correct', () => {
  const fixtures = [
    [2012, '2020-02-10', '2020-04-19'],
    [2017, '2025-02-10', '2025-04-20'],
    [2018, '2026-02-02', '2026-04-12']
  ];
  for (const [year, ninevehDate, fasikaDate] of fixtures) {
    const events = holidays.getEvents(year);
    const nineveh = events.find((event) => event.id === 'nineveh');
    const fasika = events.find((event) => event.id === 'fasika');
    const siklet = events.find((event) => event.id === 'siklet');
    const hosanna = events.find((event) => event.id === 'hosanna');
    const lent = events.find((event) => event.id === 'great-lent');
    assert.equal(gregorian(nineveh.start), ninevehDate);
    assert.equal(gregorian(fasika.start), fasikaDate);
    assert.equal(weekday(nineveh.start), 1);
    assert.equal(weekday(fasika.start), 0);
    assert.equal(weekday(siklet.start), 5);
    assert.equal(weekday(hosanna.start), 0);
    assert.equal(weekday(lent.start), 1);
    assert.equal(fasika.start - nineveh.start, 69);
    assert.equal(fasika.start - siklet.start, 2);
    assert.equal(lent.end - lent.start + 1, 55);
  }
});

test('progressive employment tax boundaries and net income are correct', () => {
  const fixtures = [[0, 0], [2000, 0], [4000, 300], [7000, 900], [10000, 1650], [14000, 2850], [20000, 4950]];
  for (const [income, tax] of fixtures) {
    const result = calc.calculateIncomeTax(income);
    assert.ok(Math.abs(result.tax - tax) < 1e-9);
    assert.ok(Math.abs(result.netAfterTax - (income - tax)) < 1e-9);
  }
  assert.equal(calc.calculateIncomeTax(-1), null);
  assert.equal(calc.calculateIncomeTax(NaN), null);
});

test('income-tax page renders monthly and annual results without undefined values', () => {
  const html = fs.readFileSync(path.join(root, 'ethiopia-income-tax-calculator.html'), 'utf8');
  const scripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]
    .filter((match) => !/\bsrc\s*=|application\/ld\+json/i.test(match[1]));
  const pageScript = scripts.find((match) => match[2].includes("document.getElementById('tax-calc')"));
  assert.ok(pageScript, 'income-tax page controller script was not found');

  const elements = {
    'tax-calc': { addEventListener() {} },
    'tax-income': { value: '10000', addEventListener() {} },
    'tax-result': { innerHTML: '' }
  };
  const document = {
    documentElement: { lang: 'en' },
    getElementById(id) { return elements[id]; },
    addEventListener() {}
  };
  vm.runInNewContext(pageScript[2], { document, EthioCalculators: calc });

  const output = elements['tax-result'].innerHTML;
  assert.match(output, /ETB 1,650\.00/);
  assert.match(output, /ETB 8,350\.00/);
  assert.match(output, /ETB 19,800\.00/);
  assert.match(output, /ETB 100,200\.00/);
  assert.doesNotMatch(output, /undefined|NaN/);
});

test('overtime and annual-leave calculations match reviewed examples', () => {
  assert.equal(calc.calculateOvertime(100, { day: 2, night: 2, rest: 2, holiday: 2 }).total, 1550);
  assert.equal(calc.calculateOvertime(100, { day: 0, night: 0, rest: 0, holiday: 0 }).total, 0);
  assert.equal(calc.calculateOvertime(-1, { day: 1, night: 0, rest: 0, holiday: 0 }), null);
  assert.equal(calc.calculateAnnualLeave(1, 0).days, 16);
  assert.equal(calc.calculateAnnualLeave(2, 0).days, 16);
  assert.equal(calc.calculateAnnualLeave(3, 0).days, 17);
  assert.equal(calc.calculateAnnualLeave(0, 6).days, 8);
  assert.equal(calc.calculateAnnualLeave(0, 12), null);
});

test('all inline JavaScript blocks parse successfully', () => {
  function walk(directory) {
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
      const full = path.join(directory, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.name.endsWith('.html')) {
        const html = fs.readFileSync(full, 'utf8');
        const scripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)];
        scripts.forEach((match, index) => {
          if (/\bsrc\s*=|application\/ld\+json/i.test(match[1])) return;
          assert.doesNotThrow(() => new vm.Script(match[2]), `${path.relative(root, full)} inline script ${index + 1}`);
        });
      }
    }
  }
  walk(root);
});
