# Darktide Build Planner

A static build planner for Warhammer 40,000: Darktide: talents, weapons, blessings and curios for every class, styled per class.

## Structure

- `index.html` is the whole app.
- `assets/` holds talent, blessing, weapon and curio icons, frames, fonts and `talent_icons.js`.

The site has no build step. Any static host can serve the folder as it is.

## Hosting

The site is deployed with Cloudflare Pages from the `main` branch:
- Framework preset: None
- Build command: none
- Output directory: `/`

### Short share links

`functions/api/share.js` and `functions/s/[id].js` store share links in a KV namespace bound as `SHARES`.

### Community builds and accounts

Anyone can browse community builds, use the planner, share a plain link and vote. Saving a build needs a Discord login. A saved build can be private (only its owner sees it, on any device) or public (listed on its class page).

**Privacy**
- The site asks Discord only for `identify`, so it gets the Discord ID, name and avatar, and never email or servers.
- Each player chooses the name other players see: a custom name (unique), their Discord name, or anonymous.
- Avatars are off unless the player turns them on, and are served through `/api/avatar/<id>` so no Discord ID appears in a link.

**Moderation**
- **Site owner:** hides, restores and deletes builds; bans and unbans; resets names; promotes moderators; reads the activity log.
- **Moderators:** hide and delete builds. Their deletes wait 7 days so the owner can cancel them.
- **Banned players:** can still browse and use the planner, but can't save.
- Every action is recorded in the activity log.

**Code:** the server code is in `functions/api/`, with shared helpers in `functions/_builds.js`, `_auth.js` and `_mod.js`. It needs a D1 database. Until one is bound, the site works as before and the class pages say community builds are coming soon.

**Switching it on**
1. **Create the database.** In the Cloudflare dashboard, go to Storage & Databases, then D1, and create a database called `darktide-builds`.
2. **Set up the tables.** Open the database's Console, paste in the contents of `schema.sql` and run it.
3. **Connect the database.** In the Pages project, go to Settings, then Bindings, and add a D1 binding with variable name `BUILDS` pointing to `darktide-builds`.
4. **Add the variables.** Still in Settings, under Variables and Secrets, add:
   - `DISCORD_CLIENT_ID`, type Text: `1577257289784623134`
   - `DISCORD_CLIENT_SECRET`, type Secret: from the Discord Developer Portal, OAuth2 page, Reset Secret.
   - `SESSION_SECRET`, type Secret: any random text of 40 or more characters. It signs the login cookie.
   - `IP_SALT`, type Secret: any random text. It's mixed into the network hash used to limit votes and reports.
   - `OWNER_DISCORD_ID`, type Text: the site owner's numeric Discord user ID. The profile page shows it to you after your first login.
5. **Register the redirect.** In the Discord Developer Portal, on the OAuth2 page, under Redirects, add `https://darktide-build-planner.pages.dev/api/auth/callback`.
6. **Redeploy**, then log in once. If you set `OWNER_DISCORD_ID` after your first login, log in again and you'll be the owner.

**Using a custom domain:** add the domain to `PROD_HOSTS` in `index.html`, add `https://<domain>/api/auth/callback` as a second Discord redirect, and set `SITE_ORIGIN` to `https://<domain>` if login should always go through that domain.

**The preview copy:** off the real site, the page runs on sample builds stored in the browser and a pretend Discord login with a choice of player, moderator or site owner, and says so on the class pages.

## Credits

Game icons and names belong to Fatshark and Games Workshop. This is a fan-made, non-commercial tool. Font licences are kept alongside the fonts in `assets/fonts/`.
