/* Public build list: shared helpers. Builds live in the D1 database bound as BUILDS (see schema.sql).
   No accounts yet: whoever publishes a build gets a secret edit key, and the server keeps only its hash. */
import { BUILD_RE, TAGS, json } from "./_shared.js";

export const CLASS_IDS = ["arbites", "skitarii", "veteran", "zealot", "ogryn", "psyker", "hivescum"];
export const ID_RE = /^[2-9a-km-zA-HJ-NP-Z]{8}$/;
export const KEY_RE = /^[A-Za-z0-9_-]{32}$/;
export const VOTER_RE = /^[A-Za-z0-9_-]{16,40}$/;
const ALPH = "23456789abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ";
export const PAGE = 20;
export const MAX_BODY = 9000;
export const MAX_PER_DAY = 10;      // new listings per network per day (deleting doesn't give them back)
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

/* What's inside a packed build: its class and melee weapon. Same format the planner writes:
   "z" + base64url(deflate-raw(JSON)) or "j" + base64url(JSON), JSON = {c, s}. */
export async function unpack(b) {
  try {
    const t = b.slice(1).replace(/-/g, "+").replace(/_/g, "/");
    const bin = Uint8Array.from(atob(t + "=".repeat((4 - t.length % 4) % 4)), ch => ch.charCodeAt(0));
    let bytes = bin;
    if (b[0] === "z") bytes = new Uint8Array(await new Response(new Blob([bin]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer());
    if (bytes.length > 200000) return null;
    const o = JSON.parse(new TextDecoder().decode(bytes));
    if (!o || !CLASS_IDS.includes(o.c) || !o.s || o.s.v !== 1) return null;
    return { c: o.c, w: typeof o.s.family === "string" ? o.s.family.slice(0, 60) : "" };
  } catch { return null; }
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
  return { ok: { cls: want, b: body.b, t, d: clean(body.d, 140), g: g.join(","), w: inside.w } };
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
    if (/no such table/i.test(String(e && e.message || e))) return json({ error: "The build list isn't set up yet." }, 503);
    return json({ error: "Something went wrong on the server. Try again." }, 500);
  }
};

/* Edit key check. The key arrives in a header so it never lands in server logs as part of a URL. */
export async function owns(env, id, request) {
  const key = request.headers.get("X-Edit-Key") || "";
  if (!ID_RE.test(id) || !KEY_RE.test(key)) return null;
  const row = await env.BUILDS.prepare("SELECT id, cls, t, hidden, key_hash FROM builds WHERE id = ?").bind(id).first();
  if (!row || row.key_hash !== await sha(key)) return null;
  return row;
}

export const listCols = "id, cls AS c, t, d, g, w, created, updated, opens, up, down";
export const shape = r => ({ ...r, g: r.g ? r.g.split(",") : [] });
export { json };
