/* GET /api/auth/login?back=/path  -> redirects to Discord's "Authorise" screen.
   Asks only for "identify" (Discord id, username, display name, avatar). Never email or servers. */
import { safe, newKey } from "../../_builds.js";
import { loginReady, cookie, STATE, safeBack, callbackUrl } from "../../_auth.js";

export const onRequestGet = safe(async ({ request, env }) => {
  const back = safeBack(new URL(request.url).searchParams.get("back"));
  if (!loginReady(env)) return Response.redirect(new URL("/?login=off", request.url).toString(), 302);
  const state = newKey();
  const q = new URLSearchParams({ client_id: env.DISCORD_CLIENT_ID, response_type: "code", scope: "identify", redirect_uri: callbackUrl(env, request), state, prompt: "none" });
  return new Response(null, { status: 302, headers: {
    Location: "https://discord.com/oauth2/authorize?" + q,
    "Set-Cookie": cookie(STATE, state + "~" + back, 600),
    "cache-control": "no-store",
  } });
});
