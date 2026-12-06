#!/usr/bin/env python3
"""Dependency-free integrity checks for the EthioSync static website."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit
import json, re, sys, xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
ERRORS = []

class RefParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.refs = []
    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        for key in ("href", "src", "poster"):
            value = attrs.get(key)
            if value:
                self.refs.append(value.strip())

html_files = sorted(ROOT.rglob("*.html"))
if not html_files:
    ERRORS.append("No HTML pages found.")

for page in html_files:
    parser = RefParser()
    try:
        parser.feed(page.read_text(encoding="utf-8"))
    except Exception as exc:
        ERRORS.append(f"{page.relative_to(ROOT)}: HTML parse error: {exc}")
        continue
    for ref in parser.refs:
        if not ref or ref.startswith(("#", "http://", "https://", "mailto:", "tel:", "javascript:", "data:")):
            continue
        parsed = urlsplit(ref)
        target = (page.parent / parsed.path).resolve() if not parsed.path.startswith("/") else (ROOT / parsed.path.lstrip("/")).resolve()
        if not target.exists():
            ERRORS.append(f"{page.relative_to(ROOT)}: missing local reference {ref}")

try:
    tree = ET.parse(ROOT / "sitemap.xml")
    for loc in tree.getroot().findall(".//{*}loc"):
        url = (loc.text or "").strip()
        parsed = urlsplit(url)
        if parsed.netloc != "ethiosync.cyou":
            ERRORS.append(f"Sitemap URL uses unexpected host: {url}")
            continue
        rel = parsed.path.lstrip("/") or "index.html"
        if not (ROOT / rel).exists():
            ERRORS.append(f"Sitemap points to missing file: {rel}")
except Exception as exc:
    ERRORS.append(f"sitemap.xml is invalid: {exc}")

try:
    manifest = json.loads((ROOT / "manifest.webmanifest").read_text(encoding="utf-8"))
    for icon in manifest.get("icons", []):
        if not (ROOT / icon["src"]).exists():
            ERRORS.append(f"Manifest icon missing: {icon['src']}")
except Exception as exc:
    ERRORS.append(f"manifest.webmanifest is invalid: {exc}")

try:
    sw = (ROOT / "sw.js").read_text(encoding="utf-8")
    match = re.search(r"var\s+CORE_ASSETS\s*=\s*\[(.*?)\]\s*;", sw, re.S)
    if not match:
        ERRORS.append("Could not locate CORE_ASSETS in sw.js")
    else:
        for asset in re.findall(r"""['"]([^'"]+)['"]""", match.group(1)):
            rel = asset.removeprefix("./") or "index.html"
            if not (ROOT / rel).exists():
                ERRORS.append(f"Service-worker precache file missing: {asset}")
except Exception as exc:
    ERRORS.append(f"sw.js could not be checked: {exc}")

for page in html_files:
    content = page.read_text(encoding="utf-8", errors="replace").lower()
    if "kronos.alc.onl" in content:
        ERRORS.append(f"Legacy canonical domain found in {page.relative_to(ROOT)}")

if ERRORS:
    print("EthioSync validation FAILED:")
    for error in ERRORS:
        print(" - " + error)
    sys.exit(1)
print(f"EthioSync validation PASSED: {len(html_files)} HTML pages, local references, sitemap, manifest and service-worker assets.")
