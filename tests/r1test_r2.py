import asyncio, json
from playwright.async_api import async_playwright
CL=["Arbites","Skitarii","HIVE SCUM","OGRYN","VETERAN","ZEALOT","PSYKER"]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        pg=await b.new_page(viewport={"width":1440,"height":800}); errs=[]
        pg.on("pageerror",lambda e:errs.append(str(e))); pg.on("console",lambda m:errs.append(m.text) if m.type=="error" else None)
        await pg.goto("http://localhost:8767/",wait_until="networkidle")
        per={}
        for c in CL:
            if await pg.locator("#app").is_visible(): await pg.locator("#homeLink").click(); await pg.wait_for_timeout(200)
            await pg.locator("#classGrid .ccard").filter(has_text=c).first.click(); await pg.wait_for_timeout(900); await pg.locator("#cpNew").click(); await pg.wait_for_timeout(900)
            await pg.locator('.tabs button[data-tab="talents"]').click(); await pg.wait_for_timeout(300)
            per[c]=await pg.evaluate("""()=>{const R=s=>{const e=document.querySelector(s);if(!e)return null;const b=e.getBoundingClientRect();return [Math.round(b.top+scrollY),Math.round(b.height),Math.round(b.width)]};
              return {top:R('#topbar'),hero:R('#hero'),sum:R('#sumbar'),tabs:R('.tabs'),svg:R('#treeSvg'),treeh:getComputedStyle(document.documentElement).getPropertyValue('--treeh'),h2font:getComputedStyle(document.querySelector('#app h2')).fontFamily.split(',')[0],clsFont:getComputedStyle(document.getElementById('clsName')).fontFamily.split(',')[0]}}""")
        for c,v in per.items(): print(c,json.dumps(v))
        # whole tree visible after scrolling so the sticky bars sit at top?
        vis=await pg.evaluate("""()=>{const s=document.getElementById('treeSvg').getBoundingClientRect();return {svgTop:Math.round(s.top),svgBottom:Math.round(s.bottom),vh:innerHeight}}""")
        print("at page top:",vis)
        await pg.evaluate("window.scrollTo(0,document.querySelector('.tree-head').getBoundingClientRect().top+scrollY-document.getElementById('topbar').offsetHeight-document.getElementById('sumbar').offsetHeight-8)")
        await pg.wait_for_timeout(300)
        print("scrolled:",await pg.evaluate("""()=>{const s=document.getElementById('treeSvg').getBoundingClientRect();return {svgTop:Math.round(s.top),svgBottom:Math.round(s.bottom),vh:innerHeight,scrollY:Math.round(scrollY)}}"""))
        await pg.evaluate("window.scrollTo(0,0)")
        await pg.screenshot(path="/home/claude/shots/r1_talents.png")
        # speed: settings on talents tab, then analysis
        async def t(js):
            return await pg.evaluate("""async(js)=>{const t0=performance.now();eval(js);await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));return Math.round(performance.now()-t0)}""",js)
        await pg.evaluate("""()=>{window.__lt=[];new PerformanceObserver(l=>{for(const e of l.getEntries())window.__lt.push(Math.round(e.duration))}).observe({type:'longtask',buffered:false})}""")
        for i,lab in enumerate(["Cold","Flowing","Max"]):
            print("talents tab |",lab,await t(f"document.querySelectorAll('#combat button')[{i}].click()"),"ms")
        await pg.wait_for_timeout(1500)
        print("long tasks on talents tab after switches:",await pg.evaluate("window.__lt.splice(0)"))
        print("open analysis:",await t("document.querySelector('.tabs button[data-tab=analysis]').click()"),"ms")
        await pg.wait_for_timeout(200)
        print("  placeholder shown:",await pg.evaluate("!!document.querySelector('.rank-wait')"))
        # while computing, click a combat button: is the page responsive?
        print("  click during compute:",await t("document.querySelectorAll('#combat button')[0].click()"),"ms")
        for k in range(40):
            await pg.wait_for_timeout(250)
            if not await pg.evaluate("!!document.querySelector('.rank-wait')"): break
        print("  best changes ready after ~",(k+1)*250,"ms; cards:",await pg.evaluate("document.querySelectorAll('#rankListM .bcard, #rankListM .bline').length"))
        lt=await pg.evaluate("window.__lt.splice(0)"); print("  longest task during compute:",max(lt) if lt else 0,"ms; tasks>50ms:",len([x for x in lt if x>50]))
        # cached: go to talents and back
        await t("document.querySelector('.tabs button[data-tab=talents]').click()")
        print("back to analysis (cached):",await t("document.querySelector('.tabs button[data-tab=analysis]').click()"),"ms; waiting:",await pg.evaluate("!!document.querySelector('.rank-wait')"))
        # accordions
        print("accordions:",await pg.evaluate("[...document.querySelectorAll('#panel-results details.acc')].map(d=>d.querySelector('summary').textContent.trim().slice(0,30)+(d.open?' (open)':''))"))
        await pg.evaluate("document.getElementById('accStats').open=true"); await pg.wait_for_timeout(500)
        print("stats drawn:",await pg.evaluate("document.getElementById('statOut').children.length"))
        await pg.evaluate("document.getElementById('accSyn').open=true"); await pg.wait_for_timeout(500)
        print("syn drawn:",await pg.evaluate("document.getElementById('synOut').children.length"))
        await pg.screenshot(path="/home/claude/shots/r1_analysis.png",full_page=True)
        print("errors:",errs[:8])
        await b.close()
asyncio.run(main())
