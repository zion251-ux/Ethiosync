'use strict';

const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

const root = path.resolve(__dirname, '..');
const htmlFiles = fs.readdirSync(root).filter((file) => file.endsWith('.html')).sort();
const errors = [];

function fail(file, message) {
  errors.push(`${file}: ${message}`);
}

function localTarget(file, reference) {
  const clean = reference.split('#')[0].split('?')[0];
  if (!clean) return null;
  return clean.startsWith('/') ? path.join(root, clean.slice(1)) : path.resolve(path.dirname(file), clean);
}

assert.equal(htmlFiles.length, 21, 'The expected 21 public HTML pages are present');

for (const name of htmlFiles) {
  const file = path.join(root, name);
  const html = fs.readFileSync(file, 'utf8');

  for (const [label, pattern] of [
    ['doctype', /<!doctype html>/i],
    ['language', /<html\s+lang="en"/i],
    ['UTF-8 charset', /<meta\s+charset="UTF-8"/i],
    ['responsive viewport', /<meta\s+name="viewport"/i],
    ['referrer policy', /<meta\s+name="referrer"\s+content="strict-origin-when-cross-origin"/i],
    ['title', /<title>[^<]+<\/title>/i],
    ['meta description', /<meta\s+name="description"\s+content="[^"]+"/i],
    ['canonical URL', /<link\s+rel="canonical"\s+href="https:\/\/ethiosync\.cyou\//i],
    ['Open Graph image', /<meta\s+property="og:image"\s+content="https:\/\/ethiosync\.cyou\/images\/ethiosync-social\.png"/i],
    ['current contact address', /hello@ethiosync\.cyou/i]
  ]) {
    if (!pattern.test(html)) fail(name, `missing ${label}`);
  }

  const h1Count = (html.match(/<h1\b/gi) || []).length;
  if (h1Count !== 1) fail(name, `expected exactly one h1, found ${h1Count}`);
  if (/<footer[\s\S]*?<h4\b/i.test(html)) fail(name, 'footer section headings must not skip to h4');
  if (/EthioSync@alchosting\.xyz/i.test(html)) fail(name, 'contains the retired contact address');
  if (/downloads\/EthioSync\.apk/i.test(html)) fail(name, 'contains a link to the suspended APK');
  if (/No accounts, no tracking, no data collection|100% Private|no data ever leaves|live exchange rates/i.test(html)) {
    fail(name, 'contains an absolute privacy or live-rate claim');
  }

  const ids = [...html.matchAll(/\sid="([^"]+)"/gi)].map((match) => match[1]);
  const duplicates = ids.filter((id, index) => ids.indexOf(id) !== index);
  if (duplicates.length) fail(name, `duplicate IDs: ${[...new Set(duplicates)].join(', ')}`);

  for (const match of html.matchAll(/<(?:a|link|script|img|source)\b[^>]*?\s(?:href|src)="([^"]+)"[^>]*>/gi)) {
    const reference = match[1].trim();
    if (/^(?:[a-z]+:|\/\/|#|data:|blob:)/i.test(reference)) continue;
    const target = localTarget(file, reference);
    if (target && !fs.existsSync(target)) fail(name, `missing local target: ${reference}`);
  }

  for (const match of html.matchAll(/<label\b[^>]*\sfor="([^"]+)"[^>]*>/gi)) {
    if (!ids.includes(match[1])) fail(name, `label points to missing control: ${match[1]}`);
  }

  for (const match of html.matchAll(/<img\b([^>]*)>/gi)) {
    if (!/\salt="[^"]*"/i.test(match[1])) fail(name, 'image is missing an alt attribute');
  }

  for (const match of html.matchAll(/<a\b([^>]*target="_blank"[^>]*)>/gi)) {
    if (!/\brel="[^"]*noopener/i.test(match[1])) fail(name, 'target=_blank link is missing rel=noopener');
  }

  for (const match of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    const attributes = match[1];
    const code = match[2];
    if (/\bsrc\s*=/i.test(attributes) || !code.trim()) continue;
    try {
      if (/type="application\/ld\+json"/i.test(attributes)) JSON.parse(code);
      else new Function(code); // Syntax check only; never execute page scripts here.
    } catch (error) {
      fail(name, `inline script/JSON-LD syntax error: ${error.message}`);
    }
  }
}

for (const file of ['js/main.js', 'js/language.js', 'js/ethiopian-holidays.js', 'js/holiday-page.js', 'js/finance.js']) {
  try {
    new Function(fs.readFileSync(path.join(root, file), 'utf8'));
  } catch (error) {
    fail(file, `JavaScript syntax error: ${error.message}`);
  }
}

const sitemap = fs.readFileSync(path.join(root, 'sitemap.xml'), 'utf8');
const sitemapPaths = [...sitemap.matchAll(/<loc>https:\/\/ethiosync\.cyou\/([^<]*)<\/loc>/g)].map((match) => match[1] || 'index.html');
if (sitemapPaths.length !== htmlFiles.length) fail('sitemap.xml', `expected ${htmlFiles.length} URLs, found ${sitemapPaths.length}`);
for (const name of htmlFiles) {
  if (!sitemapPaths.includes(name)) fail('sitemap.xml', `missing ${name}`);
}
for (const name of sitemapPaths) {
  if (!fs.existsSync(path.join(root, name))) fail('sitemap.xml', `URL target does not exist: ${name}`);
}

for (const required of ['.nojekyll', 'CNAME', 'robots.txt', 'ads.txt', 'package-lock.json']) {
  if (!fs.existsSync(path.join(root, required))) fail(required, 'required deployment/lock file is missing');
}
if (fs.existsSync(path.join(root, 'downloads', 'EthioSync.apk'))) fail('downloads/EthioSync.apk', 'obsolete debug-signed APK must not be published');

if (errors.length) {
  console.error(`Static audit failed with ${errors.length} issue(s):\n${errors.map((error) => `- ${error}`).join('\n')}`);
  process.exitCode = 1;
} else {
  console.log(`Static audit passed: ${htmlFiles.length} pages, local links/assets, metadata, scripts, sitemap, contact address, and APK suspension.`);
}
