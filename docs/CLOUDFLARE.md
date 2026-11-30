# Cloudflare and Delivery Configuration

These are account-level deployment steps, not changes that a static GitHub Pages repository can apply by itself. The repository change set does not claim they are active. Review the current Cloudflare dashboard and test on a non-production hostname or with a scoped rule before broad rollout.

## Baseline response headers

Create a scoped HTTP response-header transform for `ethiosync.cyou` and verify the resulting responses:

```text
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=()
X-Frame-Options: SAMEORIGIN
```

The HTML already declares the same referrer policy as a fallback, but an HTTP response header is the preferred site-wide control.

Only after confirming HTTPS for every relevant subdomain, consider:

```text
Strict-Transport-Security: max-age=31536000; includeSubDomains
```

Do not enable HSTS preload casually. It is a longer-term browser-level commitment and requires an explicit domain-owner review.

## Content Security Policy

Do not paste a restrictive CSP directly into production: the current site uses inline scripts/styles, Google Fonts, jsDelivr, advertising, Cloudflare insights, and Frankfurter. A policy that omits any required flow can break tools or ads.

Instead:

1. Inventory actual requests on every page template.
2. Reduce inline code and unnecessary third-party origins over time.
3. Deploy `Content-Security-Policy-Report-Only` with a monitored report destination.
4. Review violations, remove unused allowances, and prefer nonces/hashes for remaining inline code.
5. Enforce only after representative calculator, advertising, currency, and mobile tests pass.

A long-lived `unsafe-inline`/`unsafe-eval` policy should not be presented as a completed security improvement.

## Caching and performance

- Keep HTML revalidation short enough that corrections propagate promptly.
- Do not apply year-long immutable caching to unversioned `style.css` or JavaScript files; add content versioning first.
- Compress text assets and confirm correct MIME types.
- Self-host/subset fonts and replace the full icon library where practical before adding aggressive cache rules.
- Measure real LCP/CLS after changes rather than treating one synthetic Lighthouse run as a permanent score.

## Advertising and layout stability

Auto Ads can insert content outside the developer’s reserved layout and cause cumulative layout shift. In the site owner’s ad account, compare Auto Ads with manual, reserved slots on content pages. If layout stability is the priority, disable automatic insertion on calculator/tool pages and test fixed responsive slots with explicit minimum dimensions. Do not create blank reserves that harm mobile reading when no ad fills.

Any advertising change requires owner account access and production measurement; it is not implemented by this repository branch.

## Post-change verification

Check response headers, redirects, HTTPS, fonts/icons, AdSense, currency calls, language switching, all calculator outputs, and mobile layouts. Also confirm that security headers did not break Google AdSense/DoubleClick or any required third-party resource.
