# Contributing to EthioSync

## Workflow

1. Create a focused branch from the current `main`; do not commit directly to `main`.
2. Keep the production site static unless a separate architecture proposal has been reviewed.
3. Make small, reviewable changes and include regression coverage for behavior changes.
4. Run `npm run test:ci` before requesting review.
5. Describe tested behavior, remaining risks, and any account- or credential-dependent steps in the pull request.
6. Do not merge, deploy, close review threads, or delete branches on someone else’s behalf without the requested review/confirmation.

## Calendar and employment rules

- Preserve pure calculation functions and test them independently from presentation.
- Cover known anchors, leap years, Pagume, month/year boundaries, and movable-feast invariants where relevant.
- Use reviewed sources and effective dates for tax, overtime, and leave rules. Legal/tax content is educational and requires periodic owner review.
- Never hardcode a one-year holiday result to hide a general algorithm error.

## Bilingual interface

- Add both English and Amharic text for new interface elements.
- Add localized homepage `data-name-am` and `data-desc-am` keywords for new tools.
- Dynamic results should rerender on `ethiosync:languagechange` only when a result already exists, avoiding unsolicited zero/empty output.
- Test both directions, not only initial page translation. Preserve user-entered values.
- Use accessible names that contain visible button text.

## Privacy and security

- Do not claim “fully offline,” “no requests,” “no tracking,” or “live rates” unless the complete behavior supports that wording.
- Document every new external request and the data it receives in `privacy.html`.
- Never commit credentials, `.env` files, signing keys, keystores, or signing passwords.
- Do not publish APKs or other binaries with unverified source, signing identity, checksums, and installation behavior.

## Style and accessibility

- Match the existing static HTML/CSS/JavaScript architecture and responsive design.
- Use semantic headings, labels, buttons, status regions, and keyboard-operable controls.
- Check 375px layouts and run the included WCAG A/AA automation; also manually review focus, keyboard flow, and motion when changing those interactions.
- Avoid new runtime dependencies for small utilities. Development-only test dependencies belong in `devDependencies` with an updated lockfile.
