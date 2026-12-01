/* Short share links: shared helpers for the Pages Functions.
   Builds are stored in the SHARES KV namespace (bound in the Cloudflare dashboard) as the same
   packed string the long ?b= links use. Codes come from a hash of the build, so sharing the
   same build twice gives the same code and doesn't use more storage. */
const ALPH = "23456789abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ"; // no 0/O, 1/l/I
export const CODE_RE = /^[2-9a-km-zA-HJ-NP-Z]{7}$/;
export const BUILD_RE = /^[zj][A-Za-z0-9_-]{10,7999}$/;
/* Tags a shared build can carry; the page shows them by name. Keep in step with SHARE_TAGS in index.html. */
export const TAGS = ["horde", "elite", "special", "boss", "support", "havoc", "beginner", "frontline", "control", "solo", "team"];

export async function codeFor(text) {
  const h = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)));
  let n = 0n;
  for (const x of h.slice(0, 8)) n = (n << 8n) | BigInt(x);
  let s = "";
  for (let i = 0; i < 7; i++) { s += ALPH[Number(n % 55n)]; n /= 55n; }
  return s;
}

export const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });
