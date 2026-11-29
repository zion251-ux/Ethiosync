# Security Policy

## Reporting a vulnerability

Email **hello@ethiosync.cyou** with the affected URL or file, reproduction steps, potential impact, and suggested remediation if known. Do not include real user data, credentials, private signing material, or an unpatched exploit in a public issue.

The maintainer should acknowledge and prioritize reports based on demonstrated impact. This document does not promise a fixed response or remediation deadline.

## Scope and threat model

EthioSync is primarily a static site. Relevant risks include compromised third-party resources, unsafe dynamic HTML, malicious downloadable artifacts, exposed credentials, domain/DNS takeover, insecure deployment headers, and misleading privacy behavior.

Most calculator inputs remain in the browser, but third-party delivery, fonts/icons, advertising, and Frankfurter requests still occur. Report concrete behavior rather than assuming that a static site has no network or supply-chain exposure.

## Release and signing material

- Production Android signing keys and passwords must remain under owner control and outside Git.
- Never attach a private key or password to an issue or pull request.
- Direct APK distribution remains suspended until source provenance, production signing, installation testing, and checksum generation are complete.
- Revoke exposed credentials through the relevant provider; deleting a committed secret alone does not revoke it.

## Supported code

Security fixes should target the current production/default branch. Feature branches and historical APK artifacts are not supported release channels. See `docs/RELEASE.md` for the release checklist.
