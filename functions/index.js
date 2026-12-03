/* GET /?l=<id>  ->  the planner page with its link-preview tags filled in for that build, so a link pasted into Discord
   or a chat shows the build's title, the planner's one-line result and the author, instead of the site's general blurb.
   Text only (no image). Every other request for "/" is passed straight through, as is any build that isn't public:
   a private, hidden or missing build never has its title put into the page. The planner itself ignores these tags. */
import { ID_RE } from "./_builds.js";
import { authorOf, AUTHOR_COLS } from "./_auth.js";

const SITE = "Darktide Build Planner";
const CLASS = { arbites: "Arbites", skitarii: "Skitarii", veteran: "Veteran", zealot: "Zealot", ogryn: "Ogryn", psyker: "Psyker", hivescum: "Hive Scum", novitiate: "Novitiate" };
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/* The words for one build's preview. row: {t, d, c, verdict?, a_*} */
export function previewMeta(row) {
  const cls = CLASS[row.c] || "Darktide";
  let v = null; try { v = row.verdict ? JSON.parse(row.verdict) : null; } catch {}
  const a = "a_mode" in row ? authorOf(row) : null, by = a && a.name && !a.anon ? ` By ${a.name}.` : "";
  const result = v && v.t ? `${v.t} ${v.c ? `Average at ${v.c}, game` : "Game"} data ${v.p}.` : "";
  const desc = [result, row.d ? row.d.replace(/\s+$/, "").replace(/([^.!?])$/, "$1.") : "", by.trim()].filter(Boolean).join(" ")
    || `A ${cls} build on the ${SITE}.`;
  return { title: `${row.t} · ${cls} build`, desc: desc.length > 300 ? desc.slice(0, 297).replace(/\s+\S*$/, "") + "…" : desc };
}

/* Puts the words into the page's head. Tags that are already there are replaced; the rest are added. */
export function withPreview(html, meta, url) {
  const t = esc(meta.title), d = esc(meta.desc);
  const set = (re, tag) => { if (re.test(html)) html = html.replace(re, () => tag); else html = html.replace("</head>", () => tag + "\n</head>"); };
  set(/<title>[^<]*<\/title>/, `<title>${t} · ${SITE}</title>`);
  set(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${d}">`);
  set(/<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${t}">`);
  set(/<meta property="og:description" content="[^"]*">/, `<meta property="og:description" content="${d}">`);
  set(/<meta property="og:site_name" content="[^"]*">/, `<meta property="og:site_name" content="${SITE}">`);
  set(/<meta property="og:url" content="[^"]*">/, `<meta property="og:url" content="${esc(url)}">`);
  set(/<meta name="twitter:card" content="[^"]*">/, `<meta name="twitter:card" content="summary">`);
  return html;
}

export async function onRequestGet({ request, env, next }) {
  const res = await next();
  try {
    const url = new URL(request.url), id = url.searchParams.get("l");
    if (!id || !ID_RE.test(id) || !env.BUILDS || res.status !== 200 || !(res.headers.get("content-type") || "").includes("text/html")) return res;
    let row = null;
    for (const cols of ["b.t, b.d, b.cls AS c, b.verdict", "b.t, b.d, b.cls AS c"]) { // the second form is for a database without the verdict column yet
      try { row = await env.BUILDS.prepare(`SELECT ${cols}, ${AUTHOR_COLS} FROM builds b JOIN users u ON u.uid = b.owner WHERE b.id = ? AND b.vis = 'public' AND b.hidden = 0`).bind(id).first(); break; }
      catch (e) { if (!/no such column/i.test(String(e && e.message || e))) return res; }
    }
    if (!row) return res;
    const html = withPreview(await res.clone().text(), previewMeta(row), `${url.origin}/?l=${id}`);
    const headers = new Headers(res.headers);
    headers.delete("etag"); headers.delete("content-length"); headers.set("cache-control", "public, max-age=0, must-revalidate");
    return new Response(html, { status: 200, headers });
  } catch { return res; } // a preview is never worth breaking the page for
}
