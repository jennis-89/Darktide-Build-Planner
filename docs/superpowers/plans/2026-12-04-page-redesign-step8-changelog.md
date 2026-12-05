# Step 8 change log: clear out the old styles, fix the leftovers, measure

Built by Opus on 4 Dec from `2026-12-04-page-redesign-step8-brief.md`, on branch `page-redesign` from `c9edcbe` (code as `e37eafd`).
Written as the work went; the last section says exactly where it stopped.

## Starting point (measured at `c9edcbe`)

| | |
|---|---|
| `assets/app.css` | 230,944 bytes, 2,965 lines, 2,461 style rules (plus 18 `@font-face`/`@keyframes`, 128 `@media`/`@supports` blocks), 335 `!important`, 48,645 bytes gzipped (`gzip -9`) |
| `assets/legal.css` | 5,150 bytes |
| `assets/fonts` | 21 files: 18 `.woff2` (516,260 bytes) and 3 licence texts |

## Part A: the safety net

- `tests/purge_states.py <outdir> [--coverage f.json] [--axe f.json] [--dev …] [--only regex]`: visits a fixed list of states at 390x844 (touch, 2x), 820x1180 (touch) and 1440x900 and saves a full-page screenshot of each as `<state>@<width>.png`. With `--coverage` it records the style rules that matched (CDP `CSS.startRuleUsageTracking` / `CSS.takeCoverageDelta`, per page, union over every state and width). With `--axe` it runs axe-core at every capture at 390 and 1440.
- Stable captures: `Date` runs from a fixed moment (4 Dec 2026 12:00 UTC, still ticking so timers work), `Math.random` is seeded, the time zone is UTC, Playwright's `animations="disabled"` finishes transitions and animations, the caret is hidden, lazy images are switched to eager and every image, the fonts and the "Working out the best changes" calculation are waited for.
- `tests/purge_diff.py A B [diffdir]`: per capture, the number of differing pixels (or a size change, or missing on one side), with a difference image (changed pixels in red over a dimmed copy). Exit 0 only when everything is identical.
- `tests/purge_rules.py find|apply`: the deletion tool used in part B (see there).
- States (each at every width unless marked 1440): home (fresh; New build heading; focus on a top-bar link, a card, a footer link; hover on a card and a top-bar link at 1440); the class page for all seven classes as loaded; Arbites sorted Top/New/Trending, a tag chosen, a search with no results, compare mode with two rows ticked, focus on a row, the search field and New build, hover on a row, New build and a vote button (1440); the Continue line and the restore line; logged in, with the account menu open; All builds, with Ogryn chosen, Ogryn with no results, focus on the class menu; loading rows on the class page and on My builds (the server never answers); the "community builds are off" state on the class page, All builds and a build; `?l=sarb0xyz` as loaded, Breakpoints open, Stats open, all three open, a Breakpoints row's damage breakdown, the more menu, the talent box on a picked and a locked talent, keyboard focus on a talent and on Copy link, hover on Copy & edit and a talent (1440), "Link copied"; `?l=sarb2xyz` as loaded, Synergies, all open, breakdown, more menu; a build of each other class as loaded and with all Numbers open; the Copy & edit question and the Undo snackbar after Copy and replace; the Test view (Conditions, Results, conditions changed to Cold with weak spot, "Which enemies count most" open, Best changes, a breakdown); compare (as loaded, Cold, every section open, focus on a menu, after Swap); the editor empty (`?resume=arbites`, fresh browser) on each tab, Analysis closed and open, focus on a field and a tab, the talent box after one tap on an available and on a locked talent, one talent picked, Larger tree (1440), the class banner, a term pop-up, Share when logged out, Change class; the editor filled by Copy & edit: Talents, Gear, both weapons' sliders open, the weapon, blessing and perk pickers, focus on a curio menu and the attack menu, a custom row under Other buffs, the buff cards, the talent box on a picked talent, Analysis closed, Stats, all open, a breakdown, the pinned bar after scrolling; the editor of the other six classes empty (Talents and Gear) and filled by Copy & edit (Gear); logged in as a player: the login toast, My builds with builds, Delete armed, hover on a row (1440), focus on a row button, Profile and focus on its name field, another author's page and hover on a row (1440), the account menu, Share when logged in and its error, Report a build and Report a player; My builds empty (a new player); logged out My builds and Profile, the login dialog and its error; moderation as Moderator (reports, a hide form open, hidden) and as Site owner (reports, form, hidden, players, log, account menu); a missing build; `roadmap.html`, `privacy.html`, `terms.html`, `404.html` as loaded and with focus on a top-bar link.
- Not in the list because the site has no such thing: a "Clear tree" confirm (Clear tree empties at once), a patch-notes dialog, separate Save / Rename / Delete dialogs (saving is inside Share; Delete is the armed button in My builds), a row menu in My builds, an available talent on a full shared build (every unpicked talent there is locked). The eighth class (Novitiate) has no class page or editor yet, only the "coming soon" card on home.
- **Proof that the net holds:** two runs of the untouched code, `/tmp/s8/base1` and `/tmp/s8/base2`: **478 captures each (156 at 390, 156 at 820, 166 at 1440), 478 identical, 0 differing pixels.** Getting there took three fixes to the capture: (1) a full-page screenshot on a touch device resizes the viewport for a moment, and the talent tree redraws for that size on `resize`, so the capture now blocks the page's `resize` listeners while the screenshot is taken (`window.__noResize`); (2) the home cards' art was sometimes captured before it was decoded, so every image is now `decode()`d and the settle step runs twice; (3) the "This copy is yours to edit" toast after Copy & edit was sometimes still on screen, so the capture waits for it to go. Note on the record: in the second run one capture (`login_dlg@tablet`, 10 pixels of the field's focus ring) differed once; three further runs of that state matched `base1` exactly, so it was re-taken. The test servers stopped part way through the second run (the two-hour limit); they were restarted and the missing captures re-taken.

## Part B: the clean-up

How a rule was proved unused (`tests/purge_rules.py find`): Chrome's coverage over all 478 states never saw it match, **and** every selector in its list needs a class, id or `data-` attribute that appears nowhere in `index.html`, the two app scripts, the data file, the four static pages or `functions/` (searched as whole words; a quoted or template stem such as `"gc-"` or `` `c-${x}` `` counts every name starting with it as present, and a stem such as `"-on"` every name ending with it; names inside `:not()` are not counted; a selector with `:is()`, `:where()` or `:has()` is always kept). One reading to flag for the reviewer: the brief says "no class name, id or attribute in its selector appears"; I read that per selector as "a name the selector needs is absent", because a selector such as `body.viewing .gcard` can never match when nothing makes a `.gcard`, even though `viewing` exists. Coverage agrees for every rule deleted. `apply` removes only the listed rules, any `@media` block left empty and lines left blank; it does not reformat anything, so the diff is deletions (one line, `@media (max-width:520px){…}`, lost its dead `.gc-bars` rule and kept the rest).

### Passes 1 and 2: dead components and other never-matched old rules (verified together: they rest on the same proof)
- 333 rules deleted, all above the `frame` marker; nothing in the redesign sections qualified. `app.css` 2,965 → 2,640 lines.
- Pass 1 (297 rules), by family: the game-style weapon card (`.gcard`/`.gstyle`, `.gc-top`, `.gc-tag`, `.gc-name`, `.gc-rar`, `.gc-img`, `.gc-swap`, `.gc-mid`, `.gc-body`, `.gc-bars`, `.gc-bar` and its range thumbs, `.gc-perks`, `.gc-bls`, `.gc-bl`, `.gc-warn`, `.gc-none`); the curio card (`.cur-card` and its `::before/::after`, `.cur-perk`, `.roll-fixed`); the old build header (`.viewbar`, `.vb-in`, `.vb-text`, `.vb-kicker`, `.vb-tags`, and `.vb-patch`/`.vb-verdict` where they stood alone); old compare (`.cmp-head`, `.cmp-pick`, `.cmp-ab`, `.cmp-cond`, `.cmp-sec`, `.cmp-tbl`, `.cmp-vd`, `.cmp-verdict`, `.cmp-trees`, `.cmp-key`, `.cmp-links`, `.cmp-patch`, `.cmp-warn`, `#cmpOut`); the old class page and list (`.cp-head`, `.cp-actions`, `.cp-act-note`, `.cp-restore`, `.cp-tools`, `.cp-cur`, `.cp-count`, `.cp-mode`, `.cp-row`, `.cp-rows`, `.cp-main`, `.cp-meta`, `.cp-tags`, `.cp-w`, `.cp-d`, `.cp-sub`, `.cp-cmp`, `.cp-cmpbar`, `.cp-empty`, `.cp-skel`, `.cp-more`); old moderation (`.md-tabs`, `.md-rows`, `.md-main`, `.md-sub`, `.md-why`, `.md-log`); old My builds, profile and player page (`.my-intro`, `.my-old`, `.my-note`, `.my-rows`, `.my-acts`, `.my-btn`, `.pf-sec`, `.pf-opts`, `.pf-opt`, `.pf-name`, `.pf-small`, `.pf-preview`, `.pf-ok`, `.pf-link`, `.pf-av`, `.pf-id`, `.up-head`, `.up-av`, `.up-text`, `.up-meta`); old dialogs (`.sh-tags`, `.sh-list`, `.sh-out-login`, `.sh-save`, `.sh-chk`, `.sh-sub`, `.sh-new`, `.sh-hint`, `.sh-err`, `.sh-out`, `.rep-what`, `.rep-why`); `.acct-menu`, `.am-grid`, `.miss-note`, `.term-pop`, `.site-foot` (its `.boot-load` part stays: those rules list `.boot-load` too).
- Result: `purge_states.py` into `/tmp/s8/p12`, `purge_diff.py base1 p12`: **478 captures, 478 identical, 0 differing pixels.**
- Pass 2 (36 rules): `.spare`, `.rk`, `.rk-top`, `.snap`, `.setbar .set-diff`/`.set-rank`, `.seg.seg-sm`, `.syn-head`, the roadmap-era `.dos-*` and `.visor` rules, every per-class `.ph-note` rule, and `.rm-link`.

### Pass 3: matched but overridden rules (tried, put back; nothing deleted)
- Method: `purge_states.py --probe` empties a rule through the CSSOM at every capture point and compares the computed value of every property it sets on every element (and `::before`/`::after`) its selectors match then; a "group" mode empties a whole set at once. The CSSOM and the file's rule order were checked to line up (2,128 rules each; 4 differ only in how Chrome writes `odd` / `>`).
- Probed: the 1,005 old rules (above the `frame` marker) that coverage saw match, at 390, 820, 1440 and also 360, 1000, 1180 (touch), 1920 and 2560. 264 showed no effect anywhere (the token block and `[hidden]` rules left out); the group probe of all 264 at once at 390, 820 and 1440 flagged none.
- **One capture round of the 264 deleted was not zero**: at 390 alone 65 captures differed (for example the class page header's New build button grew a few pixels; every build page, the Test view, the editor's Analysis tab). So the probe misses effects (most likely rules that act while the page is loading, when the script measures sizes, or duplicates whose effect only shows once both are gone), and a pass resting on it is not proof. As the reviewer asked, the group was put back whole and not retried. The list is `/tmp/s8/pass3.json` (not kept in the repo); `tests/purge_states.py --probe` stays for a later, smaller attempt.

### Passes 4 and 5 (`!important`, per-class rules): not attempted
- Both would rest on the same probe that pass 3 showed misses effects, and the time box for part B had run out (reviewer's call, 4 Dec). `!important` falls from 335 to the figure in the table below only through the rules deleted in passes 1-2. `body[data-cls=…]` rules: 144 selectors before, still setting more than the accent, face and art; see "Still open".

### Pass 6: tidy
- `--c-good:#6fb57f` moved into the tokens block at the top of `app.css` (its separate `:root{--c-good:…}` rule in the step 6 section is gone) and added to `legal.css`'s copy of the tokens with the same value.
- Removed three old variables that nothing reads (no rule, no script, no markup): `--brass`, `--blood`, `--ok`. Every other old variable (`--bg`, `--s1`…`--s3`, `--line`, `--line-soft`, `--ink`, `--ink-2`, `--muted`, `--faint`, `--gold`, `--won`, `--lost`, `--panel`, `--brass-soft`, `--f-display`, `--f-body`, `--f-mono`) is still read by surviving rules or by the scripts, so it stays.
- Dead markup and script (`#nodeSec` and its handlers, `.slotbar`, `#cpBackRow`): not removed; not reached in the time box. They are hidden and their rules stay because their names still exist.

## Part C: the named fixes (one commit)

New group `fin` in `tests/r7_redesign.py` (33 checks; it is in the default group list). Run against the starting code (a copy of the test pointed at a checkout of `2cd28fc` on port 8773) it fails 17 checks, one or more for each fix; on the finished code all 33 pass.

1. **Test view, one gold button.** `paintViewEnd()` in `app-community.js` now also sets `$("veTest").classList.toggle("pri",!TESTING)`: in the Test view the end-of-page "Back to the build" is a plain `.btn`; the header's `#copyEdit` stays gold. On the build page the end button is still the gold "Copy & edit" (unchanged). Before: two gold buttons in the Test view. After: one.
2. **Damage breakdown in a Breakpoints row** (editor, build page, Test view; compare draws no breakdown rows, the check says so). The "Melee / Ranged · weapon" line is text colour (`--c-text`), was old gold `#b08a4a`. The "this hit" card keeps its gold outline (`--c-gold`) but loses the gold bar down its left side (`box-shadow:none`); the armour line in every card (`.arm-sub`, "Flak · takes ×2 · this hit") is `--c-muted`, was old gold. All breakdown text measures at least 4.5:1, dimmed card included.
3. **Heading order.** The breakdown's line was an `h4` straight after the section's `h2`. It is a label for the block under it, so it is now `p.det-h`, pinned to the h4's old look (Barlow 600, 14 px, 21 px line, 0 0 6 px margins; measured equal before and after at 390 and 1440, colour aside, which is fix 2). A heading (`h3`) was tried first, but `#app h3{font-size:var(--fs2)!important}` and other old `h3` rules would have needed another `!important` to keep the look. axe on the build page with every Numbers row and a breakdown open: clean at 390 and 1440.
4. **The tree no longer moves when the first talent is picked** (editor, 701 px and wider). Measured cause: two things grow, not one: at 1440 the "Talents add …" line (`#tstDelta`) appears under the plain-words line (19.5 px plus an 8 px gap); at 820 the plain-words line also goes from one line to two. Fix (CSS only, `@media (min-width:701px)`, not on the build page): the plain-words line keeps room for two lines (`min-height:3em`) and, while `#tstDelta` is hidden, an empty grid row the height of one line holds its place (`.sum-inner:has(>.tst-delta[hidden])::after`). Tree top at 1440: 321.5 → 349 px before, 349 → 349 after; at 820: 445.5 → 492.5 before, 492.5 → 492.5 after. On a phone nothing is reserved (checked: `min-height` 0) and the pinned tiles still pin (`sumPin()` unchanged; `fin` and `ed_bar` check it). Visible cost: on a tablet or laptop the empty editor's pinned bar is one line (27.5 px) taller than before, the same height it has once a talent is picked.
5. **`#cpRestoreBtn`** is `btn sm` (was `chg`) in `index.html`.
6. **No dialog outgrows the screen.** Every `.sheet.dlg` has a height limit (the screen less 32 px and the safe areas) and scrolls inside itself; its `.dlg-act` row is `position:sticky` at the foot with the dialog's own background, so the buttons are on screen without scrolling the page or the dialog. At 390x664 logged in, Share: before, the buttons were below the dialog's visible part; after, all three are in view. Visible cost on every dialog: the button row has 10 px more space above it (its own padding), so short dialogs are about 10 px taller.
7. **`tests/respcheck.py`** measures `.sgm button`, not `.seg button`.

### Captures after part C (against `base1`)
One capture round of passes 1-2, pass 6 and part C together (`/tmp/s8/pc`): 478 captures, **163 differ, every one from a named fix**, and one more (`st_roadmap_focus@1440`, 1 pixel of a focus ring) that matched `base1` exactly when re-taken. By cause:
- **Fix 2 (breakdown colours)**, the states with a Breakpoints breakdown on screen: `b0_bp`, `b0_stats`, `b0_all`, `b0_breakdown`, `b2_all`, `b2_breakdown`, `bx_*_all` (six classes; the sample builds open a breakdown with the Breakpoints row), `edf_ana`, `edf_breakdown`, `tv_best`, `tv_breakdown`, `tv_results`, at the widths where a breakdown shows.
- **Fix 1 (one gold button)**: `tv`, `tv_changed`, `tv_prio` (the end button is plain); also in `tv_results`, `tv_best`, `tv_breakdown`.
- **Fix 4 (tree stays put)**, 820 and 1440 only: every editor state, empty or filled (`ede_*`, `edf_*`, `ed_<class>`, `ed_<class>_gear`, `edc_*_gear`, `share_in`, `share_in_err`, `copy_undo`): the pinned bar keeps one more line's room, so the page below moves down 27.5 px (47 px at 820 where the plain-words line was one line). Phone editor states are unchanged.
- **Fix 5**: `cls_restore` at every width (Bring it back is a small shared button).
- **Fix 6 (dialogs)**: `login_dlg`, `report`, `report_up`, `copy_ask`, `ede_share_out`, `share_in`, `share_in_err` (the action row's own padding, sticky at the foot).
- Fix 3 changes nothing visible (checked by measurement, above); fix 7 is a test file.
- Not differing: every home, class-page, list, account, moderation, compare and static-page capture.

## Part D: fonts
- Loaded per page (`fonts_used.py` on 8771): home: Barlow 400/500/600/700 and the eight class faces (Alfa Slab One, Big Shoulders Stencil, Capo Ecclesia, Cinzel 700, Cormorant, Grenze Gotisch, Rubik Wet Paint, Sedgwick Ave); each class page: Barlow 400/500/600 (700 on some) plus that class's face; All builds, a build, the editor: Barlow only. (The static pages carry their own faces in `legal.css`; `fonts_used.py` waits for the app and timed out on them.)
- Deleted: `CaslonAntique.woff2`, `CaslonAntique-Bold.woff2`, `sharetechmono.woff2` (84,420 bytes): no `@font-face` in either stylesheet points at them, so no page could load them. 21 → 18 files in `assets/fonts`.
- Kept, though no page in the list loaded them: the `@font-face` rules for Barlow 400 italic and Cinzel 500 and 600. A state outside the list could still use them (an `<em>` would otherwise get a synthesised slant), and there was no time for the capture round that would prove otherwise.
- Preloads: `index.html` preloads Barlow 400 and 600, both used on the home page's first screen. The console on `/`, a class page, a build and the roadmap at 390 and 1440 shows no "preloaded but not used" warning (only the sample mode's expected 404s for `/api`).

## Part E: measurements (same machine, same hour, 4 Dec evening)
"Before" is `2cd28fc` checked out at `/tmp/s8/before` and served gzipped on port 8773; "after" is the finished branch on 8771.

| | Before | After |
|---|---|---|
| `app.css` bytes | 230,944 | 208,133 |
| `app.css` lines | 2,965 | 2,651 |
| style rules (plus 18 `@font-face`/`@keyframes`) | 2,461 | 2,134 (333 deleted, 6 added for the fixes) |
| `!important` | 335 | 313 |
| `app.css` gzipped (`gzip -9 -c | wc -c`) | 48,645 | 44,440 |
| `legal.css` bytes | 5,150 | 5,167 (`--c-good` added) |
| font files (`.woff2`) | 18, 516,260 bytes (21 files with licences) | 15, 418,340 bytes (18 files) |

Lighthouse (`measure.py`), **two runs each** (the reviewer allowed two in place of three), values shown run 1 / run 2:

| Page | Before: score, first paint, largest paint, blocking, shift | After |
|---|---|---|
| Home, phone | 97/96, 1.05/1.06 s, 1.73/1.74 s, 174/205 ms, 0.003 | 98/97, 1.05/1.05 s, 1.73/1.73 s, 162/196 ms, 0.003 |
| Class page, phone | 80/83, 1.05 s, 4.17/4.12 s, 260/182 ms, 0.078 | 81/83, 1.05 s, 4.18/4.11 s, 233/160 ms, 0.079/0.078 |
| Build, phone | 66/73, 1.06/1.05 s, 4.51/4.34 s, 762/471 ms, 0.018/0 | 76/66, 1.05/1.06 s, 4.21/5.53 s, 406/498 ms, 0 |
| Home, desktop | 100/100 | 100/100 |
| Class page, desktop | 99/99 | 99/99 |
| Build, desktop | 99/99 | 98/98 |

Accessibility score 100 on all twelve, before and after. The phone build page is below the 78 to hold in **both** columns on this machine tonight (it swings by about 10 points between runs: blocking time is the build data parsing); this step does not move it. Home 91 and class 76 are held.

- Layout shift on a slow phone (`cls.py phone`, after only: the script is fixed to port 8771): build 0.031, class page 0.074.
- Safari's engine (`wk_cap.py`, 12 captures, home, class, build, compare, editor, roadmap at 1440 and 450): no sideways scroll in any, nothing overlapping, fonts loaded (looked at every picture).
- Suites, after: `r7_redesign.py` all groups including `fin`: **1,057 pass, 0 failed**; `r6_fixes.py` (alone) 55 pass, 0 failed; `r5_picker.py` (alone) 14, ALL PASSED; `r3test.py` 70, ALL PASSED; `r5_name.py` 24, ALL PASSED; `r1view_r2.py` last line `errors: []`; `respcheck.py` no overflow at any of nine sizes; `node tests/test_phaseb.mjs` all passed. (The suites were not re-run on the starting code; the step 6 reviewer's figures for it are 1,024 / 55 / 14 / 70 / 24 / `errors: []`.)
- axe on every state in the list at 390 and 1440 (`purge_states.py --axe`, 322 captures): after one fix (below) the only finding left is **`region` (moderate) on `#nodeTip`**, the talent box, in the 19 states where it is open: it sits after the footer, outside every landmark. It is the same in the starting code (the markup did not change) and moving it is a markup change outside this step's named fixes, so it is listed for the reviewer, not fixed. The first axe run also found `color-contrast` (serious) on the dimmed card in three classes' breakdowns (`.arm.dim` small numbers and the meta line, 4.3:1); that was part of fix 2's 4.5:1 rule, so those lines now use `--c-muted` too, and axe on the breakdown states is clean of it.

## Found and not fixed (not named in the brief)
- `#nodeTip` outside a landmark (axe `region`, moderate), above.
- The class `.arm` is shared by the breakdown's armour cards and the "armed" Delete button (`.btn.arm`); the old `.arm{border;background}` rule reaches the button. It looks right today because later rules win; worth a rename when the old rules go.
- `tests/purge_states.py` used to treat every width but 1440 as touch; fixed in the script (it matters only for the probe's extra widths).

## Current status (where this step stopped)
- Done and pushed: part A (net, proven at zero), passes 1-2 (333 rules, zero diff), pass 6, all seven named fixes with the `fin` group, part D (three font files), part E measurements, this log.
- Not done: pass 3 (tried, failed its capture round, put back), passes 4 and 5 (not attempted), the dead markup and script (`#nodeSec`, `.slotbar`, `#cpBackRow`), removing the unused `@font-face` rules for Barlow italic and Cinzel 500/600. `!important` is 313, far from the target of under 30; the old region above the `frame` marker is still about 1,700 lines, mostly rules that match and are overridden.
- For Jordan: the roadmap's four phone headings are still in Cinzel 700 (his call); the empty editor's pinned bar on a tablet or laptop is one line taller so the tree does not jump (fix 4); every dialog's button row now sits at its foot with a little more space above it (fix 6).

## Reviewer's notes (4 Dec, after the build)
- Re-ran every suite on the finished code: `r7_redesign.py` all groups 1,057 pass (1,059 with the two checks added below), `r6_fixes.py` 55, `r5_picker.py` 14, `r3test.py` 70, `r5_name.py` 24, `r1view_r2.py` `errors: []`, `respcheck.py` no overflow at nine sizes, `test_phaseb.mjs` pass.
- Read every changed line. Passes 1-2 are deletions only (one `@media` line rewritten because a rule inside it went). Spot-checked fifteen of the removed class names against the pages and scripts: none appear. The three removed colour variables (`--brass`, `--blood`, `--ok`) are read nowhere; `roadmap.html` has its own `--blood` and does not load `app.css`.
- Looked at before and after pictures of the empty editor at 1440 and 820, the editor with one talent picked, the Share dialog on a phone, the copy question, the damage breakdown and the end of the Test view.
- **Changed in review:**
  - Dialogs: the sticky button row no longer adds 10 px above the buttons (`margin:-4px 0 -22px`). Measured before the step and now, on the login, Report and Share dialogs at 390 and 1440: the same height, 20 px above the buttons, 23 px below. The Share dialog still fits a 390x664 screen.
  - The talent box `#nodeTip` moved from after the footer to the end of `<main>`. The accessibility checker's `region` note on the 19 talent-box states is gone (checked at 390 and 1440); the 15 talent-box captures are identical to the earlier round, pixel for pixel.
  - Two checks added to the `fin` group for the above (35 checks in the group).
- **Judged acceptable:** the empty editor's pinned bar is one line taller on tablet and laptop so the tree does not jump (fix 4).
- **Not achieved, and why it matters:** the clean-up removed 333 rules (10% of the file). The deeper consolidation the plan hoped for did not happen: `!important` is 313 (target under 30) and about 1,700 older lines remain that still match elements and are then overridden. Removing those safely cannot be proven rule by rule (the one attempt changed 65 phone captures); it needs each component's styles rewritten in one place and compared with the screenshot net, component by component. That is a job of its own, or it falls away if the site is rebuilt in components.
- The screenshot net (`tests/purge_states.py`, `tests/purge_diff.py`) is the lasting gain: any later style change can be proven to move nothing it should not. A full round is 478 captures and about 27 minutes.

## The review round (4 to 5 Dec): eight separate reviewers and Impeccable

Nine independent reviewers (none built the work) used the redesign in a headless browser against a copy of the live site, each as one kind of visitor. Their reports and screenshots were in the session workspace (`/tmp/s8/review/`) and are not kept; this section is the record. They reviewed commit `ed8515e`, before the fixes listed below.

### Scores (1 to 10)

| Criterion | Casual | PC gamer | Theory | Developer | Link-clicker | Author | Returning | Accessibility | **Redesign** | Live (round three) |
|---|---|---|---|---|---|---|---|---|---|---|
| First useful answer | 7 | 7 | 7 | 8 | 7 | 8 | 7 | 7 | **7.3** | 7.9 |
| Clarity | 5 | 6 | 5 | 7 | 7 | 7 | 6 | 7 | **6.3** | 7.0 |
| Numbers, patch and sources | 7 | 8 | 6 | 7 | 7 | 8 | 6 | 8 | **7.1** | 7.4 |
| Making and sharing | 7 | 8 | 6 | 7 | 7 | 6 | 7 | 6 | **6.8** | 6.9 |
| Phone and tablet | 6 | 7 | 6 | 7 | 6 | 6 | 7 | 7 | **6.5** | 6.4 |
| Speed | 8 | 8 | 7 | 8 | 6 | 9 | 7 | 7 | **7.5** | 7.0 |
| Freshness and trust | 7 | 8 | 7 | 7 | 7 | 7 | 6 | 7 | **7.0** | 8.0 |
| Look and identity | 7 | 6 | 7 | 7 | 6 | 8 | 8 | 7 | **7.0** | 8.0 |
| **All** | 6.8 | 7.3 | 6.4 | 7.3 | 6.6 | 7.4 | 6.8 | 7.0 | **6.9** | 7.3 |

The "Live" column is round three's reviewers on the live site (3 Dec), not these reviewers, so a half-point gap is within noise. The honest reading: **the redesign did not raise the scores.** It is level on making and sharing and on phones, a little quicker, and lower on first useful answer, clarity, trust and look. No reviewer found a blocker (no P0).

**Impeccable:** audit **13/20** (accessibility 3, performance 3, theming 2, responsive 3, implementation 2), up one from the live site's 12 (performance 2 → 3). Usability heuristics **28/40**, unchanged. **Go live: yes; no P0 or P1.** Its verdict: home and roadmap feel made for this game; the working pages read as a generic dark dashboard.

### What the reviewers agree the redesign lost against the live site
1. **The first screen of a shared build says less.** The number tiles (1.9 / 2.2, 5.6 / 4.0, effective health 492), the "Game data: patch 1.13.4" line and "Counted as active" moved from under the title to the Numbers section below the tree (about 1,575 px down at 1440). The one-sentence result is still at the top. (PC gamer P1; link-clicker, returning player.) This is the approved reading order (header, weapons, curios, talents, numbers).
2. **Class identity on the working pages.** The class art and class lettering are gone from the build page, editor and compare; reviewers call those pages plain. (Casual, PC gamer, link-clicker, Impeccable.) This is the approved "one quiet system" direction.
3. **The phone tree on a shared build is wider than the screen** (474 px in a 356 px box) so its edges are cut off until you swipe; the live one fits but with 22 px talents. (Four reviewers.) A swipe hint is added below; fitting it to the width is Jordan's call.
4. **The by-name talent list is not shown** (Jordan removed it on 4 Dec; screen readers still get it). The casual reviewer wanted it to copy a build into the game.
5. Compare, Report and More builds are one tap further, inside the "…" menu; the build page has no Larger tree button.

### Faults found and fixed after the round (tested; the reviewers did not re-score these)
| Fault | Who | Fix |
|---|---|---|
| Copy & edit, Back, then Forward landed on the home page, not the editor | Developer (P1) | The editor writes its class into its history step (`showTab`); `popstate` reopens the editor for a step that carries one |
| Ticking Weakspot hit or Critical hit on a build changed the headline while it still said "Max buffs" | Theorycrafter (P1) | `hitText()`: the headline, the Numbers line and the saved result line now add "weakspot hits", "critical hits" or "weakspot critical hits" |
| An older build's warning told you to press "Test this build", which no longer exists | Returning player (P1) | It now says "Press Change conditions under Numbers to see the best changes on current data." |
| On a phone the "Saved and listed… Link copied" line was hidden under the Share box's pinned buttons (caused by this step's fix 6) | Author (P1) | The Share box scrolls its result line into view when it appears |
| The "…" menu on a build showed almost no keyboard focus, and stayed open when Tab left it | Accessibility (P1) | Gold focus ring as on the account menu; tabbing out closes it |
| Keyboard focus could sit under the editor's pinned bars (15 of 40 Shift+Tab presses on the Gear tab; WCAG 2.4.11) | Accessibility (P1) | When a control takes keyboard focus behind the pinned bars the page moves it clear; 0 of 31 after |
| Phone tree cut off with nothing to say it scrolls | Casual (P1), three others | "swipe sideways to see the whole tree" shows beside the Talents heading only when the tree is wider than its box |
| 41 pieces of text under 12 px on the build page (11 px "was" figures, 11.7 px notes) | Impeccable, developer | 12 px minimum in the breakpoints tables and Survivability |
| Compare's Swap button used a "⇄" character as an icon | Impeccable | Words only |

Checks for each are in the `fin` group of `tests/r7_redesign.py`.

### Found and not fixed (each needs a decision or is a job of its own)
- **A published copy drops its credit.** The editor shows "Copy of … by …", but once the copy is published the page names only the new author (author reviewer, P1). By design in step 3 the credit never reaches a link or the server. Showing "Based on … by …" on published copies needs a new saved field and a server change.
- **Conditions changed in the Test view stay changed** after "Back to the build" (attack choice, unticked talents), so the author's page can show different numbers until reload. The live site does the same (theorycrafter).
- **Numbers that cannot be traced** (theorycrafter, same on live): the weakspot and crit multipliers are not shown as a step (the page's formula says they add; the figures give ×1.6, ×1.6 and ×2.0 together); ranged figures state no range; blessing tier is stored but never shown or editable; perks always count at the top tier; enemy health has no source.
- **Jargon** (casual, PC gamer; same on live): Breakpoints, Cold / Flowing / Max, Rending, "3 half built", raw text such as `powermaul_shield_light_smiter` and "Combos S + V + S + S" in the Gear tab.
- **Pickers have no search** (about 39 weapons, 8 visible at a time; PC gamer, Impeccable).
- **Wide screens:** the column is 1,232 px, so a 2560 screen is mostly margin and the editor's side panel is mostly empty (PC gamer).
- **Keyboard on the tree** (accessibility, same on live): tab order jumps around the tree, no arrow keys, 48 key presses for five talents; breakpoint rows open with Enter but announce no role or state; selected tabs and pressed buttons vanish in forced colours; the talent box closes when the mouse moves onto it.
- **Impeccable's pattern list:** the strip of class art down the left of each page header reads to it as a coloured side bar; small capital labels sit above names (MELEE, BLESSINGS, KEYSTONE); the roadmap numbers its phases 01 to 05. These are parts of the approved design, left for Jordan.
- **Under the surface** (developer, Impeccable): 313 `!important`, 506 colour values outside the tokens block, two sets of colour variables side by side. See the reviewer's notes above: this needs a component-by-component rewrite, not more deleting.
- Back loses the scroll position on lists; sort and filter on All builds are not kept in the address; the roadmap still lists "Patch tag on every build" as not done; there is no "what changed" page; a description typed in the Share box is lost if it is closed before saving; changing a weapon empties its blessings without saying so.

### Checks after the review-round fixes (commit `c8a52da`, on the private listing as version `1796400877-f4c8`)
- Suites: `r7_redesign.py` 1,078 pass (1,024 in the seven older groups, 54 in `fin`), `r6_fixes.py` 55, `r5_picker.py` 14, `r3test.py` 70, `r5_name.py` 24, `r1view_r2.py` `errors: []`, `respcheck.py` no overflow at nine sizes, `test_phaseb.mjs` pass.
- Accessibility checker on every state in the capture list at 390 and 1440 (322 states): **no findings**.
- A full capture round (478) against the round before these fixes: 115 captures differ, all from the fixes above: the swipe hint on phone build pages; 12 px text wherever a Numbers row, the Analysis tab or the Test view shows a table; the reworded note on the older sample build (one line longer, which also moves the page under the copy question); the Swap label on compare. One roadmap capture differs by the known single pixel of a focus ring.
- Not re-run after these fixes: Lighthouse, the Safari engine captures, layout shift on a slow phone (none of the fixes touch loading).

## Jordan's comment, 5 Dec: curio Perks rows
- On a tablet or desktop the three curios sit side by side. A curio with a fixed blessing (+3 Stamina, +1 Wound) or none has no value slider, so its Perks row sat one line higher than its neighbours'.
- Fix: `drawCurios()` writes an empty slider row (`div.roll.roll-hold`, hidden from sight and from screen readers) where there is no slider; `#curSlots .roll{min-height:24px}`. The Perks rows now share one line whatever each blessing is, and choosing a blessing moves nothing. At 900 px and under, where the curios stack, the empty row is not kept.
- Four checks in the `fin` group (58 checks in the group).

## Jordan's comment, 5 Dec: Breakpoints table and the breakdown's talents chip
- **Table** (editor, build page, Test view): a hits cell is the hits to kill and the time only. The down arrow and the without-talents count (`span.was`) are gone from the cells; green still marks a cell where talents take a hit off, and the note under the table now says to open the row for the count without them and which talent does it.
- **Breakdown card** (opens when a row is pressed): reads "Hits to kill 4 · Without talents 5" in place of "Hits to kill 5 → 4". The green "talents −1" chip is now a button (`button.tag.up.bp-why`); hovering, focusing or tapping it shows which talents the breakpoint rests on, in a note the width of the card.
- **How the talents are found** (`bpWhy(en, head, n1)` in `app-main.js`): each picked talent with a damage effect is taken out in turn and the hits counted again for that enemy and hit location. One talent whose removal costs the hit: "X gets you this. Without it: N hits." Several: "Each of these is needed: …". None alone (the build has damage to spare): "No single talent decides it. Together these add the damage: …". On the sample build's 26 rows that is 69 chips in about half a second: 7, 26 and 36 of each kind.
- `tests/r7_editor_numbers.json` re-recorded for the table text: proven first that the cells equal the old text with only the arrow figures removed, then that the open breakdown differs only in the "Hits to kill" wording. Tiles, result line, Survivability and effective health are untouched.
- Nine checks in the `fin` group (67 in the group). `look()` treats `.bp-why` like the other inline word buttons (`.term`): 24 px with a mouse, larger on touch.
- Not re-run for this change: the full capture round (the change is confined to the Breakpoints table and its breakdown).
