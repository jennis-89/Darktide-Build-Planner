/* GET  /api/builds?c=zealot&sort=top|new|trending&tag=havoc&q=text&offset=0     (leave c out for every class)
        -> {builds:[{id,c,t,d,g,w,created,updated,opens,up,down,author:{uid,name,avatar}}], more}
        Public, visible builds only. Anyone can browse.
   POST /api/builds  {c, b, t, d?, g?, vis: "public"|"private"}  -> {id}
        Needs a Discord login; banned accounts can't save. */
import { CLASS_IDS, PAGE, MAX_PER_DAY, MAX_BUILDS, guard, body, safe, readBuild, newId, now, colsFor, canCheck, shape, json } from "../../_builds.js";
import { currentUser, needLogin, authorOf, AUTHOR_COLS } from "../../_auth.js";
import { TAGS } from "../../_shared.js";

const ORDER = {
  new: "b.created DESC",
  top: "(b.up - b.down) DESC, b.created DESC",
  // score over age: a fresh build with a few votes beats an old one with slightly more
  trending: "(b.up - b.down + 1) * 1.0 / ((?1 - b.created) / 3600.0 + 2) DESC, b.created DESC",
};

export const onRequestGet = safe(async ({ request, env }) => {
  const bad = guard(request, env); if (bad) return bad;
  const q = new URL(request.url).searchParams;
  const c = q.get("c") || "";   // none: every class (the Builds page)
  if (c && !CLASS_IDS.includes(c)) return json({ error: "Unknown class." }, 400);
  const sort = ORDER[q.get("sort")] ? q.get("sort") : "top";
  const tag = TAGS.includes(q.get("tag")) ? q.get("tag") : "";
  const text = (q.get("q") || "").trim().slice(0, 40).toLowerCase();
  const offset = Math.max(0, Math.min(2000, parseInt(q.get("offset"), 10) || 0));

  // instr() rather than LIKE: D1 refuses LIKE patterns over 50 bytes, and nothing needs escaping
  // with a class the builds_list index is used as before; without one ?2 is still referenced so the bindings line up
  const where = [c ? "b.cls = ?2" : "?2 = ''", "b.vis = 'public'", "b.hidden = 0"], args = [now(), c];
  if (tag) { args.push("," + tag + ","); where.push(`instr(',' || b.g || ',', ?${args.length}) > 0`); }
  if (text) { args.push(text); where.push(`(instr(lower(b.t), ?${args.length}) > 0 OR instr(lower(b.d), ?${args.length}) > 0)`); }
  const sql = `SELECT ${await colsFor(env)}, ${AUTHOR_COLS} FROM builds b JOIN users u ON u.uid = b.owner
    WHERE ${where.join(" AND ")} ORDER BY ${ORDER[sort]} LIMIT ${PAGE + 1} OFFSET ${offset}`;
  const { results } = await env.BUILDS.prepare(sql).bind(...args).all();
  return json({ builds: results.slice(0, PAGE).map(r => shape(r, authorOf)), more: results.length > PAGE });
});

export const onRequestPost = safe(async ({ request, env }) => {
  const bad = guard(request, env); if (bad) return bad;
  const user = await currentUser(env, request);
  if (!user) return needLogin();
  if (user.banned) return json({ error: "Your account can't save builds." + (user.ban_reason ? " Reason: " + user.ban_reason : ""), banned: true }, 403);
  const data = await body(request);
  if (data && data.tooBig) return json({ error: "Build too large." }, 413);
  const r = await readBuild(data);
  if (r.error) return json({ error: r.error }, 400);
  const vis = data.vis === "private" ? "private" : "public", t = now(), DB = env.BUILDS;
  const [recent, total] = await Promise.all([
    DB.prepare("SELECT COUNT(*) AS n FROM saves WHERE who = ? AND at > ?").bind("d:" + user.discord_id, t - 86400).first(),
    DB.prepare("SELECT COUNT(*) AS n FROM builds WHERE owner = ?").bind(user.uid).first(),
  ]);
  if (recent && recent.n >= MAX_PER_DAY) return json({ error: "That's the most builds you can save today. Try again tomorrow." }, 429);
  if (total && total.n >= MAX_BUILDS) return json({ error: `You can keep up to ${MAX_BUILDS} builds. Delete some in My builds to save more.` }, 429);
  await colsFor(env);
  const withV = canCheck();
  for (let n = 0; n < 4; n++) {
    const id = newId();
    try {
      await DB.batch([
        DB.prepare(`INSERT INTO builds (id, owner, cls, b, t, d, g, w, vis, created, updated${withV ? ", verdict" : ""}) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?${withV ? ", ?" : ""})`)
          .bind(...[id, user.uid, r.ok.cls, r.ok.b, r.ok.t, r.ok.d, r.ok.g, r.ok.w, vis, t, t].concat(withV ? [r.ok.v] : [])),
        DB.prepare("INSERT INTO saves (who, at) VALUES (?, ?)").bind("d:" + user.discord_id, t),
      ]);
      return json({ id, vis }, 201);
    } catch (e) { if (!/UNIQUE|constraint/i.test(String(e))) throw e; }
  }
  return json({ error: "Couldn't save the build. Try again." }, 500);
});
