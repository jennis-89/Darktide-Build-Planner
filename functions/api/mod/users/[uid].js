/* POST /api/mod/users/:uid {action, reason?, hideBuilds?}   (site owner only)
   ban / unban         banned accounts can browse and use the planner but can't save builds;
                       hideBuilds: true also hides their public builds
   reset-name          gives them a placeholder name ("Reject 1234")
   avatar-off          stops showing their Discord avatar
   make-mod / remove-mod
   hide-builds         hides all their public builds
   delete              deletes the account and all its builds
   Nobody can act on the site owner's account here. */
import { ID_RE, safe, now, json } from "../../../_builds.js";
import { logAction, nameKey, placeholderName } from "../../../_auth.js";
import { modContext, reasonOf } from "../../../_mod.js";
import { picsOf, dropPics } from "../../../_pics.js";

const ACTIONS = ["ban", "unban", "reset-name", "unlock-name", "avatar-off", "make-mod", "remove-mod", "hide-builds", "delete"];

export const onRequestPost = safe(async ({ request, env, params }) => {
  const c = await modContext(request, env, true); if (c.res) return c.res;
  const DB = env.BUILDS, a = c.data && c.data.action, reason = reasonOf(c.data);
  if (!ID_RE.test(params.uid) || !ACTIONS.includes(a)) return json({ error: "Bad request." }, 400);
  const u = await DB.prepare("SELECT * FROM users WHERE uid = ?").bind(params.uid).first();
  if (!u) return json({ error: "That account doesn't exist any more." }, 404);
  if (u.role === "owner" || (env.OWNER_DISCORD_ID && String(env.OWNER_DISCORD_ID).trim() === u.discord_id)) return json({ error: "That's the site owner's account." }, 403);
  const hideAll = DB.prepare("UPDATE builds SET hidden = 1 WHERE owner = ? AND vis = 'public'").bind(u.uid);
  const closeReports = DB.prepare("UPDATE reports SET status = 'done', handled_by = ?, handled_at = ? WHERE kind = 'user' AND target = ? AND status = 'open'").bind(c.user.uid, now(), u.uid);
  let label = u.name;
  // a ban is kept against the Discord account too, so deleting the account and logging in again doesn't lift it
  if (a === "ban") await DB.batch([
    DB.prepare("UPDATE users SET banned = 1, ban_reason = ?, name_locked = 1, role = 'user' WHERE uid = ?").bind(reason, u.uid),
    DB.prepare("INSERT INTO bans (discord_id, reason, at) VALUES (?, ?, ?) ON CONFLICT (discord_id) DO UPDATE SET reason = excluded.reason, at = excluded.at").bind(u.discord_id, reason, now()),
    closeReports, ...(c.data.hideBuilds ? [hideAll] : [])]);
  else if (a === "unban") await DB.batch([
    DB.prepare("UPDATE users SET banned = 0, ban_reason = '', name_locked = 0 WHERE uid = ?").bind(u.uid),
    DB.prepare("DELETE FROM bans WHERE discord_id = ?").bind(u.discord_id)]);
  else if (a === "unlock-name") await DB.prepare("UPDATE users SET name_locked = 0 WHERE uid = ?").bind(u.uid).run();
  else if (a === "reset-name") {
    let done = false;
    for (let n = 0; n < 8 && !done; n++) {
      const name = placeholderName();
      try { await DB.batch([DB.prepare("UPDATE users SET name = ?, name_key = ?, name_locked = 1, name_mode = CASE WHEN name_mode = 'discord' THEN 'custom' ELSE name_mode END WHERE uid = ?").bind(name, nameKey(name), u.uid), closeReports]); done = true; label = u.name + " → " + name; }
      catch (e) { if (!/UNIQUE|constraint/i.test(String(e))) throw e; }
    }
  }
  else if (a === "avatar-off") await DB.prepare("UPDATE users SET show_avatar = 0 WHERE uid = ?").bind(u.uid).run();
  else if (a === "make-mod") { if (u.banned) return json({ error: "Unban them first." }, 400); await DB.prepare("UPDATE users SET role = 'mod' WHERE uid = ?").bind(u.uid).run(); }
  else if (a === "remove-mod") await DB.prepare("UPDATE users SET role = 'user' WHERE uid = ?").bind(u.uid).run();
  else if (a === "hide-builds") await hideAll.run();
  else if (a === "delete") { const pics = await picsOf(env, "owner = ?", u.uid); await DB.batch([
    DB.prepare("DELETE FROM votes WHERE build IN (SELECT id FROM builds WHERE owner = ?)").bind(u.uid),
    DB.prepare("DELETE FROM views WHERE build IN (SELECT id FROM builds WHERE owner = ?)").bind(u.uid),
    DB.prepare("DELETE FROM builds WHERE owner = ?").bind(u.uid),
    DB.prepare("DELETE FROM users WHERE uid = ?").bind(u.uid), closeReports]); await dropPics(env, pics); }
  await logAction(env, c.user, a + (a === "ban" && c.data.hideBuilds ? "+hide" : ""), u.uid, label, reason);
  return json({ ok: true });
});
