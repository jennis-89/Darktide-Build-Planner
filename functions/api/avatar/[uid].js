/* GET /api/avatar/:uid -> the player's Discord avatar, if they chose to show it.
   Served through the site so the image address never reveals anyone's Discord id. */
import { ID_RE, safe } from "../../_builds.js";

export const onRequestGet = safe(async ({ env, params }) => {
  if (!env.BUILDS || !ID_RE.test(params.uid)) return new Response(null, { status: 404 });
  const u = await env.BUILDS.prepare("SELECT discord_id, avatar, show_avatar, name_mode FROM users WHERE uid = ?").bind(params.uid).first();
  if (!u || !u.show_avatar || !u.avatar || u.name_mode === "anon" || !/^(a_)?[0-9a-f]{20,40}$/.test(u.avatar)) return new Response(null, { status: 404 });
  const img = await fetch(`https://cdn.discordapp.com/avatars/${u.discord_id}/${u.avatar}.png?size=64`, { cf: { cacheTtl: 86400 } });
  if (!img.ok) return new Response(null, { status: 404 });
  return new Response(img.body, { headers: { "content-type": "image/png", "cache-control": "public, max-age=3600" } });
});
