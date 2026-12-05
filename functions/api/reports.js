/* POST /api/reports {kind: "build"|"user", target, reason, note?} -> {ok}
   Anyone can report; a network can send up to 10 reports a day, and the same thing once. */
import { ID_RE, guard, body, safe, ipHash, now, json } from "../_builds.js";

export const REASONS = ["offensive", "spam", "impersonation", "broken", "picture", "other"];

export const onRequestPost = safe(async ({ request, env }) => {
  const bad = guard(request, env); if (bad) return bad;
  const d = await body(request);
  if (!d || !["build", "user"].includes(d.kind) || typeof d.target !== "string" || !ID_RE.test(d.target) || !REASONS.includes(d.reason) || (d.reason === "picture" && d.kind !== "build")) return json({ error: "Bad request." }, 400);
  const DB = env.BUILDS, ip = await ipHash(request, env), t = now();
  const exists = d.kind === "build"
    ? await DB.prepare("SELECT 1 AS x FROM builds WHERE id = ? AND vis = 'public'").bind(d.target).first()
    : await DB.prepare("SELECT 1 AS x FROM users WHERE uid = ? AND name_mode <> 'anon'").bind(d.target).first();
  if (!exists) return json({ error: "That isn't available any more." }, 404);
  const [n, dup] = await Promise.all([
    DB.prepare("SELECT COUNT(*) AS n FROM reports WHERE ip_hash = ? AND at > ?").bind(ip, t - 86400).first(),
    DB.prepare("SELECT 1 AS x FROM reports WHERE ip_hash = ? AND target = ? AND status = 'open'").bind(ip, d.target).first(),
  ]);
  if (dup) return json({ ok: true, already: true });
  if (n && n.n >= 10) return json({ error: "You've sent a lot of reports today. Try again tomorrow." }, 429);
  const note = typeof d.note === "string" ? d.note.replace(/[\u0000-\u001f\u007f​-‏‪-‮⁠-⁩﻿]/g, " ").trim().slice(0, 300) : "";
  await DB.prepare("INSERT INTO reports (kind, target, reason, note, ip_hash, at) VALUES (?, ?, ?, ?, ?, ?)").bind(d.kind, d.target, d.reason, note, ip, t).run();
  return json({ ok: true }, 201);
});
