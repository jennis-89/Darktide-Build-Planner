/* GET  /api/builds?c=zealot&sort=top|new|trending&tag=havoc&q=text&offset=0
        -> {builds:[{id,c,t,d,g,w,created,updated,opens,up,down}], more:bool}
   POST /api/builds  {c, b, t, d?, g?}  -> {id, key}
        The key is shown to the author's browser once; only its hash is stored. */
import { CLASS_IDS, PAGE, MAX_PER_DAY, guard, body, safe, readBuild, newId, newKey, sha, ipHash, now, listCols, shape, json } from "../../_builds.js";
import { TAGS } from "../../_shared.js";

const ORDER = {
  new: "created DESC",
  top: "(up - down) DESC, created DESC",
  // score over age: a fresh build with a few votes beats an old one with slightly more
  trending: "(up - down + 1) * 1.0 / ((?1 - created) / 3600.0 + 2) DESC, created DESC",
};

export const onRequestGet = safe(async ({ request, env }) => {
  const bad = guard(request, env); if (bad) return bad;
  const q = new URL(request.url).searchParams;
  const c = q.get("c");
  if (!CLASS_IDS.includes(c)) return json({ error: "Unknown class." }, 400);
  const sort = ORDER[q.get("sort")] ? q.get("sort") : "top";
  const tag = TAGS.includes(q.get("tag")) ? q.get("tag") : "";
  const text = (q.get("q") || "").trim().slice(0, 40).toLowerCase();
  const offset = Math.max(0, Math.min(2000, parseInt(q.get("offset"), 10) || 0));

  // instr() rather than LIKE: D1 refuses LIKE patterns over 50 bytes, and nothing needs escaping
  const where = ["cls = ?2", "hidden = 0"], args = [now(), c];
  if (tag) { args.push("," + tag + ","); where.push(`instr(',' || g || ',', ?${args.length}) > 0`); }
  if (text) { args.push(text); where.push(`(instr(lower(t), ?${args.length}) > 0 OR instr(lower(d), ?${args.length}) > 0)`); }
  const sql = `SELECT ${listCols} FROM builds WHERE ${where.join(" AND ")} ORDER BY ${ORDER[sort]} LIMIT ${PAGE + 1} OFFSET ${offset}`;
  const { results } = await env.BUILDS.prepare(sql).bind(...args).all();
  return json({ builds: results.slice(0, PAGE).map(shape), more: results.length > PAGE });
});

export const onRequestPost = safe(async ({ request, env }) => {
  const bad = guard(request, env); if (bad) return bad;
  const data = await body(request);
  if (data && data.tooBig) return json({ error: "Build too large." }, 413);
  const r = await readBuild(data);
  if (r.error) return json({ error: r.error }, 400);
  const ip = await ipHash(request, env), t = now();
  const recent = await env.BUILDS.prepare("SELECT COUNT(*) AS n FROM listings WHERE ip_hash = ? AND at > ?").bind(ip, t - 86400).first();
  if (recent && recent.n >= MAX_PER_DAY) return json({ error: "That's the most builds you can list today. Try again tomorrow." }, 429);
  const key = newKey(), keyHash = await sha(key);
  for (let n = 0; n < 4; n++) {
    const id = newId();
    try {
      await env.BUILDS.batch([
        env.BUILDS.prepare("INSERT INTO builds (id, cls, b, t, d, g, w, key_hash, ip_hash, created, updated) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)")
          .bind(id, r.ok.cls, r.ok.b, r.ok.t, r.ok.d, r.ok.g, r.ok.w, keyHash, ip, t, t),
        env.BUILDS.prepare("INSERT INTO listings (ip_hash, at) VALUES (?, ?)").bind(ip, t),
      ]);
      return json({ id, key }, 201);
    } catch (e) { if (!/UNIQUE|constraint/i.test(String(e))) throw e; }
  }
  return json({ error: "Couldn't list the build. Try again." }, 500);
});
