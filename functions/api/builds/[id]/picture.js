/* PUT    /api/builds/:id/picture   multipart form: l = 1280x720 JPEG, s = 320x180 JPEG (at most 1 MB together) -> {ok, img}
          The build's author only, on a saved build; not when banned or blocked from pictures; 20 a day per player.
          Replacing a picture deletes the old files.
   DELETE /api/builds/:id/picture   -> {ok}   the author, or a moderator on a public build (logged, and open picture
          reports on the build are closed). The build falls back to its class picture at once. */
import { ID_RE, safe, now, json, picUrls } from "../../../_builds.js";
import { currentUser, needLogin, isMod, isOwner, logAction } from "../../../_auth.js";
import { picsReady, PICS_OFF, PIC_MAX, PIC_SIZES, PIC_DAILY, jpegSize, picKey, putPic, dropPics, picBlocked, picsLeft } from "../../../_pics.js";

const GONE = "That build isn't available any more.";
function sameSite(request) {
  const origin = request.headers.get("Origin"); if (!origin) return true;
  try { return new URL(origin).host === new URL(request.url).host; } catch { return false; }
}

export const onRequestPut = safe(async ({ request, env, params }) => {
  if (!env.BUILDS) return json({ error: "The build list isn't set up yet." }, 503);
  if (!sameSite(request)) return json({ error: "Not allowed." }, 403);
  if (!(await picsReady(env))) return PICS_OFF();
  const user = await currentUser(env, request);
  if (!user) return needLogin();
  if (!ID_RE.test(params.id)) return json({ error: GONE }, 404);
  const row = await env.BUILDS.prepare("SELECT id, owner, hidden, pic FROM builds WHERE id = ?").bind(params.id).first();
  if (!row || row.owner !== user.uid) return json({ error: "That isn't one of your builds." }, 403);
  if (user.banned) return json({ error: "Your account can't save builds.", banned: true }, 403);
  if (row.hidden) return json({ error: "A moderator has hidden this build, so it can't be changed." }, 410);
  if (await picBlocked(env, user.discord_id)) return json({ error: "A moderator has stopped your account from adding pictures.", blocked: true }, 403);
  if (await picsLeft(env, user.discord_id) <= 0) return json({ error: `You've added ${PIC_DAILY} pictures today. Try again tomorrow.`, left: 0 }, 429);
  const cap = PIC_MAX + 65536, TOO_BIG = () => json({ error: "That picture is too large (1 MB at most)." }, 413);
  if (Number(request.headers.get("content-length") || 0) > cap) return TOO_BIG();
  // read at most cap bytes whatever the headers say, then parse the form from them
  let form;
  try {
    const parts = [], rd = request.body.getReader(); let n = 0;
    for (;;) { const { done, value } = await rd.read(); if (done) break; n += value.length; if (n > cap) { try { await rd.cancel(); } catch {} return TOO_BIG(); } parts.push(value); }
    const all = new Uint8Array(n); let o = 0; for (const p of parts) { all.set(p, o); o += p.length; }
    form = await new Request(request.url, { method: "POST", body: all, headers: { "content-type": request.headers.get("content-type") || "" } }).formData();
  } catch { return json({ error: "Bad request." }, 400); }
  const fl = form.get("l"), fs = form.get("s");
  if (!fl || !fs || typeof fl === "string" || typeof fs === "string") return json({ error: "Bad request." }, 400);
  if (fl.size + fs.size > PIC_MAX) return json({ error: "That picture is too large (1 MB at most)." }, 413);
  const l = new Uint8Array(await fl.arrayBuffer()), s = new Uint8Array(await fs.arrayBuffer());
  const dl = jpegSize(l), ds = jpegSize(s);
  if (!dl || !ds) return json({ error: "That isn't a JPEG picture." }, 400);
  if (dl.w !== PIC_SIZES.l[0] || dl.h !== PIC_SIZES.l[1] || ds.w !== PIC_SIZES.s[0] || ds.h !== PIC_SIZES.s[1]) return json({ error: "The picture must be 1280×720 and 320×180." }, 400);
  // reserve a place in today's allowance first, so parallel uploads can't get past the daily limit
  const who = "d:" + user.discord_id, t = now();
  const mine = await env.BUILDS.prepare("INSERT INTO pic_uploads (who, at) VALUES (?, ?) RETURNING rowid AS r").bind(who, t).first();
  const used = await env.BUILDS.prepare("SELECT COUNT(*) AS n FROM pic_uploads WHERE who = ? AND at > ? AND rowid <= ?").bind(who, t - 86400, mine.r).first();
  if (used.n > PIC_DAILY) {
    await env.BUILDS.prepare("DELETE FROM pic_uploads WHERE rowid = ?").bind(mine.r).run();
    return json({ error: `You've added ${PIC_DAILY} pictures today. Try again tomorrow.`, left: 0 }, 429);
  }
  const key = await picKey(row.id, l, s);
  let done = null;
  try {
    if (key !== row.pic) await putPic(env, key, l, s);
    // only swap if nothing changed since we looked: a build deleted, or a picture changed, meanwhile leaves nothing behind
    done = await env.BUILDS.prepare("UPDATE builds SET pic = ?1 WHERE id = ?2 AND owner = ?3 AND hidden = 0 AND pic IS ?4").bind(key, row.id, user.uid, row.pic).run();
  } catch (e) { done = null; }
  if (!done || !done.meta || !done.meta.changes) {
    // the same picture sent twice at once has the same key: never delete the files the build now shows
    let now_ = null; try { now_ = await env.BUILDS.prepare("SELECT pic FROM builds WHERE id = ?").bind(row.id).first(); } catch {}
    if (key !== row.pic && !(now_ && now_.pic === key)) await dropPics(env, [key]);
    try { await env.BUILDS.prepare("DELETE FROM pic_uploads WHERE rowid = ?").bind(mine.r).run(); } catch {}
    return done ? json({ error: "The build changed while the picture was uploading. Try again." }, 409) : json({ error: "Couldn't save the picture. Try again." }, 500);
  }
  if (row.pic && row.pic !== key) await dropPics(env, [row.pic]);
  return json({ ok: true, img: picUrls(key), left: Math.max(0, PIC_DAILY - used.n) });
});

export const onRequestDelete = safe(async ({ request, env, params }) => {
  if (!env.BUILDS) return json({ error: "The build list isn't set up yet." }, 503);
  if (!sameSite(request)) return json({ error: "Not allowed." }, 403);
  if (!(await picsReady(env))) return PICS_OFF();
  const user = await currentUser(env, request);
  if (!user) return needLogin();
  if (!ID_RE.test(params.id)) return json({ error: GONE }, 404);
  const row = await env.BUILDS.prepare("SELECT b.id, b.t, b.owner, b.vis, b.pic, u.role AS owner_role, u.discord_id AS owner_did FROM builds b JOIN users u ON u.uid = b.owner WHERE b.id = ?").bind(params.id).first();
  if (!row) return json({ error: GONE }, 404);
  const mine = row.owner === user.uid, mod = !mine && isMod(user) && !user.banned && row.vis === "public";
  if (!mine && !mod) return json({ error: "That isn't one of your builds." }, 403);
  if (mod && !isOwner(user) && (row.owner_role === "owner" || (env.OWNER_DISCORD_ID && String(env.OWNER_DISCORD_ID).trim() === row.owner_did))) return json({ error: "Moderators can't act on the site owner's builds." }, 403);
  if (!row.pic) return json({ ok: true });
  // only the picture we looked at: one put up in the meantime keeps its place (and its files)
  const ops = [env.BUILDS.prepare("UPDATE builds SET pic = NULL WHERE id = ? AND pic = ?").bind(row.id, row.pic)];
  if (mod) ops.push(env.BUILDS.prepare("UPDATE reports SET status = 'done', handled_by = ?, handled_at = ? WHERE kind = 'build' AND target = ? AND reason = 'picture' AND status = 'open'").bind(user.uid, now(), row.id));
  await env.BUILDS.batch(ops);
  await dropPics(env, [row.pic]);
  if (mod) {
    let reason = ""; try { const d = await request.json(); reason = typeof d.reason === "string" ? d.reason.replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, 200) : ""; } catch {}
    await logAction(env, user, "remove-picture", row.id, row.t, reason);
  }
  return json({ ok: true });
});
