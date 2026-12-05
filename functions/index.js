/* GET /?l=<id>  ->  the planner page with its link-preview tags filled in for that build, so a link pasted into Discord
   or a chat unfurls with the build's name, its class and both weapons, and a picture shown whole: the build's own picture
   (stage C, key in builds.pic) or its class's 16:9 card. Nothing is drawn onto the picture, and the preview carries no
   result line, author, votes or patch (Jordan, Dec 2026). Every other request for "/" is passed straight through, as is any
   build that isn't public: a private, hidden or missing build never has its title put into the page. The planner ignores
   these tags. */
import { ID_RE, weaponsOf } from "./_builds.js";

const SITE = "Darktide Build Planner";
const CLASS = { arbites: "Arbites", skitarii: "Skitarii", veteran: "Veteran", zealot: "Zealot", ogryn: "Ogryn", psyker: "Psyker", hivescum: "Hive Scum", novitiate: "Novitiate" };
/* the class accent (--c-accent in assets/app.css), used by Discord as the embed's colour */
const ACCENT = { arbites: "#8fb4e0", veteran: "#a9c47f", zealot: "#e39a6a", ogryn: "#c8a877", psyker: "#b9a2ea", hivescum: "#d9c65a", skitarii: "#e3776c", novitiate: "#d9bd92" };
/* version of the class cards in assets/cards/ (first 10 hex of sha1 over the eight *-1280.jpg files, sorted by name).
   Change it whenever a card changes, so Discord fetches the new one; tests/r8_share.py preview checks it. */
export const CARD_V = "a550e005d4";
/* a build's own picture, stored by stage C under this key; served from /pics/<key>-1280.jpg and -320.jpg */
export const PIC_RE = /^[A-Za-z0-9]{8}-[a-f0-9]{8,32}$/;
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const sentence = s => s.replace(/\s+$/, "").replace(/([^.!?…])$/, "$1.");

/* The words and picture for one build's preview. row: {t, d, c, b?, pic?}; origin: "https://host" */
export async function previewMeta(row, origin) {
  const c = CLASS[row.c] ? row.c : null, cls = c ? CLASS[c] : "Darktide";
  const w = row.b ? await weaponsOf(row.b) : null, both = w ? [w.melee, w.ranged].filter(Boolean).join(" + ") : "";
  const d = typeof row.d === "string" && row.d.trim() ? sentence(row.d.trim()) : "";
  let desc = both ? `${cls} · ${both}.` + (d ? " " + d : "") : d ? `${cls} build. ${d}` : `A ${cls} build on the ${SITE}.`;
  if (desc.length > 300) desc = desc.slice(0, 297).replace(/\s+\S*$/, "") + "…";
  const img = typeof row.pic === "string" && PIC_RE.test(row.pic) ? `${origin}/pics/${row.pic}-1280.jpg`
    : `${origin}/assets/cards/${c || "arbites"}-1280.jpg?v=${CARD_V}`;
  return { title: String(row.t), desc, img, color: ACCENT[c] || "#11151b" };
}

/* Puts the words into the page's head. Tags that are already there are replaced; the rest are added. */
export function withPreview(html, meta, url) {
  const t = esc(meta.title), d = esc(meta.desc), im = esc(meta.img);
  const set = (re, tag) => { if (re.test(html)) html = html.replace(re, () => tag); else html = html.replace("</head>", () => tag + "\n</head>"); };
  set(/<title>[^<]*<\/title>/, `<title>${t} · ${SITE}</title>`);
  set(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${d}">`);
  set(/<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${t}">`);
  set(/<meta property="og:description" content="[^"]*">/, `<meta property="og:description" content="${d}">`);
  set(/<meta property="og:site_name" content="[^"]*">/, `<meta property="og:site_name" content="${SITE}">`);
  set(/<meta property="og:url" content="[^"]*">/, `<meta property="og:url" content="${esc(url)}">`);
  set(/<meta property="og:image" content="[^"]*">/, `<meta property="og:image" content="${im}">`);
  set(/<meta property="og:image:width" content="[^"]*">/, `<meta property="og:image:width" content="1280">`);
  set(/<meta property="og:image:height" content="[^"]*">/, `<meta property="og:image:height" content="720">`);
  set(/<meta name="twitter:card" content="[^"]*">/, `<meta name="twitter:card" content="summary_large_image">`);
  set(/<meta name="twitter:image" content="[^"]*">/, `<meta name="twitter:image" content="${im}">`);
  set(/<meta name="theme-color" content="[^"]*">/, `<meta name="theme-color" content="${esc(meta.color)}">`);
  return html;
}

export async function onRequestGet({ request, env, next }) {
  const res = await next();
  try {
    const url = new URL(request.url), id = url.searchParams.get("l");
    if (!id || !ID_RE.test(id) || !env.BUILDS || res.status !== 200 || !(res.headers.get("content-type") || "").includes("text/html")) return res;
    let row = null;
    for (const cols of ["t, d, cls AS c, b, pic", "t, d, cls AS c, b"]) { // the second form is for a database without the picture column yet
      try { row = await env.BUILDS.prepare(`SELECT ${cols} FROM builds WHERE id = ? AND vis = 'public' AND hidden = 0`).bind(id).first(); break; }
      catch (e) { if (!/no such column/i.test(String(e && e.message || e))) return res; }
    }
    if (!row) return res;
    const html = withPreview(await res.clone().text(), await previewMeta(row, url.origin), `${url.origin}/?l=${id}`);
    const headers = new Headers(res.headers);
    headers.delete("etag"); headers.delete("content-length"); headers.set("cache-control", "public, max-age=0, must-revalidate");
    return new Response(html, { status: 200, headers });
  } catch { return res; } // a preview is never worth breaking the page for
}
