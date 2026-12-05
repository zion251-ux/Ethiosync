import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

function loadBrowserScripts(files) {
  const ctx = {
    console,
    Intl,
    Date,
    Math,
    Number,
    String,
    Array,
    Object,
    RegExp,
    document: { documentElement: { lang: 'en' } },
  };
  ctx.window = ctx;
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  for (const file of files) {
    vm.runInContext(fs.readFileSync(file, 'utf8'), ctx, { filename: file });
  }
  return ctx;
}

const ctx = loadBrowserScripts(['js/ethiosync-core.js', 'js/ethiopian-holidays.js']);

function jdnToUtcDay(jdn) {
  const g = ctx.etJdnToGreg(jdn);
  return new Date(Date.UTC(g.year, g.month - 1, g.day)).getUTCDay();
}

function jdnToIso(jdn) {
  const g = ctx.etJdnToGreg(jdn);
  return `${g.year}-${String(g.month).padStart(2, '0')}-${String(g.day).padStart(2, '0')}`;
}

test('known Ethiopian/Gregorian anchors and Pagume leap boundaries', () => {
  assert.deepEqual(JSON.parse(JSON.stringify(ctx.etJdnToGreg(ctx.etEthToJdn(2017, 1, 1)))), { year: 2024, month: 9, day: 11 });
  assert.deepEqual(JSON.parse(JSON.stringify(ctx.etJdnToGreg(ctx.etEthToJdn(2016, 13, 5)))), { year: 2024, month: 9, day: 10 });
  assert.deepEqual(JSON.parse(JSON.stringify(ctx.etJdnToGreg(ctx.etEthToJdn(2015, 13, 6)))), { year: 2023, month: 9, day: 11 });
  assert.equal(ctx.etIsEthLeap(2015), true);
  assert.equal(ctx.etIsEthLeap(2016), false);
  assert.equal(ctx.etIsEthLeap(2019), true);
  assert.equal(ctx.etEthMonthDays(2019, 13), 6);
  assert.equal(ctx.etEthMonthDays(2018, 13), 5);
  assert.equal(ctx.etValidEth(2018, 13, 6), false);
  assert.equal(ctx.etValidEth(2019, 13, 6), true);
});

test('daily Gregorian <-> Ethiopian round trips across 1900-01-01 to 2100-12-31 (73,414 days)', () => {
  const startJdn = ctx.etGregToJdn(1900, 1, 1);
  const endJdn = ctx.etGregToJdn(2100, 12, 31);
  assert.equal(endJdn - startJdn + 1, 73414);
  for (let j = startJdn; j <= endJdn; j++) {
    const g = ctx.etJdnToGreg(j);
    const e = ctx.etJdnToEth(j);
    assert.equal(ctx.etGregToJdn(g.year, g.month, g.day), j);
    assert.equal(ctx.etEthToJdn(e.year, e.month, e.day), j);
    assert.equal(ctx.etValidEth(e.year, e.month, e.day), true);
  }
});

test('Bahire Hasab invariants across all Ethiopian years 1900-2100', () => {
  for (let year = 1900; year <= 2100; year++) {
    const events = ctx.EthioHolidays.getEvents(year);
    const byId = Object.fromEntries(events.map((e) => [e.id, e]));
    const nineveh = byId['nineveh'];
    const lent = byId['great-lent'];
    const hosanna = byId['hosanna'];
    const siklet = byId['siklet'];
    const fasika = byId['fasika'];
    const ascension = byId['ascension'];
    const pentecost = byId['pentecost'];

    assert.ok(nineveh, `Missing nineveh for ${year}`);
    assert.equal(jdnToUtcDay(nineveh.start), 1, `Nineveh must be Monday in ${year}, got ${jdnToIso(nineveh.start)}`);
    assert.equal(jdnToUtcDay(lent.start), 1, `Great Lent must start Monday in ${year}`);
    assert.equal(lent.end - lent.start + 1, 55, `Great Lent must span 55 days in ${year}`);
    assert.equal(jdnToUtcDay(hosanna.start), 0, `Hosanna must be Sunday in ${year}`);
    assert.equal(jdnToUtcDay(siklet.start), 5, `Siklet must be Friday in ${year}`);
    assert.equal(jdnToUtcDay(fasika.start), 0, `Fasika must be Sunday in ${year}, got ${jdnToIso(fasika.start)}`);
    assert.equal(fasika.start - nineveh.start, 69, `Fasika must be 69 days after Nineveh in ${year}`);
    assert.equal(ascension.start - fasika.start, 39, `Ascension offset check in ${year}`);
    assert.equal(pentecost.start - fasika.start, 49, `Pentecost offset check in ${year}`);
  }
});

test('verified multi-year Fasika and Nineveh dates including 2017 EC wraparound', () => {
  const expected = {
    2016: { nineveh: '2024-02-26', fasika: '2024-05-05' },
    2017: { nineveh: '2025-02-10', fasika: '2025-04-20' },
    2018: { nineveh: '2026-02-02', fasika: '2026-04-12' },
    2019: { nineveh: '2027-02-22', fasika: '2027-05-02' },
    2020: { nineveh: '2028-02-07', fasika: '2028-04-16' },
  };
  for (const [yearStr, dates] of Object.entries(expected)) {
    const year = Number(yearStr);
    const events = Object.fromEntries(ctx.EthioHolidays.getEvents(year).map((e) => [e.id, e]));
    assert.equal(jdnToIso(events['nineveh'].start), dates.nineveh, `Nineveh ${year}`);
    assert.equal(jdnToIso(events['fasika'].start), dates.fasika, `Fasika ${year}`);
  }
});

test('ICS export contains corrected 2017 EC Fasika date', () => {
  const events = ctx.EthioHolidays.getEvents(2017);
  const ics = ctx.EthioHolidays.toIcs(events);
  assert.match(ics, /UID:fasika-20250420@ethiosync\.cyou/);
  assert.match(ics, /DTSTART;VALUE=DATE:20250420/);
});
