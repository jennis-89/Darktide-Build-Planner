# Step 6 brief: the editor, the Test view, and a class filter on All builds

You are building step 6 of the Darktide Build Planner page redesign. Steps 1 to 5 and 7 are done. The reviewer will run every test, look at every screen on phone, tablet and desktop, and read your changes before anything is published. Jordan (the owner) reads on a phone and wants plain words.

Work in `/home/claude/darktide-build-planner` on branch `page-redesign`. Read these first, in this order:

1. `docs/superpowers/plans/2026-12-04-page-redesign-progress.md`: the handover note. Section 6 lists what this step needs and Jordan's decisions.
2. `docs/superpowers/plans/2026-12-04-page-redesign-step7-brief.md`: **its sections "What the site is", "How to build it", "Running things" and "Rules that are not negotiable" apply to you unchanged.** Follow them as if they were written here.
3. `docs/superpowers/plans/2026-12-04-page-redesign-step7-changelog.md`: the last section, "What steps 6 and 8 need from this work", and skim one group to see the standard your own change log must meet.
4. `docs/superpowers/specs/2026-12-04-page-redesign-design.md`: the "Editor" section and the colour and type rules.
5. The end of `assets/app.css` from `/* ==== frame ==== */` onward: the redesign's styles so far. `/* ==== build page ==== */` matters most, because the editor is "the build page with editing turned on".

Lessons from step 7: run `tests/r5_picker.py` and `tests/r6_fixes.py` on their own, not alongside other suites (they fail under load). Run each new test against the old code and see it fail before you build.

## What the editor is today

The editor is `#app` when the page is not showing someone else's build (`body` without `viewing`). Open it with `/?resume=arbites` on a fresh browser, or open `/?l=sarb0xyz` and press Copy & edit to get one with talents, weapons and curios filled in. Its parts:

- **Editor bar** `#topbar` > `#clsLine`: class name button, Change class, Share build, difficulty, Cold / Flowing / Max, the "Copy of …" line `#edCopyOf`.
- **Pinned bar** `#sumbar`: a summary line, three number tiles (Specialists, Elites, Effective health) and the tabs Talents, Gear, Analysis. On phones only the tiles and tabs pin (`sumPin()`).
- **Talents tab** `#panel-talents`: the tree `#treeSvg` in `.tree-box`, its head (points, Clear tree, Fit tree / Larger tree), and the side panel `#nodeSec` ("Selected node"), which on a phone is a sheet at the bottom of the screen.
- **Gear tab** `#panel-gear` and `#panel-curios`: two weapon cards in `#gCards` drawn by `gCard(sl)` (an orange game-style card with stat sliders, blessings and perks), the weapon picker, the attack choice, the cards of buffs that change damage (`.tcard`), "Best changes" lists (`drawRank()`), and three curios with menus (`drawCurios()`).
- **Analysis tab** `#panel-results`: Breakpoints (`#accBp`, table `.bp`), Survivability (`#accStats`, `#statOut`, `#ehpOut`), Synergies (`#accSyn`).
- **Test view**: on someone else's build, "Change conditions" (`#numChange`) adds `body.testing`: the conditions panel `#condSec`, the pinned tiles, "Vs the author's setup", Best changes. The build itself stays read-only there.

## Scope

Convert all of the above to the redesign, in these groups, in this order. **Commit and push after each group.**

### 1. Editor bar, pinned bar and tabs
- Buttons become `.btn` / `.btn.sm`; **Share build is the one gold button** (`.btn.pri`) in the editor. Difficulty is a `.fld` select; Cold / Flowing / Max is a `.sgm`. The class name stays a button that shows the class banner.
- Tiles and tabs from tokens. The selected tab is marked the way the top bar marks the current link (text colour plus a gold line), not a filled gold block.
- Keep `sumPin()`'s behaviour and the 85 px two-row top bar on phones. Nothing may jump when the bar pins.

### 2. Gear tab
- **Weapons (Jordan decided: follow the plan).** The orange game-style card goes. The editor uses the same row as a shared build: extend `wRow(sl)` to `wRow(sl, edit)`. When editing:
  - the weapon name and a **Change weapon** button open the existing picker;
  - the stats show as figures, as on the build page, with an **Edit stats** button that opens the sliders in place under the row (closed by default; stays open while you use it; each slider keeps its label, value and limits; Damage stays first);
  - blessings and perks are edited in the row with the controls they have today, restyled (`.fld`, `.btn.sm`, `.dlg-tag` for toggles where it fits);
  - which weapon the numbers are for (melee or ranged "editing") stays as clear as it is now.
- The weapon picker, the attack choice, the buff cards and the Best changes lists take the tokens, `.btn`, `.sgm`, `.fld`. No box inside a box.
- **Curios:** same three menus and the same words, as `.fld` selects in `.crow`-style lines.
- Fix the known fault: on greyed-out "does not apply" buff cards the small tags are 2.25:1 (`.cs-tag` on a dimmed `.tcard`). Text must reach 4.5:1 while the card still reads as not applying.

### 3. Talents tab
- The "Selected node" panel and the phone sheet go. The talent's information shows in the box beside the talent, `#nodeTip` (see `showTip`, `hideTip`, `wireTips` from step 2), in editing as well as viewing.
- **Jordan decided how picking works, and it must not change:** with a mouse, hover shows the box and a click picks or removes. **On touch, the first tap shows the box and a second tap on the same talent picks or removes it.** The box carries the same state line as today ("Available · tap to pick", "Picked · tap to remove", why it is locked, and so on). No Pick button.
- Keyboard: focus shows the box; Enter or Space picks or removes; Escape hides the box and keeps focus on the talent.
- Anything else the side panel showed (for example choices inside a talent, or a talent's modifiers) must still be reachable. If something does not fit in the box, say so in the change log and keep that part where it is rather than dropping it.
- Keep Clear tree, Fit tree and Larger tree working (Jordan's rule: the larger tree is the full page width, up to twice the fitted size). Talents stay at least 44 px on touch where they are picked.
- The by-name talent list stays off the screen (`#talList.sr-only`).

### 4. Analysis tab and the Test view
- Breakpoints, Survivability and Synergies look like they do on the build page. Restyle the Breakpoints table `.bp` once so it is right in all three places it appears: the editor, the build page and Build compare. Its gold group headings become text-colour headings.
- **Add one token for "better":** `--c-good`, a green that reaches 4.5:1 on `--c-bg` and `--c-surface`. Use it for fewer-hits and "better" values in `.bp` and in compare's `.cx-tbl td.win` (replacing `var(--won)` there). Keep the sentence that names the colour true.
- Jordan removed six explanatory lines from Survivability on 4 Dec. Do not bring them back (the `build` test group checks this).
- The Test view: `#condSec` and everything `body.testing` shows, from tokens. The build stays read-only.

### 5. Class filter on All builds (`/?builds`)
- Jordan asked for this on 4 Dec: an **All classes** drop-down (`select.fld`, id `cpCls`) in the filter line, before the tag drop-down, shown only on All builds. Choosing a class lists only that class's builds; the page stays All builds (same address, same heading), and rows keep naming their class.
- The list endpoint already takes `c` (`functions/api/builds/index.js` and the sample server). Send it; do not change the server.
- "Clear filters" resets it. Changing class resets the page of results. The empty state names the class ("No Ogryn builds match.").
- No patch filter. The "Hide builds not saved or re-checked since patch 1.13.0" box stays exactly as it is.

**Not in scope, do not touch:** the home page, class page, the shared build page's own layout, My builds, profile, moderation, dialogs, the static pages, `functions/`, deleting old CSS rules (step 8), the Novitiate class, any number the engine produces.

## What must still work

- Every check in `tests/r6_fixes.py` (groups `editor`, `best`, `view`, `nav`), `tests/r5_picker.py`, `tests/r5_name.py`, `tests/r3test.py`, `tests/r1view_r2.py`, and all of `tests/r7_redesign.py`. Where a test finds something by a class you rename, change the selector and keep the assertion.
- The numbers. The tiles, Breakpoints and Survivability must show the same figures before and after for the same build. Prove it: record them for `/?l=sarb0xyz` copied into the editor before you start and compare after each group.
- Saving and sharing a build, Copy & edit's "Copy of …" line, Undo after New build, the weapon picker's search, the patch tags, the term pop-ups.
- A new dialog or sheet that focuses its own field must follow `trapDialog()`'s `LAST_OUT` rule.

## Tests

Add a group `editor` to `tests/r7_redesign.py` (with sub-groups you can run alone, as `rest` has). At phone 390×844 touch, tablet 820×1180 touch and laptop 1440×900, for the editor's three tabs and for the Test view, reuse `look()`: Barlow everywhere, control heights (32, 40 or 44 px with a mouse; 44 px or more on touch), no sideways scroll, nothing cut off, lined up with the brand at 1440. Then the behaviour:

- one `.btn.pri` in the editor (Share build);
- weapons are `.wrow` rows; Change weapon opens the picker and picking a weapon changes the row and the tiles; Edit stats opens sliders and moving one changes the figure and the tiles; blessings and perks can be changed;
- curios can be changed and the tiles follow;
- **touch:** first tap on a talent shows the box and does not change the points; second tap on the same talent picks it; a tap on a different talent moves the box and does not pick; **mouse:** one click picks; **keyboard:** Enter picks, Escape hides the box;
- no "Selected node" panel or sheet is shown;
- the numbers for the copied sample build equal the ones recorded before the change;
- All builds: `#cpCls` lists every class, choosing one shows only that class, Clear filters resets it, and it is not shown on a class page;
- contrast of the dimmed buff-card tags is at least 4.5:1;
- no script errors.

Accessibility: axe clean on the editor's three tabs (empty build and the copied sample build), the open weapon picker, open sliders, the Test view and All builds, at phone and laptop sizes.

Look at your work at 390, 820 and 1440 and fix what a careful designer would not ship. The editor is where people spend their time: it should read as the build page with controls, not as a different site.

## The change log

Keep `docs/superpowers/plans/2026-12-04-page-redesign-step6-changelog.md` to the standard of step 7's: for each group what changed (markup old → new, class names added, ids kept, JS functions touched), behaviour changes with reasons, the calls you made and what each costs to reverse, tests added with the pass counts of every suite at the commit, known issues, the commit hash. End with **Current status** and **What step 8 needs from this work** (old rules now unused, pages and states the purge must be checked against).

## When you finish

Reply with: the commits, every suite's result as last run, the axe results, the before and after numbers, the calls you made, and anything you are unsure about or did not finish. Report only what you ran and saw. If you stop early, say exactly where.
