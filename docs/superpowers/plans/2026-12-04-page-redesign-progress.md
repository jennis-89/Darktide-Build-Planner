# Page redesign: handover note (branch `page-redesign`)

Read this with `claude/build-planner-handover.md` (the live site, working method, decisions) and `claude/page-redesign-design.md` (the design Jordan approved on 4 Dec). In the repo the same material is under `docs/superpowers/`: `specs/2026-12-04-page-redesign-design.md`, `plans/2026-12-04-page-redesign.md`, `plans/2026-12-04-page-redesign-progress.md`, `plans/2026-12-04-page-redesign-step7-brief.md`, the three change logs (`…-step7-changelog.md`, `…-step6-changelog.md`, `…-step8-changelog.md`) and the briefs for steps 6 and 8.

**Nothing on this branch is live.** Live is `main` = `26b10ee`.

## 1. Current status

| Step | State | Where |
|---|---|---|
| 1 Tokens, frame, top bar | Done | `6956198` |
| 2 Build page | Done | `6928c84` |
| 3 Copy & edit | Done | `db3373b` |
| 4 Class page and the all-classes Builds list | Done | `d19b667`, `5879d0b` |
| 5 Home | Done | `d3c3bfd` |
| Jordan's review comments of 4 Dec, and two faults found after | Done | `c666719`, `f2e7649`, `e68c97e`, `999c4f9` |
| 7 My builds, profile, public profile, compare, moderation, dialogs, small parts, footer, static pages | **Done, built by Opus, reviewed** | `161c950` … `53077af`, review fix `3a4b270` |
| 6 Editor, Test view, class filter on All builds | **Done, built by Opus, reviewed** | `c814a3f` … `62ffb19`, review fix `e37eafd` |
| 8 Clean-up of old rules, named fixes, full checks, eight reviewers, Impeccable | **Done, built by Opus, reviewed; review-round fixes in** | `349b5bf` … `36d7ceb`, review fixes `ed8515e`, `c8a52da` |

- **Private listing:** artifact `3b66ce29-c09d-4ba7-8294-3d8b7df67df1`, version `1796404323-ca92` = commit `d41078b` (the review-round code `c8a52da` plus Jordan's two comments of 5 Dec: curio rows and the Breakpoints table; see the end of the step 8 change log). Publish with `base_version` set to that. Since step 7 the listing also carries `assets/legal.css`, `roadmap.html`, `privacy.html`, `terms.html`, `404.html`.
- **Branch:** `page-redesign` on `jennis-89/Darktide-Build-Planner`, pushed. `main` is untouched.
- **All eight steps are built.** What is left is Jordan's: his review, the decisions below, and the word to release.
- **Waiting on Jordan:**
  1. His review of step 6 (editor, Test view, class filter) and step 8's visible changes on the private listing.
  2. **The review round's main finding: the redesign did not raise the reviewers' scores** (6.9 against 7.3 for the live site in round three; Impeccable 13/20 against 12, heuristics 28/40 unchanged). No blocker was found and Impeccable says go live. What reviewers say was lost: the number tiles and data-patch line at the top of a shared build (now below the tree), class art and lettering on the working pages, a phone tree that fits the screen, the visible talent list (his own removal), and one-tap Compare and Report. Each is a choice in the approved design; he decides which, if any, to bring back before release. Details: `claude/page-redesign-step8-changelog.md`, "The review round".
  3. Whether a published copy should say "Based on … by …" (needs a new saved field and a server change).
  4. Whether the roadmap's phone headings stay in the poster's lettering (kept for now).
  5. Whether to do the deeper stylesheet consolidation as its own job, or let it fall away with the component rebuild (see section 6).
- **Still the old look:** nothing.

## 2. How the work is being done

- Jordan asked on 4 Dec for **Opus to build each remaining step and for me (the session model) to review it thoroughly** before it reaches the private listing, to save usage. Order: step 7, then 6, then 8.
- Each step gets a brief in `docs/superpowers/plans/` that a builder who has not seen the code can follow. The builder writes a change log as it goes and saves to the branch after each page group.
- The review of each step: every test suite, the step's new checks, phone, tablet and desktop screenshots of each changed page, a line-by-line read of the changes, the accessibility checker on every changed page, then publish to the private listing. Small faults are fixed by the reviewer; larger ones go back to the builder.
- Jordan reviews on his phone through comments on the private listing. He may ask for comments to be **held** until he says go: reply in the thread that it is noted, change nothing, then action the batch on his word and reply "done" in each thread. Leave threads for him to resolve.
- Background test servers stop whenever the workspace restarts (it did several times on 4 Dec). Check with `curl` and restart before testing.

## 3. Change log, steps 1 to 5 and Jordan's review

Sizes before step 7: 15 files changed against `main`, about 1,250 lines added and 180 removed. Step 7 added about 980 lines and removed 210 across 12 files. `tests/r7_redesign.py` is new.

### Step 1: tokens, page frame, top bar (`6956198`)
- **Tokens** at the top of `assets/app.css`: `--c-bg #0e1116`, `--c-surface #141920`, `--c-raise #1a2029`, `--c-line #232b35`, `--c-text #e7eaf0`, `--c-muted #a3adbb`, `--c-faint #8792a2`, `--c-gold #dcb56a`, `--c-gold-ink #17130a`, `--c-red #ff6f61`, `--c-amber #e0a94a`, `--c-accent` (set per class on `body[data-cls=…]`), `--f` Barlow, `--t1..--t4` 13/15/18/24 px, `--k1..--k3` 32/40/44 px, `--r1..--r3` 4 px / 6 px / pill, `--col` 1232 px, `--gut` 24 px (16 px at 700 px and under).
- **Top bar** `header.tb#tb` before `#topbar` in `index.html`: `.tb-in` holds `h1.tb-brand > a#homeLink`, `nav.tb-nav` with `.tb-link` buttons, and `.tb-acct#acct` (login button, account button and menu moved here). On phones it is two rows, 85 px tall.
- `#topbar` (the editor's own bar) became a `div` with `role="region"` and is hidden when it has nothing to show.
- **Shared parts:** `.btn`, `.btn.sm`, `.btn.pri`, `.col`. CSS section `/* ==== frame ==== */`.
- JS (`app-community.js`): `frontHead(text)`, `#tbClasses` and `#tbNew` handlers. New build starts one for the class in view, or goes home with the heading "Choose a class for your new build".
- Tests: group `frame`.

### Step 2: build page (`6928c84`)
- `#viewBar` rebuilt as the build header `div.bh`: `.bh-art` (class art slice), `.bh-in` → `.bh-text` (`h2#vbTitle`, `p.bh-meta#vbClass`, `.bh-tags#vbTags`, `p.bh-desc#vbDesc`, `p.bh-result#vbVerdict`, `p.bh-note#vbPatch`) and `.bh-act` (`#vbVote`, `#vbEdit`, `#vbLink`, `#copyEdit`, `.bh-more` with `#vbMore` and menu `#vbMenu` holding `#vbCmp`, `#vbReport`, `#viewClose`).
- Reading order on a shared build: header, Weapons, Curios, Talents, Numbers. Panels reordered in `index.html`; `.v-only` / `.e-only` show content only when viewing or only when editing.
- **Weapons:** `wRow(sl)` in `app-main.js` returns `article.wrow` with `.wr-pic`, `.wr-id` (`.wr-slot`, `h3.wr-name`, `p.wr-stats`), `.wr-bl`, `.wr-perks`. `gCard(sl)` returns `wRow(sl)` while `body.viewing`. A build always has two weapons (`syncLo` fills the other slot).
- **Curios:** `drawCurios` renders `.crow` lines, or "No curios are set on this build."
- **Talents:** no side panel on a shared build. `treeSize()` has a reading branch: talents follow the window height, 36 to 50 px on wide screens, at least 33 px on phones where the tree scrolls sideways. Constants `TREE_VIEW`, `TREE_VIEW_LOW`, `TREE_VIEW_MIN`. The talent box is `#nodeTip.tip`: `showTip(i,g)`, `hideTip()`, `wireTips()`; shown on hover, keyboard focus or tap; Escape, scroll or a tap elsewhere hides it.
- **Numbers:** `.num-head` with `#numCond` (conditions, data patch, what is counted) and `#numChange` ("Change conditions", which opens the Test view). The three accordions `#accBp`, `#accStats`, `#accSyn` start closed and show a one-line summary: `numLines()` fills `#numBp`, `#numStats`, `#numSyn`.
- `enterView` / `leaveView` / `setTesting` updated; the build stays read-only in the Test view.
- CSS section `/* ==== build page ==== */`. Tests: group `build`; `tests/r6_fixes.py` and `tests/r3test.py` updated for the new elements.

### Step 3: Copy & edit (`db3373b`)
- `#copyEdit` is now **Copy & edit** (it reads "Back to the build" while testing, and "Back to editing" in a preview of your own build).
- `app-community.js`: `copyAsk()` decides whether to ask; `copyToEditor()` backs up the visitor's current build (`backupBuild`), writes the open build to their editor with `copyOf: {t, by, id}`, clears the saved-build link for that class, pushes a history step so Back returns to the original, and shows an Undo toast. `sameBuild`, `buildSig`, `canon` compare builds. `copyOfLine()` fills `p.ed-copy#edCopyOf` in the editor bar ("Copy of <title> by <author>", linking to the original).
- It asks (`#copyDlg`, `.sheet.dlg`, focus on "Keep mine") only when the editor already holds a **different** build for that class with talents picked or a saved build open.
- `copyOf` is in `SHARE_DROP`, so it never reaches a link or the server. The share box does not reuse the original's title.
- Also fixed here: the more menu stays on screen on a phone; the editor bar is a landmark again.
- Tests: group `copy`.

### Step 4: class page and Builds (`d19b667`, `5879d0b`)
- **Server:** `functions/api/builds/index.js`: `c` is optional on `GET /api/builds`. With a class the `builds_list` index is used as before. Sample server in `app-community.js` matches. Server tests added to `tests/test_phaseb.mjs`.
- **Class page** `#clsPage`: `header.pgh#cpHead` (`.pgh-in` with the art slice as `::before`, `.pgh-text` with `h1.pgh-name#cpTitle` in the class's own face via `--f-cls`, `p.pgh-sub#cpSub`; `.pgh-act` with `#cpNew`, `#cpContinue`, `p.pgh-note#cpContMeta`; `p.pgh-under` notes). The big banner and the "All classes" back row no longer show here.
- **List:** `section.lst` with `.lst-head`, `.lst-mode`, `.lst-tools` (`.sgm#cpSort`, `select.fld#cpTag`, `input.fld#cpQ`, `label.lst-cur`), `ol.lst-rows#cpRows`, `.lst-cmpbar`, `.lst-empty`, `.lst-more`, loading rows `.lst-skel`.
- **Rows:** `rowHtml(b, o)` returns `li.brow` with `.br-vote`, `a.br-main` (`.br-top` with `.br-t` and `.br-tags`; `.br-sub` with `.br-cls`, `.br-w`, `.br-d`), `.br-meta` (author, `.br-when`), and `button.br-cmp`. `o` is `{cls, by, cmp}`; `true` means a profile page.
- **Builds** (`/?builds`): `showClassPage("")` shows every class in one list; `#tbBuilds` in the top bar; `navCur(id)` marks the current link; `body.allcls`. Router and Back/Forward handle `?builds`.
- CSS section `/* ==== lists ==== */`. Tests: group `lists`.

### Step 5: home (`d3c3bfd`)
- CSS only (`/* ==== home ==== */`): the picker sits on the shared column, the heading and intro use the shared type, captions and counts inside the cards use Barlow, the coming-soon card lost its side bar. Card markup is unchanged, so the first-paint copy still matches (`tests/r5_picker.py`).
- Tests: group `home`.

### Jordan's review comments, 4 Dec (`c666719`, `f2e7649`)
- The by-name talent list is no longer shown anywhere: shared builds, the editor and the Test view. `drawTalList()` now writes a plain list into `#talList.sr-only` for screen readers.
- Removed from Survivability (this also applies in the editor's Analysis tab, which shares the code): the effective health explanation paragraph, the knocked-down health line, the toughness damage while dodging / sliding line, the "Other toughness talents" list with its note, the stamina note, and the paragraph under the run-around line. The "Back to the build's Mobility" button still appears when a Mobility slider has moved.

### Faults found and fixed after that (`e68c97e`, `999c4f9`)
- The closed Synergies row said "None found" until the section had been opened. `synCountText()` now counts them directly.
- The synergy key keeps each label beside its explanation on a phone (`.eng-key .ek`).

## 4. Step 7 (built by Opus on 4 Dec, reviewed the same day)

The full, page-by-page change log is `docs/superpowers/plans/2026-12-04-page-redesign-step7-changelog.md` in the repo and `claude/page-redesign-step7-changelog.md` in the project. In short:

- **Account pages** (`#myPage`, `#profilePage`, `#userPage`, `#modPage`): each has a `header.pgh` like the Builds page (tinted, no art) and sits on the shared column. My builds rows are `.my-row.mrow` with `.mr-main`, `.mr-t`, `.mr-sub`, `.mr-st` (state pill) and `.mr-act` (buttons built by a small `B()` helper). The profile is two `.ac-sec` sections with `.ac-opt`, `.ac-chk`, `.ac-name`, `.ac-act`. New shared parts: `.btn.dgr` (destructive), `.btn.arm` (confirm-twice state), `.sp-note` / `.sp-warn` / `.sp-bad` (inline notices).
- **Build compare:** `.cx`, `.cx-head`, `.cx-pick`, `.cx-ab`, `.cx-cond`, `.cx-sec`, `.cx-tbl`, `.cx-trees`, `.cx-key`, `.cx-links`. The two trees stay side by side on a phone.
- **Moderation:** `.mo-tabs` (a `.sgm`), `.mo-rows`, `.mo-what`, `.mo-sub`, `.mo-why`, `.mo-form` (the `.md-form` class stays because the script and `r3test.py` use it).
- **Dialogs:** Share, Report and Preview login use `.sheet.dlg` with `.dlg-f`, `.fld`, `.dlg-tag` (tag pills), `.dlg-act`.
- **Small parts:** toast `.snack`, account menu `.amenu`, missing-build note, term pop-up `.tpop`. The "All classes" back row no longer shows on these pages.
- **Footer:** full-width line, contents on the shared column.
- **Static pages:** `assets/legal.css` rewritten with its own copy of the tokens, a static top bar (`.tb`, links to Builds and Classes) and footer (`.ft`). It must be kept in step with `app.css` by hand. `404.html` links from the site root.
- **Behaviour changes:** (1) the back row is gone from account and moderation pages; (2) the compare page no longer shows build A's Numbers and result as if they were the comparison (a fault from step 2); (3) focus returns to where it came from when the Preview login and Report dialogs close (`LAST_OUT` in `trapDialog`); (4) the 404 page's links.
- **Reviewer's change:** the roadmap's four phone headings keep the poster's lettering (Cinzel), matching the desktop poster. Opus had moved them to Barlow.
- **Review done:** every suite re-run by the reviewer (below), all changed pages looked at on phone and desktop, the script changes read word by word (class renames plus the four behaviour changes above; no older style rule was edited or removed), accessibility checker clean on every page and dialog at phone and laptop sizes, nine-size overflow check clean.
- **Known and left for later:** green "better" values on compare are the one colour not from the tokens (the Breakpoints table shares it); the Share dialog is taller than a phone screen when logged in and scrolls inside itself, as before.

## 4b. Step 6 (built by Opus on 4 Dec, reviewed the same day)

The full change log is `docs/superpowers/plans/2026-12-04-page-redesign-step6-changelog.md` in the repo and `claude/page-redesign-step6-changelog.md` in the project. The brief is `2026-12-04-page-redesign-step6-brief.md`. In short:

- **Jordan's decisions for this step (4 Dec):** on touch the first tap on a talent shows its box and a second tap on the same talent picks or removes it (no Pick button); the weapons follow the plan (rows, not the orange game-style card); a class filter on All builds, no patch filter.
- **Editor bar, pinned bar, tabs:** `.btn` buttons, Share build is the one gold button, difficulty is a `.fld`, Cold / Flowing / Max is a `.sgm`; the selected tab has a gold line.
- **Weapons:** `wRow(sl, edit)`. In the editor the row carries `button.wr-pick` (the name) and a Change weapon button (both `data-pickw`), an Edit stats button (`data-edstats`) that opens the sliders `div.wr-sl#wsl-<slot>` under the row, and each blessing and perk as a `button.wr-ed` (`data-bless`, `data-perk`). Whether the sliders are open is remembered per weapon for the visit (`WR_OPEN`), not saved. `gCard(sl)` now just calls `wRow`.
- **Curios:** one `.cur-line` per curio, starting "Curio 1 / 2 / 3", with `.fld` menus. The curio pictures went with the old cards.
- **Talents:** the "Selected node" panel and phone sheet are gone; `#nodeTip` shows in the editor too, with the state line ("Available · tap to pick", "Picked · click to remove", "Locked" or the reason). `TAP` records the last pointer and whether the talent's box was already showing; `pickFromTree(i)` picks or removes and redraws the box.
- **Analysis and Test view:** the Breakpoints table `.bp` restyled once for the editor, the build page and compare; new token `--c-good` (`#6fb57f`) for "better" values, used in `.bp` and compare; Best changes, Survivability, Synergies and `#condSec` from tokens.
- **All builds:** `select.fld#cpCls` ("All classes") before the tags, shown only on All builds; `BL.fc` holds the choice and is sent as `c`. Not kept in the address.
- **Fixed:** the dimmed buff-card tags now reach 4.5:1.
- **Numbers:** the sample build's tiles, Breakpoints and Survivability were recorded before the work (`tests/r7_editor_numbers.json`) and a test compares them text for text; they are unchanged.
- **Reviewer's change:** the box says "click" with a mouse and "tap" on touch.
- **Review done:** every suite re-run, all states looked at on phone, tablet and desktop, tapping checked by hand on touch and mouse, every other class's editor opened, script changes read, accessibility checker clean, nine-size overflow check clean.

## 5. Calls made while building steps 1 to 5 (each is small to reverse)

1. Talents on a shared build follow the window height (36 to 50 px) on wide screens. A flat 50 px made the tree taller than a 900 px laptop screen.
2. Copy & edit asks only when the editor holds a different build with talents picked or a saved build open, and always keeps the earlier build for Undo.
3. The share box does not reuse the original's title on a copy; tags carry over.
4. The big class banner and the "All classes" back row are gone from the class page.
5. Mottos on the home cards stay in each class's own face, so home still loads eight display faces.
6. The all-classes list has no database index of its own. Fine at today's size; add `(vis, hidden, created)` if the table grows.
7. "Test this build" became "Change conditions" in the Numbers section, and the build stays read-only while testing.

## 4c. Step 8 (built by Opus on 4 Dec, reviewed the same night; review round 4 to 5 Dec)

Full detail: `docs/superpowers/plans/2026-12-04-page-redesign-step8-changelog.md` (project copy `claude/page-redesign-step8-changelog.md`).

- **Safety net (keep using it):** `tests/purge_states.py <outdir> [--axe f.json] [--coverage f.json] [--only regex] [--base url]` captures 478 states (156 at 390, 156 at 820, 166 at 1440) with dates, randomness and animation frozen; `tests/purge_diff.py A B` compares two rounds pixel by pixel. Two rounds of the same code give zero differences. A round takes about 27 minutes. `tests/purge_rules.py find|apply` finds and deletes rules that coverage never matched and whose names appear nowhere in the pages or scripts.
- **Clean-up:** 333 old rules deleted with zero visible change (`app.css` 230,944 → 208,557 bytes, 2,461 → 2,137 rules, 48.6 → 44.4 kB compressed); three unused colour variables and three unreferenced font files removed (84 kB); `--c-good` moved into the tokens block and added to `legal.css`.
- **Not achieved:** `!important` is 313 (target under 30) and about 1,700 older lines remain that still match and are then overridden. The one attempt to delete those changed 65 phone captures and was put back. It needs each component's styles rewritten in one place and proven with the capture net.
- **Named fixes:** one gold button in the Test view; the damage breakdown's old gold text gone; the breakdown label is no longer a heading out of order; the tree does not move when the first talent is picked (701 px and wider); `#cpRestoreBtn` is `btn sm`; no dialog can outgrow the screen (sticky button row); the talent box sits inside `<main>`.
- **Measured:** Lighthouse on a simulated phone, two runs: home 98 / 97, class page 81 / 83, build 76 / 66 (the build page swings ten points between runs on this machine, before and after alike; it was 66 / 73 before the step). Desktop 98 to 100. Accessibility checker: no findings on 322 states. Safari's engine: 12 captures, no sideways scroll.
- **Review round:** eight separate reviewers and Impeccable, scores and findings in the change log. Nine faults fixed afterwards (`c8a52da`): Forward after Copy & edit, the headline label with weakspot or crit ticked, the older-build warning's wording, the publish message hidden on a phone, focus in the "…" menu, focus under the pinned bars, a swipe hint for the phone tree, 12 px minimum text, the Swap icon.

## 6. What is left

### Before release (Jordan's word only)
- His decisions in section 1. Any that change the design go through a short brief, the capture net and the `fin`-style checks, as step 8 did.
- Release is one pull request from `page-redesign`, after the Novitiate launch has gone out from `main` and `main` has been merged back in. Re-run every suite and one capture round after that merge.
- Not checked anywhere: a real iPhone or iPad, a screen reader, Firefox, the live Discord preview.

### Jobs of their own (not part of this redesign)
- **Stylesheet consolidation**, component by component with the capture net, or the staged rebuild (React / TypeScript) that would replace it. The rebuild plan is still to be written, for a decision after the Novitiate launch.
- From the review round, same on the live site: traceable weakspot and crit steps, ranged range, blessing and perk tiers; search in the pickers; the talent tree by keyboard (arrow keys, one Tab stop); plain words for the jargon; conditions that stay changed after the Test view; Back keeping the scroll position.
- Novitiate (7 Dec) launches on the current look from its own branch off `main`.

## 7. Tests and checks

- `python3 tests/r7_redesign.py [group …]`: groups `frame`, `build`, `copy`, `lists`, `home`, `rest` (which runs `rest_acct`, `rest_cmp`, `rest_mod`, `rest_dlg`, `rest_static`); `editor` (which runs `ed_bar`, `ed_gear`, `ed_tal`, `ed_ana`, `ed_list`); and `fin` (step 8's fixes and the review round's); 1,091 checks, all passing at `d41078b`. The full run takes about 16 minutes.
- Also `tests/r6_fixes.py` (55), `tests/r3test.py` (70), `tests/r5_picker.py` (14), `tests/r5_name.py` (24), `tests/r1view_r2.py` (last line `errors: []`), `tests/respcheck.py` (nine sizes, slow), `node tests/test_phaseb.mjs`.
- Servers: `python3 -m http.server 8767` from the repo root for tests; `python3 /home/claude/scripts/serve.py <repo> 8771` for screenshots and the capture net. A background server is stopped after two hours: start the servers inside the same script as a long test run and stop them at its end.
- Accessibility: `python3 /home/claude/scripts/axe_one.py http://localhost:8771/index.html "<path>" …`.
- After any edit to `assets/app.css`, `assets/app-main.js` or `assets/app-community.js`: `python3 tools/stamp.py`.
- Run two suites on their own, not alongside others: `r5_picker.py` and `r6_fixes.py` (a speed check and a load-order check fail under load).
- Capture net: `python3 tests/purge_states.py /tmp/out --axe /tmp/out.json`, then `python3 tests/purge_diff.py <earlier round> /tmp/out`.

## 8. Resume prompt

> Continue the Darktide Build Planner page redesign using `claude/page-redesign-progress.md` (the handover note), `claude/page-redesign-step8-changelog.md` (the review round), `claude/page-redesign-design.md` and `claude/build-planner-handover.md` in this project. Attach and clone `jennis-89/Darktide-Build-Planner` and check out `page-redesign`. All eight steps are built and on the private listing. My decisions on the review round are: [paste]. Make those changes from a written brief, prove them with the capture net (`tests/purge_states.py`, `tests/purge_diff.py`) and every suite, publish to the private listing, and tell me what changed. Nothing goes live until I say. Never ask for secrets. Run impeccable-review with phone, tablet and desktop screenshots before handover.
