/* GET /api/mod/overview -> {role, reports:[...], hidden:[...]}
   Open reports (newest first) with what they point at, and every hidden build, including pending deletions. */
import { safe, json } from "../../_builds.js";
import { purgeDue, author } from "../../_auth.js";
import { modContext } from "../../_mod.js";
import { picsReady } from "../../_pics.js";

export const onRequestGet = safe(async ({ request, env }) => {
  const c = await modContext(request, env); if (c.res) return c.res;
  await purgeDue(env);
  const DB = env.BUILDS, pics = await picsReady(env);
  const picCols = pics ? ", b.pic AS b_pic, (SELECT 1 FROM pic_blocks pb WHERE pb.discord_id = bo.discord_id) AS b_owner_blocked" : "";
  const [rep, hid] = await Promise.all([
    DB.prepare(`SELECT r.id, r.kind, r.target, r.reason, r.note, r.at,
        b.t AS b_title, b.cls AS b_cls, b.hidden AS b_hidden, bo.uid AS b_owner, bo.name AS b_owner_site, bo.name_mode AS b_owner_mode, bo.discord_name AS b_owner_dname${picCols},
        u.name AS u_site, u.name_mode AS u_mode, u.discord_name AS u_dname, u.banned AS u_banned
      FROM reports r
      LEFT JOIN builds b ON r.kind = 'build' AND b.id = r.target
      LEFT JOIN users bo ON bo.uid = b.owner
      LEFT JOIN users u ON r.kind = 'user' AND u.uid = r.target
      WHERE r.status = 'open' AND (r.kind = 'build' OR ?1 = 1) ORDER BY r.at DESC LIMIT 200`).bind(c.user.role === "owner" ? 1 : 0).all(),
    DB.prepare(`SELECT b.id, b.cls, b.t, b.vis, b.delete_at, b.updated, u.uid AS owner, u.name AS owner_site, u.name_mode AS owner_mode, u.discord_name AS owner_dname
      FROM builds b JOIN users u ON u.uid = b.owner WHERE b.hidden = 1 AND b.vis = 'public' ORDER BY b.updated DESC LIMIT 200`).all(),
  ]);
  const own = c.user.role === "owner";
  // name as players see it; the site owner also gets the account's site name and id so they can act on it
  const shown = (uid, site, mode, dname) => author({ uid, name: site, name_mode: mode, discord_name: dname }).name || "Anonymous";
  const reports = rep.results.map(r => ({ id: r.id, kind: r.kind, target: r.target, reason: r.reason, note: r.note, at: r.at,
    b_title: r.b_title, b_cls: r.b_cls, b_hidden: r.b_hidden, b_pic: !!r.b_pic, b_owner_blocked: !!r.b_owner_blocked, b_owner_name: r.b_title == null ? null : shown(r.b_owner, r.b_owner_site, r.b_owner_mode, r.b_owner_dname),
    b_owner: own ? r.b_owner : null, b_owner_site: own ? r.b_owner_site : null,
    u_name: r.u_site == null ? null : shown(r.target, r.u_site, r.u_mode, r.u_dname), u_site: own ? r.u_site : null, u_banned: r.u_banned }));
  const hidden = hid.results.map(b => ({ id: b.id, cls: b.cls, t: b.t, delete_at: b.delete_at, updated: b.updated,
    owner_name: shown(b.owner, b.owner_site, b.owner_mode, b.owner_dname), owner: own ? b.owner : null, owner_site: own ? b.owner_site : null }));
  return json({ role: c.user.role, reports, hidden, pics });
});
