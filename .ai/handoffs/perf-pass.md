# Handoff: performance pass, PR #5 (2026-12-01)

> **Status 2026-12-01 ~21:00 AWST: all four items DONE on branch `perf`; PR #5 opened for Jordan to merge.** Results and how each was checked are in "Done in this PR" just below. The original plan follows unchanged for the record.

## Done in this PR (measured with `tests/perf_baseline.py`, `main` 4e963e1 against `perf`)
| View | Picker visible, slow data*, 4x CPU | Analysis shift, empty build | Analysis shift, full build, 4x CPU | Front-page images 1x / 2x / 3x |
|---|---|---|---|---|
| 1440x900 main → perf | 973 → 292 ms | 0.172 → 0.001 | 0.177 → 0.003 | 534 / 534 / 534 → 269 / 534 / 534 KB |
| 390x844 main → perf | 921 → 276 ms | 0.359 → 0 | 0.339 → 0 | 534 / 534 / 534 → 210 / 312 / 534 KB |

\* data file held back 0.5 s, about 500 KB compressed on a 10 Mbit/s phone connection. Locally it arrives instantly, which hides the difference.

1. **Analysis tab shift.** Cause: Best changes started as a one-line "Working…" message (about 20 px) and grew to 260–370 px (desktop) or 760–1,120 px (phone, stacked) when results arrived, pushing Breakpoints down. A full build was no better (0.18 / 0.34 once the run finishes; earlier note's "full build not measured" is now measured). Fix: `rankHold()` puts both lists into their final shape **in the same step that shows the tab** (before paint): the weapon line (`rankLead()`) straight away and three placeholder cards filling the space the results need (`RANK_H` remembers each slot's real height; 320 / 900 px first time). Cost on a full 30-point build with 4x CPU: 74–143 ms to open the tab, so no speed work was needed.
2. **Picker before data.** The class cards' markup now ships inside `#classGrid` in `index.html`, and a small script after `#front` shows them on the bare home address before `assets/db.*.js` loads. A card tapped while loading is remembered (`window.__pick`) and opened once the planner is ready. Share links and other URLs don't show it early. `showFront()` keeps the built-in cards when they match. **If the card markup or the talent/weapon counts change, copy the new `#classGrid` markup into `index.html`; `tests/r5_picker.py` fails until you do.** A reserved line for "N community builds" stops cards growing when counts arrive.
   - Trade-off: on `main` the empty top bar painted at ~100 ms and cards at ~360 ms; now the whole picker paints together at ~250–290 ms.
   - Front-page shift is 0.020 (main 0.011): class fonts swapping in change how some card text wraps. Left as is; hiding text until fonts load would be worse.
3. **Images.** 560 and 800 px copies of each banner (`assets/<class>_banner-560.webp`, `-800.webp`) with `srcset`/`sizes` on the class cards and the full banner. The full banner is now lazy (it's hidden by default, so it no longer downloads). The top-bar art used the full 1108 px file as a CSS background; it now uses `image-set()` of the 560/800 copies (builder: 57 KB → 18–30 KB). 3x phones still get the full image, which they need.
4. **Account chip name.** `paintAcct()` now labels the chip with `selfLabel(u)` (custom name, Discord name, or "Anonymous"), the same rule as `authorOf()`; the "Logged in as" toast too. A first-login placeholder ("Reject 1234") is no longer put in the "A name you choose" box (placeholder text "Pick a name"); saving with that box empty keeps the old name instead of erroring.

**Tests added:** `tests/r5_name.py`, `tests/r5_picker.py`; `tests/perf_baseline.py` rewritten (full build, 4x CPU, slow data, 1x/2x/3x images). All suites pass (see Tests below), including the three expected `/api` 404s in `r1test_r2.py`.

**Psyker tagline:** stays "My Beloved". Jordan decided on 1 Dec to keep it, even though FrenchWaifu is the Savant (`psyker_female_c`) and the line is a Seer (`psyker_female_b`) line. Don't change it.

---

Repo: `jennis-89/Darktide-Build-Planner`. Live site: Cloudflare Pages (deploys from `main`).
Work branch: `perf` (made from `main` at `4cb1815`; `main` has since moved to `4e963e1` with Jordan's privacy/terms uploads, so rebase before starting). It holds only this note and `tests/`.

## Status
- DONE, merged: PR #3 (Phase B: Discord login, saved public/private builds, votes, profiles, moderation, activity log). Checked on the live site on 2026-12-01: `/api/me` answered with `login:true` and the mode was `live`.
- DONE, merged: PR #4, the responsiveness pass from Fable's review (`4cb1815`).
  - Build data split out to `assets/db.80ff75e093.js`.
  - `_headers` caching added.
  - Fonts switched to woff2.
  - Lazy class images.
  - Header fixes at 1024–1440 px.
  - Touch tablets and short landscape screens: bars no longer stick.
  - Dialogs fit small screens.
  - 44 px tap targets.
  - Verified with the commands under Verification below (all ran on the `responsive` branch before the merge).
- NOT STARTED, the three items for this PR:
  1. **Analysis tab layout shift (and cost).**
  2. **Show the class picker before the build data finishes loading.**
  3. **Responsive images (`srcset`/`sizes`).**

## Baseline (measured 2026-12-01 on `main` 4cb1815, by `tests/perf_baseline.py`)
Setup: local server, no network throttling, sample world, empty new build on the first class.

| View | First paint | Class picker visible | Analysis tab switch | Analysis layout shift | Images loaded |
|---|---|---|---|---|---|
| 1440x900 | 120 ms | 523 ms | 60 ms | **0.172** | 936 KB |
| 390x844 phone | 124 ms | 543 ms | 39 ms | **0.359** | 936 KB |

What the numbers mean:
- Google's "good" layout-shift (CLS) limit is 0.1. The Analysis tab fails it on both sizes, and the phone is worst.
- The tab switch is cheap **on an empty build**. Fable flagged the Analysis tab as costly, but that has NOT been re-measured on a full 30-point build with weapons and blessings. Measure that first, before optimising anything. If it's under ~100 ms, the fix is only the layout shift.
- The picker waits roughly 400 ms after first paint for the data script to parse. On a slow phone or network this gap grows. The probe has no throttling; add CPU throttling (CDP `Emulation.setCPUThrottlingRate` 4) for a realistic number.
- Phone and desktop download the same 936 KB of images, which is the case for `srcset`.

## Extra fixes in the same PR (added 2026-12-01 19:20, from Jordan)
4. **Account chip shows the wrong name.** Jordan set Profile → "Your Discord name" (shows as "Nik") and saved, but the top-right account button still says "Reject 92445".
   - **Root cause (found 2026-12-01 by reading the code, not yet reproduced in a browser):** `paintAcct()` in `index.html` sets `$("acctName").textContent=u.name` (and the letter avatar from `u.name[0]`). `u.name` is the stored site name, which is the first-login placeholder from `placeholderName()` in `functions/_auth.js`. It ignores `name_mode`. Builds and the public profile use `authorOf()`, which does respect it, so only the chip is wrong. Saving the profile already calls `paintAcct()` (around line 5025), so the repaint isn't the problem.
   - **Fix:** label the chip with the same rule as `authorOf()`: `discord` → `u.discord_name`, `custom` → `u.name`. For `anon`, show "Anonymous" (it's the user's own view, so no class name is needed). Keep `aria-label="Account menu"`. Base the letter avatar on the same label.
   - **Test:** add a case to `tests/r3test.py`: in sample mode, log in, switch to Discord name, save, then assert `#acctName` equals the Discord name. Repeat for custom and anonymous, and after a reload.
   - **Also check (same screen):** the "A name you choose" box is empty even though the account still has its placeholder name. Decide whether the box should prefill the current custom name, or stay empty while the name is still a placeholder. Ask Jordan if it's unclear.

Jordan may add more fixes to this list before the session starts. Check the project handover (`claude/build-planner-handover.md`) for the latest list.

## How each item could be done (suggestions, not decisions)
1. **Analysis layout shift**
   - Find what grows after the first paint: run a `PerformanceObserver` for `layout-shift` and log `e.sources[].node`.
   - Likely fixes: reserve height for charts and tables (`min-height` or `aspect-ratio`), render the skeleton boxes at their final size, and avoid inserting content above what's already visible.
   - If a full build is slow, compute the results in chunks or once per change, and cache the results per build hash.
2. **Picker before data**
   - `index.html` loads `assets/db.80ff75e093.js` as a blocking `<script>` before the main script.
   - The class cards only need class names and images. Options:
     - (a) Give the data script `defer` and have the main script render the picker first, then wait for the data before entering a build.
     - (b) Put a tiny class list inline, and load the rest of the data on demand.
   - Watch the router: `route()` must not enter a build view before the data exists. Deep links like `?l=…`, `#b=…` and `?class=…` need a "loading" state.
3. **Images**
   - Class card banners and the class-page hero are the big files.
   - Generate 2–3 widths per image (e.g. 480/960/1600 webp) under `assets/`, and add `srcset` + `sizes` to the class cards and the hero.
   - Keep `width`/`height` on every image so nothing shifts (Arbites currently has none, so check its image ratio).
   - The `_headers` caching already covers `/assets/*` for one day. Images that get a hash in their filename can be marked immutable.

## Decisions already made (don't reverse these without asking)
- Single-file vanilla JS app (`index.html`), with no build step. Data lives in a hashed file under `assets/`; **if the data changes, rename the file with a new hash** and update the `<script src>`.
- On a host that isn't the live site (not `*.pages.dev` and not in `PROD_HOSTS`), the page runs a **sample world** in localStorage with a pretend login. That is how local testing and the staging copy work.
- Jordan merges PRs himself. Open PRs with `gh api repos/jennis-89/Darktide-Build-Planner/pulls` (REST only; GraphQL is blocked here).
- Never type or ask for secrets (Discord Client Secret, `SESSION_SECRET`, `IP_SALT`). Jordan enters them in Cloudflare himself.
- Every visual change gets the impeccable-review self-check, with phone, tablet and desktop screenshots, before handover.
- Private staging copy: artifact `3b66ce29-c09d-4ba7-8294-3d8b7df67df1` (multi-file; it matches `main` as of PR #4). Publish the changed files with `publish_files` after getting the version from `get_artifact`. The staging copy runs in sample mode.

## Tests (all in `tests/`; run from the repo root with a static server on :8767)
```
python3 -m http.server 8767 &            # from repo root
node tests/test_phaseb.mjs               # server logic on node:sqlite → "all phase B server tests passed"
(cd tests/d1 && npm i && node phaseb_d1.mjs)   # same on real D1 via Miniflare
python3 tests/r3test.py                  # accounts/moderation UI → "ALL PASSED []"
python3 tests/r1test_r2.py; python3 tests/r1phone_r2.py; python3 tests/r1view_r2.py   # earlier regressions
python3 tests/respcheck.py               # overflow / tap size / sticky cover / name cut per viewport
python3 tests/perf_baseline.py           # the baseline table above
```
- The Python tests need Playwright and Chrome at `/usr/bin/google-chrome`. If it's missing, run `pip install playwright --break-system-packages && playwright install chromium`, then change `executable_path`.
- `r1test_r2.py` always logs three 404s for `/api/*`, because the static server has no API. They also happen on `main` and are not a bug.

## Verification
- Ran `node tests/test_phaseb.mjs` and `tests/d1/phaseb_d1.mjs` from their new location on 2026-12-01: both passed.
- The Python suites passed on 2026-12-01 against the `responsive` branch (now merged), run from their old location. They were copied unchanged except for paths, so they have not been re-run from `tests/`.
- UNVERIFIED: the Analysis tab cost on a full build. All baseline numbers are unthrottled.

## Blockers
None.

## Next action
```
git fetch && git checkout perf && git rebase origin/main
python3 -m http.server 8767 & python3 tests/perf_baseline.py
```
Then extend `tests/perf_baseline.py` to (a) load a full sample build from `tests/samples.json` before timing the Analysis tab, and (b) apply 4x CPU throttling. Record those numbers here, then start item 1.

## Skills Review (session ending 2026-12-01)
- ✅ impeccable-review: screenshots checked at 390/1024/1440 before PR #4.
- ⚠️ tdd-skill: the test scripts only lived in a temp workspace until this branch. Keep them in `tests/` from now on.
- ⚠️ monitoring: perf claims from Fable's review were carried forward unmeasured; the baseline above is the first real measurement.
