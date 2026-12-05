# Sweep for "what adds the damage" (the Breakpoints breakdown), Dec 2026. Starts its own servers and stops them.
#   python3 tests/sweep_sources.py [part1] [part2] [--seed N] [--class arbites,...]
# Part 1: every class, every weapon either slot can use, three builds per class (empty; seeded random; seeded random with
#   Weakspot hit + Critical hit ticked and Cold buffs), a fixed set of enemies covering every armour and kind, both hit
#   locations. The card's figures come from the page's own bdFigures/bdSources/bdTop/bdBody; the test recomputes every
#   line straight from hit() and checks it against the table's own enemyCalc.
# Part 2: every class at phone, tablet and desktop: a seeded random build with both weapons, Analysis tab, Breakpoints,
#   four breakdowns (different armour and kind, rotating per class), layout checks with the page's own layout, and one
#   screenshot per class per size in /tmp/sweep/<class>_<size>.png. Then the build page (sarb0xyz, sarb2xyz) and the Test view.
import sys, os, json, time, socket, subprocess
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = "/tmp/sweep"; os.makedirs(OUT, exist_ok=True)
args = sys.argv[1:]
SEED = int(args[args.index("--seed") + 1]) if "--seed" in args else 20261205
ONLY = args[args.index("--class") + 1].split(",") if "--class" in args else None
PARTS = [a for a in args if a in ("part1", "part2")] or ["part1", "part2"]
PORT = 8773
fails = []
def check(c, m):
    if not c: fails.append(m); print("FAIL " + m[:600])
    return c
def serve():
    p = subprocess.Popen(["python3", "/home/claude/scripts/serve.py", ROOT, str(PORT)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    for _ in range(60):
        try: socket.create_connection(("localhost", PORT), timeout=0.2).close(); break
        except Exception: time.sleep(0.1)
    return p
def ready(pg): pg.wait_for_function("window.__dbpReady===true", timeout=30000); pg.wait_for_timeout(900)
B = f"http://localhost:{PORT}/index.html"

# ---- shared page-side helpers: a seeded random generator and a seeded random build ----
LIB = r"""
window.__sw = (()=>{
 const rng=seed=>{let a=0; for(const ch of String(seed))a=(Math.imul(a^ch.charCodeAt(0),2654435761)+0x9e3779b9)|0; return ()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
 const pick=(r,a)=>a[Math.floor(r()*a.length)];
 /* random legal talent picks to the full point count, run on a scratch state; force = a talent key to reach first */
 function talents(r,force){const keep=state; state={...structuredClone(state),picked:[]};
  /* reach a node: pick its parents first (all of them for a node that needs all, else the first reachable) */
  const reach=(i,d)=>{const n=NODE[i]; if(!n||state.picked.includes(i)||d>40)return state.picked.includes(i); if(canPick(n,pickedSet())){state.picked.push(i);return true}
   for(const p of n.pa||[]){if(!state.picked.includes(p))reach(p,d+1); if(!n.ap&&canPick(n,pickedSet()))break}
   if(canPick(n,pickedSet())){state.picked.push(i);return true} return false};
  try{ if(force){const t=TREE.nodes.find(n=>n.k===force); if(t)reach(t.i,0)}
   for(let g=0;g<400;g++){const P=pickedSet(), c=TREE.nodes.filter(n=>canPick(n,P)); if(!c.length)break; state.picked.push(pick(r,c).i)}
   prune(); return state.picked.slice()} finally{state=keep}}
 function acts(r,picked){const a={}; for(const i of picked){const T=TAL[NODE[i].k]; if(T&&T.mode==="stack")a[NODE[i].k]={s:Math.floor(r()*(T.max+1))}; if(T&&T.fx&&r()<0.08)a[NODE[i].k]={...(a[NODE[i].k]||{}),on:false}} return a}
 /* random blessings (up to 2, random stacks), perks (2 of the weapon's), sometimes an Other buffs row, a random attack */
 function weaponBits(r,S,forceBl){return withState(S,()=>{const w=weapon(), dmg=w.b.filter(b=>b.length>2), bl={};
   const want=[...(forceBl&&dmg.some(b=>b[0]===forceBl)?[forceBl]:[])]; while(want.length<Math.min(2,dmg.length)&&r()<0.85){const b=pick(r,dmg)[0]; if(!want.includes(b))want.push(b)}
   for(const n of want){const b=dmg.find(x=>x[0]===n); bl[n]={on:true,s:1+Math.floor(r()*b[5])}}
   const mods=[]; const ps=w.p.slice(); for(let k=0;k<2&&ps.length;k++){const p=ps.splice(Math.floor(r()*ps.length),1)[0]; mods.push({name:p[0],type:p[1],target:p[2],val:p[3]+Math.round(r()*(p[4]-p[3])),perk:true})}
   if(r()<0.35){const ty=pick(r,Object.keys(TYPES)), tg=pick(r,Object.keys(TARGETS)); mods.push({name:"Sweep buff "+ty+" "+tg,type:ty,target:tg,val:5+Math.floor(r()*30)})}
   const atk=Math.floor(r()*w.x.length), spec=!!w.x[atk].sp&&r()<0.6;
   return {bl,mods,atk,spec}})}
 return {rng,pick,talents,acts,weaponBits};
})();
"""

# ---- part 1, in the page: one class, every weapon, three builds ----
P1 = r"""([seed,clsId,enemies])=>{const sw=window.__sw, out={cards:0,lines:0,weapons:0,fails:[],slots:{melee:0,ranged:0}}, EPS=0.05;
 const fail=m=>{if(out.fails.length<60)out.fails.push(m)};
 const bad=/NaN|undefined|Infinity/;
 const ENS=enemies.map(k=>EN.rows.find(r=>r.k===k)).filter(Boolean);
 const builds=[["empty",null],["random",sw.rng(seed+":"+clsId+":b2")],["weak-crit-cold",sw.rng(seed+":"+clsId+":b3")]];
 const tp={}; for(const [bn,r] of builds)tp[bn]=r?{picked:sw.talents(r),r}:{picked:[]};
 for(const [bn] of builds)if(tp[bn].r)tp[bn].act=sw.acts(tp[bn].r,tp[bn].picked);
 const DT=new Set(["dmg","str","ws","fin","crit","critws","rend","brit","tmod","tmul"]);
 for(const sl of ["melee","ranged"]){const base=slotState(sl);
  for(const fam of Object.keys(FAM).filter(f=>slotOfFam(f)===sl))for(const w of FAM[fam]){out.weapons++; out.slots[sl]++;
   for(const [bn] of builds){const T=tp[bn], wr=T.r?sw.rng(seed+":"+clsId+":"+bn+":"+w.n):null;
    let S={...structuredClone(base),family:fam,mark:w.n,atk:0,spec:false,bl:{},mods:[],picked:T.picked.slice(),act:structuredClone(T.act||{}),weak:false,crit:false,combat:"max",stats:{},roll:80,fof:false,sfb:false};
    if(wr){Object.assign(S,sw.weaponBits(wr,S)); S.fof=wr()<0.5; S.sfb=wr()<0.5}
    if(bn==="weak-crit-cold"){S.weak=true;S.crit=true;S.combat="cold"}
    const tag=`seed=${seed} class=${clsId} build=${bn} weapon=${w.n} atk=${S.atk}${S.spec?" (special)":""}`;
    withState(S,()=>{
     for(const en of ENS){
      const zones=[false,...(en.hw?[true]:[])];
      for(const head of zones){out.cards++; const where=`${tag} enemy=${en.n} loc=${head?"head":"body"}`;
       try{
        const F=bdFigures(en,head), L=bdSources(en,head,F), armN=ARMOURS[F.ai].n;
        const div=document.createElement("div"); div.innerHTML=bdTop(F,armN)+bdBody(F,L,"sw");
        const txt=div.textContent+" "+[F.n1,F.n0,F.nb].map(bdN).join(" ")+(div.innerHTML.match(/(?:style|aria-label)="[^"]*"/g)||[]).join(" ");
        if(bad.test(txt))fail(`${where}: text has NaN/undefined/Infinity: ${txt.match(/.{0,40}(NaN|undefined|Infinity).{0,20}/)[0]}`);
        if(Math.abs(F.base+F.tal+F.wpn-F.full)>EPS)fail(`${where}: base ${F.base} + talents ${F.tal} + weapon ${F.wpn} != ${F.full}`);
        /* the table's own figures for the hit in use (enemyCalc, as the Breakpoints table runs it) */
        const S2={...state,weak:head}, mainHead=!!state.weak&&!!en.hw;
        if(head===mainHead){const t=enemyCalc(en,true), b=enemyCalc(en,false);
         if(Math.abs(t.lo.dmg-F.full)>1e-9||t.n!==F.n1&&!(isNaN(t.n)&&isNaN(F.n1)))fail(`${where}: card ${F.full}/${F.n1} != table ${t.lo.dmg}/${t.n}`);
         if(b.n!==F.n0)fail(`${where}: without talents ${F.n0} != table ${b.n}`)}
        /* every line, recomputed straight from hit() with that one source taken off */
        const dm=s=>withState(s,()=>{const zi=zoneOf(en),c=ectx(en);return hit(zi.ai,{tal:true,...c,hp75:false}).dmg});
        const full=dm(S2); if(Math.abs(full-F.full)>1e-9)fail(`${where}: build damage ${F.full} != hit() ${full}`);
        const exp=[]; const extra=[];
        for(const i of S2.picked){const n=NODE[i], TT=n&&TAL[n.k], d=full-dm({...S2,picked:S2.picked.filter(x=>x!==i)});
         const fed=TT&&TT.fx&&TT.fx.some(f=>DT.has(f.t)&&(!f.w||f.w==="both"||f.w===sl));
         if(fed||Math.abs(d)>1e-9)exp.push(["tal",TT.n,d])}   /* a talent with no damage effect is listed when taking it off changes the hit */
        for(const [n,st] of Object.entries(S2.bl||{})){if(!st||!st.on)continue; const b=blList().find(x=>x[0]===n); const d=full-dm({...S2,bl:{...S2.bl,[n]:{...st,on:false}}});
         if(b&&b.length>2)exp.push(["wpn",n,d]); else if(Math.abs(d)>1e-9)extra.push(`blessing ${n} (not listed) changes the hit by ${d.toFixed(2)}`)}
        S2.mods.forEach((m,j)=>{const d=full-dm({...S2,mods:S2.mods.filter((_,x)=>x!==j)}); if(DT.has(m.type))exp.push(["wpn",m.perk?bdPerkName(m.name):(m.name||"Other buff"),d]); else if(Math.abs(d)>1e-9)extra.push(`mod ${m.name} (not listed) changes the hit by ${d.toFixed(2)}`)});
        /* the start-node talent and the class passive, taken off by hiding their effects */
        const sk=NODE[START]&&NODE[START].k;
        if(sk&&TAL[sk]&&TAL[sk].fx&&!S2.picked.some(i=>NODE[i]&&NODE[i].t==="ability")&&TAL[sk].fx.some(f=>DT.has(f.t)&&(!f.w||f.w===sl))){const T0=TAL[sk]; TAL[sk]={...T0,fx:null}; let d; try{d=full-dm(S2)}finally{TAL[sk]=T0} exp.push(["tal",T0.n,d])}
        if(cls&&(cls.base||[]).some(f=>DT.has(f.t)&&(!f.w||f.w===sl))){const b0=cls.base; cls.base=null; let d; try{d=full-dm(S2)}finally{cls.base=b0} exp.push(["tal",CLASSES[clsId].name+" class passive",d])}
        if(extra.length)fail(`${where}: ${extra.join("; ")}`);
        const got=[...L.tal.map(x=>["tal",x.n,x.d]),...L.wpn.map(x=>["wpn",x.n,x.d])];
        const key=a=>a.map(x=>x[0]+"|"+x[1]).sort().join(";");
        if(key(got)!==key(exp))fail(`${where}: lines ${key(got)} != expected ${key(exp)}`);
        else{const used=new Set(); for(const e of exp){const k=got.findIndex((g,gi)=>!used.has(gi)&&g[0]===e[0]&&g[1]===e[1]&&Math.abs(g[2]-e[2])<1e-6); if(k<0)fail(`${where}: ${e[1]} shows ${got.find(g=>g[1]===e[1])[2]} but hit() gives ${e[2]}`); else used.add(k)}}
        /* figures and bars as drawn */
        const rows=[...div.querySelectorAll(".bd-tbl tbody tr")], all=[...L.tal,...L.wpn]; out.lines+=all.length;
        rows.forEach((r,k)=>{const x=all[k], d=r.querySelector(".bd-d").textContent; if(d!==bdFig(x.d))fail(`${where}: ${x.n} shows ${d}, expected ${bdFig(x.d)}`);
         const i=r.querySelector(".bd-bar i"); if(i){const wv=parseFloat(i.style.width); if(Math.abs(wv-Math.max(0,x.d)/F.full*100)>0.01||wv<0||wv>100)fail(`${where}: ${x.n} bar ${wv}%`)}});
        const seg=div.querySelector(".bd-seg");
        if(F.full>0){if(!seg)fail(`${where}: no bar`); else{const ws=[...seg.children].map(i=>parseFloat(i.style.width)); const sum=ws.reduce((a,b)=>a+b,0);
          if(ws.some(v=>!(v>=0&&v<=100))||Math.abs(sum-100)>0.05)fail(`${where}: segments ${ws}`)}}
        else if(seg||!/does no damage to/.test(div.textContent))fail(`${where}: no-damage card should have no bar and the sentence`);
       }catch(e){fail(`${where}: script error ${e&&e.message}`)}
      }}});
   }}}
 return out}"""

ENEMY_PICK = r"""()=>{/* a fixed set covering every target kind, body and head armour, and the tags */
 const want=new Set(), feat=r=>[ "g:"+r.g, "b:"+r.b[0], "w:"+(r.hw?r.w[0]:"none"), ...r.t.map(t=>"t:"+t), r.t.includes("elite")&&r.t.includes("ogryn")?"ogryn-elite":"", r.b[0]!==r.w[0]?"mixed":""].filter(Boolean);
 EN.rows.forEach(r=>feat(r).forEach(f=>want.add(f))); const chosen=[];
 while(want.size){let best=null,bs=0; for(const r of EN.rows){if(chosen.includes(r))continue; const s=feat(r).filter(f=>want.has(f)).length; if(s>bs){bs=s;best=r}} if(!best)break; chosen.push(best); feat(best).forEach(f=>want.delete(f))}
 return chosen.map(r=>({k:r.k,n:r.n,g:r.g,b:r.b[0],w:r.hw?r.w[0]:"-",t:r.t.join("/")}))}"""

DEV = {"phone": dict(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True, device_scale_factor=2),
       "tablet": dict(viewport={"width": 820, "height": 1180}, has_touch=True),
       "desktop": dict(viewport={"width": 1440, "height": 900})}

# ---- part 2, in the page: set a seeded random build with both weapons ----
P2SET = r"""([seed,cls,longTal,longBl])=>{const sw=window.__sw, r=sw.rng(seed+":"+cls+":p2");
 /* the class's longest damage talent is reached first; a weapon holding the class's longest blessing is used where one exists */
 const pickW=sl=>{const fams=Object.keys(FAM).filter(f=>slotOfFam(f)===sl); const withLong=fams.flatMap(f=>FAM[f]).filter(w=>w.b.some(b=>b[0]===longBl&&b.length>2));
  const w=withLong.length?sw.pick(r,withLong):sw.pick(r,FAM[sw.pick(r,fams)]); return w};
 state.picked=sw.talents(r,longTal); state.act=sw.acts(r,state.picked);
 for(const sl of ["melee","ranged"]){loadSlot(sl); const w=pickW(sl); state.family=w.f; state.mark=w.n; state.stats={}; state.roll=80;
  const bits=sw.weaponBits(r,{...state},longBl); Object.assign(state,bits); syncLo()}
 loadSlot("melee"); state.open=false; redrawAll(); return {picked:state.picked.length, melee:state.lo.melee.mark, ranged:state.lo.ranged.mark, mbl:Object.keys(state.lo.melee.bl||{}), rbl:Object.keys(state.lo.ranged.bl||{}),
  hasTal:state.picked.some(i=>NODE[i].k===longTal)}}"""
LONGEST = r"""(cls)=>{const T=CLASSES[cls].tal, dmgK=Object.keys(T).filter(k=>T[k].fx&&T[k].fx.some(f=>["dmg","str","ws","fin","crit","critws","rend","brit","tmod","tmul"].includes(f.t)));
 const lt=dmgK.sort((a,b)=>T[b].n.length-T[a].n.length)[0]; const bls=DB.filter(w=>w.c.includes(CLASSES[cls].wc)).flatMap(w=>w.b.filter(b=>b.length>2).map(b=>b[0]));
 const lb=bls.sort((a,b)=>b.length-a.length)[0]; return [lt,T[lt]&&T[lt].n,lb]}"""
# layout of every open breakdown, with the page's own layout
LAYOUT = r"""()=>{const res={over:document.documentElement.scrollWidth>innerWidth+1, cards:0, wide:[], overlap:[], bar:[], fig:[], clip:[]};
 const vis=e=>{const r=e.getBoundingClientRect(); return r.width>0&&r.height>0};
 for(const a of document.querySelectorAll('#bpBody tr.detail .arm')){if(!vis(a))continue; res.cards++; const A=a.getBoundingClientRect(), nm=e=>(e.className||e.tagName)+"";
  for(const e of a.querySelectorAll('*')){if(!vis(e))continue; const r=e.getBoundingClientRect(), p=e.parentElement.getBoundingClientRect();
   if((r.right>p.right+1||r.left<p.left-1)&&!e.closest('.bd-seg'))res.wide.push(nm(e)); if(r.right>A.right+1||r.left<A.left-1)res.wide.push("card:"+nm(e));
   const cs=getComputedStyle(e); if(e.scrollWidth>e.clientWidth+1&&cs.overflow!=='visible'&&!e.matches('.bd-seg,.bd-bar'))res.clip.push(nm(e))}
  const seg=a.querySelector('.bd-seg'); if(seg){const s=seg.getBoundingClientRect(); if(s.left<A.left||s.right>A.right)res.bar.push("bar outside card"); const sum=[...seg.children].reduce((t,i)=>t+i.getBoundingClientRect().width,0); if(Math.abs(sum-s.width)>1.5)res.bar.push(`segments ${sum.toFixed(1)} of ${s.width.toFixed(1)}`)}
  for(const d of a.querySelectorAll('.bd-d')){if(!d.closest('details:not([open])')&&!vis(d)){res.fig.push("hidden figure");continue} if(!vis(d))continue; const r=d.getBoundingClientRect(), row=d.closest('tr').getBoundingClientRect(); if(r.right>A.right+1||r.left<row.left||r.width<8)res.fig.push(`figure ${d.textContent} out of place`)}
  /* text boxes: leaf elements with text must not overlap each other */
  const tx=[...a.querySelectorAll('*')].filter(e=>vis(e)&&[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim())).map(e=>{const rg=document.createRange(); rg.selectNodeContents(e); return {e,rs:[...rg.getClientRects()].filter(r=>r.width>0)}});
  for(let i=0;i<tx.length;i++)for(let j=i+1;j<tx.length;j++){if(tx[i].e.contains(tx[j].e)||tx[j].e.contains(tx[i].e))continue;
   for(const p of tx[i].rs)for(const q of tx[j].rs)if(p.left<q.right-1&&q.left<p.right-1&&p.top<q.bottom-1&&q.top<p.bottom-1){res.overlap.push(`${(tx[i].e.className||tx[i].e.tagName)} × ${(tx[j].e.className||tx[j].e.tagName)}: ${tx[i].e.textContent.slice(0,20)} / ${tx[j].e.textContent.slice(0,20)}`)}}}
 for(const k of ["wide","overlap","bar","fig","clip"])res[k]=[...new Set(res[k])].slice(0,6); return res}"""
OPEN_ROW = r"""(k)=>{const r=document.querySelector('#bpBody tr[data-k="'+k+'"]'); if(!r)return false; if(!(r.getAttribute('aria-current')==='true'&&r.nextElementSibling&&r.nextElementSibling.classList.contains('detail')))r.click();
 document.querySelectorAll('#bpBody details.bd-more').forEach(d=>d.open=true); return true}"""

def shot(pg, path):
    """screenshot of the open breakdown row, by its box on the whole page (an element screenshot waits for the page to settle)"""
    b = pg.evaluate("(()=>{const e=document.querySelector('#bpBody tr.detail'); if(!e||!e.offsetParent)return null; const r=e.getBoundingClientRect(); return {x:r.left+scrollX,y:r.top+scrollY,width:r.width,height:r.height}})()")
    if not b: return False
    pg.screenshot(path=path, full_page=True, clip=b, animations="disabled"); return True
def part1(br, enemies, classes):
    pg = br.new_context(viewport={"width": 1440, "height": 900}).new_page(); pe = []; pg.on("pageerror", lambda e: pe.append(str(e)))
    tot = {"lines": 0, "cards": 0, "weapons": 0, "melee": 0, "ranged": 0}; per = {}
    for cls in classes:
        pg.goto(B + "?resume=" + cls); ready(pg); pg.evaluate(LIB)
        t = time.time(); r = pg.evaluate(P1, [SEED, cls, [e["k"] for e in enemies]])
        per[cls] = (r["weapons"], r["cards"], round(time.time() - t, 1))
        print(f"part1 {cls}: {r['weapons']} weapons ({r['slots']['melee']} melee, {r['slots']['ranged']} ranged), {r['cards']} cards, {r['lines']} lines, {len(r['fails'])} faults, {time.time()-t:.1f}s")
        for f in r["fails"]: check(False, "part1: " + f)
        tot["cards"] += r["cards"]; tot["lines"] += r["lines"]; tot["weapons"] += r["weapons"]; tot["melee"] += r["slots"]["melee"]; tot["ranged"] += r["slots"]["ranged"]
    check(not pe, f"part1: no page errors ({pe[:3]})")
    pg.context.close(); return tot, per

def part2(br, enemies, classes):
    shots = []; n = 0
    for ci, cls in enumerate(classes):
        for dev in DEV:
            ctx = br.new_context(**DEV[dev]); pg = ctx.new_page(); pe = []; pg.on("pageerror", lambda e: pe.append(str(e)))
            pg.goto(B + "?resume=" + cls); ready(pg); pg.evaluate(LIB)
            lt = pg.evaluate(LONGEST, cls); s = pg.evaluate(P2SET, [SEED, cls, lt[0], lt[2]]); pg.wait_for_timeout(500)
            pg.evaluate("showTab('analysis')"); pg.wait_for_timeout(500); pg.evaluate("document.getElementById('accBp').open=true; document.querySelector('#grpFilter button[data-g=\"All\"]')&&document.querySelector('#grpFilter button[data-g=\"All\"]').click()"); pg.wait_for_timeout(500)
            four = []
            for k in range(len(enemies)):   # four of different kind and armour, starting at a different enemy for each class
                e = enemies[(ci * 2 + k) % len(enemies)]
                if all(e["g"] != f["g"] and e["b"] != f["b"] for f in four): four.append(e)
                if len(four) == 4: break
            kinds = {(e["g"], e["b"]) for e in four}
            check(len(kinds) == 4, f"part2 {cls}: four enemies of different kinds ({four})")
            first = True
            for e in four:
                ok = pg.evaluate(OPEN_ROW, e["k"]); pg.wait_for_timeout(500)
                if not check(ok, f"part2 {cls} {dev}: row for {e['n']} found"): continue
                L = pg.evaluate(LAYOUT); n += 1
                # one breakdown side opens since 5 Dec, and an enemy with no head shows a single card
                check(L["cards"] >= 1 and not L["over"] and not L["wide"] and not L["overlap"] and not L["bar"] and not L["fig"] and not L["clip"],
                      f"part2 seed={SEED} {cls} {dev} {e['n']} ({s['melee']} / {s['ranged']}): layout {L}")
                if first:
                    p = f"{OUT}/{cls}_{dev}.png"
                    if shot(pg, p): shots.append(p); first = False
            check(s["hasTal"], f"part2 {cls} {dev}: the build has the class's longest damage talent ({lt[1]}) ({s})")
            check(lt[2] in s["mbl"] + s["rbl"], f"part2 {cls} {dev}: the build has the class's longest blessing ({lt[2]}) on a weapon ({s})")
            check(not pe, f"part2 {cls} {dev}: no page errors ({pe[:3]})"); ctx.close()
    # the build page and the Test view
    for dev in DEV:
        for url, nm in [("?l=sarb0xyz", "build0"), ("?l=sarb2xyz", "build2"), ("?l=sarb0xyz|test", "test")]:
            ctx = br.new_context(**DEV[dev]); pg = ctx.new_page(); pe = []; pg.on("pageerror", lambda e: pe.append(str(e)))
            pg.goto(B + url.split("|")[0]); ready(pg)
            if url.endswith("|test"):
                pg.evaluate("document.getElementById('numChange').click()"); pg.wait_for_timeout(1800)
                pg.evaluate("(()=>{const b=[...document.querySelectorAll('#condSec .tst-sw button')].find(b=>b.textContent.trim()==='Results'&&b.offsetParent); if(b)b.click()})()"); pg.wait_for_timeout(600)
            pg.evaluate("document.getElementById('accBp').open=true"); pg.wait_for_timeout(400)
            ks = pg.evaluate("[...document.querySelectorAll('#bpBody tr[data-k]')].filter(t=>t.offsetParent).map(t=>t.dataset.k)")
            for k in [ks[0], ks[len(ks) // 2], ks[-1]] if ks else []:
                pg.evaluate(OPEN_ROW, k); pg.wait_for_timeout(500); L = pg.evaluate(LAYOUT); n += 1
                check(L["cards"] >= 1 and not L["over"] and not L["wide"] and not L["overlap"] and not L["bar"] and not L["fig"] and not L["clip"], f"part2 {nm} {dev} {k}: layout {L}")
            check(bool(ks), f"part2 {nm} {dev}: Breakpoints rows shown")
            p = f"{OUT}/{nm}_{dev}.png"
            if check(shot(pg, p), f"part2 {nm} {dev}: an open breakdown to picture"): shots.append(p)
            check(not pe, f"part2 {nm} {dev}: no page errors ({pe[:3]})"); ctx.close()
    return shots, n

srv = serve()
try:
    with sync_playwright() as p:
        br = p.chromium.launch(executable_path="/usr/bin/google-chrome")
        pg = br.new_page(); pg.goto(B + "?resume=arbites"); ready(pg)
        classes = pg.evaluate("Object.keys(CLASSES)"); enemies = pg.evaluate(ENEMY_PICK); pg.close()
        if ONLY: classes = [c for c in classes if c in ONLY]
        print(f"seed {SEED}; classes {classes}; {len(enemies)} enemies:")
        for e in enemies: print(f"  {e['n']} ({e['g']}, body {e['b']}, head {e['w']}, {e['t']})")
        if "part1" in PARTS:
            tot, per = part1(br, enemies, classes)
            print(f"part1 totals: {len(classes)} classes, {tot['weapons']} class x weapon ({tot['melee']} melee, {tot['ranged']} ranged), 3 builds, {len(enemies)} enemies, {tot['cards']} cards (class x weapon x build x enemy x location), {tot['lines']} list lines recomputed")
        if "part2" in PARTS:
            shots, n = part2(br, enemies, classes)
            print(f"part2: {n} open breakdowns checked; screenshots: {len(shots)}"); [print("  " + s) for s in shots]
        br.close()
finally:
    srv.terminate()
print(f"\n{len(fails)} faults")
sys.exit(1 if fails else 0)
