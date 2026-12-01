# Perf probe for PR #5. Run a static server on :8767 from the repo root first; pass another base URL to compare.
#   python3 tests/perf_baseline.py [http://localhost:8768/index.html]
# Columns: first paint and class picker visible (normal CPU and 4x slower CPU), layout shift on the front page,
# Analysis tab open time and layout shift on an empty build and on a full 30-point build (4x slower CPU),
# image KB on the front page. "Picker, slow data" holds the data file back 0.5 s (about 500 KB compressed on a 10 Mbit/s phone
# connection), because locally it arrives instantly and hides the difference.
import asyncio, json, re, sys
from playwright.async_api import async_playwright
U = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8767/index.html"
S = json.load(open("tests/samples.json"))
INIT = """window.__cls=0;new PerformanceObserver(l=>{for(const e of l.getEntries()) if(!e.hadRecentInput) window.__cls+=e.value}).observe({type:'layout-shift',buffered:true});
window.__fcp=0;new PerformanceObserver(l=>{for(const e of l.getEntries()) if(e.name==='first-contentful-paint') window.__fcp=e.startTime}).observe({type:'paint',buffered:true});"""
PICK = """()=>new Promise(r=>{(function f(){const g=document.querySelector('#classGrid .ccard');if(g&&g.offsetHeight&&!document.getElementById('front').hidden) r(performance.now()); else requestAnimationFrame(f)})()})"""
TAB = """async()=>{window.__cls=0;const t0=performance.now();document.querySelector('.tabs button[data-tab="analysis"]').click();await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));return performance.now()-t0}"""
async def ctx_for(b, w, h, mob, dpr, thr):
    c = await b.new_context(viewport={"width": w, "height": h}, is_mobile=mob, has_touch=mob, device_scale_factor=dpr)
    pg = await c.new_page(); await pg.add_init_script(INIT)
    if thr: await (await c.new_cdp_session(pg)).send("Emulation.setCPUThrottlingRate", {"rate": thr})
    return c, pg
async def front(b, w, h, mob, dpr, thr, delay=0):
    c, pg = await ctx_for(b, w, h, mob, dpr, thr)
    if delay:
        async def slow(route): await asyncio.sleep(delay); await route.continue_()
        await pg.route(re.compile(r".*/assets/db\.[0-9a-f]+\.js$"), slow)
    await pg.goto(U, wait_until="commit"); pick = await pg.evaluate(PICK)
    await pg.wait_for_load_state("networkidle"); await pg.wait_for_timeout(800)
    r = dict(fcp=round(await pg.evaluate("window.__fcp")), picker=round(pick), front_cls=round(await pg.evaluate("window.__cls"), 3))
    await pg.evaluate("window.scrollTo(0,document.body.scrollHeight)"); await pg.wait_for_timeout(1200)
    r["img_kb"] = round(await pg.evaluate("""()=>performance.getEntriesByType('resource').filter(e=>/\\.(webp|png|jpg)/.test(e.name)).reduce((a,e)=>a+(e.encodedBodySize||e.transferSize||0),0)""") / 1024)
    await c.close(); return r
async def analysis(b, w, h, mob, thr, full):
    c, pg = await ctx_for(b, w, h, mob, 1, thr)
    if full:
        await pg.goto(U + "?b=" + S["arbites"][0]); await pg.wait_for_timeout(2500)
        await pg.get_by_role("button", name="Copy and edit").click(); await pg.wait_for_timeout(2500)
    else:
        await pg.goto(U); await pg.wait_for_load_state("networkidle")
        await pg.locator("#classGrid .ccard").first.click(); await pg.wait_for_timeout(1500)
        nb = pg.locator("button:visible").filter(has_text="New build").first
        if await nb.count(): await nb.click(); await pg.wait_for_timeout(1500)
    t = await pg.evaluate(TAB)
    await pg.wait_for_function("!document.querySelector('.rank-wait')", timeout=120000); await pg.wait_for_timeout(500)
    r = (round(t), round(await pg.evaluate("window.__cls"), 3)); await c.close(); return r
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        print("| View | First paint | Picker visible | Picker, 4x CPU | Picker, slow data, 4x CPU | Front-page shift | Analysis open / shift, empty build | Analysis open / shift, full build, 4x CPU | Front images 1x / 2x / 3x |")
        print("|---|---|---|---|---|---|---|---|---|")
        for w, h, mob in [(1440, 900, False), (390, 844, True)]:
            f1 = await front(b, w, h, mob, 1, 0); f4 = await front(b, w, h, mob, 1, 4); fs = await front(b, w, h, mob, 1, 4, 0.5)
            i2 = (await front(b, w, h, mob, 2, 0))["img_kb"]; i3 = (await front(b, w, h, mob, 3, 0))["img_kb"]
            ae = await analysis(b, w, h, mob, 0, False); af = await analysis(b, w, h, mob, 4, True)
            print(f"| {w}x{h} | {f1['fcp']} ms | {f1['picker']} ms | {f4['picker']} ms | {fs['picker']} ms | {f1['front_cls']} | {ae[0]} ms / {ae[1]} | {af[0]} ms / {af[1]} | {f1['img_kb']} / {i2} / {i3} KB |")
        await b.close()
asyncio.run(main())
