import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const DEFAULT_ROOT = path.resolve(__dirname, '..');

export function runSiteChecks(rootDir = DEFAULT_ROOT) {
  const errors = [];

  const rootEntries = fs.readdirSync(rootDir, { withFileTypes: true });
  const htmlFiles = rootEntries
    .filter((d) => d.isFile() && d.name.endsWith('.html'))
    .map((d) => d.name);

  const gamesDir = path.join(rootDir, 'games');
  if (fs.existsSync(gamesDir)) {
    for (const d of fs.readdirSync(gamesDir, { withFileTypes: true })) {
      if (d.isFile() && d.name.endsWith('.html')) {
        htmlFiles.push(`games/${d.name}`);
      }
    }
  }
  htmlFiles.sort();

  const jsDir = path.join(rootDir, 'js');
  const jsFiles = fs
    .readdirSync(jsDir)
    .filter((f) => f.endsWith('.js'))
    .map((f) => `js/${f}`)
    .sort();

  // 1. Validate images/icons.svg symbols
  const iconsPath = path.join(rootDir, 'images/icons.svg');
  const iconIds = new Set();
  if (!fs.existsSync(iconsPath)) {
    errors.push('Missing images/icons.svg');
  } else {
    const iconsContent = fs.readFileSync(iconsPath, 'utf8');
    for (const m of iconsContent.matchAll(/<symbol\b[^>]*\bid="([^"]+)"/g)) {
      iconIds.add(m[1]);
    }
  }

  // 2. Check sitemap.xml parity
  const sitemapPath = path.join(rootDir, 'sitemap.xml');
  if (!fs.existsSync(sitemapPath)) {
    errors.push('Missing sitemap.xml');
  } else {
    const sitemap = fs.readFileSync(sitemapPath, 'utf8');
    const sitemapFiles = new Set();
    for (const m of sitemap.matchAll(/<loc>https:\/\/ethiosync\.cyou\/([^<]*)<\/loc>/g)) {
      const rel = m[1] === '' ? 'index.html' : m[1];
      sitemapFiles.add(rel);
      if (!fs.existsSync(path.join(rootDir, rel))) {
        errors.push(`sitemap.xml references missing file: ${rel}`);
      }
    }
    for (const html of htmlFiles) {
      if (!sitemapFiles.has(html)) {
        errors.push(`HTML file missing from sitemap.xml: ${html}`);
      }
    }
  }

  // 3. Check sw.js CORE_ASSETS
  const swPath = path.join(rootDir, 'sw.js');
  if (!fs.existsSync(swPath)) {
    errors.push('Missing sw.js');
  } else {
    const sw = fs.readFileSync(swPath, 'utf8');
    try {
      new vm.Script(sw, { filename: 'sw.js' });
    } catch (err) {
      errors.push(`Syntax error in sw.js: ${err.message}`);
    }
    const coreMatch = sw.match(/CORE_ASSETS\s*=\s*\[([\s\S]*?)\]/);
    if (!coreMatch) {
      errors.push('sw.js missing CORE_ASSETS array');
    } else {
      for (const m of coreMatch[1].matchAll(/'([^']+)'/g)) {
        const asset = m[1];
        if (asset === './') continue;
        const clean = asset.replace(/^\.\//, '');
        if (!fs.existsSync(path.join(rootDir, clean))) {
          errors.push(`sw.js CORE_ASSETS references missing file: ${asset}`);
        }
      }
    }
  }

  // 4. Check js/language.js meta dictionary covers every HTML page
  const langPath = path.join(rootDir, 'js/language.js');
  if (fs.existsSync(langPath)) {
    const langSrc = fs.readFileSync(langPath, 'utf8');
    const metaMatch = langSrc.match(/var\s+meta\s*=\s*\{([\s\S]*?)\};/);
    if (metaMatch) {
      const metaPages = new Set(
        Array.from(metaMatch[1].matchAll(/'([^']+\.html)'\s*:/g)).map((m) => m[1])
      );
      for (const html of htmlFiles) {
        if (!metaPages.has(html)) {
          errors.push(`js/language.js meta missing entry for: ${html}`);
        }
      }
    }
  }

  // 5. Check all JS files syntax & forbidden patterns
  for (const rel of jsFiles) {
    const content = fs.readFileSync(path.join(rootDir, rel), 'utf8');
    try {
      new vm.Script(content, { filename: rel });
    } catch (err) {
      errors.push(`Syntax error in ${rel}: ${err.message}`);
    }
    checkForbidden(rel, content, errors, { isHtml: false });
  }

  const seoBlogPosts = new Set([
    'blog-ethiopian-year-difference.html',
    'blog-aksum-obelisk-chronology.html',
    'blog-battle-of-adwa-history.html',
    'blog-geez-script-history.html',
    'blog-geez-numerals-history.html',
    'blog-enkutatash-new-year-traditions.html',
    'blog-gondar-fasil-ghebbi-era.html',
    'blog-eat-utc3-vs-solar-time.html',
    'blog-ethiopian-coffee-jebena-history.html',
    'blog-meskel-timket-heritage.html',
  ]);

  // 6. Check every HTML file
  for (const html of htmlFiles) {
    const absPath = path.join(rootDir, html);
    const htmlDir = path.dirname(absPath);
    const content = fs.readFileSync(absPath, 'utf8');

    checkForbidden(html, content, errors, { isHtml: true });

    // Manifest link
    const expectedManifest = html.includes('/') ? '../manifest.webmanifest' : 'manifest.webmanifest';
    if (!content.includes(`<link rel="manifest" href="${expectedManifest}">`)) {
      errors.push(`${html}: missing <link rel="manifest" href="${expectedManifest}">`);
    }

    // Language toggle accessibility
    for (const m of content.matchAll(/<button\b[^>]*class="[^"]*\blanguage-toggle\b[^"]*"[^>]*>/g)) {
      const attrs = m[0];
      const aria = attrs.match(/aria-label="([^"]*)"/);
      if (!aria || !aria[1].startsWith('አማ')) {
        errors.push(`${html}: .language-toggle aria-label must start with "አማ"`);
      }
    }

    // Footer structure & copy checks
    const footerMatch = content.match(/<footer\b[^>]*class="[^"]*\bsite-footer\b[^"]*"[^>]*>([\s\S]*?)<\/footer>/);
    if (!footerMatch) {
      errors.push(`${html}: missing .site-footer`);
    } else {
      const footer = footerMatch[1];
      if (/<h4\b/i.test(footer)) {
        errors.push(`${html}: .site-footer must use <h2 class="footer-heading"> instead of <h4>`);
      }
      if (/\bLearn more\b/.test(footer)) {
        errors.push(`${html}: .site-footer link should say "About EthioSync" instead of "Learn more"`);
      }
    }

    // Internal links & assets (scan HTML markup outside <script> blocks)
    const markupOnly = content.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, '');
    for (const m of markupOnly.matchAll(/\b(?:href|src)="([^"]+)"/g)) {
      const raw = m[1];
      if (
        !raw ||
        raw.startsWith('#') ||
        /^(https?:|mailto:|tel:|javascript:|data:)/i.test(raw)
      ) {
        continue;
      }
      const iconMatch = raw.match(/^(?:\.\.\/)*images\/icons\.svg#(.+)$/);
      if (iconMatch) {
        const symbolId = iconMatch[1];
        if (!iconIds.has(symbolId)) {
          errors.push(`${html}: missing SVG icon symbol "#${symbolId}" in images/icons.svg`);
        }
        continue;
      }
      const cleanPath = raw.split('#')[0].split('?')[0];
      if (!cleanPath) continue;
      if (!fs.existsSync(path.resolve(htmlDir, cleanPath))) {
        errors.push(`${html}: broken internal reference "${raw}"`);
      }
    }

    // Word count verification on the 10 SEO blog guides (800-1200 words)
    if (seoBlogPosts.has(html)) {
      const articleMatch = content.match(/<article[^>]*class="[^"]*\bblog-article\b[^"]*"[^>]*>([\s\S]*?)<\/article>/);
      if (!articleMatch) {
        errors.push(`${html}: missing <article class="... blog-article ..."> body`);
      } else {
        const plain = articleMatch[1]
          .replace(/<[^>]+>/g, ' ')
          .replace(/&[a-z]+;/gi, ' ')
          .replace(/\s+/g, ' ')
          .trim();
        const wordCount = plain ? plain.split(/\s+/).length : 0;
        if (wordCount < 800 || wordCount > 1200) {
          errors.push(`${html}: article word count (${wordCount}) must be between 800 and 1200`);
        }
      }
    }

    // Inline scripts syntax & icon helper references
    for (const m of content.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)) {
      const attrs = m[1];
      const body = m[2];
      if (/\bsrc=/.test(attrs) || /application\/ld\+json/i.test(attrs) || !body.trim()) {
        continue;
      }
      try {
        new vm.Script(body, { filename: `${html} inline script` });
      } catch (err) {
        errors.push(`Syntax error in inline script of ${html}: ${err.message}`);
      }
      for (const im of body.matchAll(/(?:NT\.icon|svgUse)\(\s*['"]([^'"]+)['"]\s*\)/g)) {
        if (!iconIds.has(im[1])) {
          errors.push(`${html}: inline script references missing SVG symbol "#${im[1]}"`);
        }
      }
    }
  }

  return { errors, htmlCount: htmlFiles.length, jsCount: jsFiles.length, iconCount: iconIds.size };
}

function checkForbidden(file, content, errors, { isHtml }) {
  const patterns = [
    { re: /EthioSync@alchosting\.xyz/i, msg: 'legacy contact email "EthioSync@alchosting.xyz" (use hello@ethiosync.cyou)' },
    { re: /162 KB/, msg: 'stale APK size "162 KB"' },
    { re: /9d158e36/, msg: 'stale APK checksum "9d158e36"' },
    { re: /downloads\/EthioSync\.apk/, msg: 'reference to withdrawn "downloads/EthioSync.apk"' },
    { re: /cdn\.jsdelivr\.net/, msg: 'removed CDN reference "cdn.jsdelivr.net"' },
    { re: /\bwindow\.(?:alert|confirm|open)\s*\(/, msg: 'forbidden window.alert/confirm/open call' },
    { re: /(?:^|[^.\w])confirm\s*\(/m, msg: 'forbidden blocking confirm() dialog call' },
  ];
  if (isHtml) {
    patterns.push({ re: /<i\b[^>]*class="[^"]*\bfa-(?:solid|brands|regular)\b/, msg: 'unmigrated Font Awesome <i> icon' });
    patterns.push({ re: /class="[^"]*\bchip\b[^"]*"[^>]*role="tab"/, msg: 'misused role="tab" on filter .chip' });
  }
  for (const p of patterns) {
    if (p.re.test(content)) {
      errors.push(`${file}: contains ${p.msg}`);
    }
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const result = runSiteChecks();
  if (result.errors.length > 0) {
    console.error(`Site integrity check failed (${result.errors.length} error(s)):`);
    for (const err of result.errors) {
      console.error(` - ${err}`);
    }
    process.exit(1);
  }
  console.log(`Site integrity check passed (${result.htmlCount} HTML pages, ${result.jsCount} JS modules, ${result.iconCount} SVG icons).`);
}
