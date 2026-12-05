const ROOT = new URL("../", import.meta.url).pathname;
// Phase B server tests: accounts, Discord login (faked), saves, privacy, reports, moderation. node:sqlite stands in for D1.
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const R = ROOT+"functions/";
const imp = p => import(R + p);
const [list, one, vote, counts, login, callback, logout, me, myb, names, users, avatar, reports, overview, modRep, modBuild, modUsers, modUser, modLog, auth] = await Promise.all([
  "api/builds/index.js", "api/builds/[id].js", "api/builds/[id]/vote.js", "api/builds/counts.js", "api/auth/login.js", "api/auth/callback.js", "api/auth/logout.js",
  "api/me.js", "api/me/builds.js", "api/names.js", "api/users/[uid].js", "api/avatar/[uid].js", "api/reports.js", "api/mod/overview.js", "api/mod/reports/[id].js",
  "api/mod/builds/[id].js", "api/mod/users/index.js", "api/mod/users/[uid].js", "api/mod/log.js", "_auth.js"].map(imp));

const db = new DatabaseSync(":memory:");
db.exec(readFileSync(ROOT+"schema.sql", "utf8"));
class Stmt { constructor(s) { this.sql = s; this.args = []; } bind(...a) { this.args = a.map(x => typeof x === "boolean" ? Number(x) : x === undefined ? null : x); return this; }
  async first() { return db.prepare(this.sql).get(...this.args) ?? null; } async all() { return { results: db.prepare(this.sql).all(...this.args) }; }
  async run() { const r = db.prepare(this.sql).run(...this.args); return { meta: { changes: r.changes } }; } }
const D1 = { prepare: s => new Stmt(s), batch: async ops => { db.exec("BEGIN"); try { const o = []; for (const s of ops) o.push(/^\s*select/i.test(s.sql) ? await s.all() : await s.run()); db.exec("COMMIT"); return o; } catch (e) { db.exec("ROLLBACK"); throw e; } } };
const env = { BUILDS: D1, DISCORD_CLIENT_ID: "1577257289784623134", DISCORD_CLIENT_SECRET: "test-secret", SESSION_SECRET: "s".repeat(40), OWNER_DISCORD_ID: "111111111111111111", IP_SALT: "salt" };
const S = JSON.parse(readFileSync(ROOT+"tests/samples.json", "utf8"));
const host = "https://darktide-build-planner.pages.dev";
const req = (method, path, data, h = {}) => new Request(host + path, { method, redirect: "manual", body: data ? JSON.stringify(data) : undefined, headers: { "content-type": "application/json", "CF-Connecting-IP": h.ip || "1.1.1.1", ...(h.cookie ? { Cookie: h.cookie } : {}), ...(h.Origin ? { Origin: h.Origin } : {}) } });
const J = async r => ({ s: r.status, j: r.headers.get("content-type")?.includes("json") ? await r.json() : null, h: r.headers });
const call = (mod, method, path, data, h, params) => mod["onRequest" + method[0] + method.slice(1).toLowerCase()]({ request: req(method, path, data, h), env, params: params || {} }).then(J);

// --- Discord login with a fake Discord ---
const realFetch = globalThis.fetch;
const DISCORD = { "111111111111111111": { id: "111111111111111111", username: "nikpriest", global_name: "Nik", avatar: "a".repeat(32) },
  "222222222222222222": { id: "222222222222222222", username: "modguy", global_name: "Mod Guy", avatar: null },
  "333333333333333333": { id: "333333333333333333", username: "player3", global_name: "Player Three", avatar: "b".repeat(32) } };
globalThis.fetch = async (url, init) => {
  url = String(url);
  if (url.startsWith("https://discord.com/api/oauth2/token")) { const p = new URLSearchParams(init.body); assert.equal(p.get("client_secret"), "test-secret"); assert.equal(p.get("redirect_uri"), host + "/api/auth/callback"); return new Response(JSON.stringify({ access_token: "tok-" + p.get("code") }), { headers: { "content-type": "application/json" } }); }
  if (url === "https://discord.com/api/users/@me") return new Response(JSON.stringify(DISCORD[init.headers.authorization.slice(11)]), { headers: { "content-type": "application/json" } });
  if (url.startsWith("https://cdn.discordapp.com/avatars/")) return new Response("PNG", { headers: { "content-type": "image/png" } });
  return realFetch(url, init);
};
async function logIn(discordId, back = "/?class=zealot") {
  const l = await call(login, "GET", "/api/auth/login?back=" + encodeURIComponent(back));
  assert.equal(l.s, 302); const loc = new URL(l.h.get("Location"));
  assert.equal(loc.origin + loc.pathname, "https://discord.com/oauth2/authorize"); assert.equal(loc.searchParams.get("scope"), "identify", "only identify scope");
  assert.equal(loc.searchParams.get("client_id"), env.DISCORD_CLIENT_ID);
  const state = loc.searchParams.get("state"), stCookie = l.h.get("Set-Cookie").split(";")[0];
  const cb = await call(callback, "GET", `/api/auth/callback?code=${discordId}&state=${state}`, null, { cookie: stCookie });
  assert.equal(cb.s, 302); assert.equal(new URL(cb.h.get("Location")).pathname + new URL(cb.h.get("Location")).search, back.split("?")[0] + "?" + [back.split("?")[1], "login=ok"].filter(Boolean).join("&"));
  const sc = cb.h.getSetCookie().find(c => c.startsWith("__Host-dbp_s=")); assert.ok(/HttpOnly/.test(sc) && /Secure/.test(sc) && /SameSite=Lax/.test(sc));
  return sc.split(";")[0];
}
// bad state refused
{ const l = await call(login, "GET", "/api/auth/login"); const st = l.h.get("Set-Cookie").split(";")[0];
  const cb = await call(callback, "GET", "/api/auth/callback?code=111111111111111111&state=WRONG", null, { cookie: st });
  assert.match(cb.h.get("Location"), /login=failed/, "state mismatch refused"); }
// open redirect refused
{ const l = await call(login, "GET", "/api/auth/login?back=" + encodeURIComponent("//evil.com/x")); assert.match(decodeURIComponent(l.h.get("Set-Cookie")), /~\/;/, "back to // replaced with /"); }

const OWNER = await logIn("111111111111111111"), MOD = await logIn("222222222222222222"), P3 = await logIn("333333333333333333");
let r = await call(me, "GET", "/api/me", null, { cookie: OWNER });
assert.equal(r.j.user.role, "owner", "owner from OWNER_DISCORD_ID"); assert.equal(r.j.login, true); assert.equal(r.j.user.discord_id, "111111111111111111", "own Discord id shown to self");
assert.match(r.j.user.name, /^Reject \d{5}$/, "placeholder name");
const ownerUid = r.j.user.uid;
r = await call(me, "GET", "/api/me"); assert.equal(r.j.user, null, "logged out");
// forged cookie
{ const [body] = P3.slice("__Host-dbp_s=".length).split("."); r = await call(me, "GET", "/api/me", null, { cookie: "__Host-dbp_s=" + body + ".AAAA" }); assert.equal(r.j.user, null, "bad signature refused"); }

// names
r = await call(names, "GET", "/api/names?n=" + encodeURIComponent("Tackle Berry"), null, { cookie: P3 }); assert.equal(r.j.free, true);
r = await call(me, "PUT", "/api/me", { name: "Tackle Berry" }, { cookie: P3 }); assert.equal(r.s, 200); assert.equal(r.j.user.name, "Tackle Berry");
r = await call(me, "PUT", "/api/me", { name: "tackle_berry" }, { cookie: MOD }); assert.equal(r.s, 409, "names unique ignoring case and separators");
r = await call(me, "PUT", "/api/me", { name: "Admin" }, { cookie: MOD }); assert.equal(r.s, 400, "reserved");
r = await call(me, "PUT", "/api/me", { name: "ab" }, { cookie: MOD }); assert.equal(r.s, 400, "too short");
r = await call(me, "PUT", "/api/me", { name: "Mod Guy", show_avatar: true }, { cookie: MOD }); assert.equal(r.s, 200);
const p3uid = (await call(me, "GET", "/api/me", null, { cookie: P3 })).j.user.uid, modUid = (await call(me, "GET", "/api/me", null, { cookie: MOD })).j.user.uid;

// saving
assert.equal((await call(list, "POST", "/api/builds", { c: "zealot", b: S.zealot[0], t: "Logged out" })).s, 401, "save needs login");
r = await call(list, "POST", "/api/builds", { c: "zealot", b: S.zealot[0], t: "Public zealot", g: ["havoc"], vis: "public" }, { cookie: P3 }); assert.equal(r.s, 201); const pub = r.j.id;
r = await call(list, "POST", "/api/builds", { c: "zealot", b: S.zealot[1], t: "Secret zealot", vis: "private" }, { cookie: P3 }); assert.equal(r.j.vis, "private"); const priv = r.j.id;
await call(list, "POST", "/api/builds", { c: "zealot", b: S.zealot[2], t: "Owner build" }, { cookie: OWNER });
assert.equal((await call(list, "POST", "/api/builds", { c: "zealot", b: S.ogryn[0], t: "Wrong" }, { cookie: P3 })).s, 400, "class checked");
r = await call(list, "GET", "/api/builds?c=zealot&sort=new");
assert.deepEqual(r.j.builds.map(b => b.t).sort(), ["Owner build", "Public zealot"], "private builds not listed");
const pb = r.j.builds.find(b => b.id === pub); assert.deepEqual(pb.author, { uid: p3uid, name: "Tackle Berry", avatar: false });
assert.equal(JSON.stringify(r.j).includes("333333333333333333"), false, "no Discord id in lists");
r = await call(counts, "GET", "/api/builds/counts"); assert.equal(r.j.counts.zealot, 2);
assert.equal((await call(one, "GET", "/api/builds/" + priv, null, {}, { id: priv })).s, 404, "private hidden from others");
assert.equal((await call(one, "GET", "/api/builds/" + priv, null, { cookie: OWNER }, { id: priv })).s, 404, "private hidden even from site owner");
r = await call(one, "GET", "/api/builds/" + priv, null, { cookie: P3 }, { id: priv }); assert.equal(r.s, 200); assert.equal(r.j.b, S.zealot[1]);
assert.equal((await call(vote, "POST", `/api/builds/${priv}/vote`, { voter: "v".repeat(20), v: 1 }, {}, { id: priv })).s, 404, "can't vote on private");
// my builds, privacy toggle, update, ownership
r = await call(myb, "GET", "/api/me/builds", null, { cookie: P3 }); assert.equal(r.j.builds.length, 2);
assert.equal((await call(one, "PUT", "/api/builds/" + priv, { vis: "public" }, { cookie: P3 }, { id: priv })).j.vis, "public");
assert.equal((await call(list, "GET", "/api/builds?c=zealot")).j.builds.length, 3, "made public");
assert.equal((await call(one, "PUT", "/api/builds/" + priv, { b: S.zealot[2], t: "Edited" }, { cookie: MOD }, { id: priv })).s, 403, "can't edit someone else's");
assert.equal((await call(one, "PUT", "/api/builds/" + priv, { b: S.zealot[2], t: "Edited", vis: "private" }, { cookie: P3 }, { id: priv })).s, 200);
assert.equal((await call(one, "DELETE", "/api/builds/" + pub, null, { cookie: MOD }, { id: pub })).s, 403, "can't delete someone else's");

// privacy: discord name, anonymous, avatar via proxy
r = await call(me, "PUT", "/api/me", { name_mode: "discord" }, { cookie: P3 });
assert.equal((await call(list, "GET", "/api/builds?c=zealot")).j.builds.find(b => b.id === pub).author.name, "Player Three");
assert.equal((await call(avatar, "GET", "/api/avatar/" + p3uid, null, {}, { uid: p3uid })).s, 404, "avatar off by default");
await call(me, "PUT", "/api/me", { show_avatar: true }, { cookie: P3 });
r = await avatar.onRequestGet({ request: req("GET", "/api/avatar/" + p3uid), env, params: { uid: p3uid } }); assert.equal(r.status, 200); assert.equal(await r.text(), "PNG", "avatar proxied");
r = await call(users, "GET", "/api/users/" + p3uid, null, {}, { uid: p3uid }); assert.equal(r.j.builds.length, 1, "profile shows public builds only");
await call(me, "PUT", "/api/me", { name_mode: "anon" }, { cookie: P3 });
r = await call(list, "GET", "/api/builds?c=zealot"); assert.deepEqual(r.j.builds.find(b => b.id === pub).author, { uid: null, name: null, avatar: false }, "anonymous: no id, name or avatar");
assert.equal((await call(users, "GET", "/api/users/" + p3uid, null, {}, { uid: p3uid })).s, 404, "anonymous: no profile");
assert.equal((await avatar.onRequestGet({ request: req("GET", "/a"), env, params: { uid: p3uid } })).status, 404, "anonymous: no avatar");
await call(me, "PUT", "/api/me", { name_mode: "custom" }, { cookie: P3 });

// votes still work without login
r = await call(vote, "POST", `/api/builds/${pub}/vote`, { voter: "voter".repeat(4), v: 1 }, {}, { id: pub }); assert.equal(r.j.up, 1);

// reports
assert.equal((await call(reports, "POST", "/api/reports", { kind: "build", target: pub, reason: "offensive", note: "rude title" })).s, 201);
assert.equal((await call(reports, "POST", "/api/reports", { kind: "build", target: pub, reason: "offensive" })).j.already, true, "same report once");
assert.equal((await call(reports, "POST", "/api/reports", { kind: "user", target: p3uid, reason: "impersonation" }, { ip: "2.2.2.2" })).s, 201);
assert.equal((await call(reports, "POST", "/api/reports", { kind: "build", target: priv, reason: "spam" }, { ip: "2.2.2.2" })).s, 404, "can't report a private build");

// moderation permissions
assert.equal((await call(overview, "GET", "/api/mod/overview", null, { cookie: P3 })).s, 403, "players can't moderate");
assert.equal((await call(overview, "GET", "/api/mod/overview")).s, 401);
await call(modUser, "POST", "/api/mod/users/" + modUid, { action: "make-mod" }, { cookie: OWNER }, { uid: modUid });
assert.equal((await call(modUser, "POST", "/api/mod/users/" + p3uid, { action: "ban" }, { cookie: MOD }, { uid: p3uid })).s, 403, "moderators can't ban");
assert.equal((await call(modLog, "GET", "/api/mod/log", null, { cookie: MOD })).s, 403, "moderators can't read the log");
r = await call(overview, "GET", "/api/mod/overview", null, { cookie: MOD }); assert.equal(r.j.role, "mod"); assert.equal(r.j.reports.length, 1, "moderators see build reports only");
assert.equal((await call(overview, "GET", "/api/mod/overview", null, { cookie: OWNER })).j.reports.length, 2, "owner sees player reports too");
assert.equal(JSON.stringify(r.j).includes("ip_hash"), false, "reporters' network hashes not shown");
const rep = r.j.reports.find(x => x.kind === "build"); assert.equal(rep.b_title, "Public zealot"); assert.equal(rep.b_owner_name, "Tackle Berry");
// mod hide + delete pending, owner restore/cancel/delete
assert.equal((await call(modBuild, "POST", "/api/mod/builds/" + pub, { action: "hide", reason: "rude" }, { cookie: MOD }, { id: pub })).s, 200);
assert.equal((await call(list, "GET", "/api/builds?c=zealot")).j.builds.some(b => b.id === pub), false, "hidden off the list");
assert.equal((await call(overview, "GET", "/api/mod/overview", null, { cookie: MOD })).j.reports.filter(x => x.kind === "build").length, 0, "hiding closes its reports");
assert.equal((await call(one, "PUT", "/api/builds/" + pub, { b: S.zealot[0], t: "Sneaky" }, { cookie: P3 }, { id: pub })).s, 410, "author can't edit a hidden build");
r = await call(myb, "GET", "/api/me/builds", null, { cookie: P3 }); assert.equal(r.j.builds.find(b => b.id === pub).hidden, true, "author sees it's hidden");
assert.equal((await call(modBuild, "POST", "/api/mod/builds/" + pub, { action: "restore" }, { cookie: MOD }, { id: pub })).s, 403, "moderators can't restore");
r = await call(modBuild, "POST", "/api/mod/builds/" + pub, { action: "delete", reason: "spam" }, { cookie: MOD }, { id: pub }); assert.ok(r.j.delete_at > Date.now() / 1000 + 6 * 86400, "moderator delete waits 7 days");
assert.equal((await call(one, "GET", "/api/builds/" + pub, null, { cookie: P3 }, { id: pub })).s, 200, "still there during the wait");
await call(modBuild, "POST", "/api/mod/builds/" + pub, { action: "cancel" }, { cookie: OWNER }, { id: pub });
assert.equal(db.prepare("SELECT delete_at FROM builds WHERE id=?").get(pub).delete_at, null, "owner cancels deletion");
await call(modBuild, "POST", "/api/mod/builds/" + pub, { action: "restore" }, { cookie: OWNER }, { id: pub });
assert.equal((await call(list, "GET", "/api/builds?c=zealot")).j.builds.some(b => b.id === pub), true, "owner restores");
const ownerBuild = db.prepare("SELECT id FROM builds WHERE t='Owner build'").get().id;
assert.equal((await call(modBuild, "POST", "/api/mod/builds/" + ownerBuild, { action: "hide" }, { cookie: MOD }, { id: ownerBuild })).s, 403, "mods can't touch the owner's builds");
// pending delete expires
await call(modBuild, "POST", "/api/mod/builds/" + priv, { action: "delete" }, { cookie: MOD }, { id: priv });
db.prepare("UPDATE builds SET delete_at = 1 WHERE id = ?").run(priv);
await call(overview, "GET", "/api/mod/overview", null, { cookie: MOD });
assert.equal(db.prepare("SELECT COUNT(*) n FROM builds WHERE id=?").get(priv).n, 0, "deleted once the 7 days are up");
// bans
r = await call(modUser, "POST", "/api/mod/users/" + p3uid, { action: "ban", reason: "spam", hideBuilds: true }, { cookie: OWNER }, { uid: p3uid }); assert.equal(r.s, 200);
r = await call(list, "POST", "/api/builds", { c: "zealot", b: S.zealot[0], t: "After ban" }, { cookie: P3 }); assert.equal(r.s, 403); assert.equal(r.j.banned, true, "banned can't save");
assert.equal((await call(list, "GET", "/api/builds?c=zealot", null, { cookie: P3 })).s, 200, "banned can still browse");
assert.equal((await call(list, "GET", "/api/builds?c=zealot")).j.builds.some(b => b.id === pub), false, "ban hid their builds");
assert.equal((await call(me, "GET", "/api/me", null, { cookie: P3 })).j.user.banned, true, "banned user is told");
assert.equal((await call(modUser, "POST", "/api/mod/users/" + ownerUid, { action: "ban" }, { cookie: OWNER }, { uid: ownerUid })).s, 403, "owner account protected");
await call(modUser, "POST", "/api/mod/users/" + p3uid, { action: "unban" }, { cookie: OWNER }, { uid: p3uid });
r = await call(modUser, "POST", "/api/mod/users/" + p3uid, { action: "reset-name", reason: "offensive name" }, { cookie: OWNER }, { uid: p3uid });
assert.match((await call(me, "GET", "/api/me", null, { cookie: P3 })).j.user.name, /^Reject \d{5}$/);
r = await call(modUsers, "GET", "/api/mod/users?q=player", null, { cookie: OWNER }); assert.equal(r.j.users.length, 1, "find by Discord name");
assert.equal((await call(modUsers, "GET", "/api/mod/users", null, { cookie: MOD })).s, 403);
// log
r = await call(modLog, "GET", "/api/mod/log", null, { cookie: OWNER });
const acts = r.j.entries.map(e => e.action);
for (const a of ["make-mod", "hide-build", "delete-pending-build", "cancel-delete-build", "restore-build", "ban+hide", "unban", "reset-name"]) assert.ok(acts.includes(a), "logged: " + a);
assert.ok(r.j.entries.find(e => e.action === "hide-build").actor_name === "Mod Guy" && r.j.entries.find(e => e.action === "hide-build").reason === "rude", "log has who and why");
// a demoted mod loses power at once; promotion can't be self-granted
await call(modUser, "POST", "/api/mod/users/" + modUid, { action: "remove-mod" }, { cookie: OWNER }, { uid: modUid });
assert.equal((await call(overview, "GET", "/api/mod/overview", null, { cookie: MOD })).s, 403, "demotion takes effect immediately");
// log out everywhere, delete account
await call(logout, "POST", "/api/auth/logout", { everywhere: true }, { cookie: MOD });
assert.equal((await call(me, "GET", "/api/me", null, { cookie: MOD })).j.user, null, "logged out everywhere");
assert.equal((await call(me, "DELETE", "/api/me", null, { cookie: P3 })).s, 200);
assert.equal(db.prepare("SELECT COUNT(*) n FROM builds WHERE owner=?").get(p3uid).n, 0, "account delete removes builds");
assert.equal((await call(me, "GET", "/api/me", null, { cookie: P3 })).j.user, null);
// cross-site posts refused
assert.equal((await call(list, "POST", "/api/builds", { c: "zealot", b: S.zealot[0], t: "x y z" }, { cookie: OWNER, Origin: "https://evil.example" })).s, 403, "cross-site refused");
// login not set up
{ const e2 = { BUILDS: D1 }; const l = await login.onRequestGet({ request: req("GET", "/api/auth/login"), env: e2 }); assert.match(l.headers.get("Location"), /login=off/);
  const m = await me.onRequestGet({ request: req("GET", "/api/me"), env: e2 }); assert.equal((await m.json()).login, false); }

// ---- review fixes ----
const fresh = async (id, name, avatar) => { DISCORD[id] = { id, username: name.toLowerCase().replace(/ /g, ""), global_name: name, avatar }; return logIn(id); };
const A = await fresh("444444444444444444", "Alpha Player"), Auid = (await call(me, "GET", "/api/me", null, { cookie: A })).j.user.uid;
await call(me, "PUT", "/api/me", { name: "Alpha Site" }, { cookie: A });
// 1. ban survives delete + login again, and the daily save count follows the Discord account
await call(list, "POST", "/api/builds", { c: "zealot", b: S.zealot[0], t: "Before ban" }, { cookie: A });
await call(modUser, "POST", "/api/mod/users/" + Auid, { action: "ban", reason: "spam" }, { cookie: OWNER }, { uid: Auid });
assert.equal((await call(me, "DELETE", "/api/me", null, { cookie: A })).s, 200);
const A2 = await logIn("444444444444444444");
r = await call(me, "GET", "/api/me", null, { cookie: A2 }); assert.equal(r.j.user.banned, true, "ban survives deleting the account"); assert.equal(r.j.user.ban_reason, "spam");
assert.equal((await call(list, "POST", "/api/builds", { c: "zealot", b: S.zealot[0], t: "Dodge" }, { cookie: A2 })).s, 403, "still can't save");
assert.equal((await call(me, "PUT", "/api/me", { name: "Fatshark Dev" }, { cookie: A2 })).s, 403, "banned players can't rename");
const A2uid = r.j.user.uid;
await call(modUser, "POST", "/api/mod/users/" + A2uid, { action: "unban" }, { cookie: OWNER }, { uid: A2uid });
assert.equal((await call(me, "GET", "/api/me", null, { cookie: A2 })).j.user.banned, false, "unban lifts it");
assert.equal(db.prepare("SELECT COUNT(*) n FROM bans").get().n, 0, "ban record removed on unban");
assert.equal(db.prepare("SELECT COUNT(*) n FROM saves WHERE who='d:444444444444444444'").get().n, 1, "save count kept by Discord account");
// 2. Discord-name mode can't copy someone's name or a reserved one, and is cleaned
const B = await fresh("555555555555555555", "Mod Guy"); // same as the moderator's site name
r = await call(me, "PUT", "/api/me", { name_mode: "discord" }, { cookie: B }); assert.equal(r.s, 409, "Discord name that copies another player's name refused");
const Cx = await fresh("666666666666666666", "Site \u202eOwner"); r = await call(me, "GET", "/api/me", null, { cookie: Cx });
assert.equal(r.j.user.discord_name, "Site Owner", "direction characters stripped");
assert.equal((await call(me, "PUT", "/api/me", { name_mode: "discord" }, { cookie: Cx })).s, 200, "an ordinary Discord name is fine");
assert.equal((await call(me, "PUT", "/api/me", { name: "site owner" }, { cookie: B })).s, 409, "and nobody can then take it as a site name");
const Dx = await fresh("777777777777777777", "Moderator Team");
assert.equal((await call(me, "PUT", "/api/me", { name_mode: "discord" }, { cookie: Dx })).s, 409, "reserved Discord name refused");
// 3. a name reset sticks until the owner unlocks it
const Duid = (await call(me, "GET", "/api/me", null, { cookie: Dx })).j.user.uid;
await call(modUser, "POST", "/api/mod/users/" + Duid, { action: "reset-name" }, { cookie: OWNER }, { uid: Duid });
assert.equal((await call(me, "PUT", "/api/me", { name: "Back Again" }, { cookie: Dx })).s, 403, "locked after reset");
assert.equal((await call(me, "PUT", "/api/me", { name_mode: "anon" }, { cookie: Dx })).s, 403, "mode locked too");
await call(modUser, "POST", "/api/mod/users/" + Duid, { action: "unlock-name" }, { cookie: OWNER }, { uid: Duid });
assert.equal((await call(me, "PUT", "/api/me", { name: "Back Again" }, { cookie: Dx })).s, 200, "unlocked");
// 4. a banned moderator can't moderate, and the ban demotes them
await call(modUser, "POST", "/api/mod/users/" + Duid, { action: "make-mod" }, { cookie: OWNER }, { uid: Duid });
assert.equal((await call(overview, "GET", "/api/mod/overview", null, { cookie: Dx })).s, 200);
await call(modUser, "POST", "/api/mod/users/" + Duid, { action: "ban" }, { cookie: OWNER }, { uid: Duid });
assert.equal((await call(overview, "GET", "/api/mod/overview", null, { cookie: Dx })).s, 403, "banned moderator loses moderation");
assert.equal((await call(me, "GET", "/api/me", null, { cookie: Dx })).j.user.role, "user", "and is demoted");
// 5. moderators can't act on private builds
await call(modUser, "POST", "/api/mod/users/" + modUid, { action: "make-mod" }, { cookie: OWNER }, { uid: modUid });
const MOD2 = await logIn("222222222222222222");
const pv = (await call(list, "POST", "/api/builds", { c: "zealot", b: S.zealot[1], t: "Private one", vis: "private" }, { cookie: Cx })).j.id;
assert.equal((await call(modBuild, "POST", "/api/mod/builds/" + pv, { action: "hide" }, { cookie: MOD2 }, { id: pv })).s, 404, "private builds are out of moderation's reach");
assert.equal((await call(one, "GET", "/api/builds/" + pv, null, { cookie: MOD2 }, { id: pv })).s, 404, "and unreadable to moderators");
// publishing a private build counts as new
db.prepare("UPDATE builds SET created = 1 WHERE id = ?").run(pv);
await call(one, "PUT", "/api/builds/" + pv, { vis: "public" }, { cookie: Cx }, { id: pv });
assert.ok(db.prepare("SELECT created FROM builds WHERE id=?").get(pv).created > 1000, "made public: counts as new");
// 6. anonymous authors stay anonymous to moderators
await call(me, "PUT", "/api/me", { name_mode: "anon" }, { cookie: Cx });
await call(reports, "POST", "/api/reports", { kind: "build", target: pv, reason: "spam" }, { ip: "8.8.8.8" });
r = await call(overview, "GET", "/api/mod/overview", null, { cookie: MOD2 });
const ar = r.j.reports.find(x => x.target === pv); assert.equal(ar.b_owner_name, "Anonymous"); assert.equal(ar.b_owner, null); assert.equal(ar.b_owner_site, null, "moderator can't see the site name");
r = await call(overview, "GET", "/api/mod/overview", null, { cookie: OWNER }); assert.ok(r.j.reports.find(x => x.target === pv).b_owner_site, "owner can");
// 8. owner role follows OWNER_DISCORD_ID on every request
const keep = env.OWNER_DISCORD_ID; env.OWNER_DISCORD_ID = "999";
assert.equal((await call(modLog, "GET", "/api/mod/log", null, { cookie: OWNER })).s, 403, "ex-owner loses owner powers at once"); env.OWNER_DISCORD_ID = keep;
// 9. safeBack
for (const b of ["/..//evil.com", "/.//evil.com", "//evil.com", "/\\evil.com", "/a b"]) assert.equal(auth.safeBack(b), "/", "refused " + b);
assert.equal(auth.safeBack("/?class=zealot"), "/?class=zealot");
// 11. array target, Discord down
assert.equal((await call(reports, "POST", "/api/reports", { kind: "build", target: [pv], reason: "spam" })).s, 400, "array target refused");
{ const l = await call(login, "GET", "/api/auth/login"); const st = new URL(l.h.get("Location")).searchParams.get("state"), ck = l.h.get("Set-Cookie").split(";")[0];
  const f = globalThis.fetch; globalThis.fetch = async () => { throw new Error("down"); };
  const cb = await call(callback, "GET", `/api/auth/callback?code=x&state=${st}`, null, { cookie: ck }); globalThis.fetch = f;
  assert.equal(cb.s, 302); assert.match(cb.h.get("Location"), /login=failed/, "Discord down: back to the site with a message"); }

// ---- 3 Dec 2026: "Mark as checked" keeps the saved date; the planner's one-line result is kept for link previews ----
{ const builds = await imp("_builds.js"), page = await imp("index.js");
  const VT = "Kills a specialist in about 2 melee hits or 2 shots, and an elite in about 6 melee hits or 4 shots.";
  const verdict = { t: VT, p: "1.13.4", c: "Damnation / Auric, Max buffs" };
  r = await call(list, "POST", "/api/builds", { c: "zealot", b: S.zealot[0], t: 'Checked <b>"zealot" & co', d: "Holds the line", vis: "public", verdict }, { cookie: OWNER }); assert.equal(r.s, 201); const cid = r.j.id;
  assert.equal(JSON.parse(db.prepare("SELECT verdict FROM builds WHERE id = ?").get(cid).verdict).t, VT, "the planner's sentence is stored");
  // pretend it was saved long ago
  db.prepare("UPDATE builds SET created = 1000, updated = 2000 WHERE id = ?").run(cid);
  { const other = await logIn("222222222222222222"); r = await call(one, "PUT", "/api/builds/" + cid, { checked: true }, { cookie: other }, { id: cid }); assert.equal(r.s, 403, "only the owner can mark a build as checked"); }
  assert.equal((await call(one, "PUT", "/api/builds/" + cid, { checked: true }, {}, { id: cid })).s, 401, "and only when logged in");
  r = await call(one, "PUT", "/api/builds/" + cid, { checked: true }, { cookie: OWNER }, { id: cid }); assert.equal(r.s, 200); assert.ok(r.j.checked > 2000);
  r = await call(one, "GET", "/api/builds/" + cid, null, {}, { id: cid }); assert.equal(r.j.updated, 2000, "the saved date is untouched"); assert.ok(r.j.checked > 2000, "checked comes back with the build");
  r = await call(list, "GET", "/api/builds?c=zealot&sort=new"); assert.ok(r.j.builds.find(x => x.id === cid).checked > 2000, "and in lists");
  r = await call(myb, "GET", "/api/me/builds", null, { cookie: OWNER }); assert.ok(r.j.builds.find(x => x.id === cid).checked > 2000, "and in My builds");
  // the mark can be taken off again, and put back
  r = await call(one, "PUT", "/api/builds/" + cid, { checked: false }, { cookie: OWNER }, { id: cid }); assert.equal(r.s, 200); assert.equal(r.j.checked, null);
  assert.equal(db.prepare("SELECT checked FROM builds WHERE id = ?").get(cid).checked, null, "undo clears the mark"); assert.equal(db.prepare("SELECT updated FROM builds WHERE id = ?").get(cid).updated, 2000);
  r = await call(one, "PUT", "/api/builds/" + cid, { checked: true }, { cookie: OWNER }, { id: cid }); assert.equal(r.s, 200);
  // changing who can see a build doesn't re-date it either
  r = await call(one, "PUT", "/api/builds/" + cid, { vis: "private" }, { cookie: OWNER }, { id: cid }); assert.equal(r.s, 200);
  r = await call(one, "PUT", "/api/builds/" + cid, { vis: "public" }, { cookie: OWNER }, { id: cid }); assert.equal(r.s, 200);
  { const row = db.prepare("SELECT created, updated, checked FROM builds WHERE id = ?").get(cid); assert.equal(row.updated, 2000, "visibility changes leave the saved date"); assert.ok(row.created > 2000, "publishing still counts as new for the New list"); assert.ok(row.checked > 2000); }
  // link preview: public build
  const html = readFileSync(ROOT + "index.html", "utf8"), nextPage = async () => new Response(html, { headers: { "content-type": "text/html; charset=utf-8", etag: '"abc"' } });
  const pv = async (path, envX = env) => { const res = await page.onRequestGet({ request: new Request(host + path), env: envX, next: nextPage }); return { t: await res.text(), h: res.headers }; };
  let o = await pv("/?l=" + cid);
  // Dec 2026 (share and pictures): title = build name; description = class · melee + ranged, then the author's own words;
  // a picture shown whole (the class card, or the build's own); no result line, author, votes or patch
  assert.match(o.t, /<title>Checked &lt;b&gt;&quot;zealot&quot; &amp; co · Darktide Build Planner<\/title>/, "title, escaped");
  assert.ok(o.t.includes('<meta property="og:title" content="Checked &lt;b&gt;&quot;zealot&quot; &amp; co">'), "og:title is the build name alone");
  assert.ok(o.t.includes('<meta property="og:description" content="Zealot · Thunder Hammer + Purgation Flamer. Holds the line.">'), "class and both weapons, then the description");
  assert.ok(!/og:description" content="[^"]*(Kills|By |1\.13)/.test(o.t), "no result line, author or patch in the preview");
  assert.ok(o.t.includes('<meta property="og:site_name" content="Darktide Build Planner">'));
  assert.match(o.t, new RegExp(`<meta property="og:image" content="${host}/assets/cards/zealot-1280\\.jpg\\?v=[a-z0-9]+">`), "the class card, absolute, with a version");
  assert.ok(o.t.includes('<meta property="og:image:width" content="1280">') && o.t.includes('<meta property="og:image:height" content="720">'));
  assert.ok(o.t.includes('<meta name="twitter:card" content="summary_large_image">'), "large picture card");
  assert.ok(o.t.includes('<meta name="theme-color" content="#e39a6a">'), "embed colour = class accent");
  assert.ok(o.t.includes(`<meta property="og:url" content="${host}/?l=${cid}">`));
  assert.equal(o.h.get("etag"), null, "a changed page doesn't keep the plain page's etag");
  for (const tag of ["<title>", "og:description", "og:image\"", '<meta name="theme-color"', "twitter:card"]) assert.equal(o.t.split(tag).length - 1, 1, "one " + tag);
  const strip = h => h.replace(/<title>[^<]*<\/title>/, "").replace(/<meta (name="description"|property="og:[a-z_:]+"|name="twitter:[a-z]+"|name="theme-color") content="[^"]*">\n?/g, "");
  assert.equal(strip(o.t).length, strip(html).length, "nothing else in the page changes");
  // the words the server picks: weapons read from the saved build, older or unreadable builds fall back to the description
  { const m = await page.previewMeta({ t: "T", d: "Words", c: "zealot", b: S.zealot[0] }, host); assert.equal(m.desc, "Zealot · Thunder Hammer + Purgation Flamer. Words.");
    const n = await page.previewMeta({ t: "T", d: "", c: "psyker", b: "zzzz" }, host); assert.equal(n.desc, "A Psyker build on the Darktide Build Planner.", "no readable weapons and no description");
    const q = await page.previewMeta({ t: "T", d: "Only words", c: "ogryn", b: null }, host); assert.equal(q.desc, "Ogryn build. Only words.");
    const w = await page.previewMeta({ t: "T", d: "x".repeat(140), c: "zealot", b: S.zealot[0] }, host); assert.ok(w.desc.length <= 300);
    // a build with its own picture (stage C stores its key): that picture, at its own address; an odd key is ignored
    const own = await page.previewMeta({ t: "T", d: "", c: "zealot", b: S.zealot[0], pic: "abcd2345-0f1e2d3c4b5a6978" }, host);
    assert.equal(own.img, `${host}/pics/abcd2345-0f1e2d3c4b5a6978-1280.jpg`, "the build's own picture");
    const odd = await page.previewMeta({ t: "T", d: "", c: "zealot", b: S.zealot[0], pic: "../x\"><script>" }, host);
    assert.match(odd.img, /\/assets\/cards\/zealot-1280\.jpg\?v=/, "an odd key falls back to the class card");
    const html2 = page.withPreview(html, own, host + "/?l=x"); assert.ok(html2.includes(`<meta property="og:image" content="${host}/pics/abcd2345-0f1e2d3c4b5a6978-1280.jpg">`)); }
  // everything else passes straight through
  assert.equal((await pv("/")).t, html, "home page untouched"); assert.equal((await pv("/?class=zealot")).t, html);
  assert.equal((await pv("/?l=" + priv)).t, html, "a private build's title never reaches the page");
  assert.equal((await pv("/?l=zzzzzzzz")).t, html, "missing build"); assert.equal((await pv("/?l=<script>")).t, html, "bad id");
  db.prepare("UPDATE builds SET hidden = 1 WHERE id = ?").run(cid); assert.equal((await pv("/?l=" + cid)).t, html, "a hidden build's title never reaches the page"); db.prepare("UPDATE builds SET hidden = 0 WHERE id = ?").run(cid);
  assert.equal((await pv("/?l=" + cid, { BUILDS: { prepare() { throw new Error("database down"); } } })).t, html, "a database error still serves the page");
  // the stored result is still kept (for later use), but the preview no longer depends on it
  db.prepare("UPDATE builds SET verdict = NULL WHERE id = ?").run(cid);
  o = await pv("/?l=" + cid); assert.ok(o.t.includes('<meta property="og:description" content="Zealot · Thunder Hammer + Purgation Flamer. Holds the line.">'), "same preview without a stored result");
  // only the planner's own sentence is accepted as its result
  for (const bad of [{ t: "Buy cheap gold at example.com", p: "1.13.4" }, { t: VT + " Visit example.com", p: "1.13.4" }, { t: VT, p: "<1>" }, "x", null])
    assert.equal(builds.readVerdict(bad), null, "rejected: " + JSON.stringify(bad));
  for (const good of ["Kills an elite in about 10+ shots.", "Kills a specialist in about 1 melee hit.", "Kills a specialist in about 10 melee hits or 1 shot, and an elite in about 10+ melee hits."])
    assert.ok(builds.readVerdict({ t: good, p: "1.13.4" }), "accepted: " + good);
  assert.equal(JSON.parse(builds.readVerdict({ t: VT, p: "1.13.4", c: "<img>" })).c, "", "odd conditions text dropped");
  // saving a changed build clears the checked mark and replaces the stored result
  r = await call(one, "PUT", "/api/builds/" + cid, { b: S.zealot[1], t: "Checked zealot v2" }, { cookie: OWNER }, { id: cid }); assert.equal(r.s, 200);
  { const row = db.prepare("SELECT updated, checked, verdict FROM builds WHERE id = ?").get(cid); assert.ok(row.updated > 2000); assert.equal(row.checked, null, "a changed build is no longer 'checked'"); assert.equal(row.verdict, null, "and loses the old result"); }
  // a database that hasn't had the two columns added yet: everything else keeps working
  db.exec("ALTER TABLE builds DROP COLUMN checked"); db.exec("ALTER TABLE builds DROP COLUMN verdict"); builds.forgetChecked();
  r = await call(list, "GET", "/api/builds?c=zealot&sort=new"); assert.equal(r.s, 200, "lists work without the columns"); assert.ok(!("checked" in r.j.builds[0]));
  r = await call(one, "GET", "/api/builds/" + cid, null, {}, { id: cid }); assert.equal(r.s, 200);
  r = await call(one, "PUT", "/api/builds/" + cid, { checked: true }, { cookie: OWNER }, { id: cid }); assert.equal(r.s, 503, "marking as checked says it isn't switched on yet");
  r = await call(one, "PUT", "/api/builds/" + cid, { b: S.zealot[0], t: "Checked zealot v3", verdict }, { cookie: OWNER }, { id: cid }); assert.equal(r.s, 200, "saving works without the columns");
  r = await call(list, "POST", "/api/builds", { c: "zealot", b: S.zealot[2], t: "No columns yet", verdict }, { cookie: OWNER }); assert.equal(r.s, 201, "new builds too");
  o = await pv("/?l=" + cid); assert.ok(o.t.includes('<meta property="og:title" content="Checked zealot v3">'), "previews work without the columns");
  // once the columns are added the site picks them up (asked again at most once a minute; forced here)
  db.exec("ALTER TABLE builds ADD COLUMN checked INTEGER"); db.exec("ALTER TABLE builds ADD COLUMN verdict TEXT"); builds.forgetChecked();
  r = await call(one, "PUT", "/api/builds/" + cid, { checked: true }, { cookie: OWNER }, { id: cid }); assert.equal(r.s, 200, "works as soon as the columns exist");
}
// ---- all-classes list (Dec 2026): c is optional ----
{
  let r = await call(list, "POST", "/api/builds", { c: "ogryn", b: S.ogryn[0], t: "Listed ogryn", g: ["havoc"], vis: "public" }, { cookie: OWNER }); assert.equal(r.s, 201); const og = r.j.id;
  r = await call(list, "POST", "/api/builds", { c: "ogryn", b: S.ogryn[0], t: "Private ogryn", vis: "private" }, { cookie: OWNER }); assert.equal(r.s, 201);
  r = await call(list, "GET", "/api/builds?sort=new"); assert.equal(r.s, 200, "no class lists every class");
  const cs = new Set(r.j.builds.map(b => b.c)); assert.ok(cs.has("ogryn") && cs.has("zealot"), "builds from two classes");
  assert.equal(r.j.builds[0].id, og, "newest first across classes");
  assert.ok(!r.j.builds.some(b => b.t === "Private ogryn"), "private builds stay off the all-classes list");
  const zl = (await call(list, "GET", "/api/builds?c=zealot&sort=new")).j.builds.map(b => b.id);
  assert.deepEqual(r.j.builds.filter(b => b.c === "zealot").map(b => b.id), zl, "same zealot builds, same order, as the zealot list");
  r = await call(list, "GET", "/api/builds?q=listed+og"); assert.deepEqual(r.j.builds.map(b => b.id), [og], "search works across classes");
  r = await call(list, "GET", "/api/builds?tag=havoc"); assert.ok(r.j.builds.length >= 1 && r.j.builds.every(b => b.g.includes("havoc")), "tag filter works across classes");
  assert.equal((await call(list, "GET", "/api/builds?c=nope")).s, 400, "a class that is given must still be a real one");
  assert.equal((await call(list, "GET", "/api/builds?c=")).s, 200, "an empty class means all");
  await call(one, "DELETE", "/api/builds/" + og, null, { cookie: OWNER }, { id: og });
  assert.ok(!(await call(list, "GET", "/api/builds")).j.builds.some(b => b.id === og), "deleted builds leave the list");
}
// ---- custom build pictures (Dec 2026): R2 bucket PICS, builds.pic, pic_uploads, pic_blocks ----
{
  const pics = await imp("_pics.js"), builds = await imp("_builds.js"), pageFn = await imp("index.js");
  const [picApi, picServe, modPics] = await Promise.all(["api/builds/[id]/picture.js", "pics/[name].js", "api/mod/pictures.js"].map(imp));
  const store = new Map();
  const R2 = { async put(k, v) { store.set(k, new Uint8Array(v)); }, async get(k) { const v = store.get(k); return v ? { body: v } : null; },
    async delete(k) { for (const x of [].concat(k)) store.delete(x); } };
  const envP = { ...env, PICS: R2 };
  const F = n => new Uint8Array(readFileSync(ROOT + "tests/pics/" + n));
  const L = F("l.jpg"), Sm = F("s.jpg"), L2 = F("l2.jpg"), S2 = F("s2.jpg");
  const upl = (cookie, id, l, s, e = envP) => { const fd = new FormData(); if (l) fd.append("l", new Blob([l], { type: "image/jpeg" }), "l.jpg"); if (s) fd.append("s", new Blob([s], { type: "image/jpeg" }), "s.jpg");
    return picApi.onRequestPut({ request: new Request(host + `/api/builds/${id}/picture`, { method: "PUT", body: fd, headers: { "CF-Connecting-IP": "1.1.1.1", ...(cookie ? { Cookie: cookie } : {}) } }), env: e, params: { id } }).then(J); };
  const del = (cookie, id, reason) => picApi.onRequestDelete({ request: new Request(host + `/api/builds/${id}/picture`, { method: "DELETE", body: reason ? JSON.stringify({ reason }) : undefined, headers: { "content-type": "application/json", ...(cookie ? { Cookie: cookie } : {}) } }), env: envP, params: { id } }).then(J);
  const callP = (mod, method, path, data, h, params) => mod["onRequest" + method[0] + method.slice(1).toLowerCase()]({ request: req(method, path, data, h), env: envP, params: params || {} }).then(J);
  // the JPEG check reads the frame header, not the name
  assert.deepEqual(pics.jpegSize(L), { w: 1280, h: 720 }); assert.deepEqual(pics.jpegSize(Sm), { w: 320, h: 180 });
  assert.equal(pics.jpegSize(F("notjpeg.png")), null, "a PNG isn't a JPEG"); assert.equal(pics.jpegSize(L.slice(0, L.length - 2)), null, "a cut-off JPEG is refused");
  // players for this part
  Object.assign(DISCORD, { "810000000000000001": { id: "810000000000000001", username: "artist", global_name: "Artist", avatar: null },
    "810000000000000002": { id: "810000000000000002", username: "other", global_name: "Other", avatar: null },
    "810000000000000003": { id: "810000000000000003", username: "mod2", global_name: "Mod Two", avatar: null },
    "810000000000000004": { id: "810000000000000004", username: "mod3", global_name: "Mod Three", avatar: null } });
  const ART = await logIn("810000000000000001"), OTH = await logIn("810000000000000002"), M2 = await logIn("810000000000000003");
  const artUid = (await call(me, "GET", "/api/me", null, { cookie: ART })).j.user.uid, m2Uid = (await call(me, "GET", "/api/me", null, { cookie: M2 })).j.user.uid;
  { const mk = await call(modUser, "POST", "/api/mod/users/" + m2Uid, { action: "make-mod" }, { cookie: OWNER }, { uid: m2Uid }); assert.equal(mk.s, 200, "make-mod " + JSON.stringify(mk.j)); }
  let r = await call(list, "POST", "/api/builds", { c: "zealot", b: S.zealot[0], t: "Picture build", d: "Has a meme", vis: "public" }, { cookie: ART }); assert.equal(r.s, 201); const pid = r.j.id;
  // off until the bucket is bound (and the column and tables exist)
  builds.forgetPic(); pics.forgetPicTables();
  assert.equal((await upl(ART, pid, L, Sm, env)).s, 503, "no bucket: pictures are off");
  r = await call(me, "GET", "/api/me", null, { cookie: ART }); assert.equal(r.j.pics, null, "and /api/me says so");
  r = await callP(me, "GET", "/api/me", null, { cookie: ART }); assert.deepEqual(r.j.pics, { blocked: false, left: 20, daily: 20 }, "with the bucket: 20 left today");
  // who may put one up
  assert.equal((await upl(null, pid, L, Sm)).s, 401, "logged out");
  assert.equal((await upl(OTH, pid, L, Sm)).s, 403, "someone else's build");
  assert.equal((await upl(ART, pid, F("wrong.jpg"), Sm)).s, 400, "wrong size");
  assert.equal((await upl(ART, pid, F("notjpeg.png"), Sm)).s, 400, "not a JPEG, whatever it's called");
  assert.equal((await upl(ART, pid, L, null)).s, 400, "both sizes needed");
  assert.equal((await upl(ART, pid, new Uint8Array(pics.PIC_MAX), Sm)).s, 413, "over 1 MB");
  assert.equal(store.size, 0, "nothing stored by refused uploads");
  // a good one
  r = await upl(ART, pid, L, Sm); assert.equal(r.s, 200, JSON.stringify(r.j)); const key1 = r.j.img.l.match(/^\/pics\/(.+)-1280\.jpg$/)[1];
  assert.ok(builds.PIC_RE.test(key1) && key1.startsWith(pid + "-"), "key = build id + content hash"); assert.equal(r.j.left, 19);
  assert.equal(store.size, 2); assert.equal(db.prepare("SELECT pic FROM builds WHERE id = ?").get(pid).pic, key1);
  r = await callP(list, "GET", "/api/builds?c=zealot&sort=new"); assert.deepEqual(r.j.builds.find(b => b.id === pid).img, { s: `/pics/${key1}-320.jpg`, l: `/pics/${key1}-1280.jpg` }, "lists carry the picture");
  assert.ok(!("pic" in r.j.builds[0]), "the raw key isn't sent");
  r = await call(list, "GET", "/api/builds?c=zealot&sort=new"); assert.ok(!r.j.builds.find(b => b.id === pid).img, "no bucket bound: lists fall back to the class picture");
  r = await callP(one, "GET", "/api/builds/" + pid, null, {}, { id: pid }); assert.ok(r.j.img, "the build page too");
  r = await callP(myb, "GET", "/api/me/builds", null, { cookie: ART }); assert.ok(r.j.builds.find(b => b.id === pid).img, "and My builds");
  // served from the bucket, cached for a year; odd names refused
  { const res = await picServe.onRequestGet({ request: new Request(host + "/pics/" + key1 + "-320.jpg"), env: envP, params: { name: key1 + "-320.jpg" } }); assert.equal(res.status, 200); assert.equal(res.headers.get("content-type"), "image/jpeg");
    assert.match(res.headers.get("cache-control"), /immutable/); assert.equal(new Uint8Array(await res.arrayBuffer()).length, Sm.length);
    for (const bad of ["../x-320.jpg", key1 + "-640.jpg", key1 + ".jpg", "x"]) assert.equal((await picServe.onRequestGet({ request: new Request(host + "/pics/x"), env: envP, params: { name: bad } })).status, 404, "refused: " + bad);
    // a private or hidden build's picture: only its author (and moderators for hidden public builds), never cached
    const sv = (cookie) => picServe.onRequestGet({ request: new Request(host + "/pics/" + key1 + "-320.jpg", { headers: cookie ? { Cookie: cookie } : {} }), env: envP, params: { name: key1 + "-320.jpg" } });
    db.prepare("UPDATE builds SET vis = 'private' WHERE id = ?").run(pid);
    assert.equal((await sv()).status, 404, "private: not for everyone"); assert.equal((await sv(OTH)).status, 404);
    { const own = await sv(ART); assert.equal(own.status, 200, "private: the author still sees it"); assert.match(own.headers.get("cache-control"), /no-store/); }
    db.prepare("UPDATE builds SET vis = 'public', hidden = 1 WHERE id = ?").run(pid);
    assert.equal((await sv()).status, 404, "hidden: not for everyone"); assert.equal((await sv(M2)).status, 200, "hidden: moderators can look");
    db.prepare("UPDATE builds SET hidden = 0 WHERE id = ?").run(pid);
    assert.equal((await picServe.onRequestGet({ request: new Request(host + "/pics/x"), env: envP, params: { name: pid + "-00000000000000ff-320.jpg" } })).status, 404, "an old or made-up key isn't served"); }
  // the link preview shows it, absolute
  { const html = readFileSync(ROOT + "index.html", "utf8");
    const res = await pageFn.onRequestGet({ request: new Request(host + "/?l=" + pid), env: envP, next: async () => new Response(html, { headers: { "content-type": "text/html" } }) });
    assert.ok((await res.text()).includes(`<meta property="og:image" content="${host}/pics/${key1}-1280.jpg">`), "preview uses the build's own picture"); }
  // replacing deletes the old files
  r = await upl(ART, pid, L2, S2); assert.equal(r.s, 200); const key2 = r.j.img.l.match(/^\/pics\/(.+)-1280\.jpg$/)[1];
  assert.notEqual(key2, key1); assert.ok(!store.has(key1 + "-1280.jpg") && !store.has(key1 + "-320.jpg"), "old files gone"); assert.equal(store.size, 2);
  // the author can remove it: back to the class picture
  r = await del(ART, pid); assert.equal(r.s, 200); assert.equal(store.size, 0); assert.equal(db.prepare("SELECT pic FROM builds WHERE id = ?").get(pid).pic, null);
  // reports can name the picture; a moderator removes it and blocks the uploader
  r = await upl(ART, pid, L, Sm); assert.equal(r.s, 200);
  r = await call(reports, "POST", "/api/reports", { kind: "build", target: pid, reason: "picture", note: "not mine" }, { ip: "9.9.9.9" }); assert.equal(r.s, 201, "a Picture report");
  r = await callP(overview, "GET", "/api/mod/overview", null, { cookie: M2 }); assert.equal(r.s, 200, JSON.stringify(r.j)); { const rp = r.j.reports.find(x => x.target === pid); assert.equal(rp.reason, "picture"); assert.equal(rp.b_pic, true); assert.equal(rp.b_owner_blocked, false); }
  assert.equal((await del(OTH, pid)).s, 403, "players can't remove other people's pictures");
  r = await del(M2, pid, "copyright"); assert.equal(r.s, 200); assert.equal(store.size, 0, "a moderator's removal deletes the files");
  assert.equal(db.prepare("SELECT status FROM reports WHERE target = ? AND reason = 'picture'").get(pid).status, "done", "and closes picture reports");
  assert.ok(db.prepare("SELECT 1 FROM mod_log WHERE action = 'remove-picture' AND target = ?").get(pid), "logged");
  assert.equal((await callP(modPics, "POST", "/api/mod/pictures", { action: "block", uid: artUid }, { cookie: M2 })).s, 400, "moderators name the player by a build");
  r = await callP(modPics, "POST", "/api/mod/pictures", { action: "block", build: pid, reason: "repeat" }, { cookie: M2 }); assert.equal(r.s, 200);
  r = await upl(ART, pid, L, Sm); assert.equal(r.s, 403); assert.equal(r.j.blocked, true, "a blocked player can't add pictures");
  r = await callP(me, "GET", "/api/me", null, { cookie: ART }); assert.equal(r.j.pics.blocked, true, "and is told");
  assert.equal((await call(list, "POST", "/api/builds", { c: "zealot", b: S.zealot[1], t: "Still saves builds" }, { cookie: ART })).s, 201, "but can still save builds");
  r = await callP(modUsers, "GET", "/api/mod/users?q=artist", null, { cookie: OWNER }); assert.equal(r.j.users[0].pic_blocked, 1, "the owner sees the block");
  r = await callP(modPics, "POST", "/api/mod/pictures", { action: "unblock", uid: artUid }, { cookie: OWNER }); assert.equal(r.s, 200, "the owner can name the account");
  assert.equal((await upl(ART, pid, L, Sm)).s, 200, "unblocked");
  // nobody blocks the site owner; moderators can't block moderators
  r = await call(list, "POST", "/api/builds", { c: "zealot", b: S.zealot[2], t: "Owner build", vis: "public" }, { cookie: OWNER }); const oid = r.j.id;
  assert.equal((await callP(modPics, "POST", "/api/mod/pictures", { action: "block", build: oid }, { cookie: M2 })).s, 403);
  r = await call(list, "POST", "/api/builds", { c: "zealot", b: S.zealot[2], t: "Mod build", vis: "public" }, { cookie: M2 }); const mid = r.j.id;
  const M3 = await logIn("810000000000000004"), m3Uid = (await call(me, "GET", "/api/me", null, { cookie: M3 })).j.user.uid;
  assert.equal((await call(modUser, "POST", "/api/mod/users/" + m3Uid, { action: "make-mod" }, { cookie: OWNER }, { uid: m3Uid })).s, 200);
  assert.equal((await callP(modPics, "POST", "/api/mod/pictures", { action: "block", build: mid }, { cookie: M3 })).s, 403, "a moderator can't block another moderator");
  assert.equal((await callP(modPics, "POST", "/api/mod/pictures", { action: "block", build: pid }, { cookie: OTH })).s, 403, "players can't block");
  // a block the site owner set can only be lifted by the site owner
  assert.equal((await callP(modPics, "POST", "/api/mod/pictures", { action: "block", uid: artUid }, { cookie: OWNER })).s, 200);
  assert.equal((await callP(modPics, "POST", "/api/mod/pictures", { action: "unblock", build: pid }, { cookie: M2 })).s, 403, "moderators can't lift the owner's block");
  assert.equal((await callP(modPics, "POST", "/api/mod/pictures", { action: "unblock", uid: artUid }, { cookie: OWNER })).s, 200);
  assert.equal((await call(reports, "POST", "/api/reports", { kind: "user", target: artUid, reason: "picture" }, { ip: "8.8.4.4" })).s, 400, "Picture is for build reports");
  // daily limit: 20 a day per Discord account
  db.prepare("DELETE FROM pic_uploads").run(); for (let i = 0; i < 20; i++) db.prepare("INSERT INTO pic_uploads (who, at) VALUES (?, ?)").run("d:810000000000000001", Math.floor(Date.now() / 1000) - 60);
  r = await upl(ART, pid, L2, S2); assert.equal(r.s, 429, "21st picture of the day refused"); assert.match(r.j.error, /20 pictures today/);
  db.prepare("UPDATE pic_uploads SET at = at - 90000").run(); assert.equal((await upl(ART, pid, L2, S2)).s, 200, "yesterday's don't count");
  { db.prepare("DELETE FROM pic_uploads").run(); for (let i = 0; i < 18; i++) db.prepare("INSERT INTO pic_uploads (who, at) VALUES (?, ?)").run("d:810000000000000001", Math.floor(Date.now() / 1000) - 60);
    const before = store.size, rs = await Promise.all([upl(ART, pid, L, Sm), upl(ART, pid, L2, S2), upl(ART, pid, L, Sm), upl(ART, pid, L2, S2)]);
    assert.ok(rs.filter(x => x.s === 200).length <= 2, "parallel uploads can't pass the daily limit: " + rs.map(x => x.s));
    assert.ok(db.prepare("SELECT COUNT(*) AS n FROM pic_uploads").get().n <= 20);
    const cur = db.prepare("SELECT pic FROM builds WHERE id = ?").get(pid).pic; assert.ok([...store.keys()].every(k => k.startsWith(cur + "-")), "no files left behind by the losers");
    assert.ok(store.has(cur + "-1280.jpg") && store.has(cur + "-320.jpg"), "and the current picture's files are still there"); }
  // a mid-upload change leaves nothing behind
  { db.prepare("DELETE FROM pic_uploads").run(); assert.equal((await upl(ART, pid, L, Sm)).s, 200); db.prepare("DELETE FROM pic_uploads").run();
    const was = db.prepare("SELECT pic FROM builds WHERE id = ?").get(pid).pic, files = [...store.keys()].sort().join();
    const realPut = R2.put; let hooked = 0; R2.put = async (k, v) => { hooked++; db.prepare("UPDATE builds SET pic = NULL WHERE id = ?").run(pid); return realPut.call(R2, k, v); };
    const r9 = await upl(ART, pid, L2, S2); R2.put = realPut;
    assert.ok(hooked > 0, "the build really did change during the upload"); assert.equal(r9.s, 409, "a build that changed mid-upload refuses the picture");
    assert.equal(db.prepare("SELECT COUNT(*) AS n FROM pic_uploads").get().n, 0, "and gives the allowance back");
    assert.equal([...store.keys()].sort().join(), files, "and leaves no new files behind");
    db.prepare("UPDATE builds SET pic = ? WHERE id = ?").run(was, pid);
    // removing a picture clears only the one it looked at
    const realDel = R2.delete; assert.equal((await del(ART, pid)).s, 200); assert.equal(db.prepare("SELECT pic FROM builds WHERE id = ?").get(pid).pic, null);
    assert.equal((await upl(ART, pid, L, Sm)).s, 200, "back on for the tests that follow"); R2.delete = realDel; db.prepare("DELETE FROM pic_uploads").run(); }
  // deleting the build deletes its picture
  assert.equal(store.size, 2); r = await callP(one, "DELETE", "/api/builds/" + pid, null, { cookie: ART }, { id: pid }); assert.equal(r.s, 200); assert.equal(store.size, 0, "deleting a build deletes its picture");
  // so do a moderator's delete running out, and deleting the account
  r = await call(list, "POST", "/api/builds", { c: "zealot", b: S.zealot[0], t: "Doomed", vis: "public" }, { cookie: ART }); const did = r.j.id;
  assert.equal((await upl(ART, did, L, Sm)).s, 200); db.prepare("UPDATE builds SET hidden = 1, delete_at = 5 WHERE id = ?").run(did);
  await (await imp("_auth.js")).purgeDue(envP); assert.equal(store.size, 0, "purged deletion removes the picture");
  r = await call(list, "POST", "/api/builds", { c: "zealot", b: S.zealot[0], t: "Mine", vis: "private" }, { cookie: ART }); const kid = r.j.id;
  assert.equal((await upl(ART, kid, L, Sm)).s, 200, "private builds can have a picture too");
  r = await callP(me, "DELETE", "/api/me", null, { cookie: ART }); assert.equal(r.s, 200); assert.equal(store.size, 0, "deleting the account removes its pictures");
  // a database without the column: everything keeps working, pictures off
  db.exec("ALTER TABLE builds DROP COLUMN pic"); builds.forgetPic(); pics.forgetPicTables();
  assert.equal((await callP(list, "GET", "/api/builds?c=zealot")).s, 200, "lists work without the column");
  assert.equal((await upl(OTH, oid, L, Sm)).s, 503, "uploads say they're off");
  db.exec("ALTER TABLE builds ADD COLUMN pic TEXT"); builds.forgetPic();
}
console.log("all phase B server tests passed");
