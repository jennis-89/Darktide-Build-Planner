/* GET /api/names?n=Name -> {ok, free, error?}  live check while someone types a new name. */
import { guard, safe, json } from "../_builds.js";
import { currentUser, checkName, nameFree } from "../_auth.js";

export const onRequestGet = safe(async ({ request, env }) => {
  const bad = guard(request, env); if (bad) return bad;
  const n = checkName(new URL(request.url).searchParams.get("n"));
  if (n.error) return json({ ok: false, free: false, error: n.error });
  const user = await currentUser(env, request);
  const free = await nameFree(env, n.key, user && user.uid);
  return json({ ok: true, free, error: free ? undefined : "That name is taken. Try another." });
});
