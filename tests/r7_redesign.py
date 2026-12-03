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

def build(br):
    for dev in ["laptop", "phone"]:
        pg = page(br, dev); pg.goto(B + "?l=sarb0xyz"); ready(pg)
        r = pg.evaluate("""()=>{const top=s=>{const e=document.querySelector(s); return e&&e.offsetParent!==null?Math.round(e.getBoundingClientRect().top+scrollY):-1};
          const ws=[...document.querySelectorAll('#treeSvg g.tn')].map(g=>{const b=g.getBoundingClientRect(); return Math.min(b.width,b.height)}).sort((a,b)=>a-b);
          return {order:[top('#viewBar'),top('#panel-gear'),top('#panel-curios'),top('#panel-talents'),top('#panel-results')], rows:document.querySelectorAll('#gCards .wrow').length,
           ctl:document.querySelectorAll('#gCards input,#gCards select,#gCards button,#curSlots input,#curSlots select,#curSlots button').length,
           node:Math.round(ws[0]*10)/10, side:getComputedStyle(document.getElementById('nodeSec')).display!=='none'&&document.getElementById('nodeSec').offsetParent!==null,
           sum:document.getElementById('sumbar').offsetParent!==null, top:document.getElementById('topbar').offsetParent!==null, bp:document.getElementById('numBp').innerText, L:window.LAST_SUM,
           closed:['accBp','accStats','accSyn'].every(i=>!document.getElementById(i).open), result:document.getElementById('vbVerdict').innerText, over:%s,
           fonts:[...new Set(['#vbTitle','.wr-name','.crow b,.cur-none','.sec-h','#numBp'].map(s=>getComputedStyle(document.querySelector(s)).fontFamily.split(',')[0].replace(/["']/g,'')))]}}""" % OVER)
        o = r["order"]; check(all(x >= 0 for x in o) and o == sorted(o), f"build: {dev} reads header, weapons, curios, talents, numbers in that order ({o})")
        check(r["rows"] == 2 and r["ctl"] == 0, f"build: {dev} weapons are two plain rows with no controls ({r['rows']} rows, {r['ctl']} controls)")
        lo, hi = (33, 52) if dev == "phone" else (35.5, 51)
        check(lo <= r["node"] <= hi, f"build: {dev} smallest talent is {r['node']} px")
        check(not r["side"] and not r["sum"] and not r["top"], f"build: {dev} no side panel, pinned tiles or editor bar on a shared build")
        f = lambda x: "%.1f" % x
        check(all(f(r["L"][k]) in r["bp"] for k in ("sm", "sr", "em", "er")) and r["closed"], f"build: {dev} Breakpoints row shows the same averages as before, closed ({r['bp'][:60]!r})")
        check(r["result"].startswith("Kills ") and "At " in r["result"], f"build: {dev} the plain-words result is in the header ({r['result'][:50]!r})")
        check(r["fonts"] == ["Barlow"], f"build: {dev} one font ({r['fonts']})")
        check(not r["over"], f"build: {dev} no sideways scroll")
        # the talent box sits beside the talent, inside the screen
        pg.evaluate("document.getElementById('treeSvg').scrollIntoView({block:'start'}); window.scrollBy(0,-90)"); pg.wait_for_timeout(300)
        for which in ["first", "leftmost", "rightmost"]:
            idx = pg.evaluate("""(w)=>{const gs=[...document.querySelectorAll('#treeSvg g.tn')].filter(g=>{const r=g.getBoundingClientRect(); return r.top>60&&r.bottom<innerHeight-10&&r.left>=0&&r.right<=innerWidth&&NODE[+g.dataset.i].t!=='start'});
              const pick=w==='first'?gs[0]:w==='leftmost'?gs.sort((a,b)=>a.getBoundingClientRect().left-b.getBoundingClientRect().left)[0]:gs.sort((a,b)=>b.getBoundingClientRect().right-a.getBoundingClientRect().right)[0]; return pick?+pick.dataset.i:-1}""", which)
            if idx < 0: continue
            g = pg.query_selector(f'#treeSvg g.tn[data-i="{idx}"]')
            (g.tap() if dev == "phone" else g.hover()); pg.wait_for_timeout(250)
            t = pg.evaluate("""(i)=>{const t=document.getElementById('nodeTip'), r=t.getBoundingClientRect(), g=document.querySelector('#treeSvg g.tn[data-i="'+i+'"]').getBoundingClientRect();
              const gap=Math.max(0,Math.max(g.left-r.right,r.left-g.right),Math.max(g.top-r.bottom,r.top-g.bottom)); return {hidden:t.hidden, inside:r.left>=0&&r.right<=innerWidth+0.5&&r.top>=0&&r.bottom<=innerHeight+0.5, gap:Math.round(gap), name:info(NODE[i]).n, txt:t.innerText}}""", idx)
            check((not t["hidden"]) and t["inside"] and t["gap"] <= 24 and t["name"] in t["txt"], f"build: {dev} {which} talent's box is on screen beside it ({t['name']!r}, gap {t['gap']} px)")
        if dev == "laptop":
            pg.mouse.move(5, 5); pg.wait_for_timeout(200); check(pg.evaluate("document.getElementById('nodeTip').hidden"), "build: the box goes when the pointer leaves")
            pg.focus('#treeSvg g.tn[data-i="%d"]' % idx); pg.wait_for_timeout(200); check(pg.evaluate("!document.getElementById('nodeTip').hidden"), "build: keyboard focus shows the box too")
            pg.keyboard.press("Escape"); check(pg.evaluate("document.getElementById('nodeTip').hidden"), "build: Escape hides it")
        # numbers: rows open, and Change conditions opens the test
        pg.click("#accStats summary"); pg.wait_for_timeout(200); check(pg.evaluate("document.getElementById('accStats').open"), f"build: {dev} a Numbers row opens")
        pg.click("#numChange"); pg.wait_for_timeout(1200)
        check(pg.evaluate("document.body.classList.contains('testing')") and "test=1" in pg.url and pg.evaluate("document.querySelectorAll('#gCards input,#gCards button').length") == 0, f"build: {dev} Change conditions opens the test; weapons stay read-only")
        pg.go_back(); pg.wait_for_timeout(900); check(pg.evaluate("!document.body.classList.contains('testing') && !document.getElementById('accBp').open"), f"build: {dev} Back returns to the build with the rows closed")
        # more menu
        pg.click("#vbMore"); pg.wait_for_timeout(150); m = pg.evaluate("(()=>{const m=document.getElementById('vbMenu'), r=m.getBoundingClientRect(); return {open:!m.hidden, inside:r.left>=0&&r.right<=innerWidth, items:[...m.querySelectorAll('button:not([hidden])')].map(b=>b.textContent)}})()")
        check(m["open"] and m["inside"] and any("builds" in x for x in m["items"]), f"build: {dev} the more menu opens on screen ({m['items']})")
        pg.keyboard.press("Escape"); check(pg.evaluate("document.getElementById('vbMenu').hidden"), f"build: {dev} Escape closes it")
        check(not pg.pe, f"build: {dev} no script errors {pg.pe[:2]}"); pg.context.close()
    # older build: tag and note on the first phone screen; long text at 360 px
    pg = page(br, "phone"); pg.goto(B + "?l=sarb2xyz"); ready(pg)
    r = pg.evaluate("(()=>{const c=document.querySelector('#vbClass .pchip'), n=document.getElementById('vbPatch'); return {chip:c&&c.textContent, chipY:c&&Math.round(c.getBoundingClientRect().bottom), note:!n.hidden, noteY:Math.round(n.getBoundingClientRect().bottom), h:innerHeight}})()")
    check(r["chip"] and "Before patch" in r["chip"] and r["note"] and r["chipY"] < r["h"] and r["noteY"] < r["h"] + 200, f"build: an older build's tag and note are at the top on a phone ({r})")
    pg.context.close()
    pg = page(br, "small"); pg.goto(B + "?l=sarb0xyz"); ready(pg)
    pg.evaluate("""()=>{document.getElementById('vbTitle').textContent='Supercalifragilistic shock maul crowd control build with an extremely long descriptive title that keeps going'; document.getElementById('vbDesc').textContent='Averyveryveryveryveryveryveryveryveryverylongwordwithoutanyspacesinitatallanywhere and more words after it to wrap normally across lines.'; document.querySelector('.wr-name').textContent='Extraordinarily Long Weapon Name Mk XXVII Thunder Hammer and Suppression Shield of Doom'}""")
    pg.wait_for_timeout(200); check(not pg.evaluate(OVER), "build: very long title, description and weapon name wrap at 360 px")
    pg.context.close()
    # a weapon with nothing on it, and no curios (a build always carries two weapons: syncLo fills the other slot)
    pg = page(br); pg.goto(B + "?l=sarb0xyz"); ready(pg)
    pg.evaluate("""()=>{const o=pickW(state); o.perks=[]; state.mods=[]; Object.keys(state.bl||{}).forEach(k=>state.bl[k].on=false); drawGCards()}""")
    pg.wait_for_timeout(200); r = pg.evaluate("({rows:document.querySelectorAll('#gCards .wrow').length, t:document.getElementById('gCards').innerText, empty:[...document.querySelectorAll('#gCards ul')].filter(u=>!u.children.length).length})")
    check(r["rows"] == 2 and r["t"].count("None") >= 1 and r["empty"] == 0, f"build: a weapon with nothing on it says None rather than leaving a gap ({r['t'].count('None')} 'None', {r['empty']} empty lists)")
    check("No curios" in pg.inner_text("#curSlots"), "build: no curios is one line")
    pg.context.close()

with sync_playwright() as p:
    br = p.chromium.launch(executable_path="/usr/bin/google-chrome")
    for g in GROUPS: globals()[g](br)
    br.close()
print("\n%d failed" % len(errs)); sys.exit(1 if errs else 0)
