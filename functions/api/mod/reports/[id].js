/* POST /api/mod/reports/:id {reason?} -> {ok}   close a report without acting on it ("nothing wrong"). */
import { safe, now, json } from "../../../_builds.js";
import { logAction } from "../../../_auth.js";
import { modContext, reasonOf } from "../../../_mod.js";

export const onRequestPost = safe(async ({ request, env, params }) => {
  const c = await modContext(request, env); if (c.res) return c.res;
  const id = parseInt(params.id, 10);
  const r = Number.isFinite(id) && await env.BUILDS.prepare("SELECT * FROM reports WHERE id = ? AND status = 'open'").bind(id).first();
  if (!r) return json({ error: "That report is already closed." }, 404);
  await env.BUILDS.prepare("UPDATE reports SET status = 'done', handled_by = ?, handled_at = ? WHERE id = ?").bind(c.user.uid, now(), id).run();
  await logAction(env, c.user, "close-report", r.target, r.kind + " · " + r.reason, reasonOf(c.data));
  return json({ ok: true });
});
