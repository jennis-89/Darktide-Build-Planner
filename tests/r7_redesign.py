# Page redesign (Dec 2026). Run a static server on :8767 from the repo root first.
#   python3 tests/r7_redesign.py [group ...]     groups: frame build copy lists home rest
#   rest runs rest_acct rest_cmp rest_mod rest_dlg rest_static; each can also be run alone
import sys, json
from playwright.sync_api import sync_playwright
B = "http://localhost:8767/index.html"
errs = []
GROUPS = sys.argv[1:] or ["frame", "build", "copy", "lists", "home", "rest"]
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
  const sr=e=>!!e.closest('.sr-only,.mv-vh,svg')||(location.pathname.includes('roadmap.html')&&!!e.closest('.rm-head h1,.rm-oath,.ph h2,.ph-sub'));   /* the roadmap's phone headings keep the poster's lettering */
  const all=[...R.querySelectorAll('*'),...document.querySelectorAll('#tb *')].filter(e=>!sr(e));
  const texty=all.filter(e=>vis(e)&&[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()));
  const touch=matchMedia('(pointer:coarse)').matches||innerWidth<=700;
  const ctl=[...R.querySelectorAll('button,select,input,a.btn')].filter(e=>vis(e)&&!sr(e)&&!['checkbox','radio','range','hidden'].includes(e.type));
  const badH=ctl.map(e=>[Math.round(e.getBoundingClientRect().height*2)/2,nm(e)+(e.textContent||'').trim().slice(0,18)]).filter(([h])=>touch?h<43.5:![32,40,44].includes(Math.round(h)));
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

with sync_playwright() as p:
    br = p.chromium.launch(executable_path="/usr/bin/google-chrome")
    for g in GROUPS: globals()[g](br)
    br.close()
print("\n%d failed" % len(errs)); sys.exit(1 if errs else 0)
