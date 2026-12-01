/* GET /s/<code>  ->  redirect to the long link, which the planner opens as a read-only shared build.
   Older codes hold the bare packed build; newer ones hold {b, t, g, d} with a title, tags and description. */
import { CODE_RE, TAGS } from "../_shared.js";

export async function onRequestGet({ params, env, request }) {
  const id = String(params.id || "");
  const v = CODE_RE.test(id) && env.SHARES ? await env.SHARES.get(id, { cacheTtl: 86400 }) : null;
  const q = new URLSearchParams();
  if (!v) q.set("b", "missing"); // an unknown code still opens the planner, which says the link didn't work
  else if (v[0] === "{") {
    try {
      const m = JSON.parse(v);
      q.set("b", m.b);
      if (m.t) q.set("t", m.t);
      const g = (m.g || []).filter(x => TAGS.includes(x));
      if (g.length) q.set("g", g.join(","));
      if (m.d) q.set("d", m.d);
    } catch { q.set("b", "missing"); }
  } else q.set("b", v);
  const to = new URL(`/?${q}`, request.url);
  return new Response(null, { status: 302, headers: { Location: to.href, "cache-control": "no-store" } });
}
