/* GET    /api/builds/:id  -> the build with its packed data and author.
          Public builds: anyone. Private or hidden builds: only their owner (and moderators, for hidden ones).
   PUT    /api/builds/:id  {b, t, d?, g?, vis?}  or just {vis}   -> {ok}   owner only, not when banned
   DELETE /api/builds/:id  -> {ok}   owner only (allowed even when banned) */
import { ID_RE, guard, body, safe, readBuild, ipHash, now, listCols, shape, json } from "../../_builds.js";
import { currentUser, needLogin, isMod, authorOf, AUTHOR_COLS } from "../../_auth.js";

const GONE = "That build isn't available any more.";

export const onRequestGet = safe(async ({ request, env, params }) => {
  const bad = guard(request, env); if (bad) return bad;
  const id = params.id;
  if (!ID_RE.test(id)) return json({ error: GONE }, 404);
  const row = await env.BUILDS.prepare(`SELECT ${listCols}, b.b, b.owner, b.hidden, b.delete_at, ${AUTHOR_COLS} FROM builds b JOIN users u ON u.uid = b.owner WHERE b.id = ?`).bind(id).first();
  if (!row) return json({ error: GONE }, 404);
  const open = row.vis === "public" && !row.hidden;
  let viewer = null;
  if (!open) {
    viewer = await currentUser(env, request);
    const mine = viewer && viewer.uid === row.owner;
    if (!mine && !(row.hidden && row.vis === "public" && isMod(viewer))) return json({ error: row.vis === "private" ? "That build is private." : GONE }, 404);
  } else {
    const day = Math.floor(now() / 86400), ip = await ipHash(request, env);
    const seen = await env.BUILDS.prepare("INSERT OR IGNORE INTO views (build, ip_hash, day) VALUES (?, ?, ?)").bind(id, ip, day).run();
    if (seen.meta && seen.meta.changes) {
      await env.BUILDS.prepare("UPDATE builds SET opens = opens + 1 WHERE id = ?").bind(id).run();
      row.opens++;
    }
  }
  const { owner, ...out } = row;
  return json({ ...shape(out, authorOf), hidden: !!row.hidden });
});

export const onRequestPut = safe(async ({ request, env, params }) => {
  const bad = guard(request, env); if (bad) return bad;
  const user = await currentUser(env, request);
  if (!user) return needLogin();
  if (!ID_RE.test(params.id)) return json({ error: GONE }, 404);
  const row = await env.BUILDS.prepare("SELECT id, owner, cls, hidden, vis FROM builds WHERE id = ?").bind(params.id).first();
  if (!row || row.owner !== user.uid) return json({ error: "That isn't one of your builds." }, 403);
  if (user.banned) return json({ error: "Your account can't save builds.", banned: true }, 403);
  if (row.hidden) return json({ error: "A moderator has hidden this build, so it can't be changed." }, 410);
  const data = await body(request);
  if (!data || data.tooBig) return json({ error: data ? "Build too large." : "Bad request." }, data ? 413 : 400);
  const vis = data.vis === "private" || data.vis === "public" ? data.vis : null;
  if (data.b === undefined) {
    if (!vis) return json({ error: "Bad request." }, 400);
    // publishing a private build counts as new, so it shows up under New
    await env.BUILDS.prepare("UPDATE builds SET created = CASE WHEN vis = 'private' AND ?1 = 'public' THEN ?2 ELSE created END, vis = ?1, updated = ?2 WHERE id = ?3").bind(vis, now(), row.id).run();
    return json({ ok: true, vis });
  }
  const r = await readBuild(data, row.cls);
  if (r.error) return json({ error: r.error }, 400);
  const t = now();
  await env.BUILDS.prepare("UPDATE builds SET b = ?1, t = ?2, d = ?3, g = ?4, w = ?5, created = CASE WHEN vis = 'private' AND ?6 = 'public' THEN ?7 ELSE created END, vis = COALESCE(?6, vis), updated = ?7 WHERE id = ?8")
    .bind(r.ok.b, r.ok.t, r.ok.d, r.ok.g, r.ok.w, vis, t, row.id).run();
  return json({ ok: true });
});

export const onRequestDelete = safe(async ({ request, env, params }) => {
  const bad = guard(request, env); if (bad) return bad;
  const user = await currentUser(env, request);
  if (!user) return needLogin();
  if (!ID_RE.test(params.id)) return json({ error: GONE }, 404);
  const row = await env.BUILDS.prepare("SELECT owner FROM builds WHERE id = ?").bind(params.id).first();
  if (!row || row.owner !== user.uid) return json({ error: "That isn't one of your builds." }, 403);
  await env.BUILDS.batch([
    env.BUILDS.prepare("DELETE FROM votes WHERE build = ?").bind(params.id),
    env.BUILDS.prepare("DELETE FROM views WHERE build = ?").bind(params.id),
    env.BUILDS.prepare("DELETE FROM builds WHERE id = ?").bind(params.id),
  ]);
  return json({ ok: true });
});
