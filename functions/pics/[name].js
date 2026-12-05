/* GET /pics/<key>-1280.jpg and -320.jpg : a build's own picture, from the R2 bucket bound as PICS.
   Served to everyone only while it is the current picture of a public build that isn't hidden (cached for a year:
   a key never changes its file). A private or hidden build's picture is served only to its author (and moderators,
   for hidden public builds), uncached, so the bucket can't be used as free image hosting or to get round moderation. */
import { PIC_RE, ID_RE } from "../_builds.js";
import { currentUser, isMod } from "../_auth.js";

const NO = (age) => new Response("Not found", { status: 404, headers: { "cache-control": age ? "public, max-age=" + age : "no-store" } });
export async function onRequestGet({ request, env, params }) {
  const m = /^(.+)-(1280|320)\.jpg$/.exec(String(params.name || ""));
  if (!m || !PIC_RE.test(m[1]) || !env.PICS || !env.BUILDS) return NO(0);
  const id = m[1].slice(0, 8);
  if (!ID_RE.test(id)) return NO(0);
  let b = null; try { b = await env.BUILDS.prepare("SELECT owner, vis, hidden, pic FROM builds WHERE id = ?").bind(id).first(); } catch { return NO(0); }
  if (!b || b.pic !== m[1]) return NO(60);
  const open = b.vis === "public" && !b.hidden;
  if (!open) {
    const u = await currentUser(env, request).catch(() => null);
    if (!u || !(u.uid === b.owner || (b.vis === "public" && b.hidden && isMod(u)))) return NO(0);
  }
  let obj = null; try { obj = await env.PICS.get(m[1] + "-" + m[2] + ".jpg"); } catch {}
  if (!obj) return NO(60);
  return new Response(obj.body, { headers: { "content-type": "image/jpeg", "x-content-type-options": "nosniff",
    "cache-control": open ? "public, max-age=31536000, immutable" : "private, no-store" } });
}
