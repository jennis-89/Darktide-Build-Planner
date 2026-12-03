# Page redesign (Dec 2026). Run a static server on :8767 from the repo root first.
#   python3 tests/r7_redesign.py [group ...]     groups: frame build
import sys, json
from playwright.sync_api import sync_playwright
B = "http://localhost:8767/index.html"
errs = []
GROUPS = sys.argv[1:] or ["frame", "build"]
def check(c, m):
    print(("PASS " if c else "FAIL ") + m)
    if not c: errs.append(m)
DEV = {"laptop": dict(viewport={"width": 1440, "height": 900}),
       "phone": dict(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True, device_scale_factor=2),
       "small": dict(viewport={"width": 360, "height": 740}, is_mobile=True, has_touch=True, device_scale_factor=2),
       "tablet": dict(viewport={"width": 820, "height": 1180}, has_touch=True)}
def page(br, dev="laptop"):
    ctx = br.new_context(**DEV[dev]); pg = ctx.new_page(); pg.pe = []
    pg.on("pageerror", lambda e: pg.pe.append(str(e))); return pg
def ready(pg):
    pg.wait_for_function("window.__dbpReady===true", timeout=20000); pg.wait_for_timeout(900)
OVER = "document.documentElement.scrollWidth>innerWidth+1"

def frame(br):
    for dev in ["phone", "tablet", "laptop"]:
        for path, name in [("", "home"), ("?class=arbites", "class"), ("?l=sarb0xyz", "build"), ("?resume=arbites", "editor")]:
            pg = page(br, dev); pg.goto(B + path); ready(pg)
            r = pg.evaluate("""()=>{const tb=document.getElementById('tb'), b=tb.getBoundingClientRect(), l=document.querySelector('.tb-link');
              const vis=e=>!!e&&e.offsetParent!==null; return {h:Math.round(b.height), top:Math.round(b.top+scrollY), txt:tb.innerText.replace(/\\s+/g,' '),
               font:getComputedStyle(l).fontFamily, acct:vis(document.getElementById('loginBtn'))||vis(document.getElementById('acctBtn')), over:%s, h1:document.querySelectorAll('h1').length}}""" % OVER)
            ok = r["top"] == 0 and r["h"] <= (88 if dev == "phone" else 56) and "Classes" in r["txt"] and "New build" in r["txt"] and r["acct"] and "Barlow" in r["font"].split(",")[0] and not r["over"]
            check(ok, f"frame: {dev} {name}: top bar {r['h']} px with Classes, New build and login ({r['txt'][:60]!r})")
            check(not pg.pe, f"frame: {dev} {name}: no script errors {pg.pe[:2]}"); pg.context.close()
    # the links work
    pg = page(br); pg.goto(B + "?l=sarb0xyz"); ready(pg); pg.click("#tbClasses"); pg.wait_for_timeout(800)
    check(pg.is_visible("#front") and "l=" not in pg.url, "frame: Classes opens the class picker from a build")
    pg.go_back(); pg.wait_for_timeout(2500); check("l=sarb0xyz" in pg.url and pg.evaluate("document.body.classList.contains('viewing')"), "frame: and Back returns to the build")
    pg.click("#tbNew"); pg.wait_for_timeout(2500)
    check(pg.evaluate("!document.getElementById('app').hidden && !document.body.classList.contains('viewing')") and pg.evaluate("Array.isArray(state.picked)&&state.picked.length<=1"), "frame: New build from an Arbites build starts an empty Arbites build")
    pg.context.close()
    pg = page(br, "phone"); pg.goto(B); ready(pg); pg.tap("#tbNew"); pg.wait_for_timeout(600)
    check("new build" in pg.inner_text("#front .front-h").lower(), "frame: New build on the home page asks which class")
    pg.tap("#tbClasses"); pg.wait_for_timeout(400); check(pg.inner_text("#front .front-h") == "Choose your class", "frame: Classes puts the heading back")
    pg.context.close()

with sync_playwright() as p:
    br = p.chromium.launch(executable_path="/usr/bin/google-chrome")
    for g in GROUPS: globals()[g](br)
    br.close()
print("\n%d failed" % len(errs)); sys.exit(1 if errs else 0)
