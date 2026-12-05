"""Step 8 safety net: visit a fixed list of states at 390x844 (touch), 820x1180 (touch) and 1440x900 and save a
full-page screenshot of each, so a clean-up of old style rules can be proven not to change anything a visitor sees.

    python3 tests/purge_states.py <outdir> [--coverage cov.json] [--axe axe.json] [--dev phone,tablet,laptop]
                                  [--only <regex on state names>] [--base http://localhost:8771]

Captures are <outdir>/<state>@<dev>.png. Compare two folders with tests/purge_diff.py.
--coverage records which style rules matched (Chrome's rule-usage tracking over CDP) and writes the union of the used
           ranges of every stylesheet across all states and widths: {"<file name>": [[start, end], ...]}.
--axe      runs axe-core at each capture at 390 and 1440 and writes the violations per capture.
The capture is made stable: Date runs from a fixed moment, Math.random is seeded, animations and transitions are
finished by the screenshot, the caret is hidden, fonts and images are waited for and lazy images are loaded.
The site runs in sample mode (no /api), so sample builds live in browser storage and the login is pretend.
"""
import argparse, json, os, re, sys, time
from playwright.sync_api import sync_playwright

ap = argparse.ArgumentParser()
ap.add_argument("out"); ap.add_argument("--coverage"); ap.add_argument("--axe")
ap.add_argument("--probe"); ap.add_argument("--probe-out"); ap.add_argument("--noshot", action="store_true")
ap.add_argument("--dev", default="phone,tablet,laptop"); ap.add_argument("--only"); ap.add_argument("--base", default="http://localhost:8771")
A = ap.parse_args()
os.makedirs(A.out, exist_ok=True)
ROOT = A.base.rstrip("/") + "/"
B = ROOT + "index.html"
DEV = {"phone": dict(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True, device_scale_factor=2),
       "tablet": dict(viewport={"width": 820, "height": 1180}, has_touch=True),
       "laptop": dict(viewport={"width": 1440, "height": 900}),
       # only for --probe: widths between and beyond the three captured ones
       "small": dict(viewport={"width": 360, "height": 740}, is_mobile=True, has_touch=True, device_scale_factor=2),
       "mid": dict(viewport={"width": 1000, "height": 800}), "wide": dict(viewport={"width": 1920, "height": 1080}),
       "huge": dict(viewport={"width": 2560, "height": 1440}), "tabland": dict(viewport={"width": 1180, "height": 820}, has_touch=True)}
AXE = open("/home/claude/tools/node_modules/axe-core/axe.min.js").read() if A.axe else None

FREEZE = """(()=>{const F=1796385600000, P=performance.now.bind(performance), D=Date;
 function FD(...a){if(!new.target)return new D(F+P()).toString(); return a.length?new D(...a):new D(F+P())}
 FD.prototype=D.prototype; FD.now=()=>Math.floor(F+P()); FD.parse=D.parse; FD.UTC=D.UTC; window.Date=FD;
 const AEL=EventTarget.prototype.addEventListener, REL=EventTarget.prototype.removeEventListener, W=new WeakMap();
 /* a full-page screenshot may resize the viewport for a moment: the page must not redraw for that size (window.__noResize) */
 EventTarget.prototype.addEventListener=function(t,f,o){if(t==='resize'&&(this===window||this==null)&&typeof f==='function'){if(!W.has(f))W.set(f,function(e){if(window.__noResize)return; return f.call(this,e)}); return AEL.call(window,t,W.get(f),o)} return AEL.call(this,t,f,o)};
 EventTarget.prototype.removeEventListener=function(t,f,o){if(t==='resize'&&W.has(f))return REL.call(window,t,W.get(f),o); return REL.call(this,t,f,o)};
 let s=12345; Math.random=()=>{s|=0; s=s+0x6D2B79F5|0; let t=Math.imul(s^s>>>15,1|s); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296};
})()"""
SETTLE = """async(skel)=>{const w=ms=>new Promise(r=>setTimeout(r,ms));
 for(let k=0;k<200;k++){const busy=document.querySelector('.rank-wait')||(!skel&&document.querySelector('.lst-skel')); if(!busy)break; await w(100)}
 for(const i of document.images)if(i.loading==='lazy')i.loading='eager';
 await Promise.all([...document.images].filter(i=>!i.complete).map(i=>new Promise(r=>{i.addEventListener('load',r);i.addEventListener('error',r);setTimeout(r,5000)})));
 await Promise.all([...document.images].filter(i=>i.complete&&i.naturalWidth).map(i=>i.decode().catch(()=>0)));
 await document.fonts.ready; await w(150); await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))}"""

# ---- actions ----
def js(code):
    return lambda pg, dev: (pg.evaluate(code), pg.wait_for_timeout(500))
def click(sel, wait=600):
    def f(pg, dev): pg.evaluate("s=>document.querySelector(s).click()", sel); pg.wait_for_timeout(wait)
    return f
def go(path, wait=900):
    def f(pg, dev): pg.goto(B + path); ready(pg); pg.wait_for_timeout(wait)
    return f
def press(sel, wait=600):
    """a real tap on touch, a real click with a mouse"""
    def f(pg, dev):
        el = pg.locator(sel).first; el.scroll_into_view_if_needed()
        (el.tap if DEV[dev].get("has_touch") else el.click)(); pg.wait_for_timeout(wait)
    return f
def hover(sel):
    def f(pg, dev): el = pg.locator(sel).first; el.scroll_into_view_if_needed(); el.hover(); pg.wait_for_timeout(400)
    return f
def kfocus(sel):
    """keyboard focus: a key press first so :focus-visible applies"""
    def f(pg, dev):
        pg.keyboard.press("Shift"); pg.evaluate("s=>{const e=document.querySelector(s); e.scrollIntoView({block:'center'}); e.focus()}", sel); pg.wait_for_timeout(300)
    return f
def top(pg, dev): pg.evaluate("window.scrollTo(0,0)"); pg.wait_for_timeout(200)
def seq(*fs):
    def f(pg, dev):
        for x in fs: x(pg, dev)
    return f
def tree_node(kind):
    """show the talent box on a picked (on), available (av) or locked (lk) talent: hover with a mouse, tap on touch"""
    def f(pg, dev):
        i = pg.evaluate("""(k)=>{const g=[...document.querySelectorAll('#treeSvg g.tn.'+k)].filter(g=>!g.classList.contains('t-start'));
          const mid=g[Math.floor(g.length/2)]; if(!mid)return -1; mid.scrollIntoView({block:'center',inline:'center'}); return +mid.dataset.i}""", kind)
        if i < 0: raise RuntimeError("no talent of kind " + kind)
        pg.wait_for_timeout(300); sel = f'#treeSvg g.tn[data-i="{i}"]'
        (pg.tap if DEV[dev].get("has_touch") else pg.hover)(sel); pg.wait_for_timeout(500)
    return f
def login(role="user", name="Tester", seed=True):
    def f(pg, dev):
        pg.evaluate("document.getElementById('loginBtn').click()"); pg.wait_for_timeout(300)
        pg.fill("#fkName", name); pg.select_option("#fkRole", role); pg.evaluate("document.getElementById('fkGo').click()"); pg.wait_for_timeout(5500)
        if seed: pg.evaluate(SEED7)
    return f
SEED7 = """()=>{const db=JSON.parse(localStorage.getItem('dbp.sample.v4')), me=JSON.parse(localStorage.getItem('dbp.sample.session')), t=Math.floor(Date.now()/1000);
 if(!db.builds.some(b=>b.owner===me)){db.builds.push({...db.builds.find(b=>b.id==='sarb0xyz'),id:'mine1xyz',owner:me,t:'My private shock maul',vis:'private',opens:0,up:0,down:0});
  db.builds.push({...db.builds.find(b=>b.id==='sarb2xyz'),id:'mine2xyz',owner:me,t:'Old public build with a much longer title to see how it wraps',vis:'public'});
  db.reports.unshift({id:db.seq++,kind:'build',target:'sarb0xyz',reason:'offensive',note:'rude title',at:t-300,status:'open'});
  db.reports.unshift({id:db.seq++,kind:'user',target:'seedUsr2',reason:'impersonation',note:'',at:t-900,status:'open'}); db.builds.find(b=>b.id==='sogr1xyz').hidden=1}
 localStorage.setItem('dbp.sample.v4',JSON.stringify(db))}"""
def copy_edit(pg, dev):
    pg.evaluate("document.getElementById('copyEdit').click()"); pg.wait_for_timeout(1600)
    pg.wait_for_function("document.getElementById('blToast').hidden", timeout=15000); pg.wait_for_timeout(300)   # the "yours to edit" toast has gone
def tab(t): return lambda pg, dev: (pg.evaluate("document.getElementById('tab-%s').click()" % t), pg.wait_for_timeout(800))
OPEN_ALL = js("['accBp','accStats','accSyn'].forEach(i=>{const d=document.getElementById(i); if(d)d.open=true})")
CLOSE_ALL = js("['accBp','accStats','accSyn'].forEach(i=>{const d=document.getElementById(i); if(d)d.open=false})")
BREAKDOWN = js("(()=>{document.getElementById('accBp').open=true; const r=[...document.querySelectorAll('#bpBody tr[data-k]')].filter(t=>t.offsetParent)[1]; r.click()})()")
FILL_Q = lambda v: js("(()=>{const q=document.getElementById('cpQ'); q.value=%s; q.dispatchEvent(new Event('input',{bubbles:true}))})()" % json.dumps(v))
def wait(ms): return lambda pg, dev: pg.wait_for_timeout(ms)
def esc(pg, dev): pg.keyboard.press("Escape"); pg.wait_for_timeout(400)
def route_counts(mode):
    def f(ctx):
        if mode == "hang": ctx.route("**/api/builds/counts*", lambda r: None)   # never answers: the list stays on its loading rows
        else: ctx.route("**/api/builds/counts*", lambda r: r.fulfill(status=503, content_type="application/json", body='{"error":"off"}'))
    return f

L = "laptop"; TOUCH = ("phone", "tablet")
# Each scenario: (name, start path or None for the home page, [ (capture name or None, action, devs or None) ], options)
S = []
def sc(name, path, steps, **o): S.append((name, path, steps, o))

sc("home", "", [("home", None, None), ("home_focus_toplink", kfocus("#tbBuilds"), None), ("home_focus_card", kfocus("#classGrid .ccard"), None),
                (None, top, None), ("home_hover_card", hover("#classGrid .ccard"), [L]), ("home_hover_toplink", hover("#tbClasses"), [L]),
                ("home_newbuild", seq(top, lambda pg, dev: (pg.evaluate("document.getElementById('tbNew').click()"), pg.wait_for_timeout(600))), None), ("home_footer_focus", kfocus("#siteFoot a"), None)])
for c in ["arbites", "veteran", "zealot", "psyker", "ogryn", "hivescum", "skitarii"]:
    sc("class_" + c, "?class=" + c, [("class_" + c, None, None)])
sc("class_arbites_tools", "?class=arbites", [
    ("cls_sort_new", press("#cpSort button[data-sort=new]", 1200), None), ("cls_sort_trending", press("#cpSort button[data-sort=trending]", 1200), None),
    ("cls_tag", seq(press("#cpSort button[data-sort=top]", 1000), js("(()=>{const s=document.getElementById('cpTag'); s.value=[...s.options].find(o=>o.value).value; s.dispatchEvent(new Event('change',{bubbles:true}))})()"), wait(1000)), None),
    ("cls_search_none", seq(js("(()=>{const s=document.getElementById('cpTag'); s.value=''; s.dispatchEvent(new Event('change',{bubbles:true}))})()"), FILL_Q("zzzz-nothing"), wait(1200)), None),
    ("cls_cmp_two", seq(click("#cpClear", 1200), press("#cpRows .brow:nth-child(1) .br-cmp"), press("#cpRows .brow:nth-child(2) .br-cmp")), None),
    ("cls_focus_row", seq(click("#cpCmpClear"), kfocus("#cpRows .br-main")), None), ("cls_focus_field", kfocus("#cpQ"), None), ("cls_focus_button", kfocus("#cpNew"), None),
    (None, top, None), ("cls_hover_row", hover("#cpRows .brow .br-main"), [L]), ("cls_hover_button", hover("#cpNew"), [L]), ("cls_hover_vote", hover("#cpRows .brow .vote button"), [L])])
sc("class_continue", "?l=sarb0xyz", [("cls_continue", seq(copy_edit, go("?class=arbites")), None),
    ("cls_restore", seq(press("#cpNew", 1500), go("?class=arbites")), None)])
sc("class_logged_in", "", [("cls_logged_in", seq(login("user", seed=False), go("?class=arbites")), None), ("acct_menu", press("#acctBtn", 400), None)])
sc("builds", "?builds", [("builds_all", None, None), ("builds_ogryn", js("(()=>{const s=document.getElementById('cpCls'); s.value='ogryn'; s.dispatchEvent(new Event('change',{bubbles:true}))})()"), None),
    ("builds_ogryn_none", seq(FILL_Q("zzzz-nothing"), wait(1200)), None), ("builds_focus_select", kfocus("#cpCls"), None)])
sc("loading", "?class=arbites", [("cls_loading", None, None)], route=route_counts("hang"), skel=True)
sc("loading_mine", "?mine", [("mine_loading", None, None)], route=route_counts("hang"), skel=True)
sc("off", "?class=arbites", [("cls_off", None, None), ("builds_off", go("?builds"), None), ("build_off", go("?l=sarb0xyz"), None)], route=route_counts("off"))
sc("build0", "?l=sarb0xyz", [("b0", None, None), ("b0_bp", js("document.getElementById('accBp').open=true"), None), ("b0_stats", js("document.getElementById('accStats').open=true"), None),
    ("b0_all", OPEN_ALL, None), ("b0_breakdown", BREAKDOWN, None), ("b0_more", seq(CLOSE_ALL, top, press("#vbMore", 400)), None),
    (None, esc, None), ("b0_tip_picked", tree_node("on"), None), ("b0_tip_locked", tree_node("lk"), None),
    ("b0_focus_talent", kfocus("#treeSvg g.tn.on:not(.t-start)"), None), (None, seq(esc, top), None),
    ("b0_hover_button", hover("#copyEdit"), [L]), ("b0_hover_talent", seq(top, hover("#treeSvg g.tn.on:not(.t-start)")), [L]), ("b0_focus_button", seq(top, kfocus("#vbLink")), None),
    ("b0_link_copied", seq(top, press("#vbLink", 250)), None)])
sc("build2", "?l=sarb2xyz", [("b2", None, None), ("b2_syn", js("document.getElementById('accSyn').open=true"), None), ("b2_all", OPEN_ALL, None), ("b2_breakdown", BREAKDOWN, None),
    ("b2_more", seq(CLOSE_ALL, top, press("#vbMore", 400)), None)])
for bid in ["sski0xyz", "svet0xyz", "szea0xyz", "sogr0xyz", "spsy0xyz", "shiv0xyz"]:
    sc("build_" + bid, "?l=" + bid, [("bx_" + bid[:4], None, None), ("bx_" + bid[:4] + "_all", OPEN_ALL, None)])
sc("copy_ask", "?l=sarb0xyz", [("copy_ask", seq(copy_edit, go("?l=sarb2xyz"), click("#copyEdit", 600)), None),
    ("copy_undo", seq(click("#copyGo", 1500), top), None)])
sc("testview", "?l=sarb0xyz", [("tv", seq(click("#numChange", 2000), top), None), ("tv_results", seq(click(".tst-sw [data-tv=res]", 1500), top), None),
    ("tv_changed", seq(click(".tst-sw [data-tv=cond]", 800), click("#condCtl [data-cs=cold]", 1500), js("document.getElementById('weak').click()"), wait(1500), top), None),
    ("tv_prio", seq(js("(()=>{const d=document.querySelector('details.prio'); if(d)d.open=true})()"), top), None),
    ("tv_best", seq(click(".tst-sw [data-tv=res]", 1500), js("(()=>{const b=[...document.querySelectorAll('#rankListM button, #rankListR button')].find(e=>e.offsetParent); b&&b.scrollIntoView({block:'center'})})()"), wait(800)), None),
    ("tv_breakdown", seq(BREAKDOWN, wait(600)), None)])
sc("compare", "?cmp=sarb0xyz,sarb2xyz", [("cmp", seq(wait(800), top), None), ("cmp_cold", seq(click("#cmpCombat button[data-cs=cold]", 1200), top), None),
    ("cmp_bp", seq(js("document.querySelectorAll('#cmpOut2 details').forEach(d=>d.open=true)"), top), None), ("cmp_focus_select", kfocus("#cmpSelA"), None),
    ("cmp_swap", seq(top, click("#cmpSwap", 1500), top), None)])
# the editor, empty (fresh browser)
sc("ed_empty", "?resume=arbites", [("ede_tal", None, None), ("ede_gear", tab("gear"), None), ("ede_ana_closed", tab("analysis"), None), ("ede_ana", OPEN_ALL, None),
    ("ede_focus_field", seq(top, kfocus("#diff")), None), ("ede_tab_focus", kfocus("#tab-talents"), None),
    ("ede_tip_once", seq(tab("talents"), tree_node("av")), None), ("ede_tip_locked", seq(top, tree_node("lk")), None),
    ("ede_one_picked", seq(esc, top, js("(()=>{const g=[...document.querySelectorAll('#treeSvg g.tn.av')].find(g=>!g.classList.contains('t-start')); pickFromTree(+g.dataset.i)})()"), wait(600), top), None),
    ("ede_larger", seq(top, click(".tree-zoom", 700)), [L]), ("ede_banner", seq(top, click("#clsName", 700)), None), ("ede_term", seq(top, js("(()=>{const b=[...document.querySelectorAll('[data-term]')].find(e=>e.offsetParent!==null); b.click()})()")), None),
    ("ede_share_out", seq(esc, click("#termPop .term-x", 200), top, click("#shareBuild", 700)), None), ("ede_change_class", seq(esc, top, click("#changeClass", 900)), None)])
# the editor, filled: Copy & edit from the sample build
sc("ed_full", "?l=sarb0xyz", [("edf_tal", seq(copy_edit, top), None), ("edf_gear", tab("gear"), None),
    ("edf_sliders", seq(click("#gCards .wrow[data-sl=melee] [data-edstats]", 400), click("#gCards .wrow[data-sl=ranged] [data-edstats]", 400)), None),
    ("edf_wpick", click("#gCards .wrow[data-sl=melee] [data-pickw]", 700), None), ("edf_bpick", seq(esc, click('#gCards .wrow[data-sl=melee] [data-bless="0"]', 700)), None),
    ("edf_ppick", seq(esc, click('#gCards .wrow[data-sl=melee] [data-perk="0"]', 700)), None),
    ("edf_curio_focus", seq(esc, kfocus('#curSlots select')), None), ("edf_atk_focus", seq(kfocus('#atkType')), None),
    ("edf_custom_row", seq(js("(()=>{for(const t of ['gear','talents','analysis']){document.getElementById('tab-'+t).click(); const b=document.getElementById('addMod'); if(b&&b.offsetParent){b.click(); break}}})()"), wait(700)), None),
    ("edf_tal_buffs", seq(tab("talents"), top), None), ("edf_tip_picked", tree_node("on"), None),
    ("edf_ana_closed", seq(esc, tab("analysis"), CLOSE_ALL, top), None), ("edf_stats", js("document.getElementById('accStats').open=true"), None),
    ("edf_ana", seq(OPEN_ALL, top), None), ("edf_breakdown", BREAKDOWN, None),
    ("edf_pinned", seq(tab("talents"), js("window.scrollTo(0,700)")), None)])
for c in ["veteran", "zealot", "psyker", "ogryn", "hivescum", "skitarii"]:
    sc("ed_" + c, "?resume=" + c, [("ed_" + c, None, None), ("ed_" + c + "_gear", tab("gear"), None)])
for bid in ["sski0xyz", "svet0xyz", "szea0xyz", "sogr0xyz", "spsy0xyz", "shiv0xyz"]:
    sc("edc_" + bid, "?l=" + bid, [("edc_" + bid[:4] + "_gear", seq(copy_edit, tab("gear"), top), None)])
# logged in
sc("user", "", [("toast_login", seq(js("document.getElementById('loginBtn').click()"), lambda pg, d: pg.fill("#fkName", "Tester"), click("#fkGo", 700)), None),
    (None, seq(wait(5000), lambda pg, d: pg.evaluate(SEED7)), None),
    ("mine", go("?mine", 1200), None), ("mine_armed", click('#myRows .my-row[data-id=mine1xyz] button[data-my=drop]', 300), None),
    ("mine_hover_row", hover('#myRows .my-row'), [L]), ("mine_focus_btn", kfocus('#myRows .my-row button'), None),
    ("profile", go("?profile", 1200), None), ("profile_focus", kfocus("#pfName"), None), ("upage", go("?u=seedUsr1", 1200), None), ("upage_hover_row", hover("#upRows .brow .br-main"), [L]),
    ("acct_menu_user", seq(top, press("#acctBtn", 400)), None),
    ("share_in", seq(go("?resume=arbites"), click("#shareBuild", 800)), None), ("share_in_err", seq(js("document.getElementById('shTitle').value=''"), click("#shMake", 900)), None),
    ("report", seq(go("?l=sarb0xyz"), click("#vbMore", 300), click("#vbReport", 700)), None), ("report_up", seq(esc, go("?u=seedUsr2", 1200), click("#upReport", 700)), None)])
sc("user_empty", "", [("mine_empty", seq(login("user", "Newbie", seed=False), go("?mine", 1200)), None)])
sc("logged_out", "?mine", [("mine_out", None, None), ("profile_out", go("?profile"), None), ("login_dlg", seq(top, click("#loginBtn", 500)), None), ("login_err", seq(click("#fkGo", 500)), None)])
sc("mod", "", [("mod_reports", seq(login("mod"), go("?mod", 1200)), None), ("mod_form", click("#mdBody .md-row button[data-md-act=hide-build]", 400), None),
    ("mod_hidden", seq(click("#mdBody [data-md-cancel]", 200), click("#mdTabs button[data-md=hidden]", 1000)), None)])
sc("owner", "", [("own_reports", seq(login("owner"), go("?mod", 1200)), None), ("own_form", click("#mdBody .md-row button[data-md-act=hide-build]", 400), None),
    ("own_hidden", seq(click("#mdBody [data-md-cancel]", 200), click("#mdTabs button[data-md=hidden]", 1000)), None),
    ("own_users", click("#mdTabs button[data-md=users]", 1000), None), ("own_log", click("#mdTabs button[data-md=log]", 1000), None),
    ("acct_menu_owner", seq(top, press("#acctBtn", 400)), None)])
sc("missing", "?l=nopexyzq", [("missing", wait(800), None)])
for f in ["roadmap.html", "privacy.html", "terms.html", "404.html"]:
    sc("static_" + f, "@" + f, [("st_" + f.split(".")[0], None, None), ("st_" + f.split(".")[0] + "_focus", kfocus(".tb a"), None)])

def ready(pg):
    pg.wait_for_function("window.__dbpReady===true", timeout=30000); pg.wait_for_timeout(900)

# --probe: for each listed rule of app.css (index among its style rules, in file order), does it change anything here?
# mode "rule": empty the rule's declarations through the CSSOM and compare the computed value of every property it sets,
# on every element (and ::before/::after) its selectors match now; mode "imp": the same with its !important flags dropped.
PROBE = r"""(C)=>{const sh=[...document.styleSheets].find(s=>(s.href||'').includes('/assets/app.css')); if(!sh)return null;
 const R=[]; const walk=(L,m)=>{for(const r of L){if(r instanceof CSSStyleRule)R.push([r,m]); else if(r instanceof CSSMediaRule)walk(r.cssRules,m.concat(r.media.mediaText)); else if(r instanceof CSSSupportsRule)walk(r.cssRules,m.concat('@supports'))}}; walk(sh.cssRules,[]);
 const split=t=>{const o=[]; let d=0,c=''; for(const ch of t){if(ch==='('||ch==='[')d++; if(ch===')'||ch===']')d--; if(ch===','&&!d){o.push(c);c=''}else c+=ch} o.push(c); return o.map(x=>x.trim())};
 const out={n:R.length, eff:[], unk:[], seen:[]};
 if(C.length&&C[0][1]==='group'){ /* disable every listed rule at once; flag each rule whose own properties change on its own elements */
  const L=[]; for(const [i] of C){const x=R[i]; if(!x){out.unk.push(i);continue} const [r,m]=x; if(m.some(q=>q==='@supports'||!matchMedia(q).matches))continue;
   const pairs=[]; let unk=false; for(const s of split(r.selectorText)){let base=s, ps=null; const pe=s.match(/::?(before|after)\b/); if(pe){ps='::'+pe[1]; base=s.replace(/::?(before|after)\b/,'')}
    if(/::|:(first-letter|first-line)\b/.test(base)||/^\s*\*\s*$/.test(base)||base.trim()===''){unk=true;break} try{document.querySelectorAll(base).forEach(e=>pairs.push([e,ps]))}catch(e){unk=true;break}}
   if(unk){out.unk.push(i);continue} if(pairs.length){out.seen.push(i); L.push([i,r,pairs,[...r.style]])}}
  const rd=([i,r,pairs,P])=>pairs.map(([e,p])=>{const cs=getComputedStyle(e,p); return P.map(k=>cs.getPropertyValue(k)).join('|')}).join('#');
  const b=L.map(rd), keep=C.map(([i])=>R[i]?[R[i][0],R[i][0].style.cssText]:null);
  keep.forEach(k=>{if(k)k[0].style.cssText=''}); const a=L.map(rd); keep.forEach(k=>{if(k)k[0].style.cssText=k[1]});
  L.forEach((x,j)=>{if(a[j]!==b[j])out.eff.push(x[0])}); return out}
 for(const [i,mode] of C){const x=R[i]; if(!x){out.unk.push(i);continue} const [r,m]=x;
  if(m.some(q=>q==='@supports'||!matchMedia(q).matches))continue;
  const pairs=[]; let unk=false;
  for(const s of split(r.selectorText)){let base=s, ps=null; const pe=s.match(/::?(before|after)\b/);
   if(pe){ps='::'+pe[1]; base=s.replace(/::?(before|after)\b/,'')} if(/::|:(first-letter|first-line)\b/.test(base)){unk=true;break}
   if(/^\s*\*\s*$/.test(base)||base.trim()===''){unk=true;break}
   try{document.querySelectorAll(base).forEach(e=>pairs.push([e,ps]))}catch(e){unk=true;break}}
  if(unk){out.unk.push(i);continue} if(!pairs.length)continue; out.seen.push(i);
  const P=[...r.style], rd=()=>pairs.map(([e,p])=>{const cs=getComputedStyle(e,p); return P.map(k=>cs.getPropertyValue(k)).join('|')}).join('#');
  const b=rd();
  if(mode==='rule'){const t=r.style.cssText; r.style.cssText=''; const a=rd(); r.style.cssText=t; if(a!==b)out.eff.push(i)}
  else{const I=P.filter(k=>r.style.getPropertyPriority(k)==='important'), V=I.map(k=>r.style.getPropertyValue(k)); if(!I.length)continue;
   I.forEach((k,j)=>r.style.setProperty(k,V[j],'')); const a=rd(); I.forEach((k,j)=>r.style.setProperty(k,V[j],'important')); if(a!==b)out.eff.push(i)}}
 return out}"""
PC = json.load(open(A.probe)) if A.probe else None
probe = {"eff": {}, "unk": set(), "seen": set(), "n": set()}
cov = {}; axe = {}; log = []
def take_cov(cdp, sheets):
    try: d = cdp.send("CSS.takeCoverageDelta")["coverage"]
    except Exception as e: log.append("coverage: " + str(e)[:100]); return
    for u in d:
        if not u["used"]: continue
        name = sheets.get(u["styleSheetId"], "?").split("?")[0].rsplit("/", 1)[-1]
        cov.setdefault(name, set()).add((int(u["startOffset"]), int(u["endOffset"])))

only = re.compile(A.only) if A.only else None
devs = A.dev.split(",")
n = 0; t0 = time.time()
with sync_playwright() as p:
    br = p.chromium.launch(executable_path="/usr/bin/google-chrome")
    for dev in devs:
        for name, path, steps, o in S:
            caps = [s for s in steps if s[0] and (s[2] is None or dev in s[2])]
            if not caps or (only and not any(only.search(s[0]) for s in caps)): continue
            ctx = br.new_context(timezone_id="UTC", **DEV[dev]); ctx.add_init_script(FREEZE)
            if o.get("route"): o["route"](ctx)
            pg = ctx.new_page(); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)[:120]))
            sheets = {}; cdp = None
            if A.coverage:
                cdp = ctx.new_cdp_session(pg); cdp.on("CSS.styleSheetAdded", lambda e: sheets.__setitem__(e["header"]["styleSheetId"], e["header"].get("sourceURL", "")))
                cdp.send("DOM.enable"); cdp.send("CSS.enable"); cdp.send("CSS.startRuleUsageTracking")
            try:
                if path and path.startswith("@"): pg.goto(ROOT + path[1:]); pg.wait_for_load_state("load"); pg.wait_for_timeout(900)
                else:
                    pg.goto(B + (path or ""))
                    if o.get("skel"): pg.wait_for_timeout(2500)
                    else: ready(pg)
                for cap, act, dl in steps:
                    if dl is not None and dev not in dl: continue
                    if act: act(pg, dev)
                    if not cap: continue
                    pg.evaluate(SETTLE, bool(o.get("skel"))); pg.evaluate(SETTLE, bool(o.get("skel")))
                    if not A.noshot:
                        pg.evaluate("window.__noResize=true")
                        pg.screenshot(path=f"{A.out}/{cap}@{dev}.png", full_page=True, animations="disabled", caret="hide", timeout=90000)
                        pg.wait_for_timeout(250); pg.evaluate("window.__noResize=false")
                    n += 1
                    if PC:
                        r = pg.evaluate(PROBE, PC)
                        if r:
                            probe["n"].add(r["n"]); probe["unk"].update(r["unk"]); probe["seen"].update(r["seen"])
                            for i in r["eff"]: probe["eff"].setdefault(i, []).append(f"{cap}@{dev}")
                    if cdp: take_cov(cdp, sheets)
                    if AXE and dev in ("phone", "laptop"):
                        pg.evaluate(AXE)
                        v = pg.evaluate("async()=>{const r=await axe.run(document,{resultTypes:['violations']}); return r.violations.map(v=>({id:v.id,impact:v.impact,n:v.nodes.length,first:v.nodes.slice(0,3).map(x=>x.target.join(' ')).join(' | ').slice(0,200)}))}")
                        axe[f"{cap}@{dev}"] = v
            except Exception as e:
                log.append(f"FAILED {name}@{dev}: {str(e).splitlines()[0][:200]}")
            if errs: log.append(f"page errors {name}@{dev}: {errs[:2]}")
            if cdp: take_cov(cdp, sheets)
            ctx.close()
        print(f"{dev}: done, {n} captures so far, {time.time()-t0:.0f} s", flush=True)
    br.close()
if A.coverage:
    old = json.load(open(A.coverage)) if os.path.exists(A.coverage) else {}
    for k, v in old.items(): cov.setdefault(k, set()).update(tuple(x) for x in v)
    json.dump({k: sorted(v) for k, v in cov.items()}, open(A.coverage, "w"))
if A.axe:
    old = json.load(open(A.axe)) if os.path.exists(A.axe) else {}
    old.update(axe); json.dump(old, open(A.axe, "w"), indent=0)
if PC:
    old = json.load(open(A.probe_out)) if os.path.exists(A.probe_out) else {"eff": {}, "unk": [], "seen": [], "n": []}
    for k, v in old["eff"].items(): probe["eff"].setdefault(int(k), []).extend(v)
    probe["unk"].update(old["unk"]); probe["seen"].update(old["seen"]); probe["n"].update(old["n"])
    json.dump({"eff": {str(k): v[:5] for k, v in probe["eff"].items()}, "unk": sorted(probe["unk"]), "seen": sorted(probe["seen"]), "n": sorted(probe["n"])}, open(A.probe_out, "w"))
for l in log: print(l)
print(f"{n} captures in {time.time()-t0:.0f} s; {len(log)} problems")
