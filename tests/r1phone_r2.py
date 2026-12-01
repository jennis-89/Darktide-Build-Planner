import asyncio, json
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        ctx=await b.new_context(viewport={"width":390,"height":844},device_scale_factor=1,is_mobile=True,has_touch=True)
        pg=await ctx.new_page(); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
        await pg.goto("http://localhost:8767/",wait_until="networkidle")
        await pg.locator("#classGrid .ccard").filter(has_text="OGRYN").first.click(); await pg.wait_for_timeout(900); await pg.locator("#cpNew").click(); await pg.wait_for_timeout(900)
        print(await pg.evaluate("""()=>{const R=s=>{const e=document.querySelector(s);if(!e)return null;const b=e.getBoundingClientRect();return [Math.round(b.top+scrollY),Math.round(b.height),Math.round(b.width)]};return {top:R('#topbar'),sum:R('#sumbar'),tabs:R('.tabs'),svg:R('#treeSvg'),sw:document.documentElement.scrollWidth}}"""))
        await pg.screenshot(path="/home/claude/shots/r1p_talents.png")
        await pg.locator('.tabs button[data-tab="analysis"]').click(); await pg.wait_for_timeout(2500)
        await pg.screenshot(path="/home/claude/shots/r1p_analysis.png",full_page=True)
        print("analysis h:",await pg.evaluate("document.getElementById('panel-results').getBoundingClientRect().height|0"),"sw:",await pg.evaluate("document.documentElement.scrollWidth"))
        await pg.locator("#shareBuild").click(); await pg.wait_for_timeout(300)
        await pg.screenshot(path="/home/claude/shots/r1p_share.png")
        await pg.locator("#shPreview").click(); await pg.wait_for_timeout(900)
        await pg.screenshot(path="/home/claude/shots/r1p_view.png")
        print("errors:",errs)
        await b.close()
asyncio.run(main())
