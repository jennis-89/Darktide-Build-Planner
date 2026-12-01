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

### Community build list

Players can list a build on its class page, vote on builds, and edit or unlist their own from My builds. There are no accounts yet: whoever lists a build gets a secret edit key in their browser, and the server stores only a hash of it.

The server code is in `functions/api/builds/` and needs a D1 database. Until one is bound, the site works as before and the class pages say community builds are coming soon. To switch it on:

1. In the Cloudflare dashboard, go to Storage & Databases, then D1, and create a database called `darktide-builds`.
2. Open the database's Console, paste in the contents of `schema.sql` and run it.
3. In the Pages project, go to Settings, then Bindings, and add a D1 binding with variable name `BUILDS` pointing to `darktide-builds`.
4. Still in Settings, add two secrets under Variables and Secrets:
   - `IP_SALT`: any long random text. It's mixed into the network hash used to slow down spam.
   - `ADMIN_KEY`: a long random password, at least 16 characters, for taking builds down.
5. Redeploy, by pushing a commit or using Retry deployment.

To take a build down, send a POST request to `/api/builds/<id>/hide` with the header `X-Admin-Key: <your ADMIN_KEY>`. To put it back, send the body `{"hidden": false}`.

## Credits

Game icons and names belong to Fatshark and Games Workshop. This is a fan-made, non-commercial tool. Font licences are kept alongside the fonts in `assets/fonts/`.
