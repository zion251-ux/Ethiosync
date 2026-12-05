import test from 'node:test';
import assert from 'node:assert/strict';
import { runSiteChecks } from '../scripts/check-site.mjs';

test('all HTML pages, SVG icons, service worker precache, sitemap, and scripts pass integrity checks', () => {
  const result = runSiteChecks();
  assert.deepEqual(result.errors, []);
  assert.ok(result.htmlCount >= 40, `Expected at least 40 HTML pages, got ${result.htmlCount}`);
});
