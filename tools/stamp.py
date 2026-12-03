#!/usr/bin/env python3
"""Stamp the page with the current version of its script and style files.

index.html loads assets/app.css, assets/app-main.js and assets/app-community.js with a ?v=<hash> on the end.
Browsers keep those files for a year, so the hash must change whenever a file does. Run this after editing any
of the three (from the repo root):   python3 tools/stamp.py
It rewrites the ?v= values in index.html and prints what changed. There is nothing else to build."""
import hashlib, re, sys, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
page = root / "index.html"
html = page.read_text(encoding="utf-8")
changed = []
for name in ("app.css", "app-main.js", "app-community.js"):
    h = hashlib.sha256((root / "assets" / name).read_bytes()).hexdigest()[:10]
    new, n = re.subn(r"(assets/" + re.escape(name) + r"\?v=)[0-9a-f]*", r"\g<1>" + h, html)
    if n == 0:
        sys.exit(f"index.html has no reference to assets/{name}?v=")
    if new != html:
        changed.append(f"{name} -> {h}")
    html = new
page.write_text(html, encoding="utf-8")
print("stamped:", ", ".join(changed) if changed else "nothing changed")
