/* Community builds: shared helpers. Builds live in the D1 database bound as BUILDS (see schema.sql)
   and belong to accounts (see _auth.js). */
import { BUILD_RE, TAGS, json } from "./_shared.js";

export const CLASS_IDS = ["arbites", "skitarii", "veteran", "zealot", "ogryn", "psyker", "hivescum", "novitiate"]; // novitiate: Sisters Novitiate, ready for launch on 7 Dec (the planner only sends it once the class is in CLASSES)
export const ID_RE = /^[2-9a-km-zA-HJ-NP-Z]{8}$/;
export const VOTER_RE = /^[A-Za-z0-9_-]{16,40}$/;
const ALPH = "23456789abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ";
export const PAGE = 20;
export const MAX_BODY = 9000;
export const MAX_PER_DAY = 30;      // saves per account per day (deleting doesn't give them back)
export const MAX_BUILDS = 200;     // builds kept per account
export const MAX_VOTERS_PER_IP = 3; // votes on one build from one network

export const now = () => Math.floor(Date.now() / 1000);
const rand = n => crypto.getRandomValues(new Uint8Array(n));
export const newId = () => [...rand(8)].map(x => ALPH[x % 55]).join("");
export const newKey = () => btoa(String.fromCharCode(...rand(24))).replace(/\+/g, "-").replace(/\//g, "_");

export async function sha(text) {
  const h = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)));
  return [...h].map(x => x.toString(16).padStart(2, "0")).join("");
}
/* IPv6 users get a whole /64 from their provider, so the network is the first four groups. */
export function network(ip) {
  if (!ip || !ip.includes(":")) return ip || "";
  const [head, tail = ""] = ip.split("::"), h = head ? head.split(":") : [], t = tail ? tail.split(":") : [];
  const full = [...h, ...Array(Math.max(0, 8 - h.length - t.length)).fill("0"), ...t];
  return full.slice(0, 4).map(x => (parseInt(x, 16) || 0).toString(16)).join(":") + "::/64";
}
export const ipHash = (request, env) =>
  sha(network(request.headers.get("CF-Connecting-IP") || "") + "|" + (env.IP_SALT || "dbp"));

// control characters, zero-width characters and text-direction overrides are removed from titles
const clean = (v, max) => (typeof v === "string"
  ? v.replace(/[\u0000-\u001f\u007f​-‏‪-‮⁠-⁩﻿]/g, " ").replace(/\s+/g, " ").trim().slice(0, max) : "");

/* A packed build's JSON: "z" + base64url(deflate-raw(JSON)) or "j" + base64url(JSON), JSON = {c, s}. null if unreadable. */
async function decodeBuild(b) {
  try {
    if (typeof b !== "string" || !BUILD_RE.test(b)) return null;
    const t = b.slice(1).replace(/-/g, "+").replace(/_/g, "/");
    const bin = Uint8Array.from(atob(t + "=".repeat((4 - t.length % 4) % 4)), ch => ch.charCodeAt(0));
    let bytes = bin;
    if (b[0] === "z") bytes = new Uint8Array(await new Response(new Blob([bin]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer());
    if (bytes.length > 200000) return null;
    const o = JSON.parse(new TextDecoder().decode(bytes));
    if (!o || !CLASS_IDS.includes(o.c) || !o.s || o.s.v !== 1) return null;
    return o;
  } catch { return null; }
}

/* What's inside a packed build: its class and melee weapon. Same format the planner writes. */
export async function unpack(b) {
  const o = await decodeBuild(b);
  return o ? { c: o.c, w: typeof o.s.family === "string" ? o.s.family.slice(0, 60) : "" } : null;
}

/* Both weapon names of a packed build, for link previews: {melee, ranged} ("" when unknown). The planner keeps the
   weapon being edited in s.family (its slot in s.slot) and both slots in s.lo; older builds may only have s.family. */
const wname = v => (typeof v === "string" ? v.replace(/[\u0000-\u001f\u007f<>]/g, " ").replace(/\s+/g, " ").trim().slice(0, 60) : "");
export async function weaponsOf(b) {
  const o = await decodeBuild(b); if (!o) return null;
  const s = o.s, lo = s.lo && typeof s.lo === "object" ? s.lo : {};
  const pick = sl => wname(lo[sl] && lo[sl].family) || (s.slot === sl || (!s.slot && sl === "melee") ? wname(s.family) : "");
  return { melee: pick("melee"), ranged: pick("ranged") };
}

/* Checks a build sent by the planner. Returns {ok:{cls,b,t,d,g,w}} or {error}. */
export async function readBuild(body, cls) {
  if (!body || typeof body !== "object") return { error: "Bad request." };
  if (typeof body.b !== "string" || !BUILD_RE.test(body.b)) return { error: "That isn't a build." };
  const inside = await unpack(body.b);
  if (!inside) return { error: "That isn't a build." };
  const want = cls || body.c;
  if (!CLASS_IDS.includes(want)) return { error: "Unknown class." };
  if (inside.c !== want) return { error: "That build is for a different class." };
  const t = clean(body.t, 60);
  if (t.length < 3) return { error: "Give the build a title to list it." };
  const g = Array.isArray(body.g) ? [...new Set(body.g.filter(x => TAGS.includes(x)))].slice(0, 3) : [];
  return { ok: { cls: want, b: body.b, t, d: clean(body.d, 140), g: g.join(","), w: inside.w, v: readVerdict(body.verdict) } };
}

/* The planner's own one-line result for a build, sent along when it is saved, so a link preview can quote it without the
   server redoing the maths. Only the exact sentence the planner writes is accepted (it is shown as the site's own words),
   with the game-data patch and the conditions it was worked out for. Anything else is dropped. Stored as JSON. */
const N = "(?:\\d{1,2}|10\\+)", ONE = `in about ${N} (?:melee hits?|shots?)(?: or ${N} shots?)?`;
const VERDICT_RE = new RegExp(`^Kills (?:a specialist ${ONE}(?:, and an elite ${ONE})?|an elite ${ONE})\\.$`);
export function readVerdict(v) {
  if (!v || typeof v !== "object" || typeof v.t !== "string" || typeof v.p !== "string") return null;
  if (!VERDICT_RE.test(v.t) || !/^\d{1,2}\.\d{1,2}\.\d{1,2}$/.test(v.p)) return null;
  const c = typeof v.c === "string" && /^[A-Za-z0-9][A-Za-z0-9 \/,+-]{2,59}$/.test(v.c) ? v.c : "";
  return JSON.stringify({ p: v.p, t: v.t, c });
}

export function guard(request, env) {
  if (!env.BUILDS) return json({ error: "The build list isn't set up yet." }, 503);
  if (request.method !== "GET") {
    const origin = request.headers.get("Origin");
    if (origin) {
      let same = false;
      try { same = new URL(origin).host === new URL(request.url).host; } catch {}
      if (!same) return json({ error: "Not allowed." }, 403);
    }
    if (Number(request.headers.get("content-length") || 0) > MAX_BODY) return json({ error: "Build too large." }, 413);
  }
  return null;
}

/* Reads the JSON body, refusing anything over the size limit even without a Content-Length header. */
export async function body(request) {
  try {
    const text = await request.text();
    if (text.length > MAX_BODY) return { tooBig: true };
    return JSON.parse(text);
  } catch { return null; }
}

/* Wraps a handler: a missing table means the database hasn't been set up; anything else is a JSON 500. */
export const safe = fn => async ctx => {
  try { return await fn(ctx); }
  catch (e) {
    if (/no such (table|column)/i.test(String(e && e.message || e))) return json({ error: "The build list isn't set up yet." }, 503);
    return json({ error: "Something went wrong on the server. Try again." }, 500);
  }
};

export const listCols = "b.id, b.cls AS c, b.t, b.d, b.g, b.w, b.vis, b.created, b.updated, b.opens, b.up, b.down";
/* Two columns were added to builds on 3 Dec 2026: "checked" (when the author last re-checked the build against a newer
   patch, without changing it) and "verdict" (the planner's one-line result, for link previews). Until both exist in the
   database the site runs without them, so adding the columns and deploying can happen in either order. Once seen, the
   answer is kept; while missing, the database is asked again once a minute. */
let hasChecked = false, probedAt = 0;
export async function colsFor(env) {
  if (!hasChecked && Date.now() - probedAt > 60000) {
    probedAt = Date.now();
    try { await env.BUILDS.prepare("SELECT checked, verdict FROM builds LIMIT 1").first(); hasChecked = true; }
    catch (e) { if (!/no such column/i.test(String(e && e.message || e))) throw e; }
  }
  const cols = hasChecked ? listCols + ", b.checked" : listCols;
  return (await picColReady(env)) ? cols + ", b.pic" : cols;
}
/* Custom build pictures (Dec 2026): builds.pic holds the picture's key; the files live in the R2 bucket bound as PICS.
   Pictures show only when both exist, so the column can be added and the bucket bound in either order. */
export const PIC_RE = /^[2-9a-km-zA-HJ-NP-Z]{8}-[a-f0-9]{16}$/;
export const picUrls = key => ({ s: `/pics/${key}-320.jpg`, l: `/pics/${key}-1280.jpg` });
let hasPic = false, picAt = 0;
export async function picColReady(env) {
  if (!env.PICS) return false;
  if (!hasPic && Date.now() - picAt > 60000) {
    picAt = Date.now();
    try { await env.BUILDS.prepare("SELECT pic FROM builds LIMIT 1").first(); hasPic = true; }
    catch (e) { if (!/no such column/i.test(String(e && e.message || e))) throw e; }
  }
  return hasPic;
}
export const forgetPic = () => { hasPic = false; picAt = 0; }; // tests only
export const canCheck = () => hasChecked;
export const forgetChecked = () => { hasChecked = false; probedAt = 0; }; // tests only
/* A build row as the planner gets it. Author columns (a_*) become an author object if present. */
export function shape(r, authorOf) {
  const { a_uid, a_name, a_mode, a_dname, a_sav, a_av, ...rest } = r;
  const { pic, ...rest2 } = rest;
  const out = { ...rest2, g: r.g ? r.g.split(",") : [] };
  if (typeof pic === "string" && PIC_RE.test(pic)) out.img = picUrls(pic);
  if (authorOf && "a_mode" in r) out.author = authorOf(r);
  return out;
}
export { json };
