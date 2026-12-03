/* GET /api/me/builds -> {builds:[...]}  every build in the logged-in account, public and private,
   including ones a moderator has hidden (marked hidden, with delete_at if a deletion is pending). */
import { guard, safe, colsFor, shape, json } from "../../_builds.js";
import { currentUser } from "../../_auth.js";

export const onRequestGet = safe(async ({ request, env }) => {
  const bad = guard(request, env); if (bad) return bad;
  const user = await currentUser(env, request);
  if (!user) return json({ error: "You're not logged in.", login: true }, 401);
  const { results } = await env.BUILDS.prepare(`SELECT ${await colsFor(env)}, b.hidden, b.delete_at FROM builds b WHERE b.owner = ? ORDER BY b.updated DESC LIMIT 200`).bind(user.uid).all();
  return json({ builds: results.map(r => ({ ...shape(r), hidden: !!r.hidden })) });
});
