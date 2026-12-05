# Contributing to EthioSync

Thank you for helping improve EthioSync.

## Pull Request Checklist

1. **Pure calculation logic**: Put shared calendar or finance formulas in `js/ethiosync-core.js`, `js/ethiopian-holidays.js`, or `js/ethiosync-calculators.js` with unit tests in `tests/`.
2. **Bilingual parity (EN / AM)**: Ensure every visible heading, label, dynamic status output, and error message supports both English and Amharic (via `data-en`/`data-am`, `js/language.js`, or `ethiosync:languagechange` listeners).
3. **Accessibility**:
   - Use semantic landmarks (`<header>`, `<main>`, `<nav>`, `<footer>`) and proper heading order (`<h2 class="footer-heading">` in the footer).
   - Provide `role="status" aria-live="polite"` on user-triggered output banners.
   - Avoid `window.alert`, `window.confirm`, and `window.open`.
4. **Icons & Assets**: Reference icons from `images/icons.svg` (regenerate via `node scripts/generate-icons.mjs` if adding new symbols from Lucide).
5. **Checks**: Run `npm test` and `npm run lint` locally before pushing.
