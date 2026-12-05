/* GET /api/mod/users?q=text  (site owner only) -> {users:[...]}  find accounts by site or Discord name.
   With no q: moderators, banned accounts and the newest accounts. */
import { safe, json } from "../../../_builds.js";
import { modContext } from "../../../_mod.js";
import { picsReady } from "../../../_pics.js";

export const onRequestGet = safe(async ({ request, env }) => {
  const c = await modContext(request, env, true); if (c.res) return c.res;
  const q = (new URL(request.url).searchParams.get("q") || "").trim().toLowerCase().slice(0, 40);
  const cols = `u.uid, u.name, u.name_mode, u.discord_name, u.role, u.banned, u.ban_reason, u.name_locked, u.created, u.seen,
    (SELECT COUNT(*) FROM builds b WHERE b.owner = u.uid) AS builds, (SELECT COUNT(*) FROM builds b WHERE b.owner = u.uid AND b.vis = 'public' AND b.hidden = 0) AS public_builds` +
    ((await picsReady(env)) ? ", (SELECT 1 FROM pic_blocks p WHERE p.discord_id = u.discord_id) AS pic_blocked" : "");
  const sql = q
    ? `SELECT ${cols} FROM users u WHERE instr(lower(u.name), ?1) > 0 OR instr(lower(u.discord_name), ?1) > 0 OR u.uid = ?2 ORDER BY u.seen DESC LIMIT 50`
    : `SELECT ${cols} FROM users u ORDER BY (u.role <> 'user') DESC, u.banned DESC, u.created DESC LIMIT 50`;
  const st = env.BUILDS.prepare(sql);
  const { results } = await (q ? st.bind(q, q) : st).all();
  return json({ users: results });
});
