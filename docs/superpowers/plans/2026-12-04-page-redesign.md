# Page redesign implementation plan

> **Progress and renamed tokens/classes:** see `2026-12-04-page-redesign-progress.md` beside this file. Where this plan says `--s1…`/`--h1…`, `ph-*` or `bl-*`, the code uses `--t1…`/`--k1…`, `pgh-*` and `lst-*`.

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Redraw every page of the Darktide Build Planner on one set of design tokens and one page frame, following the peer's build-page mockup, on branch `page-redesign` and the private listing.

**Architecture:** Converted pages get new markup with new class names (`tb-`, `bh-`, `wrow`, `crow`, `tip`, `num-`) styled only from `--c-*` tokens, so no old rule applies to them. Old rules are removed when their page is converted where that is clear-cut, and the rest are purged in the last task with Chrome's CSS coverage across every page and state. Behaviour and the calculation engine are not touched.

**Tech stack:** Vanilla JS, no build step. `index.html`, `assets/app.css`, `assets/app-main.js`, `assets/app-community.js`; `python3 tools/stamp.py` after every edit to the three asset files. Playwright (Chrome at `/usr/bin/google-chrome`) for tests; static server on 8767 from the repo root.

**Spec:** `docs/superpowers/specs/2026-12-04-page-redesign-design.md`

## Global constraints
- No number shown on any page may change value.
- Shared links keep working: `?l=`, `?b=`, `?class=`, `?cmp=`, `?l=<id>&test=1`, `/s/<code>`.
- Font: Barlow only, except class names on the home cards and the class page heading. Sizes 13, 15, 18, 24 px. Weights 400 and 600.
- Colour meanings: gold = selected or primary action; red = problem; amber = out of date; one accent per class.
- Control heights 32, 40, 44 px (44 on touch). Lines only between sibling rows.
- No placeholder content: no search box, no Guide, Changelog or Discussion drawn until they work.
- No accessibility-scan failures; no sideways overflow from 360 to 2560 px; focus returns after every action that redraws.
- Nothing is merged to `main`. The private listing (artifact `3b66ce29-c09d-4ba7-8294-3d8b7df67df1`) is updated at the end of each task.
- Existing tests (`r6_fixes.py`, `r5_picker.py`, `r3test.py`, `r5_name.py`, `r1view_r2.py`, `respcheck.py`, `test_phaseb.mjs`) pass at the end of every task; a test is changed only where the spec changes the behaviour it checks, and the commit says which.

## Review focus
1. A build with one weapon, no blessings, no perks or no curios: rows and lines still read correctly and no empty box is drawn. (Task 2)
2. A talent at the left, right or bottom edge of the tree: its box stays fully on screen at 390 px and 1440 px. (Task 2)
3. A very long title, description or weapon name at 360 px: wraps, no sideways scroll. (Tasks 1, 2)
4. Copy & edit when the visitor already has an unsaved build for that class: asks first, and cancelling changes nothing. (Task 3)
5. An older build (amber) and a re-checked build: the tag and note are still in the header on a phone's first screen. (Task 2)

---

### Task 1: Tokens, page frame, top bar
**Files:** modify `assets/app.css` (new `/* ==== tokens ==== */` block first in the file; new `/* ==== frame ==== */` section), `index.html` (`#topbar`), `assets/app-community.js` (nav handlers); test `tests/r7_redesign.py` (new, group `frame`).

**Interfaces — produces:**
- CSS custom properties on `:root`: `--c-bg`, `--c-surface`, `--c-line`, `--c-text`, `--c-muted`, `--c-gold`, `--c-gold-ink`, `--c-red`, `--c-amber`, `--c-accent` (set per class on `body[data-cls=<id>]`), `--f`, `--s1` 13px, `--s2` 15px, `--s3` 18px, `--s4` 24px, `--h1` 32px, `--h2` 40px, `--col` 1232px, `--gut` 24px (16px at 700 px and below).
- Classes: `.tb` (top bar), `.tb-nav`, `.tb-link`, `.btn` (40 px), `.btn.pri` (gold), `.btn.sm` (32 px), `.col` (centred column).
- Top bar ids: `#homeLink` (kept), `#tbClasses`, `#tbNew`; account elements keep their ids (`#loginBtn`, `#acctBtn`, `#acctMenu`).

- [ ] Test `frame`: at 390, 820 and 1440 px on `/`, `/?class=arbites`, `/?l=sarb0xyz`, `/?resume=arbites`: `.tb` is present, at most 56 px tall, contains "Classes" and "New build" and a login or account button; computed `font-family` of `.tb-link` starts with Barlow; no sideways overflow. Run, expect fail.
- [ ] Add the tokens block and frame rules; replace the `#topbar` markup; `#tbClasses` shows the class picker (same action as today's `#homeLink`), `#tbNew` starts a new build for the current class or shows the picker with the heading "Choose a class for your new build".
- [ ] Run `frame` and the existing tests; commit; publish.

### Task 2: Build page
**Files:** modify `index.html` (`#viewBar`, order of panels, `#nodeTip`), `assets/app-main.js` (`gCard`, `drawCurios`, `showInfo`, `treeSize`, `drawVerdict`, `setTesting`), `assets/app-community.js` (`openListed` header fill, more-menu), `assets/app.css`; test group `build`.

**Interfaces — produces:**
- `.bh` build header inside `#viewBar`; `#vbMore` (button) and `#vbMenu` (menu holding the existing `#vbCmp` and `#vbReport`).
- `wRow(sl)` in app-main.js returns the read-only weapon row markup (`<article class="wrow" data-sl>`); `gCard` calls it when viewing and not testing.
- `.crow` curio lines from `drawCurios` when viewing and not testing.
- `#nodeTip` (`role="tooltip"`), `showTip(i, el)` and `hideTip()` in app-main.js; used on hover, focus and tap while viewing. `showInfo` keeps feeding the editor's panel until Task 6.
- `treeSize()` gains the read-only rule for every pointer type: talents `TREE_VIEW=50` px wide on screens over 900 px, never under `TREE_VIEW_MIN=33` px.
- `#numSec` section wrapping the existing `#accBp`, `#accStats`, `#accSyn`; closed-row summaries in `#numBp`, `#numStats`, `#numSyn`; `#numCond` (conditions line); `#numChange` button calls the existing `enterTest(true)` / `exitTest()`.
- `#copyEdit` keeps its id and its test-mode behaviour until Task 3 changes it.

- [ ] Test `build`: on `/?l=sarb0xyz` at 390 and 1440 px: section order by page position is header, Weapons, Curios, Talents, Numbers; `.wrow` count equals the build's weapons and contains no `input`, `select` or `button`; smallest talent is 48 to 52 px at 1440 and at least 33 px at 390; hovering (1440) and tapping (390) a picked talent shows `#nodeTip` inside the viewport, within 24 px of the talent, with the talent's name; `#selNode`'s side panel is not displayed; `#numBp` text equals the old `#vbVerdict` main sentence; the three stat values in the header line equal `LAST_SUM` formatting from before the change (compare with `git stash`-free approach: read `window.LAST_SUM`); `/?l=sarb2xyz` shows the amber tag and note above the fold at 390 px; Review focus 1, 2, 3 and 5 as cases. Run, expect fail.
- [ ] Implement in this order: header; weapon rows; curio lines; panel order and section headings; tree size and `#nodeTip`; Numbers section; remove the sticky tiles while viewing.
- [ ] Update `tests/r6_fixes.py` `view` group where it names replaced elements (`#gCards .gc-bar.ro`, `#viewEnd` wording); note it in the commit.
- [ ] Self-check with screenshots at 390, 820, 1180 and 1440 px against both mockups (impeccable-review gate); fix; run all tests; commit; publish.

### Task 3: Copy & edit
**Files:** `assets/app-community.js` (`copyToEditor()`), `assets/app-main.js` (editor header line), `index.html`; test group `copy`.

**Interfaces — produces:** `copyToEditor()`: takes the open build's state, leaves the view, loads it into the editor as the visitor's unsaved build for that class, sets `state.copyOf={t, by}`; `#edCopyOf` line "Copy of <title> by <author>". `#copyEdit` label "Copy & edit". Test mode stays reachable only through `#numChange`.

- [ ] Test `copy`: from `/?l=sarb0xyz`, Copy & edit lands in the editor with the same picked talents, weapons, blessings, perks and curios (compare `encodeState`-style share strings before and after); `#edCopyOf` names the build; saving creates a new build id and the original's `updated` is unchanged; with an unsaved Arbites build present a confirm appears, and Cancel leaves both the view and the draft untouched (Review focus 4); works logged out. Run, expect fail.
- [ ] Implement; run all tests; commit; publish.

### Task 4: Class page and "Builds"
**Files:** `functions/api/builds/index.js` (`c` optional: all classes), `tests/test_phaseb.mjs`, `assets/app-community.js` (`rowHtml`, `showClassPage`, new `showBuildsPage()`), `index.html`, `assets/app.css`; test group `lists`.

**Interfaces — produces:** `GET /api/builds` without `c` lists public builds of every class (same shape, same sort and filters); `#tbBuilds` in the top bar opens `/?builds`; `.brow` list rows.

- [ ] Server test: no `c` returns builds from two classes, respects `sort`, `tag`, `q`, hides private and hidden builds. Browser test `lists`: `/?class=arbites` and `/?builds` render `.brow` rows with title, class (on the all-classes list), author, patch tag, votes; filters on one line at 1440; class name uses the class display font, everything else Barlow.
- [ ] Implement; run all tests; commit; publish.

### Task 5: Home
**Files:** `index.html` (`#front`), `assets/app.css`; test group `home`.
- [ ] Test: class cards keep their art and class-name fonts; all other text on the page is Barlow; one primary action per card; first paint markup unchanged in size class (Lighthouse home not below 91 on the test machine).
- [ ] Implement; run all tests; commit; publish.

### Task 6: Editor
**Files:** `assets/app-main.js` (`gCard` editing branch → `wRow(sl, true)`, `drawCurios` editing branch, tree tooltip with Pick/Remove), `index.html`, `assets/app.css`; test group `editor`.

**Interfaces — consumes:** `wRow`, `.crow`, `#nodeTip`, `showTip` from Task 2. **Produces:** `wRow(sl, true)` editable row (name opens the picker; "Stats" expands sliders); `#nodeTip` carries `#tipAct` (Pick or Remove) when editing.

- [ ] Test `editor`: every check in `r6_fixes.py` `editor` still passes against the new rows; on touch a talent's box opens on first tap without picking, and `#tipAct` picks it; keyboard: Enter on a focused talent opens the box with focus on `#tipAct`, Escape returns focus to the talent.
- [ ] Implement; run all tests; commit; publish.

### Task 7: My builds, profile, compare, moderation, dialogs, legal pages
**Files:** `assets/app-community.js`, `index.html`, `assets/legal.css`, `roadmap.html`, `privacy.html`, `terms.html`, `404.html`, `assets/app.css`; test group `rest`.
- [ ] Test: each page uses `.tb`, `.col`, `.btn`; computed font Barlow; control heights are only 32, 40 or 44 px; no sideways overflow; axe clean.
- [ ] Implement; run all tests; commit; publish.

### Task 8: Purge and checks
**Files:** `assets/app.css`, `assets/fonts/`, `index.html` (font preloads).
- [ ] Collect CSS coverage with Playwright across every page, state and width used by the tests; delete rules never matched; delete font files no longer referenced. Targets: forced overrides under 30 (from 123), `body[data-cls=` rules only setting `--c-accent` and art.
- [ ] Full checks: all tests, `respcheck.py`, axe on every page, Lighthouse (not below the 4 Dec figures), Safari engine captures.
- [ ] Independent reviewer round (eight viewpoints) and Impeccable; fix; update `claude/build-planner-handover.md`; release only on Jordan's word.
