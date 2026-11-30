/* POST /api/share  {"b": "<packed build from a long link>"}  ->  {"id": "x7Kp2aB", "url": "https://.../s/x7Kp2aB"} */
import { codeFor, BUILD_RE, json } from "../_shared.js";

export async function onRequestPost({ request, env }) {
  if (!env.SHARES) return json({ error: "Short links aren't set up yet." }, 503);
  const origin = request.headers.get("Origin");
  if (origin && new URL(origin).host !== new URL(request.url).host) return json({ error: "Not allowed." }, 403);
  if (Number(request.headers.get("content-length") || 0) > 9000) return json({ error: "Build too large." }, 413);

  let b;
  try { b = (await request.json()).b; } catch { return json({ error: "Bad request." }, 400); }
  if (typeof b !== "string" || !BUILD_RE.test(b)) return json({ error: "That isn't a build." }, 400);

  // Same build, same code. On the (very unlikely) chance a code is taken by a different build, try the next one.
  for (let n = 0; n < 5; n++) {
    const id = await codeFor(n ? `${b}#${n}` : b);
    const have = await env.SHARES.get(id);
    if (have === null) await env.SHARES.put(id, b);
    else if (have !== b) continue;
    return json({ id, url: new URL(`/s/${id}`, request.url).href });
  }
  return json({ error: "Couldn't make a short link." }, 500);
}
