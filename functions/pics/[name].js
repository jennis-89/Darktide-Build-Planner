/* GET /pics/<key>-1280.jpg and -320.jpg : a build's own picture, from the R2 bucket bound as PICS.
   Keys carry a hash of the files, so a picture never changes under its address: cached for a year. */
import { PIC_RE } from "../_builds.js";

export async function onRequestGet({ env, params }) {
  const m = /^(.+)-(1280|320)\.jpg$/.exec(String(params.name || ""));
  if (!m || !PIC_RE.test(m[1]) || !env.PICS) return new Response("Not found", { status: 404, headers: { "cache-control": "no-store" } });
  let obj = null; try { obj = await env.PICS.get(m[1] + "-" + m[2] + ".jpg"); } catch {}
  if (!obj) return new Response("Not found", { status: 404, headers: { "cache-control": "public, max-age=60" } });
  return new Response(obj.body, { headers: { "content-type": "image/jpeg", "cache-control": "public, max-age=31536000, immutable", "x-content-type-options": "nosniff" } });
}
