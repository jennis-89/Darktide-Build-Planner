/* POST /api/builds/:id/vote  {voter, v: 1 | -1 | 0}  -> {up, down, mine}
   No login needed. One vote per browser per build. A few voters from one network are allowed (housemates, a LAN),
   more than that are refused so private windows can't stack votes. Phase B ties votes to Discord accounts.
   Everything happens in one batch, and the totals are recounted from the votes table every time,
   so votes sent at the same moment can't inflate the score. */
import { ID_RE, VOTER_RE, MAX_VOTERS_PER_IP, guard, body, safe, ipHash, now, json } from "../../../_builds.js";

export const onRequestPost = safe(async ({ request, env, params }) => {
  const bad = guard(request, env); if (bad) return bad;
  const id = params.id, b = await body(request);
  const voter = b && b.voter, v = b && b.v;
  if (!ID_RE.test(id) || typeof voter !== "string" || !VOTER_RE.test(voter) || ![1, -1, 0].includes(v)) return json({ error: "Bad request." }, 400);
  const ip = await ipHash(request, env), DB = env.BUILDS;

  const write = v === 0
    ? DB.prepare("DELETE FROM votes WHERE build = ?1 AND voter = ?2").bind(id, voter)
    : DB.prepare(`INSERT INTO votes (build, voter, ip_hash, v, at)
        SELECT ?1, ?2, ?3, ?4, ?5 WHERE EXISTS (SELECT 1 FROM builds WHERE id = ?1 AND hidden = 0 AND vis = 'public')
          AND (EXISTS (SELECT 1 FROM votes WHERE build = ?1 AND voter = ?2)
               OR (SELECT COUNT(*) FROM votes WHERE build = ?1 AND ip_hash = ?3) < ?6)
        ON CONFLICT (build, voter) DO UPDATE SET v = excluded.v, at = excluded.at`).bind(id, voter, ip, v, now(), MAX_VOTERS_PER_IP);
  const res = await DB.batch([
    write,
    DB.prepare(`UPDATE builds SET up = (SELECT COUNT(*) FROM votes WHERE build = ?1 AND v = 1),
        down = (SELECT COUNT(*) FROM votes WHERE build = ?1 AND v = -1) WHERE id = ?1`).bind(id),
    DB.prepare("SELECT up, down, hidden, vis, (SELECT v FROM votes WHERE build = ?1 AND voter = ?2) AS mine FROM builds WHERE id = ?1").bind(id, voter),
  ]);
  const row = res[2] && res[2].results && res[2].results[0];
  if (!row || row.hidden || row.vis !== "public") return json({ error: "That build isn't listed any more." }, 404);
  const mine = row.mine || 0;
  if (v !== 0 && mine !== v && !mine) return json({ error: "Too many votes from your network on this build.", up: row.up, down: row.down, mine }, 429);
  return json({ up: row.up, down: row.down, mine });
});
