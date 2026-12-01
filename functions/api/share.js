/* POST /api/share  {"b": "<packed build>", "t"?: "title", "g"?: ["tag", ...], "d"?: "one-line description"}
   ->  {"id": "x7Kp2aB", "url": "https://.../s/x7Kp2aB"}
   A build without a title, tags or description is stored as the bare packed string, as before. */
import { codeFor, BUILD_RE, TAGS, json } from "../_shared.js";

const clean = (v, max) => (typeof v === "string" ? v.replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, max) : "");

export async function onRequestPost({ request, env }) {
  if (!env.SHARES) return json({ error: "Short links aren't set up yet." }, 503);
  const origin = request.headers.get("Origin");
  if (origin && new URL(origin).host !== new URL(request.url).host) return json({ error: "Not allowed." }, 403);
  if (Number(request.headers.get("content-length") || 0) > 9000) return json({ error: "Build too large." }, 413);

  let body;
  try { body = await request.json(); } catch { return json({ error: "Bad request." }, 400); }
  const b = body && body.b;
  if (typeof b !== "string" || !BUILD_RE.test(b)) return json({ error: "That isn't a build." }, 400);

  const t = clean(body.t, 60), d = clean(body.d, 140);
  const g = Array.isArray(body.g) ? [...new Set(body.g.filter(x => TAGS.includes(x)))].slice(0, 3) : [];
  const value = t || d || g.length ? JSON.stringify({ b, t, g, d }) : b;

  // Same build and details, same code. On the (very unlikely) chance a code is taken by something else, try the next one.
  for (let n = 0; n < 5; n++) {
    const id = await codeFor(n ? `${value}#${n}` : value);
    const have = await env.SHARES.get(id);
    if (have === null) await env.SHARES.put(id, value);
    else if (have !== value) continue;
    return json({ id, url: new URL(`/s/${id}`, request.url).href });
  }
  return json({ error: "Couldn't make a short link." }, 500);
}
