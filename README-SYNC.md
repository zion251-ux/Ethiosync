# EthioSync — synchronized static website

Production domain: https://ethiosync.cyou/

## Source and deployment
- GitHub `main` is the source repository.
- The repository root is the static publishing directory.
- Deploy the repository root to the existing static hosting provider.
- Keep `CNAME` at the repository root; it contains `ethiosync.cyou`.
- Do not upload the ZIP as a nested folder.

## Validation
This project is a dependency-free HTML/CSS/JavaScript website. It does not require
`npm install`, `npm ci`, or a JavaScript package lockfile for deployment.

Run:
```bash
python tests/validate_site.py
node --test tests/regression.test.js
```
GitHub Actions also checks JavaScript syntax with Node.js.

## SEO and advertising
- Keep `/` as the homepage canonical; do not add `/index.html` to the sitemap.
- Every indexable HTML page must have one canonical sitemap entry with an accurate `lastmod` date.
- `404.html` is the custom GitHub Pages error document. Keep it `noindex`, out of the sitemap, and use root-relative assets and links so nested broken URLs render correctly.
- Article sitemap dates must match their JSON-LD `dateModified` values.
- Keep articles at `/blog/article-slug.html`, without a `blog-` filename prefix. The legacy root `blog-article-slug.html` documents are `noindex` client/meta redirects that preserve query strings and fragments; keep them unless equivalent server-side 301 redirects are configured.
- Nested blog assets use `../` paths, and `js/main.js` must retain `blog` in its nested asset-base detection so icons and service-worker registration work.
- Use `/` for internal homepage links and preserve page-specific titles, descriptions and structured data.
- The homepage has one asynchronous AdSense loader in `<head>`. Do not add a second inline or delayed loader.

## Updating all copies
1. Make and review changes in the GitHub repository.
2. Run both validation commands above and wait for the `EthioSync quality checks` workflow to pass.
3. Deploy the same `main` commit to the live host.
4. Export/download the repository root as the backup ZIP.
5. Verify the live domain after deployment; refresh the browser's service-worker cache if an old page persists.

Preserve existing tools, games, language support, SEO metadata, PWA files,
CNAME, and static hosting configuration when making future changes.
