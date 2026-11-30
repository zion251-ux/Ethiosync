# Release Guide

## Website release checklist

1. Review the complete diff and confirm that no credentials, private keys, test artifacts, or obsolete binaries are included.
2. Run `npm run test:ci` on the exact merge candidate.
3. Confirm the 21 sitemap URLs, canonical URLs, `CNAME`, `.nojekyll`, `robots.txt`, and `ads.txt`.
4. Check English and Amharic interactions, keyboard flow, 375px layouts, currency failure states, and corrected holiday fixtures.
5. Review third-party/privacy copy whenever external resources or data flows change.
6. Merge only after the requested owner/reviewer confirmation.
7. Deploy through the established GitHub Pages flow; do not describe a branch or pull request as deployed.
8. Verify production HTTPS, the custom domain, representative pages, and the removed APK URL after deployment.
9. Apply and verify any account-level Cloudflare changes separately; see `CLOUDFLARE.md`.

## Android distribution remains suspended

The legacy package had inconsistent published size/checksum metadata and a debug signing identity. Removing its download controls is not enough: the obsolete binary must also stay out of the deployed repository.

A replacement direct APK requires all of the following:

- The complete, reviewable Android source project and a documented reproducible build command.
- A new version code/name and release notes that accurately describe behavior and permissions.
- Owner-controlled production signing. Never commit `.jks`, `.keystore`, `keystore.properties`, passwords, or CI secrets.
- Debug/release signature verification and confirmation that the production certificate is intentional.
- Installation, upgrade, launch, offline/network, and representative Android-version testing.
- Privacy-policy review for every SDK, permission, and network request.
- Automatic size and SHA-256 generation from the exact artifact being released.
- A source/provenance record linking the artifact to a reviewed commit and build.
- A rollback and signing-key backup/recovery process controlled by the owner.

After a reviewed artifact exists, generate metadata rather than copying it manually:

```sh
stat --printf='%s bytes\n' path/to/EthioSync-release.apk
sha256sum path/to/EthioSync-release.apk
```

Only then should `app.html` regain a direct download link, accurate version/size/checksum, and structured download metadata. A general Google Play search link must never be presented as a verified store listing.

## Rollback

For a website regression, revert the offending reviewed merge through the normal GitHub flow and redeploy. For an Android artifact concern, remove the artifact and active links immediately, document the affected version/checksum, and assess signing-key or user-impact implications before publishing a replacement.
