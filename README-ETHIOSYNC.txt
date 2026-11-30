ETHIOSYNC WEBSITE

Static English/Amharic website for Ethiopian calendar, language, finance, reference, creator resources, articles, and educational games.

Start with README.md for architecture, local development, tests, deployment, and privacy behavior.

Android app:
- app.html is a release-status page, not an active direct-APK download page.
- The legacy debug-signed APK and its mismatched metadata were removed.
- Do not add a replacement until docs/RELEASE.md requirements are met.

Translation:
- Uses the local dictionary and declarative data-en/data-am attributes in js/language.js and the HTML pages.
- Dynamic tool output must rerender on ethiosync:languagechange when a result is present.
- No Google Translate, remote translation script, or automatic retranslation observer is used.

Deployment:
- GitHub Pages serves the repository root as plain static files.
- CNAME must contain exactly: ethiosync.cyou
- Keep .nojekyll, robots.txt, sitemap.xml, ads.txt, css/, js/, and images/ when deploying.
- Do not deploy an unreviewed feature branch directly to production.

Local preview and verification:
  npm ci
  npm run serve
  npm test
  npx playwright install chromium
  npm run test:e2e
