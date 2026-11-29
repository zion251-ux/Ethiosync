# EthioSync Development Roadmap

This roadmap separates the reviewed foundation from work that still needs implementation, owner accounts, source projects, or production measurement.

## Stage 1 — Trust and quality foundation

Implemented in the `fix/trust-quality-foundation` change set:

- General Nineveh/Fasika month-wrap correction and broad calendar regression coverage.
- Shared finance calculations with boundary tests.
- Contact migration to `hello@ethiosync.cyou` throughout the public pages.
- Local-first privacy wording and detailed third-party disclosures.
- Dated reference-rate language and deterministic currency success/failure tests.
- Direct APK suspension, obsolete artifact removal, and release requirements.
- Amharic search metadata and localized dynamic results.
- Language-aware links, canonical/`og:url`, pressed filter states, result announcements, mobile target sizing, and footer contrast/headings.
- Unit, static, browser, mobile, and representative WCAG A/AA automation.
- CI, contributor/security guidance, and deployment documentation.

A branch or pull request containing these items still requires review and deployment before they are production facts.

## Stage 2 — Performance and layout stability

Implement and measure in a separate focused branch:

1. Capture a repeatable local baseline for homepage and representative tools; separate synthetic results from field data.
2. Self-host and subset required font weights with `font-display: swap`; retain robust Amharic fallback coverage.
3. Replace the full Font Awesome CSS/webfont payload with a reviewed local SVG icon subset.
4. Remove duplicate/unused CSS and add explicit dimensions to stable media and UI regions.
5. Defer non-critical scripts and eliminate render-blocking requests that do not change first content.
6. Resolve ad-insertion CLS using the owner-approved approach in `CLOUDFLARE.md`.
7. Add repeatable performance budgets to CI only after the test environment is stable.

Target the Core Web Vitals “good” thresholds at the 75th percentile where real-user data exists: LCP at most 2.5 seconds, CLS at most 0.1, and INP at most 200 milliseconds. These are targets, not claims about the current production site.

## Stage 3 — Maintainable static generation

Keep the deployed runtime static while introducing a build-time source structure:

- Shared header/footer/metadata templates instead of editing 21 copies manually.
- Data-driven tool cards, navigation, related tools, legal review dates, and sitemap generation.
- Small reusable browser modules with explicit browser/Node exports where tests need them.
- Generated English and Amharic HTML at stable URLs, including `/am/` pages, so metadata and primary content exist before JavaScript runs.
- Redirect/canonical migration plan, preserving existing English URLs and testing every generated link.

Do not adopt React or a backend merely for shared layouts. Static generation addresses the actual maintenance problem with less runtime risk.

## Stage 4 — Honest offline/PWA support

After cacheable assets and generated pages are stable:

- Add a web app manifest, icons, and an explicitly versioned service worker.
- Precache a small local-tool shell and versioned static assets; provide update and rollback behavior.
- Use network-first/revalidation for HTML so legal and holiday corrections are not hidden by stale caches.
- Keep currency conversion explicitly network-dependent with a clear unavailable state; never label reference rates as offline/live.
- Test first load, repeat offline load, upgrades, cache invalidation, language URLs, and storage failures.

Do not add a service worker solely to claim “offline” while core pages remain broken without a network.

## Stage 5 — Product and content growth

- Expand bilingual editorial content with named sources, authorship/review dates, and correction policies.
- Add accessible saved/shareable calculations only after a privacy review; prefer URL/local state over accounts.
- Expand browser/accessibility coverage to every page and add visual regression checks for shared components.
- Consider native Android work only when the source project and owner-controlled release process are available.
- Reassess search discovery and real-user performance after each deployed stage rather than combining all stages into one high-risk rewrite.
