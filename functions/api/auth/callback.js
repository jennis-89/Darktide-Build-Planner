/* GET /api/auth/callback?code&state  Discord sends the player back here after "Authorise".
   Checks the state cookie, swaps the code for a token, reads who they are, makes or updates the account,
   sets the session cookie and returns them to the page they started from. The Discord token isn't kept. */
import { safe } from "../../_builds.js";
import { loginReady, cookies, cookie, STATE, makeSession, upsertDiscordUser, safeBack, callbackUrl } from "../../_auth.js";

const back = (request, path, extra) => {
  const u = new URL(safeBack(path), request.url);
  if (extra) u.searchParams.set("login", extra);
  return u.toString();
};

export const onRequestGet = safe(async ({ request, env }) => {
  const url = new URL(request.url), code = url.searchParams.get("code"), state = url.searchParams.get("state");
  const saved = cookies(request)[STATE] || "", i = saved.indexOf("~");
  const want = i > 0 ? saved.slice(0, i) : "", path = i > 0 ? saved.slice(i + 1) : "/";
  const fail = why => new Response(null, { status: 302, headers: { Location: back(request, path, why), "Set-Cookie": cookie(STATE, "", 0), "cache-control": "no-store" } });
  if (!loginReady(env)) return fail("off");
  if (url.searchParams.get("error")) return fail("cancelled");
  if (!code || !state || !want || state !== want) return fail("failed");

  try {
  const tok = await fetch("https://discord.com/api/oauth2/token", {
    method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ client_id: env.DISCORD_CLIENT_ID, client_secret: env.DISCORD_CLIENT_SECRET, grant_type: "authorization_code", code, redirect_uri: callbackUrl(env, request) }),
  });
  if (!tok.ok) return fail("failed");
  const { access_token } = await tok.json();
  if (!access_token) return fail("failed");
  const me = await fetch("https://discord.com/api/users/@me", { headers: { authorization: "Bearer " + access_token } });
  if (!me.ok) return fail("failed");
  const d = await me.json();
  if (!d || !/^\d{5,25}$/.test(String(d.id))) return fail("failed");

  const user = await upsertDiscordUser(env, d);
  const h = new Headers({ Location: back(request, path, "ok"), "cache-control": "no-store" });
  h.append("Set-Cookie", await makeSession(env, user.uid, user.sess));
  h.append("Set-Cookie", cookie(STATE, "", 0));
  return new Response(null, { status: 302, headers: h });
  } catch (e) { return fail("failed"); }
});
