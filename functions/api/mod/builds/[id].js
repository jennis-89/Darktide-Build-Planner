/* POST /api/mod/builds/:id {action, reason?}
   hide    moderators and owner   takes the build off the site at once (undo with restore)
   delete  moderators: hidden now, gone for good in 7 days unless the owner cancels; owner: gone at once
   restore owner only             back on the site, and any pending deletion cancelled
   cancel  owner only             cancels a pending deletion but keeps the build hidden
   Every action is written to the activity log, and open reports about the build are closed. */
import { ID_RE, safe, now, json } from "../../../_builds.js";
import { logAction, isOwner } from "../../../_auth.js";
import { modContext, reasonOf, MOD_DELETE_DELAY } from "../../../_mod.js";
import { picsOf, dropPics } from "../../../_pics.js";

export const onRequestPost = safe(async ({ request, env, params }) => {
  const c = await modContext(request, env); if (c.res) return c.res;
  const DB = env.BUILDS, id = params.id, action = c.data && c.data.action, reason = reasonOf(c.data), owner = isOwner(c.user);
  if (!ID_RE.test(id)) return json({ error: "That build isn't available any more." }, 404);
  const b = await DB.prepare("SELECT b.id, b.t, b.vis, b.hidden, b.delete_at, u.role AS owner_role, u.discord_id AS owner_did FROM builds b JOIN users u ON u.uid = b.owner WHERE b.id = ?").bind(id).first();
  // private builds are their owner's business: moderation only touches public ones
  if (!b || b.vis !== "public") return json({ error: "That build isn't available any more." }, 404);
  if (!["hide", "delete", "restore", "cancel"].includes(action)) return json({ error: "Bad request." }, 400);
  if ((action === "restore" || action === "cancel") && !owner) return json({ error: "Only the site owner can do that." }, 403);
  if (!owner && (b.owner_role === "owner" || (env.OWNER_DISCORD_ID && String(env.OWNER_DISCORD_ID).trim() === b.owner_did))) return json({ error: "Moderators can't act on the site owner's builds." }, 403);
  const closeReports = DB.prepare("UPDATE reports SET status = 'done', handled_by = ?, handled_at = ? WHERE kind = 'build' AND target = ? AND status = 'open'").bind(c.user.uid, now(), id);
  let logAs = action, result = {};
  if (action === "hide") {
    await DB.batch([DB.prepare("UPDATE builds SET hidden = 1 WHERE id = ?").bind(id), closeReports]);
  } else if (action === "delete" && owner) {
    const pics = await picsOf(env, "id = ?", id);
    await DB.batch([
      DB.prepare("DELETE FROM votes WHERE build = ?").bind(id), DB.prepare("DELETE FROM views WHERE build = ?").bind(id),
      DB.prepare("DELETE FROM builds WHERE id = ?").bind(id), closeReports]);
    await dropPics(env, pics);
    result.deleted = true;
  } else if (action === "delete") {
    const at = now() + MOD_DELETE_DELAY;
    await DB.batch([DB.prepare("UPDATE builds SET hidden = 1, delete_at = ? WHERE id = ?").bind(at, id), closeReports]);
    logAs = "delete-pending"; result.delete_at = at;
  } else if (action === "restore") {
    await DB.prepare("UPDATE builds SET hidden = 0, delete_at = NULL WHERE id = ?").bind(id).run();
  } else if (action === "cancel") {
    await DB.prepare("UPDATE builds SET delete_at = NULL WHERE id = ?").bind(id).run();
    logAs = "cancel-delete";
  }
  await logAction(env, c.user, logAs + "-build", id, b.t, reason);
  return json({ ok: true, ...result });
});
