# EthioSync

EthioSync is a static English/Amharic toolbox for Ethiopian calendar conversion, holidays and fasting periods, Amharic text and numbers, employment calculators, reference exchange rates, names, games, and learning resources.

Production site: **https://ethiosync.cyou/**

Repository: **https://github.com/zion251-ux/Ethiosync**

## Architecture

The published site deliberately remains plain HTML, CSS, and browser JavaScript. There is no production framework, backend, account system, or required build step.

- `index.html`: tool discovery, search, and category filters.
- `js/ethiosync-core.js`: Gregorian/Ethiopian conversion through Julian Day Numbers.
- `js/ethiopian-holidays.js`: fixed and movable observances, including the Bahire Hasab cycle.
- `js/holiday-page.js`: holiday explorer, localization, filters, and exports.
- `js/finance.js`: shared, pure employment-tax, overtime, and annual-leave calculations.
- `js/language.js`: local English/Amharic interface and language-aware links/metadata.
- `js/main.js`: theme, navigation, search, filters, and shared browser helpers.
- `tests/unit`: deterministic conversion, holiday, and finance regression tests.
- `tests/static-audit.js`: metadata, local links/assets, inline syntax, sitemap, and release-safety checks.
- `tests/e2e`: browser, mobile, localization, currency-state, and accessibility tests.
- `docs/`: release, security-header, and future-architecture guidance.

## Local development

Use Node.js 20 or later.

```sh
npm ci
npm run serve
```

Open `http://127.0.0.1:8765`. The test server is development-only; any ordinary static HTTP server can also serve the repository root.

## Verification

```sh
npm test                 # Unit tests and static repository audit
npx playwright install chromium
npm run test:e2e        # Browser, mobile, currency, and WCAG A/AA checks
npm run test:ci         # Complete CI-equivalent suite
```

Currency browser tests mock Frankfurter responses so success and failure behavior is deterministic. The broader mobile smoke test blocks third-party requests and checks for JavaScript page errors and horizontal overflow on every public page.

When changing calendar or finance rules, add reviewed fixtures and explain the source/effective date. Do not replace general algorithms with year-specific output patches.

## Deployment

GitHub Pages serves the repository root. Keep these files tracked:

- `CNAME`, containing exactly `ethiosync.cyou`
- `.nojekyll`
- `robots.txt`, `sitemap.xml`, and `ads.txt`
- `css/`, `js/`, and `images/`

Update sitemap review dates when page content changes. Cloudflare response-header and caching changes are account-level operations; see `docs/CLOUDFLARE.md`. A pushed branch or pull request is not a production deployment.

## Privacy and external services

Most calculations run locally. The site still makes third-party requests for fonts, icons, advertising/delivery, and currency reference rates. Frankfurter receives selected currency codes; the entered amount and conversion arithmetic remain in the browser. See `privacy.html` for the user-facing disclosure.

## Android release status

The legacy direct APK is suspended and its obsolete artifact is not published. `app.html` explains the release review instead of offering an unsafe download. A replacement requires the Android source project, owner-controlled production signing, installation testing, provenance, and automatically generated checksums. Never commit a production keystore or signing password. See `docs/RELEASE.md`.

## Contributing and security

Read `CONTRIBUTING.md` before submitting changes. Report security concerns privately to **hello@ethiosync.cyou**, as described in `SECURITY.md`.

No license has been selected by this maintenance change. The repository owner should choose and add one deliberately before describing the project as open source.
