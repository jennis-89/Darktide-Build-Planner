/* GET /api/users/:uid -> {user:{uid,name,avatar}, joined, builds:[...]}  a player's public profile.
   Anonymous accounts have no public profile. */
import { ID_RE, guard, safe, colsFor, shape, json } from "../../_builds.js";
import { author } from "../../_auth.js";

export const onRequestGet = safe(async ({ request, env, params }) => {
  const bad = guard(request, env); if (bad) return bad;
  if (!ID_RE.test(params.uid)) return json({ error: "That player isn't here." }, 404);
  const u = await env.BUILDS.prepare("SELECT * FROM users WHERE uid = ?").bind(params.uid).first();
  if (!u || u.name_mode === "anon") return json({ error: "That player isn't here." }, 404);
  const { results } = await env.BUILDS.prepare(`SELECT ${await colsFor(env)} FROM builds b WHERE b.owner = ? AND b.vis = 'public' AND b.hidden = 0 ORDER BY (b.up - b.down) DESC, b.created DESC LIMIT 100`).bind(u.uid).all();
  return json({ user: author(u), joined: u.created, builds: results.map(r => ({ ...shape(r), author: author(u) })) });
});
