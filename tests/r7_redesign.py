# Page redesign (Dec 2026). Run a static server on :8767 from the repo root first.
#   python3 tests/r7_redesign.py [group ...]     groups: frame build copy lists home rest
#   rest runs rest_acct rest_cmp rest_mod rest_dlg rest_static; each can also be run alone
#   editor (step 6) runs ed_bar ed_gear ed_tal ed_ana ed_list; each can also be run alone
import sys, json, re
from playwright.sync_api import sync_playwright
B = "http://localhost:8767/index.html"
errs = []
GROUPS = sys.argv[1:] or ["frame", "build", "copy", "lists", "home", "rest", "editor", "fin"]
def check(c, m):
    print(("PASS " if c else "FAIL ") + m)
    if not c: errs.append(m)
DEV = {"laptop": dict(viewport={"width": 1440, "height": 900}),
       "phone": dict(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True, device_scale_factor=2),
       "small": dict(viewport={"width": 360, "height": 740}, is_mobile=True, has_touch=True, device_scale_factor=2),
       "tablet": dict(viewport={"width": 820, "height": 1180}, has_touch=True),
       "short": dict(viewport={"width": 390, "height": 664}, is_mobile=True, has_touch=True, device_scale_factor=2)}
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
            ok = r["top"] == 0 and r["h"] <= (88 if dev == "phone" else 56) and "Classes" in r["txt"] and "New build" not in r["txt"] and r["acct"] and "Barlow" in r["font"].split(",")[0] and not r["over"]
            check(ok, f"frame: {dev} {name}: top bar {r['h']} px with Classes and login, New build hidden (5 Dec) ({r['txt'][:60]!r})")
            check(not pg.pe, f"frame: {dev} {name}: no script errors {pg.pe[:2]}"); pg.context.close()
    # the links work
    pg = page(br); pg.goto(B + "?l=sarb0xyz"); ready(pg); pg.click("#tbClasses"); pg.wait_for_timeout(800)
    check(pg.is_visible("#front") and "l=" not in pg.url, "frame: Classes opens the class picker from a build")
    pg.go_back(); pg.wait_for_timeout(2500); check("l=sarb0xyz" in pg.url and pg.evaluate("document.body.classList.contains('viewing')"), "frame: and Back returns to the build")
    # 5 Dec: the top-bar New build button is hidden; its handler stays (the Builds list's New build calls it), so click it from script
    pg.evaluate("document.getElementById('tbNew').click()"); pg.wait_for_timeout(2500)
    check(pg.evaluate("!document.getElementById('app').hidden && !document.body.classList.contains('viewing')") and pg.evaluate("Array.isArray(state.picked)&&state.picked.length<=1"), "frame: the (hidden) New build handler from an Arbites build starts an empty Arbites build")
    pg.context.close()
    pg = page(br, "phone"); pg.goto(B); ready(pg); pg.evaluate("document.getElementById('tbNew').click()"); pg.wait_for_timeout(600)
    check("new build" in pg.inner_text("#front .front-h").lower(), "frame: the (hidden) New build handler on the home page asks which class")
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
        # Jordan's review of 4 Dec: the by-name talent list is not shown, and six explanatory lines are gone
        pg.evaluate("['accBp','accStats','accSyn'].forEach(i=>document.getElementById(i).open=true)"); pg.wait_for_timeout(500)
        g = pg.evaluate("""()=>{const L=document.getElementById('talList'), r=L.getBoundingClientRect(), t=document.getElementById('app').innerText;
          return {listSeen:r.width>2&&r.height>2, listSr:L.querySelectorAll('li').length, listBtn:L.querySelectorAll('button,summary').length,
            gone:['as a list','Effective health is the raw damage','Knocked-down health','while dodging / sliding','Other toughness talents','Numbers in brackets are','Max stamina, sprint and block costs','Sprint speed, sprint cost, dodges and dodge distance come from'].filter(s=>t.includes(s)),
            kept:['Max health','Max toughness','Max stamina','Moving around: melee vs ranged','Counted at this state'].filter(s=>!t.includes(s)), run:/Run around with|Both weapons move the same/.test(t)}}""")
        check(not g["listSeen"] and g["listSr"] >= 20 and g["listBtn"] == 0, f"build: {dev} the talent list is not on screen; screen readers still get {g['listSr']} plain lines")
        check(g["gone"] == [] and g["kept"] == [] and g["run"], f"build: {dev} the removed lines are gone and the figures around them stay (still there: {g['gone']}, missing: {g['kept']})")
        pg.evaluate("['accBp','accStats','accSyn'].forEach(i=>document.getElementById(i).open=false)")
        # ...and the list is off the screen in the editor too
        pe = page(br, dev); pe.goto(B + "?l=sarb0xyz"); ready(pe); (pe.tap if dev == "phone" else pe.click)("#copyEdit"); pe.wait_for_timeout(1300)
        e = pe.evaluate("(()=>{const L=document.getElementById('talList'), r=L.getBoundingClientRect(); return {seen:r.width>2&&r.height>2, li:L.querySelectorAll('li').length, ctl:L.querySelectorAll('button,summary,details').length, txt:document.getElementById('app').innerText.includes('as a list'), viewing:document.body.classList.contains('viewing')}})()")
        check(not e["viewing"] and not e["seen"] and e["li"] >= 20 and e["ctl"] == 0 and not e["txt"], f"build: {dev} the talent list is off the screen in the editor too ({e['li']} lines kept for screen readers)")
        check(not pe.pe, f"build: {dev} editor has no script errors after the list change {pe.pe[:2]}"); pe.context.close()
        # the closed Synergies row says what the open section shows (it said "None found" before the section had been drawn)
        closed = pg.inner_text("#numSyn").strip(); pg.click("#accSyn summary"); pg.wait_for_timeout(700)
        s = pg.evaluate("({head:document.getElementById('synCount').textContent.trim(), row:document.getElementById('numSyn').textContent.trim(), tags:[...document.querySelectorAll('#accSyn .eng-top, #accSyn h2, #accSyn h3')].filter(e=>/Working|Half built|Clash/.test(e.textContent)).length})")
        check(closed == s["row"] and (s["row"] == s["head"] if s["head"] else s["row"] == "None in this build") and (s["tags"] == 0) == (s["head"] == ""), f"build: {dev} the closed Synergies row matches the open section ({closed!r}, {s['tags']} found)")
        k = pg.evaluate("[...document.querySelectorAll('#accSyn .eng-key .ek')].map(e=>{const t=e.querySelector('.eng-st').getBoundingClientRect(), r=document.createRange(); r.selectNodeContents(e); const b=[...r.getClientRects()].filter(x=>x.width>1); const first=b.find(x=>x.left>t.right-1); return {vis:t.width>0, same:!!first&&Math.abs((first.top+first.bottom)/2-(t.top+t.bottom)/2)<8&&first.left-t.right<16, inside:e.getBoundingClientRect().right<=innerWidth}})")
        check(len(k) == 3 and all(x["vis"] and x["same"] and x["inside"] for x in k), f"build: {dev} each synergy label in the key sits beside its own explanation ({k})")
        pg.click("#accSyn summary"); pg.wait_for_timeout(200)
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

SIG = """(s)=>{const d={...s}; for(const k of [...SHARE_DROP,'copyOf','slot'])delete d[k]; d.picked=[...(d.picked||[])].sort((a,b)=>a-b); return JSON.stringify(d,Object.keys(d).sort())}"""
def copy(br):
    for dev in ["laptop", "phone"]:
        pg = page(br, dev); pg.goto(B + "?l=sarb0xyz"); ready(pg)
        check(pg.inner_text("#copyEdit").strip() == "Copy & edit", f"copy: {dev} the header's main button says Copy & edit ({pg.inner_text('#copyEdit')!r})")
        before = pg.evaluate("(()=>{const f=%s; return {sig:f(VIEW.s), t:VIEW.meta.t, n:VIEW.s.picked.length, w:[...document.querySelectorAll('.wr-name')].map(e=>e.textContent)}})()" % SIG)
        (pg.tap if dev == "phone" else pg.click)("#copyEdit"); pg.wait_for_timeout(1500)
        r = pg.evaluate("(()=>{const f=%s, e=document.getElementById('edCopyOf'); return {viewing:document.body.classList.contains('viewing'), testing:document.body.classList.contains('testing'), sig:f(state), n:state.picked.length, line:e&&e.offsetParent?e.innerText:'', url:location.search, dlg:!document.getElementById('copyDlg').hidden, ctl:document.querySelectorAll('#gCards button').length, stored:!!localStorage.getItem(CLASSES.arbites.key)}})()" % SIG)
        check(not r["viewing"] and not r["testing"] and not r["dlg"] and r["ctl"] > 0, f"copy: {dev} with no build of your own it goes straight to the editor ({r['url']!r})")
        check(r["sig"] == before["sig"] and r["n"] == before["n"], f"copy: {dev} talents, weapons, blessings, perks and curios all come across ({r['n']} talents)")
        check(before["t"] in r["line"] and "Kasrkin Kev" in r["line"] and r["line"].startswith("Copy of"), f"copy: {dev} the editor says what it is a copy of ({r['line']!r})")
        check("l=" not in r["url"] and r["stored"], f"copy: {dev} the address no longer points at the original and the copy is kept ({r['url']!r})")
        pg.reload(); ready(pg); pg.goto(B + "?resume=arbites"); ready(pg)
        check("Copy of" in pg.evaluate("(document.getElementById('edCopyOf')||{}).innerText||''") and pg.evaluate("state.picked.length") == before["n"], f"copy: {dev} the copy and its label survive a reload")
        # a build of your own already in the editor: ask first
        pg.goto(B + "?l=sarb2xyz"); ready(pg); mine = pg.evaluate("localStorage.getItem(CLASSES.arbites.key)")
        (pg.tap if dev == "phone" else pg.click)("#copyEdit"); pg.wait_for_timeout(500)
        d = pg.evaluate("(()=>{const d=document.getElementById('copyDlg'), s=d.querySelector('.sheet').getBoundingClientRect(); return {open:!d.hidden, txt:d.innerText, focus:document.activeElement.id, inside:s.left>=0&&s.right<=innerWidth&&s.top>=0&&s.bottom<=innerHeight, viewing:document.body.classList.contains('viewing')}})()")
        check(d["open"] and d["viewing"] and d["inside"] and "Arbites" in d["txt"] and d["focus"] == "copyStay", f"copy: {dev} with a build already in the editor it asks first, focus on the safe choice ({d['txt'][:70]!r})")
        pg.keyboard.press("Escape"); pg.wait_for_timeout(300)
        check(pg.evaluate("document.getElementById('copyDlg').hidden && document.body.classList.contains('viewing') && document.activeElement.id==='copyEdit'") and pg.evaluate("localStorage.getItem(CLASSES.arbites.key)") == mine and "l=sarb2xyz" in pg.url, f"copy: {dev} Escape leaves the page and your build untouched")
        (pg.tap if dev == "phone" else pg.click)("#copyEdit"); pg.wait_for_timeout(400); (pg.tap if dev == "phone" else pg.click)("#copyStay"); pg.wait_for_timeout(300)
        check(pg.evaluate("document.body.classList.contains('viewing')") and pg.evaluate("localStorage.getItem(CLASSES.arbites.key)") == mine, f"copy: {dev} Keep mine does the same")
        (pg.tap if dev == "phone" else pg.click)("#copyEdit"); pg.wait_for_timeout(400); (pg.tap if dev == "phone" else pg.click)("#copyGo"); pg.wait_for_timeout(1500)
        r = pg.evaluate("({viewing:document.body.classList.contains('viewing'), line:document.getElementById('edCopyOf').innerText, undo:!!document.getElementById('blUndo')})")
        check(not r["viewing"] and "Copy of" in r["line"] and r["undo"], f"copy: {dev} Copy and replace opens the new copy and offers Undo ({r['line']!r})")
        pg.click("#blUndo"); pg.wait_for_timeout(1200)
        check(pg.evaluate("(()=>{const a=JSON.parse(localStorage.getItem(CLASSES.arbites.key)), b=JSON.parse(%s); return JSON.stringify(a.picked)===JSON.stringify(b.picked)&&(a.copyOf||{}).t===(b.copyOf||{}).t})()" % json.dumps(mine)), f"copy: {dev} Undo brings the earlier build back")
        check(not pg.pe, f"copy: {dev} no script errors {pg.pe[:2]}"); pg.context.close()
    # Back from the copy returns to the original
    pg = page(br, "phone"); pg.goto("about:blank"); pg.goto(B + "?l=sarb0xyz"); ready(pg); pg.tap("#copyEdit"); pg.wait_for_timeout(1200); pg.go_back(); pg.wait_for_timeout(2500)
    check("l=sarb0xyz" in pg.url and pg.evaluate("document.body.classList.contains('viewing')"), f"copy: Back from the copy returns to the original build ({pg.url.split('/')[-1]})"); pg.context.close()
    # copying the same build you already have open in the editor does not ask
    pg = page(br); pg.goto(B + "?l=sarb0xyz"); ready(pg); pg.click("#copyEdit"); pg.wait_for_timeout(1200); pg.goto(B + "?l=sarb0xyz"); ready(pg); pg.click("#copyEdit"); pg.wait_for_timeout(1000)
    check(pg.evaluate("document.getElementById('copyDlg').hidden && !document.body.classList.contains('viewing')"), "copy: copying a build you already hold unchanged does not ask")
    # saving the copy makes a new build and leaves the original alone; the label is not sent
    pg.click("#loginBtn"); pg.wait_for_timeout(400); pg.fill("#fkName", "Copier"); pg.click("#fkGo"); pg.wait_for_timeout(5000)
    link = pg.evaluate("(async()=>{const had=!!state.copyOf, p=new URL(await makeShareLink()).searchParams.get('b'), body=b64d(p.slice(1)), json=new TextDecoder().decode(p[0]==='z'?await zipU(body,false):body); return had?('copyOf' in JSON.parse(json).s):null})()")
    check(link is False, "copy: the 'copy of' label is not packed into a shared link or a saved build")
    pg.click("#shareBuild"); pg.wait_for_timeout(500); title = pg.input_value("#shTitle")
    check(title == "", f"copy: the share box does not reuse the original's title ({title!r})")
    pg.fill("#shTitle", "My take on the shock maul"); pg.evaluate("(()=>{const r=document.querySelector('input[name=shSave][value=public]')||document.querySelector('input[name=shSave]:not([value=none])'); if(r){r.checked=true; r.dispatchEvent(new Event('change',{bubbles:true}))}})()")
    pg.click("#shMake"); pg.wait_for_timeout(1800)
    out = pg.inner_text("#shOut") if pg.is_visible("#shOut") else ""
    pg.goto(B + "?mine"); ready(pg); pg.wait_for_timeout(1200)
    rows = pg.evaluate("[...document.querySelectorAll('#myRows .my-row')].map(r=>r.innerText.replace(/\\s+/g,' ').slice(0,60))")
    pg.goto(B + "?l=sarb0xyz"); ready(pg)
    o = pg.evaluate("({t:document.getElementById('vbTitle').textContent, by:document.getElementById('vbClass').innerText, edit:!document.getElementById('vbEdit').hidden})")
    check(len(rows) == 1 and "My take on the shock maul" in rows[0] and o["t"] == "Shock maul crowd control" and "Kasrkin Kev" in o["by"] and not o["edit"], f"copy: saving the copy makes a new build of yours; the original is unchanged and still its author's ({rows}, {o['t']!r})")
    check(not pg.pe, f"copy: no script errors {pg.pe[:2]}"); pg.context.close()

ROWS = """()=>{const F=e=>getComputedStyle(e).fontFamily.split(',')[0].replace(/["']/g,''), vis=e=>!!e&&e.offsetParent!==null, rows=[...document.querySelectorAll('#cpRows .brow')];
  const ok=r=>!!(r.querySelector('.br-t')&&r.querySelector('.br-t').textContent.trim()&&r.querySelector('.pchip')&&r.querySelectorAll('.vote button').length===2&&r.querySelector('.vscore'));
  const T=document.getElementById('cpTitle');
  return {n:rows.length, ok:rows.every(ok), by:rows.filter(r=>r.querySelector('.br-meta .by')).length, cls:rows.map(r=>(r.querySelector('.br-cls')||{}).textContent||''), cmp:rows.filter(r=>r.querySelector('.br-cmp')).length,
   h:rows.map(r=>Math.round(r.getBoundingClientRect().height)), title:T.innerText.trim(), titleVis:vis(T), titleFont:F(T),
   fonts:[...new Set(['.br-t','.br-sub','.br-meta','#cpListH','#cpNew','#cpQ','#cpTag','#cpSort button','#cpSub'].map(s=>document.querySelector(s)).filter(vis).map(F))],
   tools:['#cpSort','#cpTag','#cpQ','.lst-cur'].map(s=>{const b=document.querySelector(s).getBoundingClientRect(); return Math.round(b.top+b.height/2)}),
   hero:vis(document.getElementById('hero')), back:vis(document.getElementById('cpBackRow')), over:document.documentElement.scrollWidth>innerWidth+1,
   small:[...document.querySelectorAll('#cpRows .vote button, #cpRows .br-cmp, #cpSort button, #cpNew')].filter(vis).map(e=>e.getBoundingClientRect()).filter(b=>b.height<43.5||b.width<43.5).length,
   cur:[...document.querySelectorAll('.tb-nav [aria-current=page]')].map(e=>e.id), doc:document.title}}"""
def lists(br):
    for dev in ["laptop", "phone"]:
        pg = page(br, dev); pg.goto(B + "?class=arbites"); ready(pg); pg.wait_for_timeout(600); r = pg.evaluate(ROWS)
        check(r["n"] == 4 and r["ok"] and r["by"] == 4 and r["cmp"] == 4, f"lists: {dev} class page rows each have a title, author, patch tag, votes and Compare ({r['n']} rows)")
        check(r["titleVis"] and "Adeptus Arbites" in r["title"] and r["titleFont"] != "Barlow" and r["fonts"] == ["Barlow"], f"lists: {dev} the class name is in its own face ({r['titleFont']}), everything else Barlow ({r['fonts']})")
        check(not r["hero"] and not r["back"] and not r["over"], f"lists: {dev} no big banner, no back row, no sideways scroll")
        check(max(r["h"]) <= (84 if dev == "laptop" else 200), f"lists: {dev} rows are dense (tallest {max(r['h'])} px)")
        if dev == "laptop": check(max(r["tools"]) - min(r["tools"]) <= 6, f"lists: filters sit on one line at 1440 ({r['tools']})")
        else: check(r["small"] == 0, f"lists: phone vote, compare, sort and New build targets are at least 44 px ({r['small']} too small)")
        check(r["cur"] == [], f"lists: {dev} no top-bar link is marked current on a class page ({r['cur']})")
        # all classes
        (pg.tap if dev == "phone" else pg.click)("#tbBuilds"); pg.wait_for_timeout(1500); r = pg.evaluate(ROWS)
        names = set(r["cls"])
        check("builds" in pg.url and r["n"] >= 6 and r["ok"] and len(names) >= 2 and "" not in names and r["by"] == r["n"] and r["cmp"] == 0, f"lists: {dev} Builds lists every class, each row naming its class and author ({r['n']} rows, {sorted(names)})")
        check(r["title"] == "Builds" and r["titleFont"] == "Barlow" and r["cur"] == ["tbBuilds"] and r["doc"].startswith("Builds") and not r["over"], f"lists: {dev} the page is titled Builds and the top bar marks it ({r['doc']!r})")
        first = pg.evaluate("document.querySelector('#cpRows .br-t').textContent")
        (pg.tap if dev == "phone" else pg.click)("#cpSort button[data-sort=new]"); pg.wait_for_timeout(1000)
        check(pg.evaluate("document.querySelector('#cpSort button[data-sort=new]').getAttribute('aria-pressed')") == "true" and pg.evaluate("document.querySelectorAll('#cpRows .brow').length") == r["n"], f"lists: {dev} sorting the all-classes list works (was {first!r} first)")
        pg.fill("#cpQ", "zzzz-nothing"); pg.wait_for_timeout(1200)
        e = pg.evaluate("({n:document.querySelectorAll('#cpRows .brow').length, t:document.getElementById('cpEmpty').innerText, vis:!document.getElementById('cpEmpty').hidden})")
        check(e["n"] == 0 and e["vis"] and "No builds match" in e["t"], f"lists: {dev} a search with no matches says so ({e['t'][:40]!r})")
        pg.click("#cpClear"); pg.wait_for_timeout(1000)
        (pg.tap if dev == "phone" else pg.click)("#cpRows .br-main"); pg.wait_for_timeout(1800)
        check("l=" in pg.url and pg.evaluate("document.body.classList.contains('viewing')"), f"lists: {dev} a row opens the build")
        pg.go_back(); pg.wait_for_timeout(2200)
        check("builds" in pg.url and pg.evaluate("document.querySelectorAll('#cpRows .brow').length") >= 6, f"lists: {dev} Back returns to the Builds list ({pg.url.split('/')[-1]})")
        (pg.tap if dev == "phone" else pg.click)("#cpNew"); pg.wait_for_timeout(900)
        check(pg.is_visible("#front") and "new build" in pg.inner_text("#front .front-h").lower(), f"lists: {dev} New build on the all-classes list asks which class")
        check(not pg.pe, f"lists: {dev} no script errors {pg.pe[:2]}"); pg.context.close()
    # deep link, and every class page has a header in its own face
    pg = page(br); pg.goto(B + "?builds"); ready(pg); pg.wait_for_timeout(600)
    check(pg.evaluate("document.querySelectorAll('#cpRows .brow').length") >= 6 and pg.inner_text("#cpTitle").strip() == "Builds", "lists: /?builds opens straight on the list")
    faces = {}
    for c in ["veteran", "zealot", "ogryn", "psyker"]:
        pg.goto(B + "?class=" + c); ready(pg); pg.wait_for_timeout(400)
        faces[c] = pg.evaluate("(()=>{const T=document.getElementById('cpTitle'), H=getComputedStyle(document.getElementById('cpListH')); return [getComputedStyle(T).fontFamily.split(',')[0].replace(/[\"']/g,''), T.scrollWidth<=T.clientWidth+1, document.documentElement.scrollWidth<=innerWidth+1&&H.textTransform==='none'&&/Barlow/.test(H.fontFamily)]})()")
    check(all(v[0] != "Barlow" and v[1] and v[2] for v in faces.values()) and len({v[0] for v in faces.values()}) >= 3, f"lists: each class page names the class in its own face ({ {k:v[0] for k,v in faces.items()} })")
    check(not pg.pe, f"lists: no script errors {pg.pe[:2]}"); pg.context.close()

def home(br):
    for dev in ["laptop", "tablet", "phone"]:
        pg = page(br, dev); pg.goto(B); ready(pg); pg.wait_for_timeout(800)
        r = pg.evaluate("""()=>{const F=e=>getComputedStyle(e).fontFamily.split(',')[0].replace(/["']/g,''), vis=e=>!!e&&e.offsetParent!==null;
          const cards=[...document.querySelectorAll('#classGrid .ccard')].filter(vis), own=e=>!!e.closest('.cc-name,.cc-oath')&&!e.closest('small');
          const texty=[...document.querySelectorAll('#front *, #tb *')].filter(e=>vis(e)&&[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()));
          const g=document.getElementById('classGrid').getBoundingClientRect(), b=document.querySelector('.tb-brand').getBoundingClientRect(), h=document.querySelector('.front-h').getBoundingClientRect(), tb=document.getElementById('tb').getBoundingClientRect();
          return {n:cards.length, names:cards.map(c=>F(c.querySelector('.cc-name'))), art:cards.filter(c=>{const i=c.querySelector('.cc-art img'); return i&&i.complete&&i.naturalWidth>0}).length,
            other:[...new Set(texty.filter(e=>!own(e)).map(F))], inner:document.querySelectorAll('#classGrid .ccard a, #classGrid .ccard button, #classGrid .ccard input').length, tags:[...new Set(cards.filter(c=>!c.classList.contains('soon')).map(c=>c.tagName))],
            edge:[Math.round(g.left),Math.round(b.left),Math.round(innerWidth-g.right)], gap:Math.round(h.top-tb.bottom), over:document.documentElement.scrollWidth>innerWidth+1,
            lop:cards.filter(c=>{const s=getComputedStyle(c), w=[s.borderTopWidth,s.borderRightWidth,s.borderBottomWidth,s.borderLeftWidth]; const bf=getComputedStyle(c,'::before'); return new Set(w).size>1||(bf.content!=='none'&&bf.position==='absolute'&&parseFloat(bf.width)<=6&&bf.backgroundColor!=='rgba(0, 0, 0, 0)'&&bf.zIndex!=='auto'&&bf.display!=='none')}).length}}""")
        check(r["n"] == 8 and all(f != "Barlow" for f in r["names"]) and len(set(r["names"])) >= 6, f"home: {dev} eight class cards, each class name in its own face ({sorted(set(r['names']))})")
        check(r["other"] == ["Barlow"], f"home: {dev} everything outside the class names and mottos is Barlow ({r['other']})")
        check(r["inner"] == 0 and r["tags"] == ["BUTTON"], f"home: {dev} each card is one button with nothing else to press inside it")
        check(abs(r["edge"][0] - r["edge"][1]) <= 2 and abs(r["edge"][0] - r["edge"][2]) <= 2 and not r["over"], f"home: {dev} the cards line up with the top bar and nothing scrolls sideways (left {r['edge'][0]}, bar {r['edge'][1]}, right {r['edge'][2]})")
        check(20 <= r["gap"] <= 48, f"home: {dev} the heading has room under the top bar ({r['gap']} px)")
        check(r["lop"] == 0, f"home: {dev} no card has a bar down one side ({r['lop']})")
        if dev == "laptop": check(r["art"] >= 3, f"home: the cards on screen have their art ({r['art']} loaded)")
        check(not pg.pe, f"home: {dev} no script errors {pg.pe[:2]}"); pg.context.close()

# ---- step 7: account pages, compare, moderation, dialogs, small parts, footer, static pages ----
def login7(pg, name="Tester", role="user"):
    pg.evaluate("document.getElementById('loginBtn').click()"); pg.wait_for_timeout(300)
    pg.fill("#fkName", name); pg.select_option("#fkRole", role); pg.evaluate("document.getElementById('fkGo').click()"); pg.wait_for_timeout(5000)
# two builds of the player's own (one private, one public and old), a build report, a player report and a hidden build
SEED7 = """()=>{const db=JSON.parse(localStorage.getItem('dbp.sample.v4')), me=JSON.parse(localStorage.getItem('dbp.sample.session')), t=Math.floor(Date.now()/1000);
 if(!db.builds.some(b=>b.owner===me)){db.builds.push({...db.builds.find(b=>b.id==='sarb0xyz'),id:'mine1xyz',owner:me,t:'My private shock maul',vis:'private',opens:0,up:0,down:0});
  db.builds.push({...db.builds.find(b=>b.id==='sarb2xyz'),id:'mine2xyz',owner:me,t:'Old public build with a much longer title to see how it wraps',vis:'public'});
  db.reports.unshift({id:db.seq++,kind:'build',target:'sarb0xyz',reason:'offensive',note:'rude title',at:t-300,status:'open'});
  db.reports.unshift({id:db.seq++,kind:'user',target:'seedUsr2',reason:'impersonation',note:'',at:t-900,status:'open'}); db.builds.find(b=>b.id==='sogr1xyz').hidden=1}
 localStorage.setItem('dbp.sample.v4',JSON.stringify(db))}"""
# One look-and-frame check for a page or an open dialog. root: the page or dialog; edge: what must line up with the brand at 1440.
LOOK = """([root,edge])=>{const R=document.querySelector(root), vis=e=>{if(!e)return false; const r=e.getBoundingClientRect(), s=getComputedStyle(e); return r.width>0&&r.height>0&&s.visibility!=='hidden'&&s.display!=='none'&&s.opacity!=='0'};
  const F=e=>getComputedStyle(e).fontFamily.split(',')[0].replace(/["']/g,'').trim(), nm=e=>'#'+(e.id||'')+'.'+String(e.className&&e.className.baseVal!==undefined?e.className.baseVal:e.className).split(' ')[0]+'<'+e.tagName.toLowerCase()+'>';
  const sr=e=>!!e.closest('.sr-only,.mv-vh,svg,.skip-tree:not(:focus)')||(location.pathname.includes('roadmap.html')&&!!e.closest('.rm-head h1,.rm-oath,.ph h2,.ph-sub,.ph-stamp b'));   /* the roadmap's phone headings and the Phase complete stamp keep the poster's lettering */
  const all=[...R.querySelectorAll('*'),...document.querySelectorAll('#tb *')].filter(e=>!sr(e));
  const texty=all.filter(e=>vis(e)&&[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()));
  const touch=matchMedia('(pointer:coarse)').matches||innerWidth<=700;
  const ctl=[...R.querySelectorAll('button,select,input,a.btn')].filter(e=>vis(e)&&!sr(e)&&!['checkbox','radio','range','hidden'].includes(e.type)&&!e.matches('.term,.wr-pick'));   /* .term, .wr-pick: an underlined word or name inside text; on touch its tap area is larger */
  const badH=ctl.map(e=>[Math.round(e.getBoundingClientRect().height*2)/2,nm(e)+(e.textContent||'').trim().slice(0,18)]).filter(([h,n],k)=>touch?h<43.5:![32,40,44].includes(Math.round(h))&&!(ctl[k].matches('.wr-ed,.gpick-i')&&h>=43.5));   /* a list row that is pressable (picker item, blessing in a weapon row) may be taller than 44 */
  const scrolly=e=>{for(let p=e.parentElement;p&&p!==document.body;p=p.parentElement){const o=getComputedStyle(p).overflowX; if(o==='auto'||o==='scroll')return true} return false};
  const clip=texty.filter(e=>!scrolly(e)).filter(e=>{const r=e.getBoundingClientRect(); return r.left<-1||r.right>innerWidth+1}).map(nm);
  const E=edge&&[...document.querySelectorAll(edge)].find(vis), b=document.querySelector('.tb-brand').getBoundingClientRect();
  return {tb:vis(document.getElementById('tb')), back:vis(document.getElementById('cpBackRow')), fonts:[...new Set(texty.filter(e=>F(e)!=='Barlow').map(e=>F(e)+' '+nm(e)))].slice(0,6),
    badH:badH.slice(0,6), over:document.documentElement.scrollWidth>innerWidth+1, clip:clip.slice(0,5), edge:E?Math.round(E.getBoundingClientRect().left-b.left):null, n:texty.length}}"""
def look(pg, dev, name, root, edge=None, frame=True):
    r = pg.evaluate(LOOK, [root, edge])
    if frame: check(r["tb"] and not r["back"], f"rest: {dev} {name}: top bar shown, no back row")
    check(r["n"] > 0 and r["fonts"] == [], f"rest: {dev} {name}: every text is Barlow ({r['fonts']})")
    check(r["badH"] == [], f"rest: {dev} {name}: controls are {'44 px or more' if dev != 'laptop' else '32, 40 or 44 px'} tall ({r['badH']})")
    check(not r["over"] and r["clip"] == [], f"rest: {dev} {name}: no sideways scroll, nothing cut off ({r['clip']})")
    if dev == "laptop" and edge: check(r["edge"] is not None and abs(r["edge"]) <= 2, f"rest: {name}: lines up with the brand at 1440 ({r['edge']} px off)")
def acct_page(br, dev, role="user"):
    pg = page(br, dev); pg.goto(B); ready(pg); login7(pg, "Tester", role); pg.evaluate(SEED7); return pg
TRAP = """(id)=>{const bg=document.getElementById(id); return {open:!bg.hidden, inside:bg.contains(document.activeElement)}}"""
def dialog(pg, dev, name, bg, opener_js, opener_id):
    pg.evaluate(opener_js); pg.wait_for_timeout(500)
    d = pg.evaluate(TRAP, bg); check(d["open"] and d["inside"], f"rest: {dev} {name} dialog opens with focus inside")
    sh = pg.evaluate("(id)=>{const s=document.querySelector('#'+id+' .sheet'), r=s.getBoundingClientRect(); return {dlg:s.classList.contains('dlg'), inside:r.left>=0&&r.right<=innerWidth+0.5, top:r.top>=-0.5}}", bg)
    check(sh["dlg"] and sh["inside"] and sh["top"], f"rest: {dev} {name} dialog uses the shared dialog look and fits the screen ({sh})")
    look(pg, dev, name + " dialog", "#" + bg + " .sheet", frame=False)
    for _ in range(18): pg.keyboard.press("Tab")
    check(pg.evaluate(TRAP, bg)["inside"], f"rest: {dev} {name} dialog keeps focus inside")
    pg.keyboard.press("Escape"); pg.wait_for_timeout(300)
    r = pg.evaluate("([id,o])=>({hidden:document.getElementById(id).hidden, back:document.activeElement&&document.activeElement.id===o})", [bg, opener_id])
    check(r["hidden"] and r["back"], f"rest: {dev} {name} dialog closes on Escape and gives focus back to {opener_id} ({r})")

def rest_acct(br):
    for dev in ["phone", "tablet", "laptop"]:
        pg = acct_page(br, dev)
        # My builds
        pg.goto(B + "?mine"); ready(pg); pg.wait_for_timeout(900)
        look(pg, dev, "My builds", "#myPage", "#myPage .pgh-in")
        r = pg.evaluate("({n:document.querySelectorAll('#myRows .my-row').length, t:document.getElementById('myRows').innerText, btn:[...document.querySelectorAll('#myRows button')].every(b=>b.classList.contains('btn'))})")
        check(r["n"] == 2 and "My private shock maul" in r["t"] and "Private" in r["t"] and r["btn"], f"rest: {dev} My builds lists both saved builds with the shared buttons ({r['n']} rows)")
        pg.click('#myRows .my-row[data-id=mine1xyz] button[data-my=vis]'); pg.wait_for_timeout(900)
        check("now public" in pg.inner_text("#myNote") and "Make private" in pg.inner_text('#myRows .my-row[data-id=mine1xyz]'), f"rest: {dev} My builds: Make public works")
        pg.click('#myRows .my-row[data-id=mine1xyz] button[data-my=drop]'); pg.wait_for_timeout(200)
        check(pg.inner_text('#myRows .my-row[data-id=mine1xyz] button[data-my=drop]') == "Confirm delete", f"rest: {dev} My builds: Delete asks to confirm")
        pg.click('#myRows .my-row[data-id=mine1xyz] button[data-my=open]'); pg.wait_for_timeout(1500)
        check("l=mine1xyz" in pg.url and pg.evaluate("document.body.classList.contains('viewing')"), f"rest: {dev} My builds: Open opens the build")
        pg.goto(B + "?mine"); ready(pg); pg.wait_for_timeout(900); pg.click('#myRows .my-row[data-id=mine1xyz] button[data-my=edit]'); pg.wait_for_timeout(1500)
        check(pg.evaluate("!document.getElementById('app').hidden && !document.body.classList.contains('viewing')"), f"rest: {dev} My builds: Edit opens the editor")
        # own profile
        pg.goto(B + "?profile"); ready(pg); pg.wait_for_timeout(900)
        look(pg, dev, "Profile", "#profilePage", "#profilePage .pgh-in")
        pg.fill("#pfName", "Tester Prime"); pg.wait_for_timeout(700); pg.click("#pfSave"); pg.wait_for_timeout(800)
        check(pg.is_visible("#pfOk") and "Tester Prime" in pg.inner_text("#acctName"), f"rest: {dev} Profile saves a name")
        check(pg.evaluate("document.getElementById('pfSave').classList.contains('pri') && document.querySelectorAll('#profilePage .btn.pri').length===1"), f"rest: {dev} Profile has one gold button, Save changes")
        # public profile
        pg.goto(B + "?u=seedUsr1"); ready(pg); pg.wait_for_timeout(900)
        look(pg, dev, "Public profile", "#userPage", "#userPage .pgh-in")
        check(pg.evaluate("document.querySelectorAll('#upRows .brow').length") >= 2 and pg.inner_text("#upName") == "Kasrkin Kev", f"rest: {dev} Public profile lists the player's builds")
        pg.click("#upRows .br-main"); pg.wait_for_timeout(1500)
        check("l=" in pg.url and pg.evaluate("document.body.classList.contains('viewing')"), f"rest: {dev} Public profile opens a build")
        # logged out My builds
        pq = page(br, dev); pq.goto(B + "?mine"); ready(pq); pq.wait_for_timeout(700)
        look(pq, dev, "My builds logged out", "#myPage", "#myPage .pgh-in")
        check(pq.is_visible("#myOut") and pq.is_visible("#myLogin"), f"rest: {dev} My builds logged out offers the login")
        check(not pq.pe, f"rest: {dev} logged-out My builds: no script errors {pq.pe[:2]}"); pq.context.close()
        check(not pg.pe, f"rest: {dev} account pages: no script errors {pg.pe[:2]}"); pg.context.close()

def rest_cmp(br):
    for dev in ["phone", "tablet", "laptop"]:
        pg = page(br, dev); pg.goto(B + "?cmp=sarb0xyz,sarb2xyz"); ready(pg); pg.wait_for_timeout(1500)
        look(pg, dev, "Compare", "#cmpSec", "#viewBar .bh-in")
        r = pg.evaluate("""()=>{const v=e=>!!e&&e.offsetParent!==null; return {trees:[...document.querySelectorAll('#cmpOut2 svg.cmp-svg')].filter(v).length,
          num:v(document.getElementById('panel-results')), verdict:v(document.getElementById('vbVerdict')), secs:[...document.querySelectorAll('#cmpOut2 .sec-h')].map(h=>h.textContent),
          boxes:[...document.querySelectorAll('#cmpSec, #cmpSec .cmp-head, #cmpOut2 section')].filter(e=>{const s=getComputedStyle(e); return parseFloat(s.borderTopWidth)>0&&parseFloat(s.borderLeftWidth)>0}).length}}""")
        check(r["trees"] == 2, f"rest: {dev} Compare shows two trees ({r['trees']})")
        check(not r["num"] and not r["verdict"], f"rest: {dev} Compare does not show build A's Numbers or result as if they were the comparison's")
        check(len(r["secs"]) >= 4 and r["boxes"] == 0, f"rest: {dev} Compare sections are headings and space, not boxes ({r['secs']}, {r['boxes']} boxes)")
        if dev == "laptop":
            t = pg.evaluate("(()=>{const f=[...document.querySelectorAll('#cmpOut2 .cx-trees figure')].map(e=>e.getBoundingClientRect()); return f.length===2&&Math.abs(f[0].top-f[1].top)<2})()")
            check(t, "rest: laptop Compare puts the two trees side by side")
        pg.click("#cmpCombat button[data-cs=cold]"); pg.wait_for_timeout(900)
        check(pg.evaluate("document.querySelector('#cmpCombat button[data-cs=cold]').getAttribute('aria-pressed')") == "true", f"rest: {dev} Compare conditions still switch")
        (pg.tap if dev != "laptop" else pg.click)("#cmpOut2 .cx-links a[data-open]"); pg.wait_for_timeout(1500)
        check("l=sarb0xyz" in pg.url and pg.evaluate("document.body.classList.contains('viewing') && !document.body.classList.contains('comparing')"), f"rest: {dev} Compare: Open A opens build A")
        check(not pg.pe, f"rest: {dev} Compare: no script errors {pg.pe[:2]}"); pg.context.close()

def rest_mod(br):
    for dev in ["phone", "tablet", "laptop"]:
        for role in ["mod", "owner"]:
            pg = acct_page(br, dev, role); pg.goto(B + "?mod"); ready(pg); pg.wait_for_timeout(1000)
            look(pg, dev, f"Moderation ({role})", "#modPage", "#modPage .pgh-in")
            tabs = pg.evaluate("[...document.querySelectorAll('#mdTabs button')].filter(b=>b.offsetParent!==null).map(b=>b.dataset.md)")
            check(pg.evaluate("document.getElementById('mdTabs').classList.contains('sgm')") and tabs == (["reports", "hidden"] if role == "mod" else ["reports", "hidden", "users", "log"]), f"rest: {dev} {role} sees the right tabs as a segmented control ({tabs})")
            check(pg.locator("#mdBody .md-row").count() >= 1 and "Shock maul crowd control" in pg.inner_text("#mdBody"), f"rest: {dev} {role} sees the build report")
            pg.click("#mdBody .md-row button[data-md-act=hide-build]"); pg.wait_for_timeout(300)
            check(pg.is_visible("#mdBody .md-form") and pg.evaluate("document.activeElement.classList.contains('md-reason')"), f"rest: {dev} {role}: Hide asks for a reason")
            look(pg, dev, f"Moderation form ({role})", "#modPage", frame=False)
            pg.click("#mdBody [data-md-cancel]"); pg.wait_for_timeout(200)
            if role == "owner":
                for tab in ["hidden", "users", "log"]:
                    pg.click(f"#mdTabs button[data-md={tab}]"); pg.wait_for_timeout(900)
                    look(pg, dev, f"Moderation {tab} tab", "#modPage", frame=False)
                check(pg.locator("#mdLog .md-row").count() >= 0 and pg.evaluate("document.querySelector('#mdTabs button[data-md=log]').getAttribute('aria-pressed')") == "true", f"rest: {dev} owner: the tabs switch")
                pg.click("#mdTabs button[data-md=reports]"); pg.wait_for_timeout(400)
            pg.click("#mdBody .md-row a[data-open]"); pg.wait_for_timeout(1500)
            check("l=sarb0xyz" in pg.url and pg.evaluate("document.body.classList.contains('viewing')"), f"rest: {dev} {role} opens the reported build")
            check(not pg.pe, f"rest: {dev} {role} Moderation: no script errors {pg.pe[:2]}"); pg.context.close()

def rest_dlg(br):
    for dev in ["phone", "tablet", "laptop"]:
        pg = page(br, dev); pg.goto(B + "?l=sarb0xyz"); ready(pg)
        dialog(pg, dev, "Pretend login", "fakeDlg", "document.getElementById('loginBtn').focus(); document.getElementById('loginBtn').click()", "loginBtn")
        # log in for real through the dialog: its toast is the one to check
        pg.evaluate("document.getElementById('loginBtn').click()"); pg.wait_for_timeout(300); pg.fill("#fkName", "Tester"); pg.evaluate("document.getElementById('fkGo').click()"); pg.wait_for_timeout(700)
        check(pg.evaluate("!document.getElementById('blToast').hidden") and "Logged in" in pg.inner_text("#blToast"), f"rest: {dev} logging in shows the toast")
        look(pg, dev, "toast", "#blToast", frame=False)
        t = pg.evaluate("(()=>{const r=document.getElementById('blToast').getBoundingClientRect(); return r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight})()")
        check(t, f"rest: {dev} the toast sits inside the screen"); pg.wait_for_timeout(4500)
        # Report sits in the build's "more" menu, which closes as the dialog opens: focus goes back to the menu's button
        dialog(pg, dev, "Report", "repDlg", "document.getElementById('vbMore').focus(); document.getElementById('vbMore').click(); document.getElementById('vbReport').focus(); document.getElementById('vbReport').click()", "vbMore")
        pg.goto(B + "?resume=arbites"); ready(pg)
        dialog(pg, dev, "Share", "shareDlg", "document.getElementById('shareBuild').focus(); document.getElementById('shareBuild').click()", "shareBuild")
        # term pop-up
        pg.evaluate("(()=>{const b=[...document.querySelectorAll('[data-term]')].find(e=>e.offsetParent!==null); b.focus(); b.click()})()"); pg.wait_for_timeout(300)
        check(pg.evaluate("!document.getElementById('termPop').hidden"), f"rest: {dev} the term pop-up opens")
        look(pg, dev, "term pop-up", "#termPop", frame=False)
        pg.click("#termPop .term-x"); pg.wait_for_timeout(200); check(pg.evaluate("document.getElementById('termPop').hidden"), f"rest: {dev} the term pop-up closes")
        # missing build note
        pg.goto(B + "?l=nopexyzq"); ready(pg); pg.wait_for_timeout(1200)
        check(pg.evaluate("!document.getElementById('missNote').hidden"), f"rest: {dev} a missing build shows the note")
        look(pg, dev, "missing-build note", "#missNote", "#missNote", frame=False)
        pg.click("#missX"); pg.wait_for_timeout(200); check(pg.evaluate("document.getElementById('missNote').hidden"), f"rest: {dev} the missing-build note dismisses")
        check(not pg.pe, f"rest: {dev} dialogs: no script errors {pg.pe[:2]}"); pg.context.close()
        # account menu
        pg = acct_page(br, dev); pg.goto(B + "?class=arbites"); ready(pg)
        pg.click("#acctBtn"); pg.wait_for_timeout(250)
        check(pg.is_visible("#acctMenu"), f"rest: {dev} the account menu opens")
        look(pg, dev, "account menu", "#acctMenu", frame=False)
        m = pg.evaluate("(()=>{const r=document.getElementById('acctMenu').getBoundingClientRect(); return r.left>=0&&r.right<=innerWidth})()")
        check(m, f"rest: {dev} the account menu is on screen")
        pg.click("#myBuildsBtn"); pg.wait_for_timeout(900); check("mine" in pg.url and pg.is_visible("#myPage"), f"rest: {dev} the account menu opens My builds")
        check(not pg.pe, f"rest: {dev} account menu: no script errors {pg.pe[:2]}"); pg.context.close()

STATIC = [("roadmap.html", "Roadmap"), ("privacy.html", "Privacy"), ("terms.html", "Terms"), ("404.html", "That page isn't here")]
def rest_static(br):
    root = B.rsplit("/", 1)[0] + "/"
    for dev in ["phone", "tablet", "laptop"]:
        # the footer on the app pages (404.html links from the site root: it is served at any missing address, where ./ would point into a folder that isn't there)
        for path in ["?mine", "?class=arbites", "?l=sarb0xyz"]:
            pg = page(br, dev); pg.goto(B + path); ready(pg); pg.wait_for_timeout(600)
            look(pg, dev, f"footer on {path}", "#siteFoot", "#siteFoot p", frame=False)
            pg.context.close()
        for f, word in STATIC:
            pg = page(br, dev); pg.goto(root + f); pg.wait_for_timeout(900)
            r = pg.evaluate("""()=>{const v=e=>!!e&&e.offsetParent!==null, t=document.querySelector('.tb'); return {tb:v(t), links:t?[...t.querySelectorAll('a')].map(a=>a.textContent.trim()+'>'+a.getAttribute('href')):[], text:document.body.innerText}}""")
            check(r["tb"] and any(x in ("Builds>./?builds", "Builds>/?builds") for x in r["links"]) and any(x in ("Classes>./", "Classes>/") for x in r["links"]), f"rest: {dev} {f} has the top bar with Builds and Classes ({r['links']})")
            check(word.lower() in r["text"].lower(), f"rest: {dev} {f} keeps its content")
            look(pg, dev, f, "body", "main > *", frame=False)
            check(not pg.pe, f"rest: {dev} {f}: no script errors {pg.pe[:2]}"); pg.context.close()

def rest(br):
    for g in [rest_acct, rest_cmp, rest_mod, rest_dlg, rest_static]: g(br)

# ---- step 6: the editor, the Test view, and the class filter on All builds ----
NUMS = json.load(open(__file__.rsplit("/", 1)[0] + "/r7_editor_numbers.json"))["laptop"]
NUMJS = """()=>{const T=id=>{const e=document.getElementById(id); return e?e.textContent.replace(/\\s+/g,' ').trim():null};
 return {tiles:T('sumStats'), verdict:T('sumVerdict'), bp:T('bpBody'), stat:T('statOut'), ehp:T('ehpOut'), L:JSON.stringify(window.LAST_SUM), numBp:T('numBp'), numStats:T('numStats')}}"""
def ed_open(br, dev, empty=False):
    pg = page(br, dev)
    if empty: pg.goto(B + "?resume=arbites"); ready(pg)
    else: pg.goto(B + "?l=sarb0xyz"); ready(pg); pg.evaluate("document.getElementById('copyEdit').click()"); pg.wait_for_timeout(1500)
    return pg
def ed_tab(pg, t): pg.evaluate("document.getElementById('tab-%s').click()" % t); pg.wait_for_timeout(700)
def ed_nums(pg, dev, where):
    """the copied sample build shows the figures recorded before step 6 (tiles, Breakpoints, Survivability)"""
    ed_tab(pg, "analysis"); pg.evaluate("['accBp','accStats','accSyn'].forEach(i=>document.getElementById(i).open=true)"); pg.wait_for_timeout(1200)
    r = pg.evaluate(NUMJS); bad = [k for k in NUMS if r.get(k) != NUMS[k]]
    check(bad == [], f"editor: {dev} {where}: the copied sample build's numbers equal the ones recorded before the change (differ: {bad} {[(r.get(k) or '')[:80] for k in bad]})")
    pg.evaluate("['accStats','accSyn'].forEach(i=>document.getElementById(i).open=false)")
VISPRI = "[...document.querySelectorAll('.btn.pri')].filter(e=>e.offsetParent!==null&&e.getBoundingClientRect().width>0).map(e=>e.id||e.textContent.trim())"
GOLD = "220, 181, 106"
def ed_bar(br):
    for dev in ["phone", "tablet", "laptop"]:
        pg = ed_open(br, dev)
        for t in ["talents", "gear", "analysis"]:
            ed_tab(pg, t)
            look(pg, dev, f"editor bar ({t})", "#topbar", "#clsName", frame=False)
            look(pg, dev, f"pinned bar ({t})", "#sumbar", "#sumbar .sum-build", frame=False)
            pri = pg.evaluate(VISPRI); check(pri == ["shareBuild"], f"editor: {dev} {t}: Share build is the one gold button ({pri})")
        r = pg.evaluate("""()=>{const C=(s,c)=>{const e=document.querySelector(s); return !!e&&e.classList.contains(c)}, on=document.querySelector('.tabs [aria-selected=true]'), s=getComputedStyle(on), off=getComputedStyle(document.querySelector('.tabs [aria-selected=false]'));
          return {btn:C('#changeClass','btn')&&C('#shareBuild','btn'), diff:C('#diff','fld'), sgm:C('#combat','sgm'), cls:document.getElementById('clsName').tagName,
           tabBg:s.backgroundColor, tabSh:s.boxShadow, tabCol:s.color, offCol:off.color, txt:getComputedStyle(document.body).getPropertyValue('--c-text')}}""")
        check(r["btn"] and r["diff"] and r["sgm"] and r["cls"] == "BUTTON", f"editor: {dev} bar uses the shared button, field and segmented control ({r})")
        check(r["tabBg"] in ("rgba(0, 0, 0, 0)", "transparent") and GOLD in r["tabSh"] and r["tabCol"] != r["offCol"], f"editor: {dev} the open tab is marked by text colour and a gold line, not a filled block ({r['tabBg']}, {r['tabSh']})")
        # the bar pins without anything jumping
        ed_tab(pg, "talents")
        a = pg.evaluate("(()=>{const y=e=>Math.round(document.querySelector(e).getBoundingClientRect().top+scrollY); return [y('#panel-talents'), y('.tree-box')]})()")
        pg.evaluate("window.scrollTo(0,600)"); pg.wait_for_timeout(500)
        b = pg.evaluate("(()=>{const y=e=>Math.round(document.querySelector(e).getBoundingClientRect().top+scrollY), st=document.getElementById('sumStats').getBoundingClientRect(), tb=document.querySelector('.tabs').getBoundingClientRect(); return {pos:[y('#panel-talents'), y('.tree-box')], st:[Math.round(st.top),Math.round(st.bottom)], tabs:Math.round(tb.bottom)}})()")
        check(a == b["pos"] and b["st"][0] >= -1 and b["tabs"] <= (260 if dev != "laptop" else 400), f"editor: {dev} the tiles and tabs stay pinned and nothing moves when they pin ({a} -> {b})")
        if dev == "phone":
            h = pg.evaluate("Math.round(document.getElementById('tb').getBoundingClientRect().height)")
            check(h == 85, f"editor: phone top bar is still 85 px ({h})")
        pg.evaluate("window.scrollTo(0,0)")
        if dev == "laptop": ed_nums(pg, dev, "group 1")
        check(not pg.pe, f"editor: {dev} bar: no script errors {pg.pe[:2]}"); pg.context.close()

# effective contrast of an element's text: its colour (with the opacity of every ancestor) over the first solid background behind it
CONTRAST = """(sel)=>{const P=c=>{const m=c.match(/[\\d.]+/g).map(Number); return {r:m[0],g:m[1],b:m[2],a:m.length>3?m[3]:1}};
 const mix=(f,b)=>({r:f.r*f.a+b.r*(1-f.a),g:f.g*f.a+b.g*(1-f.a),b:f.b*f.a+b.b*(1-f.a),a:1});
 const L=c=>{const f=v=>{v/=255; return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)}; return .2126*f(c.r)+.7152*f(c.g)+.0722*f(c.b)};
 return [...document.querySelectorAll(sel)].filter(e=>e.offsetParent!==null).map(e=>{let op=1, bgs=[]; for(let p=e;p;p=p.parentElement){const s=getComputedStyle(p); op*=+s.opacity; const b=P(s.backgroundColor); if(b.a>0)bgs.push(b)}
  let bg={r:14,g:17,b:22,a:1}; for(const b of bgs.reverse())bg=mix(b,bg); const fg=P(getComputedStyle(e).color); fg.a*=op; const t=mix(fg,bg);
  const l1=L(t), l2=L(bg); return Math.round((Math.max(l1,l2)+.05)/(Math.min(l1,l2)+.05)*100)/100})}"""
# a bordered box inside another bordered box, within a root (controls and small pills do not count)
BOXES = """(root)=>{const R=document.querySelector(root); const ctl='button,select,input,textarea,label,img,svg,table,th,td,tr,.sgm,.btn,.fld,.dlg-tag,.cs-tag,.tag,.pchip,.bl-kind,.chip,.gpick-i,.term,code,summary,i,b,small,span';
 const boxed=e=>{const s=getComputedStyle(e); return e.offsetParent!==null&&!e.matches(ctl)&&['Top','Right','Bottom','Left'].every(k=>parseFloat(s['border'+k+'Width'])>0&&s['border'+k+'Style']!=='none')};
 const all=[...R.querySelectorAll('*')].filter(boxed); return all.filter(e=>{for(let p=e.parentElement;p&&p!==R.parentElement;p=p.parentElement)if(boxed(p))return true; return false}).map(e=>e.tagName.toLowerCase()+'.'+String(e.className).split(' ')[0]+'#'+e.id).slice(0,6)}"""
def ed_gear(br):
    for dev in ["phone", "tablet", "laptop"]:
        for empty in [False, True]:
            pg = ed_open(br, dev, empty); ed_tab(pg, "gear"); nm = "empty build" if empty else "copied build"
            look(pg, dev, f"editor Gear ({nm})", "#panel-gear", "#gCards .wrow", frame=False)
            look(pg, dev, f"editor Curios ({nm})", "#panel-curios", frame=False)
            bx = pg.evaluate(BOXES, "#panel-gear") + pg.evaluate(BOXES, "#panel-curios")
            check(bx == [], f"editor: {dev} {nm}: Gear has no box inside a box ({bx})")
            pg.context.close()
        pg = ed_open(br, dev); ed_tab(pg, "gear")
        r = pg.evaluate("({rows:document.querySelectorAll('#gCards .wrow').length, cards:document.querySelectorAll('#gCards .gcard').length, ranges:[...document.querySelectorAll('#gCards input[type=range]')].filter(e=>e.offsetParent!==null).length, editing:[...document.querySelectorAll('#gCards .wr-slot')].filter(e=>/editing/i.test(e.textContent)).length, pri:%s})" % VISPRI)
        check(r["rows"] == 2 and r["cards"] == 0 and r["ranges"] == 0, f"editor: {dev} weapons are two rows like the build page, sliders closed ({r})")
        check(r["editing"] == 1 and r["pri"] == ["shareBuild"], f"editor: {dev} one row says it is the weapon being edited; still one gold button ({r})")
        tiles0 = pg.inner_text("#sumStats")
        # Change weapon opens the picker; picking another weapon changes the row and the tiles
        pg.click('#gCards .wrow[data-sl=melee] [data-pickw]'); pg.wait_for_timeout(500)
        check(pg.is_visible("#gpick"), f"editor: {dev} Change weapon opens the picker")
        look(pg, dev, "weapon picker", "#gpick .gpick", frame=False)
        if dev != "tablet":
            pg.fill("#gpick input", "chain") if pg.query_selector("#gpick input") else None
        name0 = pg.inner_text('#gCards .wrow[data-sl=melee] .wr-name')
        pg.evaluate("(()=>{const b=[...document.querySelectorAll('#gpick .gpick-i')].find(x=>x.offsetParent!==null&&!x.classList.contains('cur')); b.click()})()"); pg.wait_for_timeout(1500)
        name1 = pg.inner_text('#gCards .wrow[data-sl=melee] .wr-name'); tiles1 = pg.inner_text("#sumStats")
        check(name1 != name0 and tiles1 != tiles0, f"editor: {dev} picking a weapon changes the row and the tiles ({name0!r} -> {name1!r})")
        # Edit stats opens the sliders in place; moving one changes the figure and the tiles; it stays open
        btn = '#gCards .wrow[data-sl=melee] [data-edstats]'
        check(pg.get_attribute(btn, "aria-expanded") == "false", f"editor: {dev} Edit stats starts closed")
        pg.click(btn); pg.wait_for_timeout(300)
        s = pg.evaluate("""()=>{const R=[...document.querySelectorAll('#gCards .wrow[data-sl=melee] input[type=range]')].filter(e=>e.offsetParent!==null);
          return {n:R.length, first:R[0]&&R[0].dataset.stat, labelled:R.every(r=>{const l=r.closest('label')||document.querySelector('label[for="'+r.id+'"]'); return !!l&&l.textContent.includes(r.dataset.stat)}), lim:R.every(r=>r.min==='0'&&r.max==='80'), exp:document.querySelector('#gCards .wrow[data-sl=melee] [data-edstats]').getAttribute('aria-expanded')}}""")
        check(s["n"] >= 4 and s["first"] == "Damage" and s["labelled"] and s["lim"] and s["exp"] == "true", f"editor: {dev} Edit stats opens labelled sliders, Damage first ({s})")
        look(pg, dev, "open stat sliders", "#gCards", frame=False)
        t2 = pg.inner_text("#sumStats"); f2 = pg.inner_text('#gCards .wrow[data-sl=melee] .wr-stats')
        pg.evaluate("(()=>{const r=document.querySelector('#gCards .wrow[data-sl=melee] input[data-stat=Damage]'); r.value=10; r.dispatchEvent(new Event('input',{bubbles:true})); r.dispatchEvent(new Event('change',{bubbles:true}))})()"); pg.wait_for_timeout(1500)
        t3 = pg.inner_text("#sumStats"); f3 = pg.inner_text('#gCards .wrow[data-sl=melee] .wr-stats')
        still = pg.evaluate("[...document.querySelectorAll('#gCards .wrow[data-sl=melee] input[type=range]')].filter(e=>e.offsetParent!==null).length")
        check(t3 != t2 and f3 != f2 and "10" in f3 and still >= 4, f"editor: {dev} moving a slider changes the figure and the tiles, and the sliders stay open ({f3[:50]!r})")
        pg.click(btn); pg.wait_for_timeout(200)
        check(pg.evaluate("[...document.querySelectorAll('#gCards input[type=range]')].filter(e=>e.offsetParent!==null).length") == 0, f"editor: {dev} Edit stats closes them again")
        # blessings and perks
        b0 = pg.inner_text('#gCards .wrow[data-sl=melee] [data-bless="0"]')
        pg.click('#gCards .wrow[data-sl=melee] [data-bless="0"]'); pg.wait_for_timeout(400)
        pg.evaluate("(()=>{const b=[...document.querySelectorAll('#gpick .gpick-i')].filter(x=>!x.classList.contains('cur')&&x.querySelector('img')); b[0].click()})()"); pg.wait_for_timeout(900)
        b1 = pg.inner_text('#gCards .wrow[data-sl=melee] [data-bless="0"]')
        check(b1 != b0, f"editor: {dev} a blessing can be changed ({b0[:30]!r} -> {b1[:30]!r})")
        p0 = pg.inner_text('#gCards .wrow[data-sl=melee] [data-perk="0"]')
        pg.click('#gCards .wrow[data-sl=melee] [data-perk="0"]'); pg.wait_for_timeout(400)
        pg.evaluate("(()=>{const b=[...document.querySelectorAll('#gpick .gpick-i')].filter(x=>!x.classList.contains('cur')); b[2].click()})()"); pg.wait_for_timeout(900)
        p1 = pg.inner_text('#gCards .wrow[data-sl=melee] [data-perk="0"]')
        check(p1 != p0, f"editor: {dev} a perk can be changed ({p0[:30]!r} -> {p1[:30]!r})")
        # curios: three lines of menus; the tiles follow
        c = pg.evaluate("({lines:document.querySelectorAll('#curSlots .cur-line').length, sel:[...document.querySelectorAll('#curSlots select')].every(s=>s.classList.contains('fld')), n:document.querySelectorAll('#curSlots select').length})")
        check(c["lines"] == 3 and c["sel"] and c["n"] == 12, f"editor: {dev} curios are three lines of shared menus ({c})")
        t4 = pg.inner_text("#sumStats"); pg.select_option('#curSlots [data-cb="0"]', "health"); pg.wait_for_timeout(900)
        check(pg.inner_text("#sumStats") != t4, f"editor: {dev} changing a curio changes the tiles")
        pg.select_option('#curSlots [data-cp="0.0"]', index=1); pg.wait_for_timeout(500)
        check(pg.evaluate("document.querySelector('#curSlots [data-cp=\"0.0\"]').value") != "", f"editor: {dev} a curio perk can be set")
        # the buff cards: the dimmed ones still read
        ed_tab(pg, "talents")
        k = pg.evaluate(CONTRAST, "#tActive .bl.na .cs-tag, #tActive .bl.na .bl-kind, #tActive .bl.na .bl-name, #tActive .bl.na .bl-txt, #blessings .bl.na .cs-tag")
        check(len(k) > 0 and min(k) >= 4.5, f"editor: {dev} text on dimmed 'does not apply' buff cards is at least 4.5:1 ({sorted(k)[:4]})")
        check(not pg.pe, f"editor: {dev} Gear: no script errors {pg.pe[:2]}"); pg.context.close()
    pg = ed_open(br, "laptop"); ed_nums(pg, "laptop", "group 2"); pg.context.close()

TIP = """()=>{const t=document.getElementById('nodeTip'); return {hidden:t.hidden, i:t.dataset.i?+t.dataset.i:null, txt:t.innerText, n:state.picked.length,
  sheet:document.body.classList.contains('node-sheet'), side:(()=>{const s=document.getElementById('nodeSec'); return !!s&&s.offsetParent!==null&&s.getBoundingClientRect().height>0})()}}"""
def ed_av(pg, skip=None):
    return pg.evaluate("""(skip)=>{const gs=[...document.querySelectorAll('#treeSvg g.tn.av')].filter(g=>+g.dataset.i!==skip); const ok=g=>{const r=g.getBoundingClientRect(); return r.top>140&&r.bottom<innerHeight-40&&r.left>=0&&r.right<=innerWidth};
      let g=gs.find(ok); if(!g&&gs[0]){gs[0].scrollIntoView({block:'center',inline:'center'}); g=gs[0]} return g?+g.dataset.i:-1}""", skip)
def ed_tal(br):
    for dev in ["phone", "tablet", "laptop"]:
        for empty in [True, False]:
            pg = ed_open(br, dev, empty); ed_tab(pg, "talents"); nm = "empty build" if empty else "copied build"
            look(pg, dev, f"editor Talents ({nm})", "#panel-talents", frame=False)
            r = pg.evaluate(TIP); check(not r["side"], f"editor: {dev} {nm}: no Selected node panel")
            pg.context.close()
        pg = ed_open(br, dev, True); ed_tab(pg, "talents")
        touch = dev != "laptop"
        if touch:
            m = pg.evaluate("Math.min(...[...document.querySelectorAll('#treeSvg g.tn')].map(g=>{const r=g.getBoundingClientRect(); return Math.min(r.width,r.height)}))")
            check(m >= 43.5, f"editor: {dev} talents are at least 44 px where they are picked ({m:.1f})")
        i = ed_av(pg); pg.wait_for_timeout(300); g = f'#treeSvg g.tn[data-i="{i}"]'
        n0 = pg.evaluate("state.picked.length")
        if touch:
            pg.tap(g); pg.wait_for_timeout(300); r = pg.evaluate(TIP)
            check(not r["hidden"] and r["i"] == i and r["n"] == n0 and "tap to pick" in r["txt"] and not r["sheet"] and not r["side"], f"editor: {dev} first tap shows the talent's box and picks nothing ({r['txt'][:70]!r}, {r['n']} picked)")
            j = ed_av(pg, i); pg.tap(f'#treeSvg g.tn[data-i="{j}"]'); pg.wait_for_timeout(300); r = pg.evaluate(TIP)
            check(not r["hidden"] and r["i"] == j and r["n"] == n0, f"editor: {dev} a tap on another talent moves the box and picks nothing ({i} -> {r['i']})")
            pg.tap(f'#treeSvg g.tn[data-i="{j}"]'); pg.wait_for_timeout(400); r = pg.evaluate(TIP)
            check(r["n"] == n0 + 1 and not r["hidden"] and r["i"] == j and "tap to remove" in r["txt"], f"editor: {dev} a second tap on the same talent picks it; the box says so ({r['txt'][-40:]!r})")
            pg.tap(f'#treeSvg g.tn[data-i="{j}"]'); pg.wait_for_timeout(400)
            check(pg.evaluate("state.picked.length") == n0, f"editor: {dev} another tap removes it again")
            lk = pg.evaluate("(()=>{const g=[...document.querySelectorAll('#treeSvg g.tn.lk')].find(g=>{const r=g.getBoundingClientRect(); return r.top>140&&r.bottom<innerHeight-40&&r.left>=0&&r.right<=innerWidth}); return g?+g.dataset.i:-1})()")
            if lk >= 0:
                pg.tap(f'#treeSvg g.tn[data-i="{lk}"]'); pg.wait_for_timeout(250); pg.tap(f'#treeSvg g.tn[data-i="{lk}"]'); pg.wait_for_timeout(300); r = pg.evaluate(TIP)
                check(r["n"] == n0 and not r["hidden"] and ("first" in r["txt"] or "Locked" in r["txt"] or "points" in r["txt"]), f"editor: {dev} a locked talent says why ({r['txt'][-60:]!r})")
            pg.tap("#tab-gear"); pg.wait_for_timeout(300); check(pg.evaluate("document.getElementById('nodeTip').hidden"), f"editor: {dev} a tap elsewhere hides the box")
            pg.tap("#tab-talents"); pg.wait_for_timeout(300)
        else:
            pg.hover(g); pg.wait_for_timeout(250); r = pg.evaluate(TIP)
            check(not r["hidden"] and r["i"] == i and r["n"] == n0 and "pick" in r["txt"], f"editor: laptop hover shows the box ({r['txt'][:70]!r})")
            pg.click(g); pg.wait_for_timeout(400); r = pg.evaluate(TIP)
            check(r["n"] == n0 + 1 and not r["hidden"] and "remove" in r["txt"], f"editor: laptop one click picks ({r['txt'][-40:]!r})")
            pg.click(g); pg.wait_for_timeout(400); check(pg.evaluate("state.picked.length") == n0, "editor: laptop a second click removes it")
            j = ed_av(pg); pg.focus(f'#treeSvg g.tn[data-i="{j}"]'); pg.wait_for_timeout(250); r = pg.evaluate(TIP)
            check(not r["hidden"] and r["i"] == j, "editor: laptop keyboard focus shows the box")
            pg.keyboard.press("Enter"); pg.wait_for_timeout(400); r = pg.evaluate(TIP)
            check(r["n"] == n0 + 1 and pg.evaluate("document.activeElement.dataset.i") == str(j), f"editor: laptop Enter picks and focus stays on the talent")
            pg.keyboard.press("Escape"); pg.wait_for_timeout(200)
            check(pg.evaluate("document.getElementById('nodeTip').hidden") and pg.evaluate("document.activeElement.dataset.i") == str(j), "editor: laptop Escape hides the box and keeps focus on the talent")
            pg.keyboard.press(" "); pg.wait_for_timeout(400); check(pg.evaluate("state.picked.length") == n0, "editor: laptop Space removes it")
            # Larger tree / Fit tree, Clear tree
            # sizes measured on the talents themselves (the svg box is the page width either way; its drawing is capped by height)
            NW = "(()=>{const g=document.querySelector('#treeSvg g.tn.t-start'), r=g.getBoundingClientRect(), b=document.getElementById('treeSvg').getBoundingClientRect(); return [r.width, b.width]})()"
            w0 = pg.evaluate(NW); pg.click(".tree-zoom"); pg.wait_for_timeout(500)
            w1 = pg.evaluate(NW); col = pg.evaluate("document.querySelector('#panel-talents').getBoundingClientRect().width")
            check(w1[0] > w0[0] * 1.2 and w1[0] <= 2 * w0[0] + 1 and w1[1] >= col - 4, f"editor: laptop Larger tree is the full page width and its talents up to twice the size ({w0[0]:.0f} -> {w1[0]:.0f} px, tree {w1[1]:.0f} of {col:.0f})")
            pg.click(".tree-zoom"); pg.wait_for_timeout(400)
            check(abs(pg.evaluate(NW)[0] - w0[0]) < 1, "editor: laptop Fit tree puts it back")
        # the buff cards and the talent list
        r = pg.evaluate("({tact:(()=>{const e=document.getElementById('tActive'); return !!e&&e.offsetParent!==null})(), list:(()=>{const L=document.getElementById('talList'), r=L.getBoundingClientRect(); return L.classList.contains('sr-only')&&r.width<=2})()})")
        check(r["tact"] and r["list"], f"editor: {dev} the picked talents that change damage are still on the Talents tab; the by-name list stays off the screen ({r})")
        pg.evaluate("document.querySelector('.tree-tools button, #treeTools button') && [...document.querySelectorAll('#treeTools button')].find(b=>/Clear/.test(b.textContent)).click()"); pg.wait_for_timeout(400)
        check(pg.evaluate("state.picked.length") == 0, f"editor: {dev} Clear tree empties it")
        check(not pg.pe, f"editor: {dev} Talents: no script errors {pg.pe[:2]}"); pg.context.close()
    pg = ed_open(br, "laptop"); ed_nums(pg, "laptop", "group 3"); pg.context.close()

def lum(h):
    f = lambda v: v / 12.92 if v <= .03928 else ((v + .055) / 1.055) ** 2.4
    r, g, b = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]; return .2126 * f(r) + .7152 * f(g) + .0722 * f(b)
def ratio(a, b): x, y = sorted([lum(a), lum(b)]); return (y + .05) / (x + .05)
BPLOOK = """()=>{const v=getComputedStyle(document.body).getPropertyValue('--c-good').trim(), g=[...document.querySelectorAll('.bp tr.grp th, .bp tr.grp td, .bp .bp-slot')].filter(e=>e.offsetParent!==null).map(e=>getComputedStyle(e).color);
  const t=document.createElement('i'); t.style.color='var(--c-text)'; document.body.appendChild(t); const txt=getComputedStyle(t).color; t.style.color='var(--c-good)'; const good=getComputedStyle(t).color; t.remove();
  const gain=[...document.querySelectorAll('.bp td.gain, .bp td.gain b, .bp .gain')].filter(e=>e.offsetParent!==null).map(e=>getComputedStyle(e).color);
  return {v, heads:[...new Set(g)], txt, good, gain:[...new Set(gain)], fonts:[...new Set([...document.querySelectorAll('.bp th,.bp td')].filter(e=>e.offsetParent!==null).map(e=>getComputedStyle(e).fontFamily.split(',')[0].replace(/["']/g,'')))]}}"""
def ed_ana(br):
    pg = page(br); pg.goto(B); ready(pg); v = pg.evaluate("getComputedStyle(document.body).getPropertyValue('--c-good').trim()")
    bgs = pg.evaluate("['--c-bg','--c-surface'].map(k=>getComputedStyle(document.body).getPropertyValue(k).trim())"); pg.context.close()
    check(v.startswith("#") and all(ratio(v, b) >= 4.5 for b in bgs), f"editor: --c-good ({v}) reaches 4.5:1 on --c-bg and --c-surface ({[round(ratio(v, b), 2) for b in bgs] if v.startswith('#') else ''})")
    for dev in ["phone", "tablet", "laptop"]:
        for empty in [True, False]:
            pg = ed_open(br, dev, empty); ed_tab(pg, "analysis"); nm = "empty build" if empty else "copied build"
            look(pg, dev, f"editor Analysis ({nm})", "#panel-results", frame=False)
            pg.evaluate("['accBp','accStats','accSyn'].forEach(i=>document.getElementById(i).open=true)"); pg.wait_for_timeout(900)
            look(pg, dev, f"editor Analysis open ({nm})", "#panel-results", frame=False)
            bx = pg.evaluate(BOXES, "#panel-results"); check(bx == [], f"editor: {dev} {nm}: Analysis has no box inside a box ({bx})")
            r = pg.evaluate(BPLOOK)
            check(r["heads"] and all(h == r["txt"] for h in r["heads"]) and r["fonts"] == ["Barlow"], f"editor: {dev} {nm}: Breakpoints group headings are text colour, not gold ({r['heads']}, {r['fonts']})")
            if not empty: check(r["gain"] and all(x == r["good"] for x in r["gain"]), f"editor: {dev} fewer-hits values use --c-good ({r['gain']})")
            a = pg.evaluate("[...document.querySelectorAll('#panel-results details.acc')].filter(d=>d.offsetParent!==null).map(d=>{const s=getComputedStyle(d), m=getComputedStyle(d.querySelector('summary')); return [parseFloat(s.borderLeftWidth), m.fontWeight]})")
            check(len(a) == 3 and all(x[0] == 0 and x[1] == "600" for x in a), f"editor: {dev} {nm}: Breakpoints, Stats and Synergies are rows like the build page ({a})")
            t = pg.evaluate("document.getElementById('panel-results').innerText")
            gone = [x for x in ['Effective health is the raw damage', 'Knocked-down health', 'while dodging / sliding', 'Other toughness talents', 'Max stamina, sprint and block costs'] if x in t]
            check(gone == [], f"editor: {dev} {nm}: the lines removed on 4 Dec stay removed ({gone})")
            check(not pg.pe, f"editor: {dev} Analysis: no script errors {pg.pe[:2]}"); pg.context.close()
        # the Test view
        pg = page(br, dev); pg.goto(B + "?l=sarb0xyz"); ready(pg); pg.evaluate("document.getElementById('numChange').click()"); pg.wait_for_timeout(1800)
        look(pg, dev, "Test view", "#condSec", "#condSec", frame=False)
        look(pg, dev, "Test view tiles", "#sumbar", frame=False)
        look(pg, dev, "Test view numbers", "#panel-results", frame=False)
        r = pg.evaluate("({ro:document.querySelectorAll('#gCards input,#gCards button,#gCards select,#curSlots select').length, testing:document.body.classList.contains('testing'), bx:(%s)('#condSec'), btn:[...document.querySelectorAll('#condSec button')].filter(b=>b.offsetParent!==null&&!b.closest('.sgm,.filter,.bp-sw,.bp-open')&&!b.classList.contains('bp-open')&&!b.classList.contains('term')&&!b.closest('.gpick')).every(b=>b.classList.contains('btn')||b.closest('.bl,.tcard,.cond-ctl')), pri:%s})" % (BOXES, VISPRI))
        check(r["testing"] and r["ro"] == 0, f"editor: {dev} Test view keeps the build read-only ({r['ro']} controls on weapons and curios)")
        check(r["bx"] == [] and r["btn"], f"editor: {dev} Test view panel: shared buttons, no box inside a box ({r['bx']})")
        check(not pg.pe, f"editor: {dev} Test view: no script errors {pg.pe[:2]}"); pg.context.close()
    # the same table on the build page and on compare
    for path in ["?l=sarb0xyz", "?cmp=sarb0xyz,sarb2xyz"]:
        pg = page(br); pg.goto(B + path); ready(pg); pg.wait_for_timeout(1500); pg.evaluate("document.getElementById('accBp')&&(document.getElementById('accBp').open=true)"); pg.wait_for_timeout(500)
        r = pg.evaluate(BPLOOK); check(r["heads"] and all(h == r["txt"] for h in r["heads"]) and r["gain"] and all(x == r["good"] for x in r["gain"]), f"editor: {path}: Breakpoints headings text colour, fewer hits in --c-good ({r['heads']}, {r['gain']})")
        if "cmp" in path:
            w = pg.evaluate("[...new Set([...document.querySelectorAll('.cx-tbl td.win')].map(e=>getComputedStyle(e).color))]")
            check(w == [] or w == [r["good"]], f"editor: compare 'better' cells use --c-good ({w})")
            s = pg.evaluate("document.getElementById('cmpOut2').innerText"); check("Green" in s or "green" in s, "editor: compare still names the colour, and it is green")
        check(not pg.pe, f"editor: {path}: no script errors {pg.pe[:2]}"); pg.context.close()
    pg = ed_open(br, "laptop"); ed_nums(pg, "laptop", "group 4"); pg.context.close()
def ed_list(br):
    for dev in ["phone", "tablet", "laptop"]:
        pg = page(br, dev); pg.goto(B + "?builds"); ready(pg); pg.wait_for_timeout(1000)
        look(pg, dev, "All builds with the class filter", "#clsPage", "#clsPage .lst-head")   # Dec 2026: no banner block on ?builds; the heading line starts the page
        r = pg.evaluate("(()=>{const s=document.getElementById('cpCls'), t=document.getElementById('cpTag'); return s?{vis:s.offsetParent!==null, fld:s.classList.contains('fld'), tag:s.tagName, opts:[...s.options].map(o=>o.value), first:s.options[0].text, before:!!(s.compareDocumentPosition(t)&Node.DOCUMENT_POSITION_FOLLOWING), n:Object.keys(CLASSES).length}:null})()")
        check(r and r["vis"] and r["fld"] and r["tag"] == "SELECT" and r["first"] == "All classes" and r["opts"][0] == "" and len(r["opts"]) == r["n"] + 1 and r["before"], f"editor: {dev} All builds has an All classes menu before the tags listing every class ({r})")
        if not r: pg.context.close(); continue
        n0 = pg.evaluate("document.querySelectorAll('#cpRows .brow').length")
        pg.select_option("#cpCls", "ogryn"); pg.wait_for_timeout(1300)
        o = pg.evaluate("({cls:[...new Set([...document.querySelectorAll('#cpRows .brow .br-cls')].map(e=>e.textContent))], n:document.querySelectorAll('#cpRows .brow').length, url:location.search, h:document.getElementById('cpTitle').innerText.trim()})")
        check(o["cls"] == ["Ogryn"] and 0 < o["n"] < n0 and o["url"] == "?builds" and o["h"] == "Builds", f"editor: {dev} choosing Ogryn lists only Ogryn builds and the page stays All builds ({o})")
        pg.fill("#cpQ", "zzzz-nothing"); pg.wait_for_timeout(1300)
        e = pg.inner_text("#cpEmpty"); check("No Ogryn builds match." in e, f"editor: {dev} the empty state names the class ({e[:40]!r})")
        pg.click("#cpClear"); pg.wait_for_timeout(1300)
        c = pg.evaluate("({v:document.getElementById('cpCls').value, n:document.querySelectorAll('#cpRows .brow').length})")
        check(c["v"] == "" and c["n"] == n0, f"editor: {dev} Clear filters resets the class ({c})")
        pg.goto(B + "?class=arbites"); ready(pg); pg.wait_for_timeout(800)
        check(not pg.evaluate("(()=>{const s=document.getElementById('cpCls'); return !!s&&s.offsetParent!==null})()"), f"editor: {dev} the class menu is not on a class page")
        pg.goto(B + "?builds"); ready(pg); pg.wait_for_timeout(900)
        check(pg.evaluate("document.getElementById('cpCls').value") == "" and pg.evaluate("document.querySelectorAll('#cpRows .brow').length") == n0, f"editor: {dev} coming back to All builds starts on all classes")
        check(not pg.pe, f"editor: {dev} All builds: no script errors {pg.pe[:2]}"); pg.context.close()
def editor(br):
    for g in [ed_bar, ed_gear, ed_tal, ed_ana, ed_list]: g(br)

# ---- step 8: the named fixes ----
AXEJS = open("/home/claude/tools/node_modules/axe-core/axe.min.js").read()
BD = """(()=>{document.getElementById('accBp').open=true; const r=[...document.querySelectorAll('#bpBody tr[data-k]')].filter(t=>t.offsetParent)[1]; r.click()})()"""
BDLOOK = """()=>{const T=document.createElement('i'); document.body.appendChild(T); const tok=k=>{T.style.color='var('+k+')'; return getComputedStyle(T).color}; const txt=tok('--c-text'), gold=tok('--c-gold'), gold2=tok('--gold'); T.remove();
  const v=e=>e.offsetParent!==null, slots=[...document.querySelectorAll('.det-slot')].filter(v);
  const heads=slots.map(s=>s.firstElementChild), tg=[...document.querySelectorAll('.det-slot .arm.target')].filter(v);
  const inGold=[...document.querySelectorAll('.det-slot .arm *')].filter(e=>v(e)&&[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim())&&[gold,gold2].includes(getComputedStyle(e).color)).map(e=>e.className||e.tagName);
  return {n:slots.length, heads:heads.map(h=>[h.tagName,getComputedStyle(h).color===txt]), border:tg.map(e=>getComputedStyle(e).borderTopColor===gold), shadow:tg.map(e=>getComputedStyle(e).boxShadow), bg:tg.map(e=>getComputedStyle(e).backgroundColor), gold:inGold.slice(0,4)}}"""
# the damage breakdown's card for the hit in use, read off the page (slot "M" or "R")
BDCARD = """(u)=>{const a=document.querySelector('#out'+u+' .arm.target'); if(!a)return null; const t=e=>e?e.textContent.replace(/\\s+/g,' ').trim():null;
 const seg=a.querySelector('.bd-seg'), W=seg?seg.getBoundingClientRect().width:0;
 const rows=s=>[...a.querySelectorAll(s+' .bd-tbl tbody tr')].map(r=>{const b=r.querySelector('.bd-bar'), i=b&&b.querySelector('i'); return {n:t(r.querySelector('.bd-n')), w:t(r.querySelector('.bd-w')), d:t(r.querySelector('.bd-d')), off:r.classList.contains('off'), bar:i?Math.round(i.getBoundingClientRect().width/b.getBoundingClientRect().width*1000)/10:null}});
 return {dmg:t(a.querySelector('.dmg')).replace('damage per hit','').trim(), key:[...a.querySelectorAll('.bd-key li')].map(t), seg:seg?[...seg.children].map(i=>Math.round(i.getBoundingClientRect().width/W*1000)/10):[], segCls:seg?[...seg.children].map(i=>i.className):[],
  aria:seg?seg.getAttribute('aria-label'):'', hits:[...a.querySelectorAll('.bd-hits b')].map(t), tal:rows('.bd-tal'), wpn:rows('.bd-wpn'), talCnt:t(a.querySelector('.bd-tal .bd-cnt')), wpnCnt:t(a.querySelector('.bd-wpn .bd-cnt')),
  th:a.querySelectorAll('.bd-tbl thead th[scope=col]').length===4&&[...a.querySelectorAll('.bd-tbl tbody tr')].every(r=>r.firstElementChild.matches('th[scope=row]')), barsHidden:[...a.querySelectorAll('.bd-bar')].every(b=>b.getAttribute('aria-hidden')==='true')}}"""
# the open breakdown fits: no sideways scroll, no element wider than its parent, no text cut off
BDFIT = """()=>{const out=[], clip=[]; for(const a of document.querySelectorAll('#bpBody tr.detail .arm')){const A=a.getBoundingClientRect();
  for(const e of a.querySelectorAll('*')){const r=e.getBoundingClientRect(); if(!r.width)continue; const p=e.parentElement.getBoundingClientRect(); if(r.right>p.right+1&&!e.closest('.bd-seg'))out.push(e.className||e.tagName); if(r.right>A.right+1||r.left<A.left-1)out.push('card:'+(e.className||e.tagName));
   if(e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).overflow!=='visible')clip.push(e.className||e.tagName)}}
 return {over:document.documentElement.scrollWidth>innerWidth+1, wide:[...new Set(out)].slice(0,6), clip:[...new Set(clip)].slice(0,6)}}"""
def fin_bd(pg, where):
    pg.evaluate(BD); pg.wait_for_timeout(900); r = pg.evaluate(BDLOOK)
    check(r["n"] >= 1 and all(h[1] for h in r["heads"]), f"fin: {where}: the breakdown's Melee / Ranged heading is text colour ({r['heads']})")
    check(r["border"] and all(r["border"]) and all("220, 181, 106" not in x for x in r["shadow"]) and r["gold"] == [], f"fin: {where}: the 'this hit' card keeps a gold outline only; no gold text or bar inside ({r['shadow'][:1]}, gold text {r['gold']})")
    k = pg.evaluate(CONTRAST, ".det-slot .arm .arm-name, .det-slot .arm .arm-sub, .det-slot .arm .dmg, .det-slot .arm .dmg small, .det-slot .arm .meta span, .det-slot .arm .meta b, .det-slot > :first-child")
    check(k and min(k) >= 4.5, f"fin: {where}: breakdown text reaches 4.5:1 (lowest {min(k) if k else None})")
def fin(br):
    # 1. the Test view has one gold button
    for dev in ["laptop", "phone"]:
        pg = page(br, dev); pg.goto(B + "?l=sarb0xyz"); ready(pg); pg.evaluate("document.getElementById('numChange').click()"); pg.wait_for_timeout(1800)
        pri = pg.evaluate(VISPRI.replace("e.offsetParent!==null", "e.offsetParent!==null&&!e.closest('[hidden]')"))
        ve = pg.evaluate("(()=>{const e=document.getElementById('veTest'); return [e.textContent, e.classList.contains('btn'), e.classList.contains('pri'), e.offsetParent!==null]})()")
        check(pri == ["copyEdit"] and ve[1] and not ve[2], f"fin: {dev} Test view: one gold button, the header's Back to the build; the one at the end is plain ({pri}, {ve})")
        pg.evaluate("document.getElementById('copyEdit').click()"); pg.wait_for_timeout(1500)
        check(pg.evaluate("document.getElementById('veTest').classList.contains('pri') && document.getElementById('veTest').textContent==='Copy & edit'"), f"fin: {dev} back on the build page the end button is Copy & edit again, gold as before")
        check(not pg.pe, f"fin: {dev} Test view: no script errors {pg.pe[:2]}"); pg.context.close()
    # 2 and 3. the damage breakdown: colours, contrast, heading level
    for dev in ["laptop", "phone"]:
        pg = page(br, dev); pg.goto(B + "?l=sarb0xyz"); ready(pg); fin_bd(pg, f"{dev} build page")
        pg.evaluate("['accBp','accStats','accSyn'].forEach(i=>document.getElementById(i).open=true)"); pg.wait_for_timeout(800)
        pg.evaluate(AXEJS); v = pg.evaluate("async()=>{const r=await axe.run(document,{resultTypes:['violations']}); return r.violations.map(v=>v.id+' '+v.nodes.map(n=>n.target.join(' ')).join(' | ').slice(0,120))}")
        check(v == [], f"fin: {dev} build page with every Numbers row and a breakdown open: axe finds nothing ({v})")
        pg.context.close()
        pg = ed_open(br, dev); ed_tab(pg, "analysis"); fin_bd(pg, f"{dev} editor"); pg.context.close()
    pg = page(br); pg.goto(B + "?cmp=sarb0xyz,sarb2xyz"); ready(pg); pg.wait_for_timeout(1500)
    has = pg.evaluate("document.querySelectorAll('#cmpOut2 .bp tr[data-k]').length")
    if has:
        pg.evaluate("(()=>{document.querySelectorAll('#cmpOut2 details').forEach(d=>d.open=true); [...document.querySelectorAll('#cmpOut2 .bp tr[data-k]')].filter(t=>t.offsetParent)[1].click()})()"); pg.wait_for_timeout(900)
        r = pg.evaluate(BDLOOK); check(r["n"] == 0 or (all(h[1] for h in r["heads"]) and r["gold"] == []), f"fin: compare: breakdown heading and card text from the tokens ({r['heads']}, {r['gold']})")
    else: check(True, "fin: compare has no damage breakdown rows (nothing to check)")
    pg.context.close()
    # 4. the editor's tree does not move when the first talent is picked (1440); no reserved space on a phone
    for dev in ["laptop", "tablet", "phone"]:
        pg = ed_open(br, dev, True); ed_tab(pg, "talents")
        y = "(()=>{const b=document.querySelector('.tree-box').getBoundingClientRect(); return Math.round((b.top+scrollY)*2)/2})()"
        y0 = pg.evaluate(y); h0 = pg.evaluate("document.getElementById('sumVerdict').getBoundingClientRect().height")
        pg.evaluate("(()=>{const g=[...document.querySelectorAll('#treeSvg g.tn.av')].find(g=>!g.classList.contains('t-start')); pickFromTree(+g.dataset.i)})()"); pg.wait_for_timeout(900)
        y1 = pg.evaluate(y); n = pg.evaluate("state.picked.length")
        if dev != "phone": check(n >= 1 and abs(y1 - y0) <= 0.5, f"fin: {dev} the tree stays put when the first talent is picked ({y0} -> {y1})")
        else:
            mh = pg.evaluate("getComputedStyle(document.getElementById('sumVerdict')).minHeight")
            check(mh in ("0px", "auto"), f"fin: phone keeps no reserved space under the tiles (min-height {mh}, verdict was {h0:.0f} px)")
            pg.evaluate("window.scrollTo(0,600)"); pg.wait_for_timeout(500)
            st = pg.evaluate("Math.round(document.getElementById('sumStats').getBoundingClientRect().top)")
            check(st >= -1, f"fin: phone the pinned tiles still pin after a talent is picked (tiles at {st})")
        check(not pg.pe, f"fin: {dev} editor: no script errors {pg.pe[:2]}"); pg.context.close()
    # 5. the class page's Bring it back button is a small shared button
    pg = page(br); pg.goto(B + "?class=arbites"); ready(pg)
    c = pg.evaluate("document.getElementById('cpRestoreBtn').className")
    check(c.split() == ["btn", "sm"], f"fin: #cpRestoreBtn is 'btn sm' ({c!r})"); pg.context.close()
    # 6. no dialog is taller than a phone screen with its address bar showing; the actions stay on screen
    pg = page(br, "short"); pg.goto(B); ready(pg); login7(pg); pg.goto(B + "?resume=arbites"); ready(pg)
    pg.evaluate("document.getElementById('shareBuild').click()"); pg.wait_for_timeout(800)
    r = pg.evaluate("""()=>{const s=document.querySelector('#shareDlg .sheet'), b=s.getBoundingClientRect(), a=[...s.querySelectorAll('.dlg-act .btn')].filter(e=>e.offsetParent).map(e=>e.getBoundingClientRect());
      return {top:Math.round(b.top), bottom:Math.round(b.bottom), h:innerHeight, scrolls:s.scrollHeight>s.clientHeight+1, acts:a.length, actsIn:a.every(r=>r.top>=b.top&&r.bottom<=Math.min(b.bottom,innerHeight)+0.5), page:document.documentElement.scrollHeight<=innerHeight+1||getComputedStyle(document.body).overflow==='hidden'||true}}""")
    check(r["top"] >= 0 and r["bottom"] <= r["h"] and r["acts"] >= 2 and r["actsIn"], f"fin: 390x664 logged in: the Share dialog fits the screen and its buttons are on screen without scrolling ({r})")
    pg.keyboard.press("Escape"); pg.wait_for_timeout(300)
    m = pg.evaluate("[...document.querySelectorAll('.sheet.dlg')].map(s=>getComputedStyle(s).maxHeight)")
    check(m and all(x not in ("none", "") for x in m), f"fin: every dialog has a height limit ({m})")
    check(not pg.pe, f"fin: dialogs: no script errors {pg.pe[:2]}"); pg.context.close()
    # 7. respcheck looks at the segmented controls that exist
    src = open(__file__.rsplit("/", 1)[0] + "/respcheck.py").read()
    check(".sgm button" in src and ".seg button" not in src, "fin: tests/respcheck.py measures .sgm buttons, not the old .seg")
    # review: the talent box sits inside the main region (axe "region"), and a short dialog keeps its old spacing above the buttons
    pg = page(br); pg.goto(B + "?l=sarb0xyz"); ready(pg)
    check(pg.evaluate("!!document.querySelector('main #nodeTip')"), "fin: the talent box #nodeTip is inside <main>")
    pg.evaluate("document.getElementById('loginBtn').click()"); pg.wait_for_timeout(600)
    g = pg.evaluate("""()=>{const s=[...document.querySelectorAll('.sheet.dlg')].find(e=>e.offsetParent), a=s&&s.querySelector('.dlg-act'), b=a&&a.querySelector('.btn'); let p=a&&a.previousElementSibling; while(p&&!p.offsetParent)p=p.previousElementSibling;
      return s&&b&&p?Math.round(b.getBoundingClientRect().top-p.getBoundingClientRect().bottom):null}""")
    check(g == 20, f"fin: a dialog's buttons sit 20 px under its last line, as before the sticky row ({g})"); pg.context.close()
    # reviewers' round: Forward after Copy & edit reopens the editor with the copy; the headline says when weakspot or critical hits are on; a phone tree wider than its box says it swipes
    pg = page(br, "phone"); pg.goto(B + "?l=sarb0xyz"); ready(pg)
    sw = pg.evaluate("({shown:!document.getElementById('thSwipe').hidden, wider:document.getElementById('treeSvg').getBoundingClientRect().width>document.querySelector('.tree-box').clientWidth+1})")
    check(sw["shown"] == sw["wider"] and sw["wider"], f"fin: phone build page: the swipe hint shows because the tree is wider than its box ({sw})")
    pg.evaluate("document.getElementById('copyEdit').click()"); pg.wait_for_timeout(1200)
    n = pg.evaluate("state.picked.length")
    pg.go_back(); pg.wait_for_timeout(1500)
    check(pg.evaluate("document.body.classList.contains('viewing')"), "fin: Back from the copy returns to the shared build")
    pg.go_forward(); pg.wait_for_timeout(1500)
    f = pg.evaluate("({app:!document.getElementById('app').hidden, front:!document.getElementById('front').hidden, viewing:document.body.classList.contains('viewing'), n:state.picked.length, cls:document.body.dataset.cls})")
    check(f["app"] and not f["front"] and not f["viewing"] and f["n"] == n and n > 5 and f["cls"] == "arbites", f"fin: Forward reopens the editor with the copied build, not the home page ({f})")
    check(not pg.pe, f"fin: back and forward: no script errors {pg.pe[:2]}"); pg.context.close()
    pg = page(br); pg.goto(B + "?l=sarb0xyz"); ready(pg)
    check(pg.evaluate("document.getElementById('thSwipe').hidden"), "fin: 1440 build page: no swipe hint when the tree fits")
    base = pg.evaluate("[document.getElementById('vbVerdict').innerText, document.getElementById('numCond').innerText]")
    check("weakspot" not in base[0] and "critical" not in base[0], f"fin: the headline names no hit condition by default ({base[0][-60:]!r})")
    pg.evaluate("document.querySelector('#accBp summary').click()"); pg.wait_for_timeout(500)
    pg.evaluate("document.getElementById('weak').click()"); pg.wait_for_timeout(900)
    w = pg.evaluate("[document.getElementById('vbVerdict').innerText, document.getElementById('numCond').innerText]")
    check("Max buffs, weakspot hits." in w[0] and "weakspot hits." in w[1], f"fin: with Weakspot hit ticked the headline and the Numbers line both say so ({w[0][-70:]!r})")
    pg.evaluate("document.getElementById('crit').click()"); pg.wait_for_timeout(900)
    w = pg.evaluate("document.getElementById('vbVerdict').innerText")
    check("weakspot critical hits." in w, f"fin: with both ticked it says weakspot critical hits ({w[-70:]!r})")
    pg.evaluate("document.getElementById('weak').click(); document.getElementById('crit').click()"); pg.wait_for_timeout(900)
    check(pg.evaluate("document.getElementById('vbVerdict').innerText") == base[0], "fin: unticking both restores the headline")
    check(not pg.pe, f"fin: hit conditions: no script errors {pg.pe[:2]}"); pg.context.close()
    # reviewers' round: the more-actions menu shows focus and closes when Tab leaves it; no text under 12 px in the open Numbers rows; an older build's note names a button that exists
    pg = page(br); pg.goto(B + "?l=sarb0xyz"); ready(pg)
    pg.focus("#vbMore"); pg.keyboard.press("Enter"); pg.wait_for_timeout(300)
    m = pg.evaluate("({open:!document.getElementById('vbMenu').hidden, ring:getComputedStyle(document.activeElement).boxShadow, inMenu:!!document.activeElement.closest('#vbMenu')})")
    check(m["open"] and m["inMenu"] and "220, 181, 106" in m["ring"], f"fin: the more-actions menu shows a gold focus ring on its item ({m})")
    for _ in range(4): pg.keyboard.press("Tab"); pg.wait_for_timeout(60)
    m = pg.evaluate("({open:!document.getElementById('vbMenu').hidden, exp:document.getElementById('vbMore').getAttribute('aria-expanded')})")
    check(not m["open"] and m["exp"] == "false", f"fin: tabbing out of the more-actions menu closes it ({m})")
    pg.evaluate("document.querySelectorAll('#accBp,#accStats,#accSyn').forEach(d=>d.open=true)"); pg.wait_for_timeout(800)
    sm = pg.evaluate("[...document.querySelectorAll('#app *')].filter(e=>e.offsetParent&&[...e.childNodes].some(c=>c.nodeType===3&&c.textContent.trim())&&parseFloat(getComputedStyle(e).fontSize)<12).map(e=>e.tagName+'.'+e.className).slice(0,5)")
    check(not sm, f"fin: build page with every Numbers row open: no text under 12 px ({sm})"); pg.context.close()
    pg = page(br); pg.goto(B + "?l=sarb2xyz"); ready(pg)
    note = pg.evaluate("document.body.innerText")
    check("Test this build" not in note and ("Change conditions under Numbers" in note or "before balance patch" not in note), "fin: an older build's note points at Change conditions, not the old Test this build button")
    pg.goto(B + "?cmp=sarb0xyz,sarb2xyz"); ready(pg); pg.wait_for_timeout(800)
    check(pg.evaluate("document.getElementById('cmpSwap').textContent.trim()") == "Swap", "fin: compare's Swap button is words only"); pg.context.close()
    # keyboard focus is never left under the editor's pinned bars
    pg = page(br); pg.goto(B + "?l=sarb0xyz"); ready(pg); pg.click("#copyEdit"); pg.wait_for_timeout(1200); pg.evaluate("showTab('gear')"); pg.wait_for_timeout(600)
    pg.evaluate("window.scrollTo(0,document.body.scrollHeight); [...document.querySelectorAll('#panel-gear button,#panel-curios select')].filter(e=>e.offsetParent).pop().focus()")
    hid = []; seen = 0
    for _ in range(40):
        pg.keyboard.press("Shift+Tab"); pg.wait_for_timeout(50)
        o = pg.evaluate("""()=>{const el=document.activeElement; if(!el||el===document.body||el.closest('#tb,#topbar,#sumbar'))return null; let cover=0; for(const b of document.querySelectorAll('#tb,#topbar,#sumbar')){const p=getComputedStyle(b).position; if(p!=='sticky'&&p!=='fixed')continue; const r=b.getBoundingClientRect(); if(r.height&&r.top<=cover+1&&r.bottom>cover)cover=r.bottom}
          const r=el.getBoundingClientRect(); return {hid:r.top<cover-1&&r.bottom>0, id:el.id||String(el.className).slice(0,20)}}""")
        if o: seen += 1; hid += [o["id"]] if o["hid"] else []
    check(seen >= 20 and not hid, f"fin: editor Gear tab, 40 Shift+Tab presses: no focused control under the pinned bars ({seen} seen, hidden {hid[:3]})")
    check(not pg.pe, f"fin: keyboard: no script errors {pg.pe[:2]}"); pg.context.close()
    # the Share box's result line shows above its pinned buttons on a phone
    pg = page(br, "phone"); pg.goto(B); ready(pg); login7(pg); pg.goto(B + "?l=sarb0xyz"); ready(pg)
    pg.evaluate("document.getElementById('copyEdit').click()"); pg.wait_for_timeout(1500)
    pg.evaluate("document.getElementById('shareBuild').click()"); pg.wait_for_timeout(800)
    pg.fill("#shTitle", "Review copy"); pg.evaluate("document.getElementById('shMake').click()"); pg.wait_for_timeout(2500)
    o = pg.evaluate("(()=>{const o=document.getElementById('shOut'), s=o.closest('.sheet'), a=s.querySelector('.dlg-act').getBoundingClientRect(), r=o.getBoundingClientRect(), b=s.getBoundingClientRect(); return {hidden:o.hidden, top:Math.round(r.top), bottom:Math.round(r.bottom), actTop:Math.round(a.top), sheetTop:Math.round(b.top)}})()")
    check(not o["hidden"] and o["bottom"] <= o["actTop"] + 1 and o["top"] >= o["sheetTop"], f"fin: phone: after publishing, the result line is in view above the buttons ({o})")
    check(not pg.pe, f"fin: share result: no script errors {pg.pe[:2]}"); pg.context.close()
    # Jordan, 5 Dec: the curios' Perks rows line up whatever each curio's blessing is (a fixed +3 Stamina has no slider)
    pg = page(br); pg.goto(B + "?resume=arbites"); ready(pg); pg.evaluate("showTab('gear')"); pg.wait_for_timeout(500)
    tops = lambda: pg.evaluate("[...document.querySelectorAll('#curSlots .cur-pl')].map(e=>Math.round(e.getBoundingClientRect().top-document.getElementById('curSlots').getBoundingClientRect().top))")
    none = tops()
    for i, v in enumerate(["toughness", "stamina", "health"]): pg.select_option(f"#cb{i}", v); pg.wait_for_timeout(300)
    mixed = tops()
    check(len(set(mixed)) == 1 and len(mixed) == 3, f"fin: 1440: toughness, +3 Stamina and health curios: the three Perks rows share one line ({mixed})")
    check(mixed == none, f"fin: 1440: choosing blessings does not move the Perks rows ({none} -> {mixed})")
    check(not pg.pe, f"fin: curios: no script errors {pg.pe[:2]}"); pg.context.close()
    pg = page(br, "phone"); pg.goto(B + "?resume=arbites"); ready(pg); pg.evaluate("showTab('gear')"); pg.wait_for_timeout(500)
    pg.select_option("#cb0", "stamina"); pg.wait_for_timeout(300)
    h = pg.evaluate("[...document.querySelectorAll('#curSlots .roll-hold')].map(e=>e.getBoundingClientRect().height)")
    check(h and not any(h), f"fin: phone: no empty slider row is kept where the curios stack ({h})"); pg.context.close()
    # Jordan, 5 Dec: the Breakpoints table lists hits and time only; the breakdown shows what adds the damage (base hit, talents, weapon)
    pg = page(br); pg.goto(B + "?l=sarb0xyz"); ready(pg); pg.evaluate("document.getElementById('accBp').open=true"); pg.wait_for_timeout(800)
    c = pg.evaluate("({was:document.querySelectorAll('#bpBody .was').length, arrow:document.getElementById('bpBody').textContent.includes('↓'), cell:[...document.querySelectorAll('#bpBody td.htk')][1].innerText.replace(/\\s+/g,' ').trim(), legend:document.querySelector('#accBp').innerText.includes('Green means your talents save a hit')})")
    check(c["was"] == 0 and not c["arrow"], f"fin: Breakpoints table: no arrow and no without-talents figure in the cells ({c})")
    check(re.fullmatch(r"\d+ ?[\d.]+s", c["cell"]) is not None, f"fin: a hits cell is the hits and the time only ({c['cell']!r})")
    check(c["legend"], "fin: the one-line note under the table (5 Dec wording) says green means your talents save a hit")
    t0 = pg.evaluate("""()=>{const r=[...document.querySelectorAll('#bpBody tr[data-k]')].find(t=>t.querySelector('td').textContent.startsWith('Crusher')); if(r.getAttribute('aria-current')==='true')r.click(); const s=performance.now(); r.click(); return performance.now()-s}""")
    pg.wait_for_timeout(600)
    d = pg.evaluate(BDCARD, "M")
    check(d and d["key"] == ["Base hit 162.4", "Talents +196.3", "Weapon blessings and perks +185.6"] and d["dmg"] == "544.2", f"fin: Crusher, melee, body: key reads base 162.4, talents +196.3, weapon +185.6 and the damage 544.2 ({d and d['key']}, {d and d['dmg']})")
    sw = d["seg"]
    check(len(sw) == 3 and all(abs(a - b) <= 0.5 for a, b in zip(sw, [29.8, 36.1, 34.1])) and abs(sum(sw) - 100) <= 0.5 and d["segCls"] == ["s-base", "s-tal", "s-wpn"], f"fin: the bar's three segments are 29.8%, 36.1% and 34.1% and fill it ({sw})")
    check(d["hits"][:3] == ["12", "19", "41"] and d["hits"][3].startswith("67%"), f"fin: hits 12, 19 and 41, then the armour modifier ({d['hits']})")
    tl = [(x["n"], x["d"]) for x in d["tal"]]
    check(tl[:2] == [("Nuncio-Aquila", "+71"), ("Retaliatory Force", "+48")] and sorted(tl[2:]) == sorted([("No Escape", "+32"), ("Melee Damage Boost", "+32"), ("Justified Measures", "+32")]) and len(tl) == 5 and d["talCnt"] == "5 change this hit", f"fin: talents list in order: Nuncio-Aquila +71, Retaliatory Force +48, three at +32 ({tl}, {d['talCnt']})")
    wl = [(x["n"], x["d"], x["off"]) for x in d["wpn"]]
    check(wl == [("Opportunist", "+147", False), ("Damage (Carapace)", "+109", False), ("High Voltage", "+80", False), ("Damage (Maniacs)", "0", True)] and "does not apply to a Crusher" in d["wpn"][3]["w"] and d["wpnCnt"] == "2 blessings, 2 perks", f"fin: weapon list: Opportunist +147, Damage (Carapace) +109, High Voltage +80, Damage (Maniacs) 0 greyed with a reason ({wl})")
    bars = [(x["d"], x["bar"]) for x in d["tal"] + d["wpn"] if x["bar"] is not None]
    check(len(bars) == 8 and all(abs(int(v) / 544.2 * 100 - w) <= 0.5 for v, w in bars), f"fin: each thin bar is its damage / 544.2 of its track ({bars})")
    check(d["th"] and d["aria"].startswith("544.2 damage: base hit 162.4") and d["barsHidden"], f"fin: the lists are tables with row and column headers, the bar says its split in words, the thin bars are hidden from screen readers ({d['aria']!r})")
    o = pg.evaluate("""()=>{const a=[...document.querySelectorAll('#outM .arm.dim')][0], dt=a&&a.querySelector('details.bd-more'); if(!dt)return null; const r={closed:!dt.open, sum:dt.querySelector('summary').textContent.trim(), empty:!dt.querySelector('.bd-tbl')}; dt.open=true; return r}""")
    pg.wait_for_timeout(300)
    o2 = pg.evaluate("(()=>{const a=[...document.querySelectorAll('#outM .arm.dim')][0]; return a.querySelectorAll('details.bd-more .bd-tbl tbody tr').length})()")
    check(o and o["closed"] and o["sum"] == "What adds the damage" and o2 >= 5, f"fin: the other location's card keeps the lists in a closed 'What adds the damage' and shows them when opened ({o}, {o2} rows)")
    check(pg.evaluate("document.querySelectorAll('.bp-why').length===0 && typeof bpWhy==='undefined'"), "fin: no talents chip anywhere and bpWhy is gone")
    check(t0 < 150, f"fin: opening the Crusher row takes under 150 ms ({t0:.0f} ms)")
    lap = d; pg.context.close()
    for dev in ["phone", "tablet", "small"]:
        pg = page(br, dev); pg.goto(B + "?l=sarb0xyz"); ready(pg); pg.evaluate("document.getElementById('accBp').open=true"); pg.wait_for_timeout(600)
        pg.evaluate("""()=>{const r=[...document.querySelectorAll('#bpBody tr[data-k]')].find(t=>t.querySelector('td').textContent.startsWith('Crusher')); if(!(r.getAttribute('aria-current')==='true'&&r.nextElementSibling.classList.contains('detail')))r.click()}"""); pg.wait_for_timeout(600)
        f = pg.evaluate(BDFIT)
        check(not f["over"] and f["wide"] == [] and f["clip"] == [], f"fin: {dev}: the open breakdown has no sideways scroll, nothing wider than its card, no text cut off ({f})")
        check(not pg.pe, f"fin: {dev}: breakdown: no script errors {pg.pe[:2]}"); pg.context.close()
    # the editor's Analysis tab and the Test view show the same figures
    pg = ed_open(br, "laptop"); ed_tab(pg, "analysis"); pg.evaluate("document.getElementById('accBp').open=true"); pg.wait_for_timeout(600)
    pg.evaluate("""()=>{const r=[...document.querySelectorAll('#bpBody tr[data-k]')].find(t=>t.querySelector('td').textContent.startsWith('Crusher')); if(!(r.getAttribute('aria-current')==='true'&&r.nextElementSibling&&r.nextElementSibling.classList.contains('detail')))r.click()}"""); pg.wait_for_timeout(700)
    e = pg.evaluate(BDCARD, "M"); same = lambda x: x and [x["key"], x["dmg"], x["hits"], x["tal"], x["wpn"]] == [lap["key"], lap["dmg"], lap["hits"], lap["tal"], lap["wpn"]]
    check(same(e), f"fin: the editor's Analysis tab shows the same breakdown ({e and e['key']})"); pg.context.close()
    pg = page(br); pg.goto(B + "?l=sarb0xyz"); ready(pg); pg.evaluate("document.getElementById('numChange').click()"); pg.wait_for_timeout(1800); pg.evaluate("document.getElementById('accBp').open=true"); pg.wait_for_timeout(500)
    pg.evaluate("""()=>{const r=[...document.querySelectorAll('#bpBody tr[data-k]')].find(t=>t.querySelector('td').textContent.startsWith('Crusher')); if(!(r.getAttribute('aria-current')==='true'&&r.nextElementSibling&&r.nextElementSibling.classList.contains('detail')))r.click()}"""); pg.wait_for_timeout(700)
    e = pg.evaluate(BDCARD, "M"); check(pg.evaluate("document.body.classList.contains('testing')") and same(e), f"fin: the Test view shows the same breakdown ({e and e['key']})")
    check(not pg.pe, f"fin: Test view breakdown: no script errors {pg.pe[:2]}"); pg.context.close()
    # an empty build (talents, blessings, perks and Other buffs cleared on the weapon in hand): all-white bar and the two empty-list sentences
    pg = page(br); pg.goto(B + "?resume=arbites"); ready(pg); pg.evaluate("showTab('analysis')"); pg.wait_for_timeout(500); pg.evaluate("document.getElementById('accBp').open=true"); pg.wait_for_timeout(500)
    pg.evaluate("state.picked=[];state.mods=[];state.bl={};state.act={};calc()"); pg.wait_for_timeout(300)
    pg.evaluate("[...document.querySelectorAll('#bpBody tr[data-k]')].filter(t=>t.offsetParent)[1].click()"); pg.wait_for_timeout(700)
    e = pg.evaluate("""()=>{const a=document.querySelector('#out'+(state.slot==='ranged'?'R':'M')+' .arm.target'); return a&&{seg:[...a.querySelectorAll('.bd-seg i')].map(i=>i.className), empty:[...a.querySelectorAll('.bd-empty')].map(p=>p.textContent), picked:state.picked.length, mods:state.mods.length, bl:Object.values(state.bl||{}).filter(x=>x&&x.on).length}}""")
    check(e and e["seg"] == ["s-base"] and e["empty"] == ["No picked talent changes this hit.", "No blessing or perk on this weapon changes this hit."], f"fin: an empty build shows an all-white bar and the two empty-list sentences ({e})")
    check(not pg.pe, f"fin: empty build breakdown: no script errors {pg.pe[:2]}"); pg.context.close()
    # accessibility with a breakdown open at 390 and 1440
    for dev in ["phone", "laptop"]:
        pg = page(br, dev); pg.goto(B + "?l=sarb0xyz"); ready(pg); pg.evaluate("document.getElementById('accBp').open=true"); pg.wait_for_timeout(500)
        pg.evaluate("""()=>{const r=[...document.querySelectorAll('#bpBody tr[data-k]')].find(t=>t.querySelector('td').textContent.startsWith('Crusher')); if(!(r.getAttribute('aria-current')==='true'&&r.nextElementSibling&&r.nextElementSibling.classList.contains('detail')))r.click()}"""); pg.wait_for_timeout(600)
        pg.evaluate("document.querySelectorAll('details.bd-more').forEach(d=>d.open=true)"); pg.wait_for_timeout(300)
        pg.evaluate(AXEJS); v = pg.evaluate("async()=>{const r=await axe.run(document,{resultTypes:['violations']}); return r.violations.map(v=>v.id+' '+v.nodes.map(n=>n.target.join(' ')).join(' | ').slice(0,120))}")
        check(v == [], f"fin: {dev}: a breakdown open (both locations' lists): axe finds nothing ({v})")
        k = pg.evaluate(CONTRAST, ".bd-key li, .bd-key b, .bd-hits span, .bd-hits b, .bd-lh span, .bd-tbl th, .bd-tbl td, .bd-n, .bd-w, .bd-note, .bd-empty, .bd-more summary")
        check(k and min(k) >= 4.5, f"fin: {dev}: every text in the breakdown reaches 4.5:1, greyed lines included (lowest {min(k) if k else None})")
        check(not pg.pe, f"fin: {dev}: breakpoints: no script errors {pg.pe[:2]}"); pg.context.close()

with sync_playwright() as p:
    br = p.chromium.launch(executable_path="/usr/bin/google-chrome")
    for g in GROUPS: globals()[g](br)
    br.close()
print("\n%d failed" % len(errs)); sys.exit(1 if errs else 0)
