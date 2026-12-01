/* GET /api/mod/log?before=<id> (site owner only) -> {entries:[...], more}  newest first, 100 at a time. */
import { safe, json } from "../../_builds.js";
import { modContext } from "../../_mod.js";

export const onRequestGet = safe(async ({ request, env }) => {
  const c = await modContext(request, env, true); if (c.res) return c.res;
  const before = parseInt(new URL(request.url).searchParams.get("before"), 10) || 2e15;
  const { results } = await env.BUILDS.prepare("SELECT id, at, actor, actor_name, action, target, label, reason FROM mod_log WHERE id < ? ORDER BY id DESC LIMIT 101").bind(before).all();
  return json({ entries: results.slice(0, 100), more: results.length > 100 });
});
