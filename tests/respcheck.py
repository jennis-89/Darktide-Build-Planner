from playwright.sync_api import sync_playwright
U="http://localhost:8767/index.html"
VP=[(360,740,True),(390,844,True),(844,390,True),(768,1024,True),(1024,768,True),(1366,768,False),(1440,900,False),(1920,1080,False),(2560,1440,False)]
issues=[]
with sync_playwright() as p:
    br=p.chromium.launch(executable_path="/usr/bin/google-chrome")
    for w,h,touch in VP:
        ctx=br.new_context(viewport={"width":w,"height":h},is_mobile=touch and w<900,has_touch=touch); pg=ctx.new_page()
        errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
        pg.add_init_script("window.__cls=0;new PerformanceObserver(l=>{for(const e of l.getEntries())if(!e.hadRecentInput)window.__cls+=e.value}).observe({type:'layout-shift',buffered:true})")
        pg.goto(U); pg.wait_for_timeout(1800)
        front=pg.evaluate("()=>({over:document.documentElement.scrollWidth-innerWidth,cls:Math.round(window.__cls*1000)/1000,cols:getComputedStyle(document.getElementById('classGrid')).gridTemplateColumns.split(' ').length})")
        out={"front":front}
        for c in ["zealot","ogryn","arbites"]:
            pg.goto(U+"?class="+c); pg.wait_for_timeout(1200)
            out["banner_"+c]=pg.evaluate("()=>{const n=document.querySelector('#hero .dos-name'),d=document.querySelector('#hero .dossier'),o=document.querySelector('#hero .dos-oath');return {nameOver:Math.round(n.getBoundingClientRect().right-d.getBoundingClientRect().right),oathCut:o?o.scrollWidth>o.clientWidth+1:false}}")
            pg.click("#cpNew"); pg.wait_for_timeout(1200)
            out["app_"+c]=pg.evaluate("""()=>{const n=document.getElementById('clsName');const sb=document.getElementById('sumbar'),tb=document.getElementById('topbar');
              const sticky=(getComputedStyle(sb).position==='sticky'?sb.offsetHeight:0)+(getComputedStyle(tb).position==='sticky'?tb.offsetHeight:0);
              const btns=['changeClass','shareBuild'].map(id=>Math.round(document.getElementById(id).getBoundingClientRect().height));
              const nodes=[...document.querySelectorAll('#treeSvg g.tn')].slice(0,5).map(g=>Math.round(g.getBoundingClientRect().width));
              return {nameCut:n.scrollWidth>n.clientWidth+1,stickyPct:Math.round(sticky/innerHeight*100),btnH:btns,node:Math.min(...nodes),over:document.documentElement.scrollWidth-innerWidth}}""")
        if touch:
            out["targets"]=pg.evaluate("""()=>[...document.querySelectorAll('#changeClass,#shareBuild,.tabs button,.sgm button,.tree-zoom')].filter(e=>e.offsetParent).map(e=>Math.round(e.getBoundingClientRect().height)).reduce((a,b)=>Math.min(a,b),99)""")
        pg.click("#shareBuild"); pg.wait_for_timeout(400)
        out["dialogBtnsVisible"]=pg.evaluate("()=>{const b=document.getElementById('shMake').getBoundingClientRect();return b.bottom<=innerHeight&&b.top>=0}")
        print(f"{w}x{h}", out, errs)
        ctx.close()
    br.close()
