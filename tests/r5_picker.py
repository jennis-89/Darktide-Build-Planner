# PR #5: the class picker shows before the build data loads.
# Run a static server on :8767 from the repo root first.
import json, re, time
from playwright.sync_api import sync_playwright
U = "http://localhost:8767/index.html"
S = json.load(open("tests/samples.json"))
errs = []
def check(c, m):
    print(("PASS " if c else "FAIL ") + m)
    if not c: errs.append(m)
def slow_db(ctx, ms):
    def handle(route):
        time.sleep(ms / 1000); route.continue_()
    ctx.route(re.compile(r".*/assets/db\.[0-9a-f]+\.js$"), handle)
with sync_playwright() as p:
    br = p.chromium.launch(executable_path="/usr/bin/google-chrome")
    for w, h, mob in [(1440, 900, False), (390, 844, True)]:
        # 1. the cards built into the page match what the planner draws
        ctx = br.new_context(viewport={"width": w, "height": h}, is_mobile=mob, has_touch=mob); pg = ctx.new_page(); pe = []
        pg.on("pageerror", lambda e: pe.append(str(e)))
        pg.goto(U); pg.wait_for_timeout(1500)
        same = pg.evaluate("""async()=>{const raw=await (await fetch('index.html',{cache:'no-store'})).text();
          const d=new DOMParser().parseFromString(raw,'text/html'); const t=document.createElement('template');
          t.innerHTML=d.getElementById('classGrid').innerHTML.replace(/<!--[^]*?-->/,'');
          showFront(); return t.innerHTML===document.getElementById('classGrid').innerHTML}""")
        check(same, f"{w}: class cards in index.html match what showFront() draws (if not, copy the new markup into #classGrid)")
        check(not pe, f"{w}: no script errors {pe[:2]}")
        ctx.close()
        # 2. picker visible while the data is still loading; 3. a tap then opens that class
        ctx = br.new_context(viewport={"width": w, "height": h}, is_mobile=mob, has_touch=mob); pg = ctx.new_page(); pe = []
        pg.on("pageerror", lambda e: pe.append(str(e)))
        slow_db(ctx, 2500)
        pg.goto(U, wait_until="commit"); pg.wait_for_selector("#classGrid .ccard.c-zealot", state="visible", timeout=2000)
        check(pg.evaluate("typeof DB==='undefined'"), f"{w}: picker visible before the build data has loaded")
        pg.click("#classGrid .ccard.c-zealot")
        check(pg.get_attribute("#classGrid .ccard.c-zealot", "aria-busy") == "true", f"{w}: tapped card marked busy while loading")
        pg.wait_for_selector("#clsPage", state="visible", timeout=8000)
        check("Zealot" in pg.inner_text("#cpTitle") or "zealot" in pg.url, f"{w}: tapped class opens once the data is ready ({pg.url})")
        check(not pe, f"{w}: no script errors {pe[:2]}")
        ctx.close()
        # 4. a share link doesn't flash the picker while loading
        ctx = br.new_context(viewport={"width": w, "height": h}, is_mobile=mob, has_touch=mob); pg = ctx.new_page()
        slow_db(ctx, 1500)
        pg.goto(U + "?b=" + S["zealot"][0], wait_until="domcontentloaded")
        check(pg.evaluate("document.getElementById('front').hidden"), f"{w}: share link: picker stays hidden while loading")
        ctx.close()
    br.close()
print("ALL PASSED" if not errs else "FAILED", errs)
