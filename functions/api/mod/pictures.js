/* POST /api/mod/pictures {action: "block"|"unblock", build?: id, uid?: uid, reason?} -> {ok}
   Stops a player adding pictures (or lets them again). Moderators name the player by one of their public builds
   (from a report); the site owner can also name the account. The block is kept against the Discord account, like a
   ban, and the site owner's account can't be blocked. Moderators can't block other moderators. Logged. */
import { ID_RE, safe, now, json } from "../../_builds.js";
import { logAction, isOwner } from "../../_auth.js";
import { modContext, reasonOf } from "../../_mod.js";
import { picsReady, PICS_OFF } from "../../_pics.js";

export const onRequestPost = safe(async ({ request, env }) => {
  const c = await modContext(request, env); if (c.res) return c.res;
  if (!(await picsReady(env))) return PICS_OFF();
  const d = c.data || {}, DB = env.BUILDS, own = isOwner(c.user);
  if (!["block", "unblock"].includes(d.action)) return json({ error: "Bad request." }, 400);
  let u = null;
  if (typeof d.build === "string" && ID_RE.test(d.build)) u = await DB.prepare("SELECT u.* FROM builds b JOIN users u ON u.uid = b.owner WHERE b.id = ? AND b.vis = 'public'").bind(d.build).first();
  else if (own && typeof d.uid === "string" && ID_RE.test(d.uid)) u = await DB.prepare("SELECT * FROM users WHERE uid = ?").bind(d.uid).first();
  else return json({ error: "Bad request." }, 400);
  if (!u) return json({ error: "That account doesn't exist any more." }, 404);
  if (u.role === "owner" || (env.OWNER_DISCORD_ID && String(env.OWNER_DISCORD_ID).trim() === u.discord_id)) return json({ error: "That's the site owner's account." }, 403);
  if (!own && u.role === "mod") return json({ error: "Only the site owner can do that to a moderator." }, 403);
  const reason = reasonOf(d);
  if (d.action === "block") await DB.prepare("INSERT INTO pic_blocks (discord_id, reason, at, by) VALUES (?, ?, ?, ?) ON CONFLICT (discord_id) DO UPDATE SET reason = excluded.reason, at = excluded.at, by = excluded.by").bind(u.discord_id, reason, now(), c.user.uid).run();
  else {
    if (!own) { const by = await DB.prepare("SELECT u.role FROM pic_blocks p JOIN users u ON u.uid = p.by WHERE p.discord_id = ?").bind(u.discord_id).first();
      if (by && by.role === "owner") return json({ error: "The site owner set this block, so only they can lift it." }, 403); }
    await DB.prepare("DELETE FROM pic_blocks WHERE discord_id = ?").bind(u.discord_id).run();
  }
  await logAction(env, c.user, d.action + "-pictures", u.uid, u.name, reason);
  return json({ ok: true });
});
