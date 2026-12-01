/* GET /api/builds/counts -> {counts: {zealot: 12, ...}}  shown on the class banners. Cached for a minute. */
import { guard, safe, json } from "../../_builds.js";
import { purgeDue } from "../../_auth.js";

export const onRequestGet = safe(async ({ request, env }) => {
  const bad = guard(request, env); if (bad) return bad;
  await purgeDue(env); // moderator deletions whose 7 days are up
  const { results } = await env.BUILDS.prepare("SELECT cls, COUNT(*) AS n FROM builds WHERE hidden = 0 AND vis = 'public' GROUP BY cls").all();
  const res = json({ counts: Object.fromEntries(results.map(r => [r.cls, r.n])) });
  res.headers.set("cache-control", "public, max-age=60");
  return res;
});
