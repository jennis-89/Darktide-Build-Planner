/* POST /api/builds/:id/check  X-Edit-Key  -> {ok:true, c, t}  or 403
   Used before a private edit link is saved on a device, so a fake link can't replace a real key. */
import { guard, safe, owns, json } from "../../../_builds.js";

export const onRequestPost = safe(async ({ request, env, params }) => {
  const bad = guard(request, env); if (bad) return bad;
  const row = await owns(env, params.id, request);
  if (!row) return json({ error: "That edit link doesn't match the build. It may have been changed or cut short." }, 403);
  return json({ ok: true, c: row.cls, t: row.t, hidden: !!row.hidden });
});
