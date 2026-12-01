/* Moderation helpers. Moderators: hide builds, delete builds (deletion waits 7 days, the owner can cancel),
   see and close reports. The site owner: all of that plus restore, immediate delete, users and the activity log. */
import { guard, body, json } from "./_builds.js";
import { currentUser, isMod, isOwner } from "./_auth.js";

export const MOD_DELETE_DELAY = 7 * 86400;

/* Runs the checks every moderation endpoint shares. Returns {user, data} or {res} to send back. */
export async function modContext(request, env, ownerOnly) {
  const bad = guard(request, env); if (bad) return { res: bad };
  const user = await currentUser(env, request);
  if (!user) return { res: json({ error: "Log in first.", login: true }, 401) };
  if (ownerOnly ? !isOwner(user) : !isMod(user)) return { res: json({ error: "Only " + (ownerOnly ? "the site owner" : "moderators") + " can do that." }, 403) };
  const data = request.method === "GET" ? null : await body(request);
  return { user, data };
}
export const reasonOf = d => (d && typeof d.reason === "string" ? d.reason.replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, 200) : "");
