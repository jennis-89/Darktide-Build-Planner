/* POST /api/builds/:id/hide  {hidden: true|false}  with header X-Admin-Key = the ADMIN_KEY secret.
   For the site owner to take down a build (or put it back). Set ADMIN_KEY in the Cloudflare dashboard. */
import { ID_RE, guard, body, safe, sha, json } from "../../../_builds.js";

export const onRequestPost = safe(async ({ request, env, params }) => {
  const bad = guard(request, env); if (bad) return bad;
  const key = request.headers.get("X-Admin-Key") || "";
  if (!env.ADMIN_KEY || key.length < 16 || await sha(key) !== await sha(env.ADMIN_KEY)) return json({ error: "Not allowed." }, 403);
  if (!ID_RE.test(params.id)) return json({ error: "Not found." }, 404);
  const b = await body(request);
  const r = await env.BUILDS.prepare("UPDATE builds SET hidden = ? WHERE id = ?").bind(b && b.hidden === false ? 0 : 1, params.id).run();
  return json({ ok: true, changed: r.meta ? r.meta.changes : undefined });
});
