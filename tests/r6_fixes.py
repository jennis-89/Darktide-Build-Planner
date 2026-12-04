# Fix pass after the polish review (3 Dec 2026). Run a static server on :8767 from the repo root first.
#   python3 tests/r6_fixes.py [group ...]     groups: editor best view nav
import sys, json
from playwright.sync_api import sync_playwright
B = "http://localhost:8767/index.html"
errs = []
GROUPS = sys.argv[1:] or ["editor", "best", "view", "nav"]
def check(c, m):
    print(("PASS " if c else "FAIL ") + m)
    if not c: errs.append(m)
DEV = {"laptop": dict(viewport={"width": 1440, "height": 900}),
       "phone": dict(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True, device_scale_factor=2),
       "tablet": dict(viewport={"width": 820, "height": 1180}, has_touch=True),
       "tablet_land": dict(viewport={"width": 1180, "height": 820}, has_touch=True)}
def page(br, dev="laptop"):
    ctx = br.new_context(**DEV[dev]); pg = ctx.new_page(); pg.pe = []
    pg.on("pageerror", lambda e: pg.pe.append(str(e))); return pg
def ready(pg):
    pg.wait_for_function("window.__dbpReady===true", timeout=20000); pg.wait_for_timeout(900)

def editor(br):
    pg = page(br); pg.goto(B + "?resume=arbites"); ready(pg); pg.click("#tab-gear"); pg.wait_for_timeout(600)
    # stat sliders keep keyboard focus across the redraw
    pg.click('#gCards .wrow[data-sl="melee"] [data-edstats]'); pg.wait_for_timeout(200)   # step 6: the sliders sit behind Edit stats
    pg.focus('#gCards .wrow[data-sl="melee"] [data-stat]')
    name = pg.evaluate("document.activeElement.dataset.stat"); v0 = pg.evaluate("+document.activeElement.value")
    for _ in range(15): pg.keyboard.press("ArrowLeft"); pg.wait_for_timeout(120)
    a = pg.evaluate("({stat:document.activeElement.dataset&&document.activeElement.dataset.stat, v:+document.activeElement.value, tag:document.activeElement.tagName})")
    check(a["stat"] == name and a["v"] == v0 - 15, f"editor: stat slider keeps focus over fifteen arrow keys ({name} {v0} -> {a})")
    # the line under the numbers shows the change
    d = pg.evaluate("({h:document.getElementById('tstDelta').hidden, t:document.getElementById('tstDelta').innerText})")
    check((not d["h"]) and "→" in d["t"] and "Last change".lower() in d["t"].lower(), f"editor: a before/after line follows a change ({d['t'][:90]!r})")
    for _ in range(15): pg.keyboard.press("ArrowRight"); pg.wait_for_timeout(60)
    # curio dropdown keeps focus
    pg.focus('#curSlots [data-cb="0"]'); pg.select_option('#curSlots [data-cb="0"]', index=1); pg.wait_for_timeout(300)
    check(pg.evaluate("document.activeElement.dataset.cb")=="0", "editor: curio blessing dropdown keeps focus after a change")
    pg.select_option('#curSlots [data-cb="0"]', index=0); pg.wait_for_timeout(200)
    # picker: focused option has a visible ring, and focus returns to the same button after a pick
    pg.focus('#gCards .wrow[data-sl="melee"] [data-bless="0"]'); pg.keyboard.press("Enter"); pg.wait_for_timeout(400)
    pg.keyboard.press("Tab"); pg.wait_for_timeout(100)
    o = pg.evaluate("(()=>{const e=document.activeElement, s=getComputedStyle(e); return {cls:e.className, w:s.outlineWidth, st:s.outlineStyle}})()")
    check("gpick" in o["cls"] and o["st"] != "none" and o["w"] != "0px", f"editor: focused picker option shows an outline ({o})")
    pg.keyboard.press("Enter"); pg.wait_for_timeout(500)
    f = pg.evaluate("({b:document.activeElement.dataset.bless, open:!!document.getElementById('gpick')})")
    check(f["b"] == "0" and not f["open"], f"editor: focus returns to the blessing button after a pick ({f})")
    # which conditional bonuses the numbers count
    t = pg.evaluate("document.getElementById('sumVerdict').innerText")
    check("Counted as active" in t, f"editor: verdict names the conditional bonuses counted ({t[-110:]!r})")
    pg.click('#sumVerdict [data-term="assume"]'); pg.wait_for_timeout(200)
    pop = pg.inner_text("#termPop"); check("Cold" in pop and len(pop) > 120, "editor: tapping it explains what is counted and how to turn it off")
    pg.click("#termPop .term-x"); pg.wait_for_timeout(150); check(pg.evaluate("document.getElementById('termPop').hidden"), "editor: the note's Close button closes it")
    pg.focus('#sumStats [data-term]'); pg.keyboard.press("Enter"); pg.wait_for_timeout(200)
    check(pg.evaluate("document.getElementById('termPop').contains(document.activeElement)"), "editor: opened from the keyboard, the note takes focus")
    pg.keyboard.press("Tab"); pg.keyboard.press("Enter"); pg.wait_for_timeout(200)
    check(pg.evaluate("document.getElementById('termPop').hidden && !!document.activeElement.dataset.term"), "editor: closing it returns focus to the word that opened it")
    pg.click('#combat button[data-cs="cold"]'); pg.wait_for_timeout(400)
    check("Counted as active" not in pg.evaluate("document.getElementById('sumVerdict').innerText"), "editor: at Cold nothing conditional is listed")
    check(not pg.pe, f"editor: no script errors {pg.pe[:2]}"); pg.context.close()

def best(br):
    pg = page(br); pg.goto(B + "?l=sarb0xyz"); ready(pg)
    pg.evaluate("window.__lt=[]; new PerformanceObserver(l=>{for(const e of l.getEntries())__lt.push(Math.round(e.duration))}).observe({entryTypes:['longtask']})")
    pg.click("#numChange")
    pg.wait_for_function("document.querySelectorAll('.bcards:not(.rank-skel) .bcard').length>0 && !document.querySelector('.rank-busy')", timeout=90000)
    lt = pg.evaluate("__lt"); check(max(lt + [0]) < 200 and sum(lt) < 1500, f"best: Test this build no longer locks the page (long tasks {lt})")
    bad = pg.evaluate("""()=>[...document.querySelectorAll('.bcards:not(.rank-skel) .bcard')].map(c=>{const n=+c.querySelector('.bc-big b').textContent;
       const g=[...c.querySelectorAll('.bc-gs b')].reduce((a,b)=>a+ +b.textContent,0); return [n,g]}).filter(([n,g])=>n!==g)""")
    check(not bad, f"best: 'Removes a hit on N enemies' equals the group counts on every card ({bad})")
    more = pg.query_selector("button.hmore")
    if more:
        n0 = pg.evaluate("document.querySelectorAll('.hchip:not([hidden])').length"); more.click(); pg.wait_for_timeout(150)
        n1 = pg.evaluate("document.querySelectorAll('.hchip:not([hidden])').length")
        check(n1 > n0 and more.get_attribute("aria-expanded") == "true", f"best: '+N more' opens the rest ({n0} -> {n1})")
    else: print("NOTE best: no card has more than six enemies in this sample")
    check(not pg.pe, f"best: no script errors {pg.pe[:2]}"); pg.context.close()
    pg = page(br); pg.goto(B + "?cmp=sarb0xyz,sarb2xyz"); ready(pg); pg.wait_for_timeout(1500)
    r = pg.evaluate("""()=>{const out={}; const vds=[...document.querySelectorAll('.cx-vd')].map(p=>p.innerText);
      const rows=[...document.querySelectorAll('.bp2 tbody tr:not(.grp)')]; const cnt=(i)=>({b:rows.filter(r=>r.children[i+1]&&r.children[i+1].classList.contains('gain')).length, a:rows.filter(r=>r.children[i+1]&&r.children[i+1].classList.contains('over')).length});
      return {vds, melee:cnt(1), ranged:cnt(3), n:rows.length}}""")
    ok = all(str(r[k]["b"]) in v and str(r[k]["a"]) in v for k, v in zip(["melee", "ranged"], r["vds"]) if "same" not in v)
    check(len(r["vds"]) == 2 and ok, f"best: compare 'At a glance' counts match the table rows ({json.dumps(r)[:260]})")
    check(not pg.pe, f"compare: no script errors {pg.pe[:2]}"); pg.context.close()

NODES = """()=>{const svg=document.getElementById('treeSvg'), box=svg.closest('.tree-box'); const ws=[...svg.querySelectorAll('g.tn')].map(g=>{const r=g.getBoundingClientRect(); return Math.min(r.width,r.height)}).sort((a,b)=>a-b);
  return {min:Math.round(ws[0]*10)/10, max:Math.round(ws[ws.length-1]), svgW:Math.round(svg.getBoundingClientRect().width), boxW:box.clientWidth, sl:box.scrollLeft, over:document.documentElement.scrollWidth>innerWidth+1}}"""
def view(br):
    # talent tree on touch screens: 44 px floor where talents are picked, about 72 px ceiling for the small talents
    for dev in ["phone", "tablet", "tablet_land"]:
        pg = page(br, dev); pg.goto(B + "?resume=arbites"); ready(pg); n = pg.evaluate(NODES)
        check(n["min"] >= 43.5 and n["min"] <= 74 and not n["over"], f"view: {dev} editor tree, smallest talent {n['min']} px (tree {n['svgW']} px in a {n['boxW']} px box)")
        if n["svgW"] > n["boxW"] + 2: check(n["sl"] > 20, f"view: {dev} editor tree opens scrolled to the start node (scrollLeft {n['sl']})")
        pg.context.close()
        pg = page(br, dev); pg.goto(B + "?l=sarb0xyz"); ready(pg); n = pg.evaluate(NODES)
        check(n["max"] <= 125 and not n["over"] and n["min"] >= (33 if dev == "phone" else 35.5), f"view: {dev} shared build talents are readable, smallest {n['min']} px (tree {n['svgW']} px in a {n['boxW']} px box)")
        pg.context.close()
    pg = page(br, "phone"); pg.goto(B + "?l=sarb0xyz"); ready(pg)
    r = pg.evaluate("""()=>({ctl:document.querySelectorAll('#gCards input,#gCards select,#gCards button,#curSlots input,#curSlots select,#curSlots button').length,
       bars:document.querySelectorAll('#gCards .wrow .wr-stats span').length, names:[...document.querySelectorAll('#gCards .wr-name')].map(e=>e.tagName+':'+e.textContent),
       cur:document.getElementById('curSlots').innerText.trim().slice(0,80), end:!document.getElementById('viewEnd').hidden&&document.getElementById('viewEnd').offsetHeight>0,
       close:document.getElementById('viewClose').textContent, more:document.getElementById('veMore').textContent, h:document.documentElement.scrollHeight})""")
    check(r["ctl"] == 0 and r["bars"] >= 8, f"view: shared build gear and curios are plain text, no controls ({r['ctl']} controls, {r['bars']} stat figures)")
    check("No curios" in r["cur"] or "+" in r["cur"], f"view: empty curios collapse to one line ({r['cur']!r})")
    check(r["end"] and "Arbites builds" in r["close"] and r["more"] == r["close"], f"view: the way to other builds is named, top and bottom ({r['close']!r})")
    pg.tap("#gCards .wrow"); pg.wait_for_timeout(300); check(not pg.query_selector("#gpick"), "view: tapping a weapon card on a shared build opens nothing")
    pg.tap("#numChange"); pg.wait_for_timeout(1200)
    r2 = pg.evaluate("({testing:document.body.classList.contains('testing'), ctl:document.querySelectorAll('#gCards input,#gCards button,#curSlots select').length, cond:[...document.querySelectorAll('#condSec select,#condSec input,#condSec button')].filter(e=>e.offsetParent&&!e.disabled).length})")
    check(r2["testing"] and r2["ctl"] == 0 and r2["cond"] >= 3, f"view: Test this build opens the conditions; the build itself stays read-only ({r2})")
    check(not pg.pe, f"view: no script errors {pg.pe[:2]}"); pg.context.close()

def nav(br):
    pg = page(br, "phone"); pg.goto("about:blank"); pg.goto(B + "?l=sarb0xyz"); ready(pg)
    pg.tap("#numChange"); pg.wait_for_timeout(1200)
    check("test=1" in pg.url and pg.evaluate("document.body.classList.contains('testing')"), f"nav: Test this build has its own address ({pg.url.split('/')[-1]})")
    pg.go_back(); pg.wait_for_timeout(900)
    check("l=sarb0xyz" in pg.url and "test" not in pg.url and pg.evaluate("document.body.classList.contains('viewing')&&!document.body.classList.contains('testing')"), f"nav: Back returns to the build, not out of the site ({pg.url.split('/')[-1]})")
    pg.go_forward(); pg.wait_for_timeout(900); check(pg.evaluate("document.body.classList.contains('testing')"), "nav: Forward re-enters the test")
    pg.tap("#copyEdit"); pg.wait_for_timeout(900); check("test" not in pg.url and not pg.evaluate("document.body.classList.contains('testing')"), "nav: 'Back to the build' leaves the test")
    pg.tap("#vbClass .bh-cls"); pg.wait_for_timeout(1500); check("class=arbites" in pg.url and pg.is_visible("#clsPage"), "nav: the class name in the header opens the class page")
    pg.go_back(); pg.wait_for_timeout(2500); check("l=sarb0xyz" in pg.url and pg.evaluate("document.body.classList.contains('viewing')"), f"nav: Back from the class page returns to the build ({pg.url.split('/')[-1]})")
    check(not pg.pe, f"nav: no script errors {pg.pe[:2]}"); pg.context.close()
    # Build compare and back again
    pg = page(br); pg.goto(B + "?cmp=sarb0xyz,sarb2xyz"); ready(pg); pg.wait_for_timeout(1500)
    pg.evaluate("[...document.querySelectorAll('#cmpOut2 a')].find(e=>/^Open A/.test(e.textContent.trim())).click()"); pg.wait_for_timeout(2500)
    st = pg.evaluate("({cmp:document.body.classList.contains('comparing'), sec:document.getElementById('cmpSec').hidden, tree:getComputedStyle(document.getElementById('panel-talents')).display, v:!document.getElementById('vbVerdict').hidden})")
    check("l=sarb0xyz" in pg.url and not st["cmp"] and st["sec"] and st["tree"] != "none" and st["v"], f"nav: 'Open A' on Build compare shows the whole build, not the compare panel ({st})")
    pg.go_back(); pg.wait_for_timeout(2500); check("cmp=" in pg.url and pg.evaluate("document.body.classList.contains('comparing')&&!document.getElementById('cmpSec').hidden"), "nav: Back returns to the comparison")
    pg.go_forward(); pg.wait_for_timeout(2500); check(pg.evaluate("!document.body.classList.contains('comparing')&&getComputedStyle(document.getElementById('panel-talents')).display!=='none'"), "nav: Forward shows the build again")
    check(not pg.pe, f"compare nav: no script errors {pg.pe[:2]}"); pg.context.close()
    # Change class and the site name are steps Back can undo
    for sel in ["#tbClasses", "#homeLink"]:
        pg = page(br, "phone"); pg.goto("about:blank"); pg.goto(B + "?l=sarb0xyz"); ready(pg); pg.tap(sel); pg.wait_for_timeout(900)
        ok1 = pg.is_visible("#front") and "l=" not in pg.url
        pg.go_back(); pg.wait_for_timeout(2500)
        check(ok1 and "l=sarb0xyz" in pg.url and pg.evaluate("document.body.classList.contains('viewing')"), f"nav: Back after {sel} returns to the build ({pg.url.split('/')[-1]})"); pg.context.close()
    # deep link straight into the test
    pg = page(br); pg.goto(B + "?l=sarb0xyz&test=1"); ready(pg); pg.wait_for_timeout(1500)
    check(pg.evaluate("document.body.classList.contains('testing')"), "nav: a ?l=…&test=1 link opens in the test")
    pg.click("#condBack"); pg.wait_for_timeout(700); check("test" not in pg.url and "l=sarb0xyz" in pg.url and pg.evaluate("!document.body.classList.contains('testing')"), "nav: leaving a directly opened test stays on the build")
    pg.context.close()
    # a build that has gone
    pg = page(br); pg.goto(B + "?l=nosuchbuild"); ready(pg); pg.wait_for_timeout(8000)
    m = pg.evaluate("({vis:!document.getElementById('missNote').hidden&&document.getElementById('missNote').offsetHeight>0, t:document.getElementById('missNote').innerText, front:!document.getElementById('front').hidden})")
    check(m["vis"] and m["front"] and "available" in m["t"], f"nav: a missing build leaves a message that stays ({m['t'][:70]!r})")
    pg.click("#missX"); pg.wait_for_timeout(200); check(pg.evaluate("document.getElementById('missNote').hidden"), "nav: the message can be dismissed")
    pg.context.close()
    # share dialog while logged in
    pg = page(br); pg.goto(B); ready(pg); pg.click("#loginBtn"); pg.wait_for_timeout(400); pg.fill("#fkName", "Tester"); pg.click("#fkGo"); pg.wait_for_timeout(1500)
    pg.goto(B + "?resume=arbites"); ready(pg); pg.click("#shareBuild"); pg.wait_for_timeout(1200)
    d = pg.evaluate("({v:(document.querySelector('input[name=shSave]:checked')||{}).value, btn:document.getElementById('shMake').textContent, set:!document.getElementById('shSaveSet').hidden})")
    check(d["set"] and d["v"] == "public" and "Publish" in d["btn"], f"nav: logged in, the share dialog starts on saving ({d})")
    pg.check('input[name=shSave][value=none]'); pg.wait_for_timeout(200); pg.keyboard.press("Escape"); pg.wait_for_timeout(300); pg.click("#shareBuild"); pg.wait_for_timeout(1200)
    check(pg.evaluate("(document.querySelector('input[name=shSave]:checked')||{}).value") == "none", "nav: and remembers the last choice")
    # save it, age it, then mark it as checked: two steps, the saved date stays, and it can be undone
    pg.check('input[name=shSave][value=private]'); pg.fill("#shTitle", "Old test build"); pg.click("#shMake"); pg.wait_for_timeout(1500)
    pg.evaluate("""()=>{const k='dbp.sample.v4', d=JSON.parse(localStorage.getItem(k)); const b=d.builds.find(x=>x.t==='Old test build'); b.updated=b.created=Date.UTC(2026,7,1)/1000; localStorage.setItem(k,JSON.stringify(d))}""")
    pg.goto(B + "?mine"); ready(pg); pg.wait_for_timeout(1200)
    row = '#myRows .my-row:has-text("Old test build")'
    t0 = pg.inner_text(row); check("Before patch" in t0 and "Mark as checked" in t0 and "1 Aug 2026" in t0, f"check: an old build is tagged and offers Mark as checked ({t0[:80]!r})")
    pg.click(row + ' [data-my="check"]'); pg.wait_for_timeout(300); t1 = pg.inner_text(row); check("Confirm" in t1 and "Before patch" in t1, "check: the first click only asks to confirm")
    pg.click(row + ' [data-my="check"]'); pg.wait_for_timeout(1500); t2 = pg.inner_text(row)
    check("Re-checked for patch" in t2 and "1 Aug 2026" in t2 and "Undo re-check" in t2 and pg.evaluate("!!document.querySelector('#myRows .pchip.chk')"), f"check: confirmed, the tag says re-checked, the saved date stays ({t2[:90]!r})")
    pg.click(row + ' [data-my="uncheck"]'); pg.wait_for_timeout(1500); t3 = pg.inner_text(row); check("Before patch" in t3 and "Re-checked" not in t3, "check: Undo re-check puts the old tag back")
    check(not pg.pe, f"share: no script errors {pg.pe[:2]}"); pg.context.close()

with sync_playwright() as p:
    br = p.chromium.launch(executable_path="/usr/bin/google-chrome")
    for g in GROUPS: globals()[g](br)
    br.close()
print("\n%d failed" % len(errs)); sys.exit(1 if errs else 0)
