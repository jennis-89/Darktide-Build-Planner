# Share and build pictures (Dec 2026). Groups: list preview upload. Run one group with
#   python3 tests/r8_share.py list
# It starts its own static server on :8767 from the repo root and stops it at the end.
import sys, os, subprocess, time, json, re
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
B = "http://localhost:8767/index.html"
errs = []
GROUPS = sys.argv[1:] or ["list", "preview", "upload"]
def check(c, m):
    print(("PASS " if c else "FAIL ") + m)
    if not c: errs.append(m)
DEV = {"laptop": dict(viewport={"width": 1366, "height": 900}),
       "desktop": dict(viewport={"width": 1920, "height": 1080}),
       "phone": dict(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True, device_scale_factor=2),
       "tablet": dict(viewport={"width": 820, "height": 1180}, has_touch=True)}
def page(br, dev="laptop"):
    ctx = br.new_context(**DEV[dev]); pg = ctx.new_page(); pg.pe = []
    pg.on("pageerror", lambda e: pg.pe.append(str(e))); return pg
def ready(pg):
    pg.wait_for_function("window.__dbpReady===true", timeout=20000); pg.wait_for_timeout(500)
def rows_ready(pg, sel="#cpRows .brow"):
    pg.wait_for_selector(sel, timeout=15000); pg.wait_for_timeout(400)
def pics_loaded(pg, sel):
    """scroll each row into view (pictures are lazy) and report every picture's state"""
    return pg.evaluate("""async sel=>{const out=[]; for(const r of document.querySelectorAll(sel)){r.scrollIntoView({block:'center'});
      const i=r.querySelector('.br-pic img:not(.br-big)'); if(!i){out.push({id:r.dataset.id,none:true});continue}
      for(let k=0;k<40&&!(i.complete&&i.naturalWidth);k++)await new Promise(z=>setTimeout(z,50));
      const b=i.getBoundingClientRect(); out.push({id:r.dataset.id,w:i.naturalWidth,h:i.naturalHeight,lazy:i.loading,bw:b.width,bh:b.height,src:i.getAttribute('src')})}
      window.scrollTo(0,0); return out}""", sel)
NOSIDE = "document.documentElement.scrollWidth<=document.documentElement.clientWidth+1"

def lst(br):
    # all builds at laptop height: about twelve rows on one screen, one header line
    pg = page(br); pg.goto(B + "?builds"); ready(pg); rows_ready(pg)
    WHOLE = "[...document.querySelectorAll('#cpRows .brow')].filter(r=>{const b=r.getBoundingClientRect(); return b.top>=0&&b.bottom<=innerHeight}).length"
    n = pg.evaluate(WHOLE)
    check(n >= 11, f"list: {n} whole rows on one 1366x900 screen of ?builds with the sample-copy note (want 11+)")
    # the live site has no sample-copy note: hide it to measure what visitors get
    n = pg.evaluate("(()=>{const m=document.getElementById('cpMode'), was=m.hidden; m.hidden=true; const n=" + WHOLE + "; m.hidden=was; return n})()")
    check(n >= 12, f"list: {n} whole rows on one 1366x900 screen of ?builds as on the live site (want 12)")
    h = pg.evaluate("""(()=>{const v=e=>e&&!e.hidden&&e.getClientRects().length>0; const head=document.getElementById('cpHead'), H=document.getElementById('cpListH'),
       q=document.getElementById('cpQ'), nb=document.getElementById('cpNew'), s=document.getElementById('cpSort');
       const mid=e=>{const b=e.getBoundingClientRect(); return b.top+b.height/2};
       return {headShown:v(head)&&head.getBoundingClientRect().height>8, h:H.textContent, nbShown:v(nb), line:[H,s,q,nb].map(mid)}})()""")
    check(not h["headShown"], "list: ?builds has no separate Builds banner block")
    check(h["nbShown"] and max(h["line"]) - min(h["line"]) < 12, f"list: heading, sort, search and New build share one line ({[round(x) for x in h['line']]})")
    hs = pg.evaluate("[...document.querySelectorAll('#cpRows .brow')].slice(0,12).map(r=>Math.round(r.getBoundingClientRect().height))")
    check(all(60 <= x <= 68 for x in hs), f"list: PC rows are about 64 px ({hs})")
    p = pics_loaded(pg, "#cpRows .brow")
    bad = [x for x in p if x.get("none") or not x["w"] or abs(x["w"] / x["h"] - 16 / 9) > .02]
    check(p and not bad, f"list: every row has a loaded 16:9 picture ({len(p)} rows, bad {bad[:2]})")
    check(all(x.get("lazy") == "lazy" for x in p), "list: pictures are lazy-loaded")
    check(all(abs(x["bw"] - 96) <= 1 and abs(x["bh"] - 54) <= 1 for x in p if not x.get("none")), f"list: thumbnails are 96x54 on PC ({p[0].get('bw')}x{p[0].get('bh')})")
    check(all(re.search(r"assets/cards/[a-z]+-320\.jpg", x.get("src") or "") for x in p), "list: with no picture of its own a build shows its class picture")
    acc = pg.evaluate("(()=>{const r=document.querySelector('#cpRows .brow .br-pic'); return getComputedStyle(r,'::after').backgroundColor})()")
    check(acc not in ("", "rgba(0, 0, 0, 0)", "transparent"), f"list: a class-colour line sits under the picture ({acc})")
    # hover and keyboard focus show it larger
    pg.hover("#cpRows .brow:nth-child(2) .br-pic"); pg.wait_for_timeout(250)
    big = pg.evaluate("(()=>{const i=document.querySelector('#cpRows .brow:nth-child(2) .br-big'); const b=i.getBoundingClientRect(); return {w:Math.round(b.width),h:Math.round(b.height),vis:getComputedStyle(i).display!=='none'}})()")
    check(big["vis"] and big["w"] == 320 and big["h"] == 180, f"list: hovering a picture shows it at 320x180 ({big})")
    pg.mouse.move(5, 5); pg.wait_for_timeout(150)
    check(pg.evaluate("getComputedStyle(document.querySelector('#cpRows .brow:nth-child(2) .br-big')).display==='none'"), "list: the larger picture goes away when the pointer leaves")
    pg.focus("#cpRows .brow:nth-child(3) .br-main"); pg.keyboard.press("Shift+Tab"); pg.keyboard.press("Tab"); pg.wait_for_timeout(200)
    kf = pg.evaluate("(()=>{const i=document.querySelector('#cpRows .brow:nth-child(3) .br-big'); return getComputedStyle(i).display!=='none'})()")
    check(kf, "list: keyboard focus on a build shows its larger picture")
    t = pg.evaluate("(()=>{const r=document.querySelector('#cpRows .brow'); return {tags:r.querySelectorAll('.br-tags .tag').length?getComputedStyle(r.querySelector('.br-tags .tag')).borderTopWidth:'none', sub:r.querySelector('.br-sub').innerText}})()")
    check(t["tags"] in ("0px", "none"), f"list: tags are plain text ({t['tags']})")
    check(not pg.pe, f"list: no page errors on ?builds {pg.pe[:2]}"); pg.context.close()
    # class page keeps its banner, rows change
    pg = page(br); pg.goto(B + "?class=arbites"); ready(pg); rows_ready(pg)
    c = pg.evaluate("(()=>{const h=document.getElementById('cpHead'); const b=h.getBoundingClientRect(); return {h:b.height, shown:!h.hidden&&getComputedStyle(h).display!=='none', art:getComputedStyle(h.querySelector('.pgh-in'),'::before').backgroundImage, t:document.getElementById('cpTitle').innerText}})()")
    check(c["shown"] and c["h"] >= 90 and "url" in c["art"], f"list: class page keeps its banner ({round(c['h'])} px, art {c['art'][:40]})")
    p = pics_loaded(pg, "#cpRows .brow")
    check(p and all(not x.get("none") and x["w"] for x in p) and all("arbites-320" in (x.get("src") or "") for x in p), f"list: class page rows show the class picture ({len(p)})")
    check(not pg.pe, f"list: no page errors on a class page {pg.pe[:2]}"); pg.context.close()
    # profile and My builds rows
    pg = page(br); pg.goto(B + "?builds"); ready(pg); rows_ready(pg)
    pg.click("#cpRows .by a[data-user]"); pg.wait_for_selector("#upRows .brow", timeout=10000); pg.wait_for_timeout(300)
    p = pics_loaded(pg, "#upRows .brow")
    check(p and all(not x.get("none") and x["w"] for x in p), f"list: profile rows have pictures ({len(p)})")
    pg.click("#loginBtn"); pg.wait_for_selector("#fkName", timeout=8000); pg.fill("#fkName", "Picture Tester"); pg.click("#fkGo"); pg.wait_for_timeout(800)
    pg.evaluate("""(()=>{const db=JSON.parse(localStorage.getItem('dbp.sample.v4')); const me=JSON.parse(localStorage.getItem('dbp.sample.session'));
      db.builds[0].owner=me; db.builds[1].owner=me; localStorage.setItem('dbp.sample.v4',JSON.stringify(db))})()""")
    pg.goto(B + "?mine"); ready(pg); pg.wait_for_selector("#myRows .my-row", timeout=10000); pg.wait_for_timeout(300)
    p = pg.evaluate("[...document.querySelectorAll('#myRows .my-row')].map(r=>{const i=r.querySelector('.br-pic img'); return i?i.getAttribute('src'):null})")
    check(p and all(x and "cards/" in x for x in p), f"list: My builds rows have pictures ({p[:2]})")
    check(not pg.pe, f"list: no page errors on profile / My builds {pg.pe[:2]}"); pg.context.close()
    # every screen: no sideways scroll, touch targets, phone thumbnail on the left
    for dev, w in (("phone", 390), ("tablet", 820), ("laptop", 1366), ("desktop", 1920)):
        for addr in ("?builds", "?class=zealot"):
            pg = page(br, dev); pg.goto(B + addr); ready(pg); rows_ready(pg)
            check(pg.evaluate(NOSIDE), f"list: no sideways scroll at {w} on {addr}")
            if dev in ("phone", "tablet"):
                small = pg.evaluate("""[...document.querySelectorAll('#cpRows .brow:first-child button, #cpRows .brow:first-child a, .lst-tools button, .lst-tools .fld, #cpNew')].filter(e=>e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden'&&!e.closest('.br-tags')&&!e.closest('.by')).map(e=>{const b=e.getBoundingClientRect(); return [e.id||e.className||e.tagName, Math.round(b.width), Math.round(b.height)]}).filter(x=>x[2]<44||(x[1]<44&&!/br-main|by/.test(x[0])))""")
                small = [x for x in small if "by" not in str(x[0]) and "br-main" not in str(x[0])]
                check(not small, f"list: touch targets at least 44 px at {w} on {addr} {small[:3]}")
            if dev == "phone":
                g = pg.evaluate("(()=>{const r=document.querySelector('#cpRows .brow'), i=r.querySelector('.br-pic'), t=r.querySelector('.br-t'); const a=i.getBoundingClientRect(), b=t.getBoundingClientRect(); return {w:Math.round(a.width), left:a.right<=b.left+1}})()")
                check(126 <= g["w"] <= 140 and g["left"], f"list: phone thumbnail on the left, about 132 px ({g})")
            check(not pg.pe, f"list: no page errors at {w} on {addr} {pg.pe[:2]}"); pg.context.close()

def preview(br):
    import hashlib, glob
    h = hashlib.sha1()
    for f in sorted(glob.glob(os.path.join(ROOT, "assets", "cards", "*-1280.jpg"))): h.update(open(f, "rb").read())
    cv = re.search(r'CARD_V = "([a-z0-9]+)"', open(os.path.join(ROOT, "functions", "index.js")).read())
    check(cv and cv.group(1) == h.hexdigest()[:10], f"preview: CARD_V in functions/index.js matches the class cards ({cv and cv.group(1)} vs {h.hexdigest()[:10]})")
    node = subprocess.run(["node", os.path.join(ROOT, "tests", "test_phaseb.mjs")], cwd=ROOT, capture_output=True, text=True)
    out = node.stdout + node.stderr
    check(node.returncode == 0, "preview: node tests/test_phaseb.mjs passes" + ("" if node.returncode == 0 else " :: " + out[-600:]))
    # a shared build's page arrives with its class colour as theme-color (for the embed); a real browser gets the site's own back
    pg = page(br, "phone")
    html = open(os.path.join(ROOT, "index.html"), encoding="utf-8").read().replace('<meta name="theme-color" content="#11151b">', '<meta name="theme-color" content="#8fb4e0">')
    pg.route("**/index.html?l=sarb0xyz", lambda r: r.fulfill(status=200, content_type="text/html; charset=utf-8", body=html))
    pg.goto(B + "?l=sarb0xyz"); ready(pg)
    tc = pg.evaluate("document.querySelector('meta[name=\"theme-color\"]').content")
    check("#8fb4e0" in html and tc == "#11151b", f"preview: the browser's toolbar colour goes back to the site's own on a shared build ({tc})")
    pg.context.close()
    # share: the phone's own share sheet on touch, copy link otherwise
    pg = page(br, "phone")
    pg.add_init_script("window.__shared=[]; navigator.share=d=>{window.__shared.push(d); return Promise.resolve()}; navigator.canShare=()=>true;")
    pg.goto(B + "?l=sarb0xyz"); ready(pg); pg.wait_for_timeout(600)
    btn = pg.evaluate("(()=>{const b=document.getElementById('vbLink'); return b?{id:b.id,t:b.innerText}:null})()")
    check(btn is not None, f"preview: a shared build has a Share button on a phone ({btn})")
    if btn:
        pg.click("#vbLink"); pg.wait_for_timeout(400)
        s = pg.evaluate("window.__shared")
        check(btn["t"].strip() == "Share", f"preview: the button says Share on a phone ({btn['t']!r})")
        check(len(s) == 1 and "sarb0xyz" in s[0].get("url", "") and s[0].get("title"), f"preview: Share opens the phone's share sheet with title and link ({s})")
    check(not pg.pe, f"preview: no page errors on the phone {pg.pe[:2]}"); pg.context.close()
    pg = page(br, "laptop")
    pg.add_init_script("window.__shared=[]; navigator.share=d=>{window.__shared.push(d); return Promise.resolve()};")
    pg.context.grant_permissions(["clipboard-read", "clipboard-write"], origin="http://localhost:8767")
    pg.goto(B + "?l=sarb0xyz"); ready(pg); pg.wait_for_timeout(600)
    btn = pg.evaluate("(()=>{const b=document.getElementById('vbLink'); return b?{id:b.id,t:b.innerText}:null})()")
    if btn:
        pg.click("#vbLink"); pg.wait_for_timeout(400)
        clip = pg.evaluate("navigator.clipboard.readText().catch(()=>'')")
        check(btn["t"].strip() == "Copy link", f"preview: the button says Copy link on a PC ({btn['t']!r})")
        check(pg.evaluate("window.__shared.length") == 0 and "sarb0xyz" in clip, f"preview: on a PC, the button copies the link ({clip[:60]!r})")
    else: check(False, "preview: a shared build has a Share button on a PC")
    check(not pg.pe, f"preview: no page errors on a PC {pg.pe[:2]}"); pg.context.close()

def upload(br):
    FIX = os.path.join(ROOT, "tests", "pics", "photo.png")
    pg = page(br, "laptop"); pg.goto(B + "?resume=zealot"); ready(pg)
    # log in (sample copy: a pretend Discord account) and save the build publicly
    pg.click("#loginBtn"); pg.wait_for_selector("#fkName", timeout=8000); pg.fill("#fkName", "Picture Maker"); pg.click("#fkGo"); pg.wait_for_timeout(900)
    pg.click("#shareBuild"); pg.wait_for_selector("#shSaveSet:not([hidden])", timeout=8000); pg.wait_for_timeout(300)
    before = pg.evaluate("(()=>{const f=document.getElementById('shPicSet'); return {shown:!f.hidden, need:!document.getElementById('shPicNeed').hidden, own:document.querySelector('input[name=shPic][value=own]').disabled}})()")
    check(before["shown"] and before["need"] and before["own"], f"upload: before the build is saved, the Picture part says to save first ({before})")
    pg.fill("#shTitle", "Meme zealot"); pg.check('input[name="shSave"][value="public"]'); pg.click("#shMake")
    pg.wait_for_selector("#shOut:not([hidden])", timeout=10000); pg.wait_for_timeout(600)
    check(pg.evaluate("!document.querySelector('input[name=shPic][value=own]').disabled"), "upload: once saved, My own image can be chosen")
    check(pg.evaluate("document.querySelector('input[name=shPic][value=class]').checked"), "upload: Class banner (default) is chosen to start")
    pg.check('input[name="shPic"][value="own"]'); pg.wait_for_timeout(200)
    lead = pg.inner_text("#shPicOwn .pic-lead")
    check("screenshots, memes and YouTube-style thumbnails are all welcome" in lead, f"upload: the welcome line is there ({lead!r})")
    check("No nudity, hate, or harassment of real people" in pg.inner_text("#shPicOwn .pic-rules"), "upload: the rules line sits by the upload")
    pg.set_input_files("#shPicFile", FIX); pg.wait_for_selector("#shPicCrop:not([hidden])", timeout=5000); pg.wait_for_timeout(300)
    fr = pg.evaluate("(()=>{const b=document.getElementById('shPicFrame').getBoundingClientRect(); return {w:b.width,h:b.height,focus:document.activeElement.id}})()")
    check(abs(fr["w"] / fr["h"] - 16 / 9) < .02 and fr["focus"] == "shPicFrame", f"upload: a 16:9 crop frame opens and takes focus ({fr})")
    # drag, keys and zoom move the crop
    x0 = pg.evaluate("window.__pcx=()=>{const c=document.getElementById('shPicCv').getContext('2d'); return [...c.getImageData(320,180,1,1).data].join(',')}; __pcx()")
    pg.keyboard.press("ArrowDown"); pg.keyboard.press("ArrowDown"); pg.keyboard.press("ArrowDown"); pg.wait_for_timeout(100)
    x1 = pg.evaluate("__pcx()")
    b = pg.evaluate("(()=>{const r=document.getElementById('shPicFrame').getBoundingClientRect(); return [r.left+r.width/2, r.top+r.height/2]})()")
    pg.mouse.move(b[0], b[1]); pg.mouse.down(); pg.mouse.move(b[0], b[1] - 60, steps=5); pg.mouse.up(); pg.wait_for_timeout(100)
    pg.fill("#shPicZoom", "2"); pg.dispatch_event("#shPicZoom", "input"); pg.wait_for_timeout(100)
    x2 = pg.evaluate("__pcx()")
    check(x0 != x1 or x1 != x2, f"upload: dragging, arrow keys and zoom change what the frame shows ({x0} / {x1} / {x2})")
    pg.click("#shPicSave"); pg.wait_for_selector("#shPicMsg:not([hidden])", timeout=10000); pg.wait_for_timeout(400)
    msg = pg.inner_text("#shPicMsg")
    check("Picture saved" in msg, f"upload: saved ({msg!r})")
    now = pg.evaluate("(()=>{const i=document.getElementById('shPicNowImg'); return {shown:!document.getElementById('shPicNow').hidden, w:i.naturalWidth, h:i.naturalHeight, src:i.src.slice(0,23)}})()")
    check(now["shown"] and now["w"] == 320 and now["h"] == 180 and now["src"] == "data:image/jpeg;base64,", f"upload: the dialog shows the new 320x180 JPEG ({now})")
    bid = pg.evaluate("JSON.parse(localStorage.getItem('dbp.editing')||'{}').zealot")
    db = pg.evaluate(f"(()=>{{const b=JSON.parse(localStorage.getItem('dbp.sample.v4')).builds.find(x=>x.id==='{bid}'); return b&&b.pic?{{l:b.pic.l.length,s:b.pic.s.length}}:null}})()")
    check(db and db["l"] > db["s"] > 1000, f"upload: both sizes stored with the build ({db})")
    check(not pg.pe, f"upload: no page errors in the editor {pg.pe[:2]}")
    # the row and the build page show it
    pg.goto(B + "?class=zealot"); ready(pg); rows_ready(pg)
    p = pics_loaded(pg, "#cpRows .brow")
    mine = [x for x in p if x["id"] == bid]
    check(mine and mine[0]["src"].startswith("data:image/jpeg") and mine[0]["w"] == 320, f"upload: the class page row shows the picture ({mine[:1] and mine[0]['src'][:30]})")
    others = [x for x in p if x["id"] != bid]
    check(others and all("cards/zealot-320" in x["src"] for x in others), "upload: other builds keep the class picture")
    pg.goto(B + "?l=" + bid); ready(pg); pg.wait_for_timeout(800)
    vp = pg.evaluate("(()=>{const f=document.getElementById('vbPic'), i=document.getElementById('vbPicImg'); return {shown:!f.hidden&&f.getClientRects().length>0, w:i.naturalWidth}})()")
    check(vp["shown"] and vp["w"] == 1280, f"upload: the build page shows the 1280 picture ({vp})")
    pg.goto(B + "?l=sarb0xyz"); ready(pg); pg.wait_for_timeout(800)
    check(pg.evaluate("document.getElementById('vbPic').hidden"), "upload: a build without its own picture shows none in the header")
    # oversize and wrong files are refused
    r = pg.evaluate(f"""(async()=>{{const big=new Blob([new Uint8Array(1100000)],{{type:'image/jpeg'}}), fd=new FormData(); fd.append('l',big,'l.jpg'); fd.append('s',new Blob([new Uint8Array(10)]),'s.jpg');
        const a=await __dbpBL.apiForm('PUT','/api/builds/{bid}/picture',fd);
        const png=await (await fetch('tests/pics/notjpeg.png')).blob(), fd2=new FormData(); fd2.append('l',png,'l.jpg'); fd2.append('s',png,'s.jpg');
        const b=await __dbpBL.apiForm('PUT','/api/builds/{bid}/picture',fd2); return [a.status,b.status]}})()""")
    check(r == [413, 400], f"upload: over 1 MB refused, a PNG named .jpg refused ({r})")
    # remove: back to the class picture
    pg.goto(B + "?resume=zealot"); ready(pg); pg.click("#shareBuild"); pg.wait_for_selector("#shPicNow:not([hidden])", timeout=8000)
    check(pg.evaluate("document.querySelector('input[name=shPic][value=own]').checked"), "upload: reopening the dialog shows My own image with the current picture")
    pg.check('input[name="shPic"][value="class"]'); pg.wait_for_selector("#shPicOff:not([hidden])", timeout=3000)
    check(pg.evaluate("document.activeElement.id") == "shPicOffGo", "upload: choosing the class banner asks before removing, focus on Remove picture")
    pg.click("#shPicOffGo"); pg.wait_for_timeout(600)
    check("class banner again" in pg.inner_text("#shPicMsg"), "upload: removed, says the class banner is back")
    pg.goto(B + "?class=zealot"); ready(pg); rows_ready(pg)
    src = pg.evaluate(f"document.querySelector('#cpRows .brow[data-id=\"{bid}\"] .br-pic img').getAttribute('src')")
    check("cards/zealot-320" in src, f"upload: the row is back to the class picture ({src[:40]})")
    check(not pg.pe, f"upload: no page errors {pg.pe[:2]}"); pg.context.close()
    # phone: the crop works by touch-sized controls and nothing scrolls sideways
    pg = page(br, "phone"); pg.goto(B + "?resume=zealot"); ready(pg)
    pg.click("#loginBtn"); pg.wait_for_selector("#fkName", timeout=8000); pg.fill("#fkName", "Phone Maker"); pg.click("#fkGo"); pg.wait_for_timeout(900)
    pg.click("#shareBuild"); pg.wait_for_selector("#shSaveSet:not([hidden])", timeout=8000); pg.fill("#shTitle", "Phone meme"); pg.check('input[name="shSave"][value="private"]'); pg.click("#shMake")
    pg.wait_for_selector("#shOut:not([hidden])", timeout=10000); pg.wait_for_timeout(500)
    pg.check('input[name="shPic"][value="own"]'); pg.set_input_files("#shPicFile", FIX); pg.wait_for_selector("#shPicCrop:not([hidden])", timeout=5000); pg.wait_for_timeout(300)
    sm = pg.evaluate("[...document.querySelectorAll('#shPicCrop button, #shPicPick')].filter(e=>e.getClientRects().length).map(e=>Math.round(e.getBoundingClientRect().height)).filter(h=>h<44)")
    check(not sm, f"upload: picture buttons at least 44 px on a phone {sm}")
    check(pg.evaluate("(()=>{const d=document.querySelector('#shareDlg .sheet'); return d.scrollWidth<=d.clientWidth+1})()"), "upload: the dialog doesn't scroll sideways on a phone")
    pg.click("#shPicSave"); pg.wait_for_selector("#shPicMsg:not([hidden])", timeout=10000)
    check("makes the build public" in pg.inner_text("#shPicMsg") or "Picture saved" in pg.inner_text("#shPicMsg"), f"upload: saved on a private build ({pg.inner_text('#shPicMsg')!r})")
    check(not pg.pe, f"upload: no page errors on a phone {pg.pe[:2]}"); pg.context.close()
    # moderation: a Picture report offers Block from pictures and Remove picture
    pg = page(br, "laptop"); pg.goto(B + "?builds"); ready(pg); rows_ready(pg)
    pg.click("#loginBtn"); pg.wait_for_selector("#fkName", timeout=8000); pg.fill("#fkName", "Mod Person"); pg.select_option("#fkRole", "mod"); pg.click("#fkGo"); pg.wait_for_timeout(900)
    tiny = pg.evaluate("(()=>{const c=document.createElement('canvas'); c.width=320; c.height=180; return c.toDataURL('image/jpeg')})()")
    pg.evaluate("""t=>{const db=JSON.parse(localStorage.getItem('dbp.sample.v4')); const b=db.builds.find(x=>x.id==='szea0xyz'); b.pic={s:t,l:t};
      db.reports.unshift({id:db.seq++,kind:'build',target:'szea0xyz',reason:'picture',note:'my art',at:Math.floor(Date.now()/1000),status:'open'}); localStorage.setItem('dbp.sample.v4',JSON.stringify(db))}""", tiny)
    pg.goto(B + "?mod"); ready(pg); pg.wait_for_selector("#mdBody .md-row", timeout=8000); pg.wait_for_timeout(300)
    row = pg.locator("#mdBody .md-row", has_text="my art").first
    check(row.locator("[data-md-act=remove-picture]").count() == 1 and row.locator("[data-md-act=block-pictures]").count() == 1, "upload: a Picture report offers Remove picture and Block from pictures")
    row.locator("[data-md-act=block-pictures]").click(); row.locator("[data-md-go]").click(); pg.wait_for_timeout(600)
    check("can't add pictures" in pg.inner_text("#mdNote"), f"upload: blocking says so ({pg.inner_text('#mdNote')!r})")
    row = pg.locator("#mdBody .md-row", has_text="my art").first
    check("Can't add pictures" in row.inner_text(), f"upload: the report then shows the player can't add pictures ({row.inner_text()[:200]!r})")
    row.locator("[data-md-act=remove-picture]").click(); row.locator("[data-md-go]").click(); pg.wait_for_timeout(600)
    st = pg.evaluate("(()=>{const db=JSON.parse(localStorage.getItem('dbp.sample.v4')); return {pic:!!db.builds.find(x=>x.id==='szea0xyz').pic, open:db.reports.filter(r=>r.target==='szea0xyz'&&r.status==='open').length, log:db.log.slice(0,2).map(e=>e.action)}})()")
    check(not st["pic"] and st["open"] == 0 and st["log"] == ["remove-picture", "block-pictures"], f"upload: removing the picture clears it, closes the report and is logged ({st})")
    check(not pg.pe, f"upload: no page errors in moderation {pg.pe[:2]}"); pg.context.close()

srv = subprocess.Popen([sys.executable, "-m", "http.server", "8767"], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
try:
    time.sleep(0.8)
    with sync_playwright() as p:
        br = p.chromium.launch(executable_path="/usr/bin/google-chrome" if os.path.exists("/usr/bin/google-chrome") else None)
        for g in GROUPS: {"list": lst, "preview": preview, "upload": upload}[g](br)
        br.close()
finally:
    srv.terminate()
print(f"\n{len(errs)} failed" + ("" if not errs else ":\n  " + "\n  ".join(errs)))
sys.exit(1 if errs else 0)
