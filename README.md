# EthioSync

Bilingual (English / Amharic) static web toolbox and installable PWA for Ethiopian calendar conversions, Bahire Hasab holidays & fasting schedules, Amharic utilities, employment calculators, and cultural reference guides (`https://ethiosync.cyou`).

## Features

- **Calendar & Time**:
  - 13-month Ethiopian calendar (`ethiopian-calendar.html`) with fixed, Orthodox, Islamic, and national markers
  - Exact Julian Day Number Ethiopian ↔ Gregorian date converter (`ethiopian-date-converter.html`)
  - Ethiopian age calculator (`ethiopian-age-calculator.html`)
  - Bahire Hasab movable-feast & holiday countdowns + ICS export (`ethiopian-holidays.html`)
  - Live East Africa Time (`UTC+3`) & traditional 12-hour clock (`time-in-ethiopia.html`)
- **Amharic & Language**:
  - Online Amharic Fidel phonetic/touch keyboard (`amharic-keyboard.html`)
  - Number-to-Amharic words & Ge'ez numerals (`amharic-numbers.html`)
  - Text cleaner, sorter, deduplicator & counter (`amharic-text-tools.html`)
- **Finance & Work**:
  - Monthly employment income tax estimator aligned with Proclamation No. 1395/2025 (`ethiopia-income-tax-calculator.html`)
  - Overtime pay calculator aligned with Proclamation No. 1156/2019 Art. 68 (`ethiopia-overtime-calculator.html`)
  - Annual leave entitlement estimator aligned with Art. 77 (`ethiopia-annual-leave-calculator.html`)
  - Reference currency converter backed by Frankfurter API with local cache fallback (`currency-converter.html`)
- **Reference, Guides & Learning**:
  - Ethiopian & Biblical baby names explorer (`ethiopian-baby-names.html`)
  - Bilingual educational games hub (`games.html`) and 5 standalone interactive games (`games/ethiopia-wordle.html`, `games/amharic-riddle.html`, `games/chronology-challenge.html`, `games/fidel-word-builder.html`, `games/time-calendar-duel.html`)
  - Curated reference library (`resources.html`) and 14 dedicated bilingual SEO blog guides (`blog.html`, `blog-*.html`)
  - Offline-ready PWA (`manifest.webmanifest`, `sw.js`) and Android release status page (`app.html`)

## Project Structure

- `*.html` & `games/*.html` — 40 static bilingual HTML pages
- `css/` — Modular stylesheets (`style.css`, `ethiosync-tools.css`, `tool.css`, `discovery.css`, `app-download.css`)
- `js/` — Client-side modules (`ethiosync-core.js`, `ethiopian-holidays.js`, `ethiosync-calculators.js`, `holiday-page.js`, `games.js`, `game-*.js`, `resources.js`, `language.js`, `main.js`)
- `images/icons.svg` — Self-hosted SVG icon sprite built via `scripts/generate-icons.mjs`
- `tests/` — Automated Node test suites (`calendar.test.mjs`, `calculators.test.mjs`, `site-integrity.test.mjs`)
- `scripts/` — Maintenance and integrity verification scripts (`check-site.mjs`, `generate-icons.mjs`)

## Development & Verification

```bash
npm install
npm test        # Runs calendar, calculator, and site integrity suites
npm run lint    # Type-checks TypeScript config and validates static site invariants
npm run build   # Copies and packages static site into dist/
npm run dev     # Serves locally on port 3000
```

## Privacy & Release Notes

- User inputs (dates, salaries, Amharic text) are processed locally in the browser and never uploaded to a backend.
- External network requests are documented in `privacy.html` (currency reference rates via `api.frankfurter.dev` when converting currencies, plus homepage Google AdSense).
- Signed Android APK builds are distributed via Google Play / official GitHub Releases (`app.html`), never unsigned debug artifacts.

## License

MIT — see [LICENSE](LICENSE).