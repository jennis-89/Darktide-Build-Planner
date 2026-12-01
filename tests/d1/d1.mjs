const ROOT = new URL("../../", import.meta.url).pathname;
import { Miniflare } from "miniflare";
import { readFileSync } from "node:fs";
const R = ROOT+"";
const mf = new Miniflare({ modules: true, script: "export default {fetch(){return new Response('ok')}}", d1Databases: { BUILDS: "00000000-0000-0000-0000-000000000001" } });
const db = await mf.getD1Database("BUILDS");
const schema = readFileSync(R + "schema.sql", "utf8").replace(/--.*$/gm, "");
for (const s of schema.split(";").map(x => x.trim()).filter(Boolean)) await db.prepare(s).run();
const list = await import(R + "functions/api/builds/index.js");
const one = await import(R + "functions/api/builds/[id].js");
const vote = await import(R + "functions/api/builds/[id]/vote.js");
const counts = await import(R + "functions/api/builds/counts.js");
const hide = await import(R + "functions/api/builds/[id]/hide.js");
const env = { BUILDS: db, ADMIN_KEY: "admin-key-0123456789" };
const host = "https://x.pages.dev";
const req = (m, p, d, h = {}) => new Request(host + p, { method: m, body: d ? JSON.stringify(d) : undefined, headers: { "content-type": "application/json", "CF-Connecting-IP": h.ip || "1.1.1.1", ...h } });
const J = async pr => { try { const r = await pr; return { s: r.status, j: await r.json().catch(() => null) }; } catch (e) { return { s: "THROW", e: String(e.message).slice(0, 160) }; } };
const B = JSON.parse(readFileSync(ROOT+"tests/samples.json","utf8")).zealot[0];
let r = await J(list.onRequestPost({ request: req("POST", "/api/builds", { c: "zealot", b: B, t: "Shout zealot 50%", g: ["havoc"], d: "desc" }), env })); console.log("POST", r.s); const { id, key } = r.j;
for (const q of ["sort=top", "sort=new", "sort=trending", "sort=top&tag=havoc", "sort=trending&tag=havoc&q=shout", "q=50%25", "q=" + "a".repeat(40), "q=" + encodeURIComponent("é".repeat(30)), "q=" + encodeURIComponent("%".repeat(30))])
  { r = await J(list.onRequestGet({ request: req("GET", "/api/builds?c=zealot&" + q), env })); console.log("GET ?" + q.slice(0, 40), "->", r.s, r.j ? (r.j.builds ? r.j.builds.length + " rows" : JSON.stringify(r.j)) : r.e); }
r = await J(counts.onRequestGet({ request: req("GET", "/api/builds/counts"), env })); console.log("counts", r.s, JSON.stringify(r.j));
r = await J(one.onRequestGet({ request: req("GET", "/api/builds/" + id), env, params: { id } })); console.log("GET one", r.s, typeof r.j.created, r.j.created, r.j.opens);
r = await J(one.onRequestPut({ request: req("PUT", "/api/builds/" + id, { b: B, t: "New title" }, { "X-Edit-Key": key }), env, params: { id } })); console.log("PUT", r.s);
const V = (voter, v, ip = "9.9.9.9") => J(vote.onRequestPost({ request: req("POST", `/api/builds/${id}/vote`, { voter, v }, { ip }), env, params: { id } }));
r = await V("voterAAAAAAAAAAAAAAAA", 1); console.log("vote", r.s, JSON.stringify(r.j)); r = await V("voterAAAAAAAAAAAAAAAA", 0); console.log("clear", JSON.stringify(r.j));
await Promise.all(Array.from({ length: 20 }, () => V("voterAAAAAAAAAAAAAAAA", 1)));
console.log("20 parallel upvotes, one voter:", JSON.stringify(await db.prepare("SELECT up, down, (SELECT COUNT(*) FROM votes) AS vote_rows FROM builds WHERE id = ?").bind(id).first()));
const rs = await Promise.all(Array.from({ length: 20 }, (_, i) => V("voterBBBBBBBBBBBBBB" + String(i).padStart(2, "0"), -1, "8.8.8.8")));
console.log("20 parallel distinct voters, one IP, accepted:", rs.filter(x => x.s === 200).length, JSON.stringify(await db.prepare("SELECT up, down FROM builds WHERE id = ?").bind(id).first()));
r = await J(hide.onRequestPost({ request: req("POST", `/api/builds/${id}/hide`, { hidden: true }, { "X-Admin-Key": "admin-key-0123456789" }), env, params: { id } })); console.log("hide", r.s, JSON.stringify(r.j));
r = await J(one.onRequestPut({ request: req("PUT", "/api/builds/" + id, { b: B, t: "Still editable while hidden" }, { "X-Edit-Key": key }), env, params: { id } })); console.log("PUT while hidden", r.s);
r = await J(one.onRequestDelete({ request: req("DELETE", "/api/builds/" + id, null, { "X-Edit-Key": key }), env, params: { id } })); console.log("DELETE", r.s, JSON.stringify(await db.prepare("SELECT COUNT(*) AS n FROM votes").first()));
// no tables: what does counts do?
const mf2 = new Miniflare({ modules: true, script: "export default {fetch(){return new Response('ok')}}", d1Databases: { BUILDS: "00000000-0000-0000-0000-000000000002" } });
r = await J(counts.onRequestGet({ request: req("GET", "/api/builds/counts"), env: { BUILDS: await mf2.getD1Database("BUILDS") } })); console.log("counts with schema not applied ->", r.s, r.e || "");
await mf.dispose(); await mf2.dispose();
