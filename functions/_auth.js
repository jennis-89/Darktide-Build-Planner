/* Accounts: Discord login, the session cookie, names and roles.
   The session is a signed cookie (HMAC with the SESSION_SECRET secret), so no session table is needed.
   Roles and bans are read from the database on every request, so they take effect at once. */
import { json, now, newId } from "./_builds.js";

export const COOKIE = "dbp_s", STATE = "dbp_o";
const DAYS = 30, enc = new TextEncoder();
const b64u = bytes => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const unb64u = s => atob(s.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - s.length % 4) % 4));

async function hmac(secret, text) {
  const k = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return b64u(await crypto.subtle.sign("HMAC", k, enc.encode(text)));
}
function same(a, b) { if (a.length !== b.length) return false; let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i); return r === 0; }

export const loginReady = env => !!(env.BUILDS && env.DISCORD_CLIENT_ID && env.DISCORD_CLIENT_SECRET && env.SESSION_SECRET && env.SESSION_SECRET.length >= 32);

export function cookies(request) {
  const out = {};
  for (const p of (request.headers.get("Cookie") || "").split(/;\s*/)) {
    const i = p.indexOf("=");
    if (i > 0) { try { out[p.slice(0, i)] = decodeURIComponent(p.slice(i + 1)); } catch {} }
  }
  return out;
}
export const cookie = (name, val, maxAge) => `${name}=${encodeURIComponent(val)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`;
export async function makeSession(env, uid, ver) {
  const body = b64u(enc.encode(JSON.stringify({ u: uid, v: ver, e: now() + DAYS * 86400 })));
  return cookie(COOKIE, body + "." + await hmac(env.SESSION_SECRET, body), DAYS * 86400);
}
export const clearSession = () => cookie(COOKIE, "", 0);

export async function readSession(env, request) {
  if (!env.SESSION_SECRET || env.SESSION_SECRET.length < 32) return null;
  const v = cookies(request)[COOKIE]; if (!v) return null;
  const [body, sig] = v.split(".");
  if (!body || !sig || !same(await hmac(env.SESSION_SECRET, body), sig)) return null;
  try { const o = JSON.parse(unb64u(body)); return o && o.e > now() ? o : null; } catch { return null; }
}
/* The logged-in user's row, or null. */
export async function currentUser(env, request) {
  if (!env.BUILDS) return null;
  const s = await readSession(env, request); if (!s) return null;
  const u = await env.BUILDS.prepare("SELECT * FROM users WHERE uid = ?").bind(s.u).first();
  return u && u.sess === s.v ? u : null;
}

export const isMod = u => !!u && (u.role === "mod" || u.role === "owner");
export const isOwner = u => !!u && u.role === "owner";

/* What other players see of an account. Anonymous accounts have no public id, so their builds can't be linked together. */
export function author(u) {
  if (!u || u.name_mode === "anon") return { uid: null, name: null, avatar: false };
  return { uid: u.uid, name: u.name_mode === "discord" && u.discord_name ? u.discord_name : u.name, avatar: !!(u.show_avatar && u.avatar) };
}
/* The same, from the a_* columns of a builds+users join. */
export const authorOf = r => author({ uid: r.a_uid, name: r.a_name, name_mode: r.a_mode, discord_name: r.a_dname, show_avatar: r.a_sav, avatar: r.a_av });
export const AUTHOR_COLS = "u.uid AS a_uid, u.name AS a_name, u.name_mode AS a_mode, u.discord_name AS a_dname, u.show_avatar AS a_sav, u.avatar AS a_av";
/* The account as its owner sees it. The Discord id is shown only to the account itself (the site owner needs theirs once for setup). */
export const selfView = u => ({ uid: u.uid, name: u.name, name_mode: u.name_mode, discord_name: u.discord_name, discord_id: u.discord_id,
  has_avatar: !!u.avatar, show_avatar: !!u.show_avatar, role: u.role, banned: !!u.banned, ban_reason: u.ban_reason, created: u.created, public: author(u) });

/* Names: 3 to 24 characters, unique ignoring case, spaces, dots, dashes and underscores. */
const RESERVED = ["admin", "administrator", "moderator", "mod", "mods", "owner", "staff", "official", "anonymous", "anon", "discord", "darktide", "fatshark", "system", "support", "deleted", "nobody"];
export const nameKey = n => n.toLowerCase().replace(/[\s_.\-]+/g, "");
export function checkName(n) {
  n = (typeof n === "string" ? n : "").replace(/[\u0000-\u001f\u007f​-‏‪-‮⁠-⁩﻿]/g, "").replace(/\s+/g, " ").trim();
  if (!/^[A-Za-z0-9](?:[A-Za-z0-9 _.\-]{1,22})[A-Za-z0-9]$/.test(n)) return { error: "Use 3 to 24 letters, numbers, spaces, dots, dashes or underscores, starting and ending with a letter or number." };
  const key = nameKey(n);
  if (key.length < 3) return { error: "Use at least 3 letters or numbers." };
  if (RESERVED.includes(key) || /admin|moderator|official/.test(key)) return { error: "That name is reserved. Try another." };
  return { name: n, key };
}
export async function nameFree(env, key, uid) {
  const r = await env.BUILDS.prepare("SELECT uid FROM users WHERE name_key = ?").bind(key).first();
  return !r || r.uid === uid;
}

/* First login makes an account with a placeholder name ("Reject 4821"); the player can change it on their profile. */
export async function upsertDiscordUser(env, d) {
  const DB = env.BUILDS, t = now(), dname = String(d.global_name || d.username || "").slice(0, 40);
  const isOwnerId = !!env.OWNER_DISCORD_ID && String(env.OWNER_DISCORD_ID).trim() === String(d.id);
  const had = await DB.prepare("SELECT * FROM users WHERE discord_id = ?").bind(String(d.id)).first();
  if (had) {
    const role = isOwnerId ? "owner" : had.role === "owner" ? "user" : had.role;
    await DB.prepare("UPDATE users SET discord_name = ?, avatar = ?, role = ?, seen = ? WHERE uid = ?").bind(dname, d.avatar || "", role, t, had.uid).run();
    return { ...had, discord_name: dname, avatar: d.avatar || "", role, seen: t };
  }
  for (let n = 0; n < 8; n++) {
    const uid = newId(), name = "Reject " + (1000 + (crypto.getRandomValues(new Uint16Array(1))[0] % 9000));
    try {
      await DB.prepare("INSERT INTO users (uid, discord_id, name, name_key, discord_name, avatar, role, created, seen) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)")
        .bind(uid, String(d.id), name, nameKey(name), dname, d.avatar || "", isOwnerId ? "owner" : "user", t, t).run();
      return await DB.prepare("SELECT * FROM users WHERE uid = ?").bind(uid).first();
    } catch (e) { if (!/UNIQUE|constraint/i.test(String(e))) throw e; }
  }
  throw new Error("couldn't make account");
}

export async function logAction(env, actor, action, target, label, reason) {
  await env.BUILDS.prepare("INSERT INTO mod_log (at, actor, actor_name, action, target, label, reason) VALUES (?, ?, ?, ?, ?, ?, ?)")
    .bind(now(), actor.uid, actor.name, action, target, String(label || "").slice(0, 80), String(reason || "").slice(0, 200)).run();
}
/* Moderator deletes wait 7 days so the site owner can cancel them; this removes the ones whose time is up. */
export async function purgeDue(env) {
  const t = now(), DB = env.BUILDS;
  await DB.batch([
    DB.prepare("DELETE FROM votes WHERE build IN (SELECT id FROM builds WHERE delete_at IS NOT NULL AND delete_at <= ?)").bind(t),
    DB.prepare("DELETE FROM views WHERE build IN (SELECT id FROM builds WHERE delete_at IS NOT NULL AND delete_at <= ?)").bind(t),
    DB.prepare("DELETE FROM builds WHERE delete_at IS NOT NULL AND delete_at <= ?").bind(t),
  ]);
}
/* Where to send someone after login: only a path on this site. */
export const safeBack = b => (typeof b === "string" && /^\/(?![\/\\])[^\s]*$/.test(b) && b.length < 300 ? b : "/");
export const callbackUrl = (env, request) => (env.SITE_ORIGIN || new URL(request.url).origin).replace(/\/$/, "") + "/api/auth/callback";
export const needLogin = () => json({ error: "Log in with Discord to save builds.", login: true }, 401);
export { json };
