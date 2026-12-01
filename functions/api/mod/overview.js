/* GET /api/mod/overview -> {role, reports:[...], hidden:[...]}
   Open reports (newest first) with what they point at, and every hidden build, including pending deletions. */
import { safe, json } from "../../_builds.js";
import { purgeDue } from "../../_auth.js";
import { modContext } from "../../_mod.js";

export const onRequestGet = safe(async ({ request, env }) => {
  const c = await modContext(request, env); if (c.res) return c.res;
  await purgeDue(env);
  const DB = env.BUILDS;
  const [rep, hid] = await Promise.all([
    DB.prepare(`SELECT r.id, r.kind, r.target, r.reason, r.note, r.at,
        b.t AS b_title, b.cls AS b_cls, b.hidden AS b_hidden, bo.uid AS b_owner, bo.name AS b_owner_name,
        u.name AS u_name, u.banned AS u_banned
      FROM reports r
      LEFT JOIN builds b ON r.kind = 'build' AND b.id = r.target
      LEFT JOIN users bo ON bo.uid = b.owner
      LEFT JOIN users u ON r.kind = 'user' AND u.uid = r.target
      WHERE r.status = 'open' ORDER BY r.at DESC LIMIT 200`).all(),
    DB.prepare(`SELECT b.id, b.cls, b.t, b.vis, b.delete_at, b.updated, u.uid AS owner, u.name AS owner_name
      FROM builds b JOIN users u ON u.uid = b.owner WHERE b.hidden = 1 ORDER BY b.updated DESC LIMIT 200`).all(),
  ]);
  return json({ role: c.user.role, reports: rep.results, hidden: hid.results });
});
