/* GET    /api/builds/:id            -> {id,c,b,t,d,g,w,created,updated,opens,up,down}  (one view per network per day)
   PUT    /api/builds/:id  X-Edit-Key {b, t, d?, g?} -> {ok:true}   update the listing in place, same link
   DELETE /api/builds/:id  X-Edit-Key                -> {ok:true}   unlist and delete */
import { ID_RE, guard, body, safe, readBuild, owns, ipHash, now, listCols, shape, json } from "../../_builds.js";

const DENIED = "This browser can't edit that build.";
const TAKEN_DOWN = "This build was taken down by the site owner, so it can't be changed.";

export const onRequestGet = safe(async ({ request, env, params }) => {
  const bad = guard(request, env); if (bad) return bad;
  const id = params.id;
  if (!ID_RE.test(id)) return json({ error: "That build isn't listed any more." }, 404);
  const row = await env.BUILDS.prepare(`SELECT ${listCols}, b FROM builds WHERE id = ? AND hidden = 0`).bind(id).first();
  if (!row) return json({ error: "That build isn't listed any more." }, 404);
  const day = Math.floor(now() / 86400), ip = await ipHash(request, env);
  const seen = await env.BUILDS.prepare("INSERT OR IGNORE INTO views (build, ip_hash, day) VALUES (?, ?, ?)").bind(id, ip, day).run();
  if (seen.meta && seen.meta.changes) {
    await env.BUILDS.prepare("UPDATE builds SET opens = opens + 1 WHERE id = ?").bind(id).run();
    row.opens++;
  }
  return json(shape(row));
});

export const onRequestPut = safe(async ({ request, env, params }) => {
  const bad = guard(request, env); if (bad) return bad;
  const row = await owns(env, params.id, request);
  if (!row) return json({ error: DENIED }, 403);
  if (row.hidden) return json({ error: TAKEN_DOWN }, 410);
  const data = await body(request);
  if (data && data.tooBig) return json({ error: "Build too large." }, 413);
  const r = await readBuild(data, row.cls);
  if (r.error) return json({ error: r.error }, 400);
  await env.BUILDS.prepare("UPDATE builds SET b = ?, t = ?, d = ?, g = ?, w = ?, updated = ? WHERE id = ?")
    .bind(r.ok.b, r.ok.t, r.ok.d, r.ok.g, r.ok.w, now(), params.id).run();
  return json({ ok: true });
});

export const onRequestDelete = safe(async ({ request, env, params }) => {
  const bad = guard(request, env); if (bad) return bad;
  if (!await owns(env, params.id, request)) return json({ error: DENIED }, 403);
  await env.BUILDS.batch([
    env.BUILDS.prepare("DELETE FROM votes WHERE build = ?").bind(params.id),
    env.BUILDS.prepare("DELETE FROM views WHERE build = ?").bind(params.id),
    env.BUILDS.prepare("DELETE FROM builds WHERE id = ?").bind(params.id),
  ]);
  return json({ ok: true });
});
