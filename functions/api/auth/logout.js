/* POST /api/auth/logout {everywhere?: true}  -> clears the session; "everywhere" logs out every device. */
import { guard, body, safe, json } from "../../_builds.js";
import { currentUser, clearSession } from "../../_auth.js";

export const onRequestPost = safe(async ({ request, env }) => {
  const bad = guard(request, env); if (bad) return bad;
  const data = await body(request), user = await currentUser(env, request);
  if (user && data && data.everywhere) await env.BUILDS.prepare("UPDATE users SET sess = sess + 1 WHERE uid = ?").bind(user.uid).run();
  const res = json({ ok: true });
  res.headers.append("Set-Cookie", clearSession());
  return res;
});
