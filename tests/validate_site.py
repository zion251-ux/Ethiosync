#!/usr/bin/env python3
"""Dependency-free SEO, integrity, security and PWA checks for EthioSync."""
from datetime import date
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit
import json
import re
import struct
import sys
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
HOST = "https://ethiosync.cyou"
ADS_CLIENT = "ca-pub-9599858635818382"
ERRORS = []


def error(page, message):
    ERRORS.append(f"{page}: {message}" if page else message)


class PageParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.meta = []
        self.links = []
        self.refs = []
        self.ids = []
        self.html = {}
        self.h1 = 0
        self.canonical = []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "html":
            self.html = attrs
        elif tag == "meta":
            self.meta.append(attrs)
        elif tag == "link":
            self.links.append(attrs)
            if "canonical" in attrs.get("rel", "").lower().split():
                self.canonical.append(attrs.get("href", ""))
        elif tag == "h1":
            self.h1 += 1
        if "id" in attrs:
            self.ids.append(attrs["id"])
        for key in ("href", "src", "poster"):
            if attrs.get(key):
                self.refs.append((tag, attrs[key].strip(), attrs))

    def meta_content(self, name, attribute="name"):
        values = [m.get("content", "") for m in self.meta if m.get(attribute, "").lower() == name.lower()]
        return values[0] if values else ""


def local_target(page, path):
    if path.startswith("/"):
        target = ROOT / path.lstrip("/")
    elif path:
        target = page.parent / path
    else:
        target = page
    target = target.resolve()
    try:
        target.relative_to(ROOT.resolve())
    except ValueError:
        raise ValueError("path escapes site root")
    return target


expected_redirects = {f"blog-{post.name}": post for post in sorted((ROOT / "blog").glob("*.html"))}
if len(expected_redirects) != 14:
    error("blog/", f"expected 14 migrated articles, found {len(expected_redirects)}")

pages = {}
redirects = {}
for page in sorted(ROOT.rglob("*.html")):
    rel = page.relative_to(ROOT).as_posix()
    text = page.read_text(encoding="utf-8")
    parser = PageParser()
    try:
        parser.feed(text)
    except Exception as exc:
        error(rel, f"HTML parse error: {exc}")
        continue
    if rel in expected_redirects:
        target_path = "/blog/" + expected_redirects[rel].name
        if parser.canonical != [HOST + target_path]:
            error(rel, f"legacy canonical must point to {target_path}")
        if "noindex" not in parser.meta_content("robots").lower().split(","):
            error(rel, "legacy redirect must be noindex,follow")
        if f'<meta http-equiv="refresh" content="0;url={target_path}">' not in text:
            error(rel, "missing zero-delay meta refresh fallback")
        if f"window.location.replace('{target_path}' + window.location.search + window.location.hash);" not in text:
            error(rel, "redirect must preserve query strings and fragments")
        if f'href="{target_path}"' not in text:
            error(rel, "missing manual redirect link")
        if "pagead2.googlesyndication.com/pagead/js/adsbygoogle.js" in text:
            error(rel, "legacy redirect must not load ads")
        redirects[rel] = target_path
        continue
    pages[page] = (parser, text)

for rel in expected_redirects:
    if rel not in redirects:
        error(rel, "missing legacy article redirect")

if not pages:
    error("", "No HTML pages found.")

canonical_to_page = {}
for page, (parser, text) in pages.items():
    rel = page.relative_to(ROOT).as_posix()
    is_not_found = rel == "404.html"
    titles = re.findall(r"<title[^>]*>(.*?)</title>", text, re.I | re.S)
    description = parser.meta_content("description")
    original_title = parser.meta_content("ethiosync-title-en")
    original_description = parser.meta_content("ethiosync-description-en")
    og_url = parser.meta_content("og:url", "property")
    og_image = parser.meta_content("og:image", "property")

    if parser.html.get("lang") != "en":
        error(rel, "missing initial html lang=en")
    if len(titles) != 1 or not 10 <= len(titles[0].strip()) <= 80:
        error(rel, "expected one useful title of 10–80 characters")
    if not 50 <= len(description) <= 180:
        error(rel, f"meta description length is {len(description)}, expected 50–180")
    if not original_title or not original_description:
        error(rel, "missing English metadata backups used by language switching")
    if parser.meta_content("viewport") == "":
        error(rel, "missing viewport metadata")
    if parser.meta_content("referrer") != "strict-origin-when-cross-origin":
        error(rel, "missing strict-origin-when-cross-origin referrer policy")
    if parser.meta_content("keywords"):
        error(rel, "unnecessary meta keywords tag")
    robots = parser.meta_content("robots")
    if robots == "":
        error(rel, "missing robots metadata")
    if is_not_found and "noindex" not in robots.lower().split(","):
        error(rel, "custom error page must be noindex")
    if is_not_found and parser.meta_content("ethiosync-base") != "/":
        error(rel, "nested error URLs require ethiosync-base=/")
    if parser.h1 != 1:
        error(rel, f"expected one h1, found {parser.h1}")
    canonical = parser.canonical[0] if len(parser.canonical) == 1 else ""
    if is_not_found:
        if parser.canonical:
            error(rel, "noindex error page must not declare a canonical URL")
    elif len(parser.canonical) != 1:
        error(rel, "expected exactly one canonical URL")
    else:
        parsed = urlsplit(canonical)
        if parsed.scheme != "https" or parsed.netloc != "ethiosync.cyou" or parsed.query or parsed.fragment:
            error(rel, f"invalid canonical URL {canonical}")
        if page.name == "index.html" and page.parent == ROOT and canonical != HOST + "/":
            error(rel, "homepage canonical must be the root URL")
        if canonical in canonical_to_page:
            error(rel, f"canonical duplicates {canonical_to_page[canonical].relative_to(ROOT)}")
        canonical_to_page[canonical] = page
    if not is_not_found and og_url != canonical:
        error(rel, "og:url does not match the canonical URL")
    if not is_not_found and not og_image.startswith(HOST + "/"):
        error(rel, "missing absolute production og:image")
    if len(parser.ids) != len(set(parser.ids)):
        error(rel, "duplicate element IDs")
    if re.search(r"href=[\"'](?:\.\./)?index\.html(?:[?#\"'])", text):
        error(rel, "noncanonical internal index.html link")
    if re.search(r"href=[\"']#[\"']", text):
        error(rel, "placeholder href=# link")
    if 'name="keywords"' in text.lower():
        error(rel, "meta keywords remains")
    if re.search(r"(?:https://ethiosync\.cyou)?/?blog-[a-z0-9-]+\.html", text):
        error(rel, "legacy blog-prefixed article URL remains in public content")

    ad_loader = "pagead2.googlesyndication.com/pagead/js/adsbygoogle.js"
    ad_count = text.count(ad_loader)
    expected_ads = 1 if page == ROOT / "index.html" else 0
    if ad_count != expected_ads:
        error(rel, f"expected {expected_ads} AdSense loader(s), found {ad_count}")
    if "__ethiosyncAdsLoaded" in text or "function loadAds()" in text:
        error(rel, "duplicate delayed AdSense loader remains")
    if "ethiosync@alchosting.xyz" in text.lower() or "kronos.alc.onl" in text.lower():
        error(rel, "retired contact address or domain remains")
    if "downloads/EthioSync.apk" in text:
        error(rel, "withdrawn APK reference remains")

    for match in re.finditer(r"<script[^>]+type=[\"']application/ld\+json[\"'][^>]*>(.*?)</script>", text, re.I | re.S):
        try:
            json.loads(match.group(1))
        except json.JSONDecodeError as exc:
            error(rel, f"invalid JSON-LD: {exc}")

    for tag, ref, attrs in parser.refs:
        if tag == "a" and attrs.get("target") == "_blank" and "noopener" not in attrs.get("rel", "").lower().split():
            error(rel, f"target=_blank link lacks noopener: {ref}")
        if not ref or ref.startswith(("http://", "https://", "mailto:", "tel:", "javascript:", "data:", "//")):
            continue
        if is_not_found and not ref.startswith("/"):
            error(rel, f"error page reference must be root-relative for nested URLs: {ref}")
        parsed = urlsplit(ref)
        try:
            target = local_target(page, parsed.path)
        except ValueError as exc:
            error(rel, f"invalid local reference {ref}: {exc}")
            continue
        if not target.exists():
            error(rel, f"missing local reference {ref}")
            continue
        if parsed.fragment:
            if is_not_found and target.suffix == ".svg":
                if f'id="{parsed.fragment}"' not in target.read_text(encoding="utf-8"):
                    error(rel, f"missing SVG icon fragment {ref}")
            target_html = ROOT / "index.html" if target == ROOT else target
            homepage_actions = {"cat-calendar", "cat-language", "cat-finance", "cat-reference"}
            is_homepage_action = target_html == ROOT / "index.html" and parsed.fragment in homepage_actions
            if target_html in pages and not is_homepage_action and parsed.fragment not in pages[target_html][0].ids:
                error(rel, f"missing fragment target {ref}")

# Sitemap: canonical URLs only, complete coverage and meaningful page-specific dates.
sitemap_dates = {}
try:
    tree = ET.parse(ROOT / "sitemap.xml")
    entries = tree.getroot().findall(".//{*}url")
    locations = []
    for entry in entries:
        loc = entry.find("{*}loc")
        modified = entry.find("{*}lastmod")
        url = (loc.text or "").strip() if loc is not None else ""
        locations.append(url)
        if url not in canonical_to_page:
            error("sitemap.xml", f"noncanonical or missing page URL: {url}")
            continue
        page = canonical_to_page[url]
        rel = page.relative_to(ROOT).as_posix()
        modified_text = (modified.text or "").strip() if modified is not None else ""
        try:
            parsed_date = date.fromisoformat(modified_text)
            if parsed_date > date.today():
                error("sitemap.xml", f"future lastmod for {url}: {modified_text}")
        except ValueError:
            error("sitemap.xml", f"invalid lastmod for {url}: {modified_text}")
        sitemap_dates[url] = modified_text
        article_date = re.search(r'"dateModified"\s*:\s*"(\d{4}-\d{2}-\d{2})"', pages[page][1])
        if article_date and article_date.group(1) != modified_text:
            error("sitemap.xml", f"lastmod does not match Article dateModified for {rel}")
    if len(locations) != len(set(locations)):
        error("sitemap.xml", "duplicate sitemap URLs")
    missing = set(canonical_to_page) - set(locations)
    if missing:
        error("sitemap.xml", f"missing canonical pages: {sorted(missing)}")
    if HOST + "/index.html" in locations:
        error("sitemap.xml", "remove duplicate /index.html; use canonical /")
    if HOST + "/404.html" in locations:
        error("sitemap.xml", "exclude the noindex custom error page")
except Exception as exc:
    error("sitemap.xml", f"invalid XML: {exc}")

# PWA manifest and actual icon dimensions.
try:
    manifest = json.loads((ROOT / "manifest.webmanifest").read_text(encoding="utf-8"))
    if manifest.get("start_url") != "/" or manifest.get("scope") != "/":
        error("manifest.webmanifest", "start_url and scope must be canonical root paths")
    png_sizes = set()
    for icon in manifest.get("icons", []):
        path = ROOT / icon["src"]
        if not path.exists():
            error("manifest.webmanifest", f"missing icon {icon['src']}")
            continue
        declared = icon.get("sizes", "")
        if icon.get("type") == "image/png":
            data = path.read_bytes()[:24]
            if data[:8] != b"\x89PNG\r\n\x1a\n":
                error("manifest.webmanifest", f"invalid PNG icon {icon['src']}")
                continue
            actual = struct.unpack(">II", data[16:24])
            actual_text = f"{actual[0]}x{actual[1]}"
            png_sizes.add(actual_text)
            if declared != actual_text:
                error("manifest.webmanifest", f"{icon['src']} declares {declared}, actual {actual_text}")
    if not {"192x192", "512x512"}.issubset(png_sizes):
        error("manifest.webmanifest", "PWA requires valid 192x192 and 512x512 PNG icons")
except Exception as exc:
    error("manifest.webmanifest", f"invalid manifest: {exc}")

try:
    sw = (ROOT / "sw.js").read_text(encoding="utf-8")
    match = re.search(r"var\s+CORE_ASSETS\s*=\s*\[(.*?)\]\s*;", sw, re.S)
    if not match:
        error("sw.js", "could not locate CORE_ASSETS")
    else:
        assets = re.findall(r"""['"]([^'"]+)['"]""", match.group(1))
        for asset in assets:
            rel = asset.removeprefix("./") or "index.html"
            if not (ROOT / rel).exists():
                error("sw.js", f"missing precache file {asset}")
        if "./404.html" not in assets:
            error("sw.js", "custom error page must be available offline")
        for legacy, post in expected_redirects.items():
            if "./blog/" + post.name not in assets:
                error("sw.js", f"missing migrated article {post.name}")
            if "./" + legacy not in assets:
                error("sw.js", f"missing offline legacy redirect {legacy}")
    if "ethiosync-v2026-12-09-r3" not in sw:
        error("sw.js", "cache version was not updated for this release")
    if "status: 404" not in sw:
        error("sw.js", "offline fallback must preserve Not Found status")
except Exception as exc:
    error("sw.js", f"could not be checked: {exc}")

language_js = (ROOT / "js/language.js").read_text(encoding="utf-8")
for post in expected_redirects.values():
    if f"'{post.name}'" not in language_js:
        error("js/language.js", f"missing Amharic metadata for blog/{post.name}")
if re.search(r"'blog-[a-z0-9-]+\.html'", language_js):
    error("js/language.js", "legacy blog-prefixed metadata key remains")
main_js = (ROOT / "js/main.js").read_text(encoding="utf-8")
if "(?:games|blog)" not in main_js:
    error("js/main.js", "nested blog asset and service-worker base path is missing")

if (ROOT / "downloads/EthioSync.apk").exists():
    error("downloads/EthioSync.apk", "withdrawn debug-signed APK must not be published")
if (ROOT / "CNAME").read_text(encoding="utf-8").strip() != "ethiosync.cyou":
    error("CNAME", "unexpected production domain")
if f"Sitemap: {HOST}/sitemap.xml" not in (ROOT / "robots.txt").read_text(encoding="utf-8"):
    error("robots.txt", "missing production sitemap declaration")
if f"google.com, {ADS_CLIENT.removeprefix('ca-')}, DIRECT, f08c47fec0942fa0" not in (ROOT / "ads.txt").read_text(encoding="utf-8"):
    error("ads.txt", "AdSense publisher identity does not match the homepage loader")

if ERRORS:
    print("EthioSync validation FAILED:")
    for item in ERRORS:
        print(" -", item)
    sys.exit(1)
print(f"EthioSync validation PASSED: {len(pages)} pages, {len(sitemap_dates)} canonical sitemap URLs, {len(redirects)} legacy blog redirects, metadata, links, security and PWA assets.")
