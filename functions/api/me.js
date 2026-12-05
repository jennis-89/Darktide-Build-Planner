/* GET    /api/me  -> {user: {...} | null, login: bool}    login says whether Discord login is set up
   PUT    /api/me  {name?, name_mode?, show_avatar?}  -> {user}
   DELETE /api/me  -> deletes the account and every build in it, and logs out */
import { guard, body, safe, json } from "../_builds.js";
import { currentUser, loginReady, selfView, checkName, nameFree, discordNameOk, clearSession } from "../_auth.js";
import { picStatus, picsOf, dropPics } from "../_pics.js";

export const onRequestGet = safe(async ({ request, env }) => {
  const bad = guard(request, env); if (bad) return bad;
  const user = await currentUser(env, request);
  return json({ user: user ? selfView(user) : null, login: loginReady(env), pics: await picStatus(env, user) });
});

export const onRequestPut = safe(async ({ request, env }) => {
  const bad = guard(request, env); if (bad) return bad;
  const user = await currentUser(env, request);
  if (!user) return json({ error: "You're not logged in." }, 401);
  const data = await body(request);
  if (!data || typeof data !== "object" || data.tooBig) return json({ error: "Bad request." }, 400);
  const next = { name: user.name, name_key: user.name_key, name_mode: user.name_mode, show_avatar: user.show_avatar };
  const renaming = (data.name !== undefined && data.name !== user.name) || (data.name_mode !== undefined && data.name_mode !== user.name_mode);
  if (renaming && user.name_locked) return json({ error: "A moderator has locked your name, so it can't be changed right now.", field: "name" }, 403);
  if (data.name !== undefined && data.name !== user.name) {
    const n = checkName(data.name);
    if (n.error) return json({ error: n.error, field: "name" }, 400);
    if (!await nameFree(env, n.key, user.uid)) return json({ error: "That name is taken. Try another.", field: "name" }, 409);
    next.name = n.name; next.name_key = n.key;
  }
  if (data.name_mode !== undefined) {
    if (!["custom", "discord", "anon"].includes(data.name_mode)) return json({ error: "Bad request." }, 400);
    if (data.name_mode === "discord" && data.name_mode !== user.name_mode && !await discordNameOk(env, user.dname_key || "", user.uid))
      return json({ error: "Your Discord name is already used by another player here, or isn't allowed. Choose a name instead.", field: "mode" }, 409);
    next.name_mode = data.name_mode;
  }
  if (data.show_avatar !== undefined && !(data.show_avatar && user.name_locked)) next.show_avatar = data.show_avatar ? 1 : 0;
  try {
    await env.BUILDS.prepare("UPDATE users SET name = ?, name_key = ?, name_mode = ?, show_avatar = ? WHERE uid = ?")
      .bind(next.name, next.name_key, next.name_mode, next.show_avatar, user.uid).run();
  } catch (e) {
    if (/UNIQUE|constraint/i.test(String(e))) return json({ error: "That name is taken. Try another.", field: "name" }, 409);
    throw e;
  }
  return json({ user: selfView({ ...user, ...next }) });
});

export const onRequestDelete = safe(async ({ request, env }) => {
  const bad = guard(request, env); if (bad) return bad;
  const user = await currentUser(env, request);
  if (!user) return json({ error: "You're not logged in." }, 401);
  const DB = env.BUILDS, pics = await picsOf(env, "owner = ?", user.uid);
  await DB.batch([
    DB.prepare("DELETE FROM votes WHERE build IN (SELECT id FROM builds WHERE owner = ?)").bind(user.uid),
    DB.prepare("DELETE FROM views WHERE build IN (SELECT id FROM builds WHERE owner = ?)").bind(user.uid),
    DB.prepare("DELETE FROM builds WHERE owner = ?").bind(user.uid),
    DB.prepare("DELETE FROM users WHERE uid = ?").bind(user.uid),
  ]);
  await dropPics(env, pics);
  const res = json({ ok: true });
  res.headers.append("Set-Cookie", clearSession());
  return res;
});
