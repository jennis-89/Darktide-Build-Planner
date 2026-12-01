# Baseline perf probe for the next PR. Run a static server on :8767 from the repo root first.
import asyncio, json
from playwright.async_api import async_playwright
U="http://localhost:8767/index.html"
async def run(w,h,mobile):
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path="/usr/bin/google-chrome")
    c=await b.new_context(viewport={"width":w,"height":h},is_mobile=mobile,has_touch=mobile)
    if mobile:
      cdp0=None
    pg=await c.new_page()
    await pg.add_init_script("""window.__cls=0;new PerformanceObserver(l=>{for(const e of l.getEntries()) if(!e.hadRecentInput) window.__cls+=e.value}).observe({type:'layout-shift',buffered:true});
      window.__fcp=0;new PerformanceObserver(l=>{for(const e of l.getEntries()) if(e.name==='first-contentful-paint') window.__fcp=e.startTime}).observe({type:'paint',buffered:true});""")
    await pg.goto(U,wait_until="load")
    pick=await pg.evaluate("""()=>new Promise(r=>{const t0=performance.now();(function f(){const g=document.querySelector('#classGrid .ccard');if(g&&g.offsetHeight) r(performance.now()); else requestAnimationFrame(f)})()})""")
    fcp=await pg.evaluate("window.__fcp")
    await pg.wait_for_load_state("networkidle")
    await pg.locator("#classGrid .ccard").first.click(); await pg.wait_for_timeout(1200)
    nb=pg.locator("button:visible").filter(has_text="New build").first
    if await nb.count(): await nb.click(); await pg.wait_for_timeout(1500)
    await pg.evaluate("window.__cls=0")
    t=await pg.evaluate("""async()=>{const t0=performance.now();document.querySelector('.tabs button[data-tab="analysis"]').click();await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));return performance.now()-t0}""")
    await pg.wait_for_timeout(1500)
    cls=await pg.evaluate("window.__cls")
    imgs=await pg.evaluate("""()=>performance.getEntriesByType('resource').filter(e=>/\\.(webp|png|jpg)/.test(e.name)).reduce((a,e)=>a+(e.transferSize||e.encodedBodySize||0),0)""")
    await b.close()
    return dict(view=f"{w}x{h}",fcp_ms=round(fcp),picker_visible_ms=round(pick),analysis_switch_ms=round(t),analysis_cls=round(cls,3),image_bytes_kb=round(imgs/1024))
async def main():
  for a in [(1440,900,False),(390,844,True)]: print(json.dumps(await run(*a)))
asyncio.run(main())
