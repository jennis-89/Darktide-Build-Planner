/* GET /s/<code>  ->  redirect to the long link, which the planner already knows how to open. */
import { CODE_RE } from "../_shared.js";

export async function onRequestGet({ params, env, request }) {
  const id = String(params.id || "");
  const b = CODE_RE.test(id) && env.SHARES ? await env.SHARES.get(id, { cacheTtl: 86400 }) : null;
  // An unknown code still opens the planner, which shows "That share link didn't work".
  const to = new URL(b ? `/?b=${b}` : "/?b=missing", request.url);
  return new Response(null, { status: 302, headers: { Location: to.href, "cache-control": "no-store" } });
}
