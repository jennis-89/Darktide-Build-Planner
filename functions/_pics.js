/* Custom build pictures (Dec 2026). The planner crops and re-encodes a player's picture in the browser to two JPEGs,
   1280x720 (link previews) and 320x180 (lists); the server only checks them and stores them in the R2 bucket bound as PICS,
   under <build id>-<16 hex of their sha-256>-1280.jpg / -320.jpg. builds.pic holds that key.
   Needs, besides the bucket: builds.pic, and the pic_uploads and pic_blocks tables (schema.sql). Until all are there the
   site runs without pictures and says so. */
import { json, now, picColReady, PIC_RE } from "./_builds.js";

export const PIC_DAILY = 20;            // pictures a player can put up per day (Jordan, 5 Dec 2026)
export const PIC_MAX = 1024 * 1024;     // both files together
export const PIC_SIZES = { l: [1280, 720], s: [320, 180] };
export { PIC_RE };

let tablesOk = false, tablesAt = 0;
/* true when pictures can be stored: bucket bound, column and both tables there */
export async function picsReady(env) {
  if (!env.PICS || !env.BUILDS || !(await picColReady(env))) return false;
  if (!tablesOk && Date.now() - tablesAt > 60000) {
    tablesAt = Date.now();
    try { await env.BUILDS.batch([env.BUILDS.prepare("SELECT 1 FROM pic_uploads LIMIT 1"), env.BUILDS.prepare("SELECT 1 FROM pic_blocks LIMIT 1")]); tablesOk = true; }
    catch (e) { if (!/no such table/i.test(String(e && e.message || e))) throw e; }
  }
  return tablesOk;
}
export const forgetPicTables = () => { tablesOk = false; tablesAt = 0; }; // tests only
export const PICS_OFF = () => json({ error: "Custom pictures aren't switched on yet." }, 503);

/* Width and height of a baseline or progressive JPEG, read from its frame header; null if it isn't a whole JPEG. */
export function jpegSize(u8) {
  if (!(u8 instanceof Uint8Array) || u8.length < 200 || u8[0] !== 0xff || u8[1] !== 0xd8 || u8[2] !== 0xff) return null;
  if (u8[u8.length - 2] !== 0xff || u8[u8.length - 1] !== 0xd9) return null;
  let i = 2;
  while (i + 9 < u8.length) {
    if (u8[i] !== 0xff) return null;
    const m = u8[i + 1];
    if (m === 0xff) { i++; continue; }
    if (m === 0xd8 || m === 0x01 || (m >= 0xd0 && m <= 0xd7)) { i += 2; continue; }
    const len = (u8[i + 2] << 8) | u8[i + 3];
    if (len < 2) return null;
    if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) {
      return { h: (u8[i + 5] << 8) | u8[i + 6], w: (u8[i + 7] << 8) | u8[i + 8] };
    }
    if (m === 0xda || m === 0xd9) return null; // image data before any frame header
    i += 2 + len;
  }
  return null;
}

export async function picKey(id, l, s) {
  const both = new Uint8Array(l.length + s.length); both.set(l); both.set(s, l.length);
  const h = new Uint8Array(await crypto.subtle.digest("SHA-256", both));
  return id + "-" + [...h.slice(0, 8)].map(x => x.toString(16).padStart(2, "0")).join("");
}

/* Puts both files in the bucket, served for a year as immutable (a new picture always gets a new key). */
export async function putPic(env, key, l, s) {
  const meta = { httpMetadata: { contentType: "image/jpeg", cacheControl: "public, max-age=31536000, immutable" } };
  await env.PICS.put(key + "-1280.jpg", l, meta);
  await env.PICS.put(key + "-320.jpg", s, meta);
}

/* Removes the files of these keys. Never throws: a file left behind is harmless, a failed delete mustn't block the page. */
export async function dropPics(env, keys) {
  const list = [...new Set((keys || []).filter(k => typeof k === "string" && PIC_RE.test(k)))].flatMap(k => [k + "-1280.jpg", k + "-320.jpg"]);
  if (!list.length || !env.PICS) return;
  try { await env.PICS.delete(list); } catch {}
}

/* The picture keys of the builds a deletion is about to remove (where = SQL on builds, with ? binds). */
export async function picsOf(env, where, ...binds) {
  if (!(await picColReady(env))) return [];
  try {
    const { results } = await env.BUILDS.prepare(`SELECT pic FROM builds WHERE pic IS NOT NULL AND (${where})`).bind(...binds).all();
    return results.map(r => r.pic);
  } catch { return []; }
}

/* both fail closed: a database error goes to safe() as a 500, it never lets a blocked player through */
export async function picBlocked(env, discordId) {
  return !!(await env.BUILDS.prepare("SELECT 1 AS x FROM pic_blocks WHERE discord_id = ?").bind(discordId).first());
}
export async function picsLeft(env, discordId) {
  const r = await env.BUILDS.prepare("SELECT COUNT(*) AS n FROM pic_uploads WHERE who = ? AND at > ?").bind("d:" + discordId, now() - 86400).first();
  return Math.max(0, PIC_DAILY - (r ? r.n : 0));
}
/* what /api/me tells the planner about pictures for this player, or null when pictures are off */
export async function picStatus(env, user) {
  if (!user || !(await picsReady(env))) return null;
  const [blocked, left] = await Promise.all([picBlocked(env, user.discord_id), picsLeft(env, user.discord_id)]);
  return { blocked, left, daily: PIC_DAILY };
}
