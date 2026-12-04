import asyncio, json, urllib.parse
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        ctx=await b.new_context(viewport={"width":1440,"height":800}, permissions=["clipboard-read","clipboard-write"])
        pg=await ctx.new_page(); errs=[]
        pg.on("pageerror",lambda e:errs.append(str(e)))
        await pg.goto("http://localhost:8767/",wait_until="networkidle")
        await pg.locator("#classGrid .ccard").filter(has_text="VETERAN").first.click(); await pg.wait_for_timeout(800); await pg.locator("#cpNew").click(); await pg.wait_for_timeout(900)
        # pick a few talents so the build is "mine"
        for _ in range(4):
            await pg.evaluate("document.querySelector('#treeSvg g.tn.av')&&document.querySelector('#treeSvg g.tn.av').dispatchEvent(new MouseEvent('click',{bubbles:true}))"); await pg.wait_for_timeout(120)
        mine=await pg.evaluate("localStorage.getItem(Object.values(CLASSES).find(c=>c===cls).key)")
        # share dialog
        await pg.locator("#shareBuild").click(); await pg.wait_for_timeout(300)
        await pg.fill("#shTitle","Plasma sharpshooter")
        for k in ["elite","special","havoc","horde"]:
            el=pg.locator(f'#shTags input[value="{k}"]')
            if await el.is_enabled(): await el.check()
        print("tags checked:",await pg.evaluate("[...document.querySelectorAll('#shTags input:checked')].map(x=>x.value)"),"4th disabled:",await pg.evaluate("document.querySelector('#shTags input[value=horde]').disabled"))
        await pg.fill("#shDesc","Kill specials at range, stay behind the Ogryn.")
        await pg.screenshot(path="/home/claude/shots/r1_sharedlg.png")
        await pg.locator("#shMake").click(); await pg.wait_for_timeout(800)
        out=await pg.locator("#shOut").inner_text(); url=out.split("\n")[-1].strip()
        print("share output:",out[:80],"...", "len",len(url))
        await pg.locator("#shClose").click()
        # open the link as a visitor who has their own different Veteran build saved
        pg2=await ctx.new_page(); pg2.on("pageerror",lambda e:errs.append("v:"+str(e)))
        await pg2.goto("http://localhost:8767/",wait_until="networkidle")
        await pg2.evaluate("""()=>{const k=CLASSES.veteran.key; localStorage.setItem(k, JSON.stringify({v:1,picked:[],tab:'gear'}))}""")
        visitor_before=await pg2.evaluate("localStorage.getItem(CLASSES.veteran.key)")
        await pg2.goto(url.replace("http://localhost:8767","http://localhost:8767"),wait_until="networkidle"); await pg2.wait_for_timeout(1200)
        v=await pg2.evaluate("""()=>({viewing:document.body.classList.contains('viewing'),title:document.getElementById('vbTitle').textContent,tags:[...document.querySelectorAll('#vbTags .tag')].map(t=>t.textContent),desc:document.getElementById('vbDesc').textContent,
          picked:state.picked.length, tabsHidden:getComputedStyle(document.querySelector('.tabs')).display==='none', gearShown:!document.getElementById('panel-gear').hidden&&getComputedStyle(document.getElementById('panel-gear')).display!=='none', url:location.href})""")
        print("visitor view:",json.dumps(v))
        # try to edit: click an available node
        before=await pg2.evaluate("state.picked.length")
        await pg2.evaluate("const g=document.querySelector('#treeSvg g.tn.av'); g&&g.dispatchEvent(new MouseEvent('click',{bubbles:true}))"); await pg2.wait_for_timeout(200)
        print("edit blocked:",before==await pg2.evaluate("state.picked.length"), "| visitor's own build untouched:", visitor_before==await pg2.evaluate("localStorage.getItem(CLASSES.veteran.key)"))
        await pg2.screenshot(path="/home/claude/shots/r1_view.png")
        await pg2.screenshot(path="/home/claude/shots/r1_view_full.png",full_page=True)
        # Test this build (replaced Customise on 2 Dec): a sandbox, nothing saved over the visitor's own build
        await pg2.locator("#numChange").click(); await pg2.wait_for_timeout(1500)
        print("test this build:",await pg2.evaluate("({viewing:document.body.classList.contains('viewing'),testing:document.body.classList.contains('testing'),btn:document.getElementById('copyEdit').textContent,cond:!document.getElementById('condSec').hidden,ownUntouched:localStorage.getItem(CLASSES.veteran.key)===%s})" % json.dumps(visitor_before)))
        # preview from share dialog in first page
        await pg.locator("#shareBuild").click(); await pg.locator("#shPreview").click(); await pg.wait_for_timeout(800)
        print("preview:",await pg.evaluate("({viewing:document.body.classList.contains('viewing'),btn:document.getElementById('copyEdit').textContent,kicker:document.getElementById('vbClass').textContent})"))
        await pg.locator("#copyEdit").click(); await pg.wait_for_timeout(500)
        print("back to editing, own build intact:",await pg.evaluate("localStorage.getItem(Object.values(CLASSES).find(c=>c===cls).key)")==mine or "(changed: tab only?)")
        # banner toggle + home
        await pg.locator("#clsName").click(); await pg.wait_for_timeout(300)
        print("banner open:",await pg.evaluate("getComputedStyle(document.getElementById('hero')).display!=='none'"))
        await pg.screenshot(path="/home/claude/shots/r1_banner_open.png")
        await pg.locator("#clsName").click(); await pg.locator("#homeLink").click(); await pg.wait_for_timeout(300)
        print("home shows picker:",await pg.evaluate("!document.getElementById('front').hidden&&document.getElementById('app').hidden"))
        print("errors:",errs[:6])
        await b.close()
asyncio.run(main())
