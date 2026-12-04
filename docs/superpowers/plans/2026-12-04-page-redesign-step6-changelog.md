# Step 6 change log: the editor, the Test view, and a class filter on All builds

Brief: `docs/superpowers/plans/2026-12-04-page-redesign-step6-brief.md`. Branch `page-redesign`. Nothing here is live.

All new CSS is in one section at the end of `assets/app.css`, starting `/* ==== editor (step 6): … ==== */`. No older rule was edited or deleted; where an old rule leaks onto the editor it is overridden in that section (listed per group so step 8 can delete the old rule and then the override).

Tests: `python3 tests/r7_redesign.py editor` runs five sub-groups that can also be run alone: `ed_bar`, `ed_gear`, `ed_tal`, `ed_ana`, `ed_list`. They reuse step 7's `look()` (Barlow everywhere, control heights, no sideways scroll, nothing cut off, lined up with the brand at 1440) at phone 390×844 (touch), tablet 820×1180 (touch) and laptop 1440×900, plus the behaviour checks the brief lists.

One shared change to `look()`: it no longer counts `.term` buttons (an underlined word inside a sentence, such as "Specialists" or "hits to kill", that opens an explanation) as controls whose height must be 32/40/44 px. They are inline words; on touch their tap area is already widened by `.term::after` (old rule, `inset:-14px -6px`). Step 7's checks are unaffected (no step 7 page has a `.term` inside the root it checks).

**The numbers.** Before any change I copied `/?l=sarb0xyz` into the editor (Copy & edit) and recorded, at 1440 and at 390, the tiles (`#sumStats`), the plain-words line (`#sumVerdict`), the Breakpoints table body (`#bpBody`), Survivability (`#statOut`, `#ehpOut`), the closed-row lines (`#numBp`, `#numStats`) and `window.LAST_SUM`. Phone and laptop were identical. They are saved in `tests/r7_editor_numbers.json`; every `ed_*` sub-group ends by comparing the same build's figures with that file, text for text. The figures:

- Tiles: Specialists 1.9 / 2.2, Elites 5.6 / 4.0 hits to kill (melee / ranged), Effective health 492 (2 wounds · 130 toughness · 200 health).
- `LAST_SUM`: `{"sm":1.9,"sr":2.2,"em":5.583333333333333,"er":4,"ehp":492.3611111111111}`.
- Breakpoints: 2,628 characters of table text (for example Scab Sniper 472 dmg, 2 hits, 0.80 s melee; 868, 1 hit ↓2, 0.52 s ranged). Survivability: 3,085 characters (`#statOut`) and 240 (`#ehpOut`), starting "Effective health 492 … Toughness layer 226 … Health layer 267".

Helper scripts used while building (not in the repo): `/tmp/s6/shot.py` (screenshots of each state at 390, 820, 1440), `/tmp/s6/nums.py` (records the figures above), `/tmp/s6/axe6.sh` (axe on every editor state), `/tmp/s6/suites.sh` (all suites; `r6_fixes.py` and `r5_picker.py` run alone after the others).

---

## Group 1: editor bar, pinned bar and tabs

### What changed

**Editor bar** (`#topbar` > `.mast` > `#clsLine`, `index.html`)
- `#changeClass`: `button.chg` → `button.btn.sm`. `#shareBuild`: `button.chg` → `button.btn.sm.pri` (the one gold button in the editor). `#diff`: plain `select` → `select.fld`. `#combat`: `span.seg.seg-sm` → `span.sgm` (the shared segmented control; it already used `aria-pressed`, which `.sgm` styles). `#clsName` stays a button that opens the class banner (`aria-expanded`, unchanged handler).
- The bar sits on the shared column (`#topbar .mast` max width `--col` plus gutters), so the class name lines up with the brand at 1440. Class name in Barlow 600 18 px, text colour (the inline `font-family` that `drawHero` writes from the banner is overridden with `!important`: the brief's one-font rule); its ▾ stays.
- The class art strip on the right of the bar is kept, fainter (`opacity .22`, masked in from the left).

**Pinned bar** (`#sumbar`)
- Background `--c-bg`, one line under it, contents on the shared column. Weapon names Barlow 600 15 px; the facts line 13 px muted.
- Tiles (`.sum-stats .st`): `--c-surface` cells divided by 1 px `--c-line` inside a 6 px-radius frame; figures 600 18 px text colour (the gold effective-health figure is now text colour, gold being "selected"); labels and notes 13 px muted. Markup unchanged (`drawSummary` untouched), so the tiles' text is exactly as before.
- Tabs (`.tabs button`): no box, no filled block, no glow. The open tab (`.on`, `aria-selected=true`) is text colour with a 2 px gold line under it, as `.tb-link[aria-current=page]` in the top bar. 40 px with a mouse, 44 px on touch; on a phone the three tabs share the width equally.
- `sumPin()` is untouched: on a phone the weapon name and plain-words line scroll away and only the tiles and tabs pin. Checked that nothing on the page moves when the bar pins (test below).

New class names: none (reuses `.btn`, `.btn.sm`, `.btn.pri`, `.fld`, `.sgm`).

Ids: all kept.

JS functions touched: none.

Old rules overridden in the new section (delete in step 8, then the override): `.topbar{background}`, `.topbar::after` (opacity), `.topbar .mast` (max-width 1180 / 1560, padding, `flex-wrap:nowrap` at 1288), `.topbar .mast .cls` font, `#clsName` / `.cls-name` size and gold colour and per-class colours (skitarii, hivescum, zealot), `.hdr-diff` and `.hdr-diff label` fonts, `.sumbar` background (`!important` at line ~1170) and border, `.sum-inner` max-width and padding, `.sum-build b` font, `.sum-stats` frame, `.st` / `.st.main` background and gold inset line, `.st b` display font and size, `.tabs` box and mask, `.tabs button` padding and radius, `.tabs button.on` gradient and `::after` glowing line. The old `.seg` / `.seg-sm` rules and `.topbar .chg`, `.topbar .seg` no longer match the bar.

### Behaviour changes
- None. Every control keeps its id, handler and order. The Test view moves the difficulty and Cold / Flowing / Max controls into `#condCtl` as before; they carry the new look there too.

### Calls I made
1. **Class name in Barlow, text colour.** The brief says the class name "stays a button that shows the class banner" and the design keeps class display faces for the home cards and the class page heading only, so the editor bar's class name is Barlow like every other working text. Reverse: drop the `font` line of `#topbar #clsName`.
2. **The class art strip in the bar stays, fainter.** It is the editor's one piece of class identity besides the accent. Reverse: one rule.
3. **"Difficulty" label kept on a phone.** The old rule hid it under 640 px; it fits on one line beside the menu at 390, and a menu without a visible label is less clear.

### Tests
- Added `ed_bar` (83 checks): `look()` on `#topbar` and `#sumbar` on each of the three tabs at three sizes (class name lines up with the brand at 1440, pinned bar too); Share build is the only visible `.btn.pri` on every tab; the bar uses `.btn`, `.fld`, `.sgm`; the open tab is not a filled block and carries a gold line; the tiles and tabs stay pinned and the page under them does not move when they pin; the phone top bar is still 85 px; the copied build's numbers equal the recording.
- Seen failing first: 48 failures on the old code (class name in Cinzel, 36 / 30 / 22 px controls, bar 76 px and pinned bar 54 px off the brand, no `.pri`, no `.btn` / `.fld` / `.sgm`, tab without a gold line).
- Suites at the group 1 commit:
  - `r7_redesign.py frame build copy lists home rest ed_bar`: 711 PASS, 0 failed (the later `editor` sub-groups were still red, as expected)
  - `r6_fixes.py`: 55 PASS, 0 failed (run alone)
  - `r3test.py`: 70 PASS, ALL PASSED []
  - `r5_picker.py`: 14 PASS, ALL PASSED [] (run alone)
  - `r5_name.py`: 24 PASS, ALL PASSED []
  - `r1view_r2.py`: `errors: []`
  - `node tests/test_phaseb.mjs`: all phase B server tests passed
- axe (phone 390 and laptop 1440): editor Talents, Gear, Analysis (empty build and the copied build, Analysis with all three rows open), the Test view, All builds: clean, except the copied build's Talents tab: `color-contrast` on two `.cs-tag` in dimmed "does not apply" cards. That is the known fault the brief puts in group 2; fixed there.

### Known issues
- The tabs' contents (Gear, Talents, Analysis) and `#condSec` are still the old look: groups 2 to 4.

Commit: `c814a3f`.

---

## Group 2: Gear tab

### What changed

**Weapons** (`wRow`, `gCard`, `drawGCards` in `assets/app-main.js`)
- The orange game-style card is gone. `gCard(sl)` is now one line: `return wRow(sl, !viewing)`. The old card markup (`article.gcard`, `.gc-top`, `.gc-bars`, `.gc-bar`, `.gc-perks`, `.gc-bls`, `.gc-bl`, `.gc-swap`, `.gc-warn`, `.gc-none`) is no longer produced anywhere.
- `wRow(sl, edit)`: with `edit` false the output is byte-for-byte what step 2 drew (the build page and the Test view use it). With `edit` true the same `article.wrow` gets the class `wr-edit` (and `on` for the weapon being edited) and carries the controls:
  - `.wr-slot` reads "Melee · editing" / "Ranged" exactly as the card's tag did, so which weapon the numbers are for is as clear as before.
  - The name is `h3.wr-name > button.wr-pick[data-pickw]` (opens the picker), and `div.wr-act` under the stats holds `button.btn.sm[data-pickw]` "Change weapon" (with a hidden ": melee" / ": ranged" for screen readers) and `button.btn.sm[data-edstats]` "Edit stats" (`aria-expanded`, `aria-controls="wsl-<slot>"`).
  - Stats show as figures (`.wr-stats`, as on the build page). The sliders sit in `div.wr-sl#wsl-<slot>` at the end of the row, spanning its width, `hidden` until Edit stats is pressed. Each is `label.wr-slr > span (name) + input[type=range][data-stat] (min 0, max 80, step 1, same aria-label) + em (value %)`, Damage first (`dmgFirst`, as before). Open or closed is kept per weapon in `WR_OPEN` (new constant), so a slider change, which redraws the rows, leaves them open.
  - Blessings: two `button.wr-ed[data-bless=0|1]` (icon, name, text; "Select a blessing" when empty, dashed border), the same pickers as before. Perks: two `button.wr-ed[data-perk=0|1]`. More than two blessings switched on still shows the warning, now `p.wr-warn` (red text).
- `drawGCards`: always adds `rows` to `#gCards`; wires `[data-pickw]` (both buttons), `[data-edstats]` (toggles `hidden` and `aria-expanded`, no redraw), and the existing `[data-perk]`, `[data-bless]`, `[data-stat]` handlers unchanged. `FOCUS_ATTRS` gains `data-edstats` so focus survives a redraw there too.
- `#panel-gear`'s "Weapons" heading (`h2.sec-h`) now shows in the editor too (it was `v-only`).

**Attack choice** (`drawBothAttacks`): the combo-step `select` gets `fld`. The attack-type radios keep their markup (`div.radio-row > label.chip > input[type=radio]`); restyled in the new section as the shared segmented look (1 px dividers, raised and gold-underlined when checked, the radio covering its label so the label is the target, focus ring on the label).

**Buff cards** (`drawBlessings` here, `drawActive` on the Talents tab, both again in the Test view): the inline `style` on each card's label is replaced by `class="bl-lab"`. Restyled in the new section as rows with a line between them (no boxes, no gold fill): a visible checkbox (the blessing card's checkbox was visually hidden before; now both kinds show it), name, kind and combat-state pills, text, Details, stack slider.
- **Known fault fixed:** "does not apply" cards (`.bl.na`) were drawn at `opacity:.5`, which put their small tags at about 2.25:1. Now the card is fully opaque; its name drops to `--c-muted` regular weight, its pills turn dashed and muted, its checkbox is at 0.6, and the "Doesn't apply to this weapon slot." line is unchanged. Every text on those cards is 4.5:1 or more (the test measures it).

**Other buffs** (`drawMods`): the name, effect, target and value fields get `fld`; Remove gets `btn sm`. `#addMod` gets `btn sm` (dashed border kept as the "add" cue).

**Curios** (`drawCurios`, editing branch)
- Old: three `section.cur-card.gstyle` cards (orange top with the curio picture and the blessing as a title, green body with a "Blessing" select, value slider, "Perks" and three selects).
- New: three `div.cur-line`, side by side on wide screens, stacked with a line between them at 900 px and under: `p.cur-lab` (`b` "Curio 1/2/3" and, as before, the blessing in words or "No blessing"), `div.cur-f` with `label[for=cb<i>]` "Blessing", `select.fld#cb<i>[data-cb]` and the value slider `div.roll` (now with an `aria-label`), and `div.cur-f[role=group]` labelled by `span.cur-pl#cpl<i>` "Perks" holding the three `select.fld[data-cp]`. Same menus, same options, same words; the "fixed-value" spacer row is gone because the lines no longer need to line up.
- The read-only branch (build page) is untouched.

**Picker** (`openPicker`): `.gpick-l` gets `aria-labelledby="gpickT"` (axe: the list box had no name). Restyled from tokens as the shared dialog: surface, one border, 6 px corners, title in Barlow 18 px, Close as a 32 / 44 px square button, items as rows with a line between, the current item raised with a gold edge, hover and focus raised with a gold ring.

**Sections**: in the editor `#app > .wrap` now sits on the shared column (`--col` plus gutters), so the panels line up with the brand. On the Gear tab the sections (Attack profiles, Blessing stacks, Other buffs, Curios) are a heading and space (no box, no corner brackets); hints and leads are 13 px muted Barlow.

New class names (each grepped first; none existed): `.wr-edit`, `.wr-pick`, `.wr-act`, `.wr-ed`, `.wr-warn`, `.wr-sl`, `.wr-slr`, `.bl-lab`, `.cur-line`, `.cur-lab`, `.cur-f`, `.cur-pl`.

Ids: all kept. New ids: `wsl-melee`, `wsl-ranged` (the slider panels), `cpl0`–`cpl2` (the Perks labels).

JS functions touched: `wRow` (new `edit` argument), `gCard` (now one line), `drawGCards`, `drawBlessings` and `drawActive` (label class only), `drawMods` (classes only), `drawBothAttacks` (one class), `drawCurios` (editing branch markup), `openPicker` (one attribute), `FOCUS_ATTRS`. No number-producing code was touched.

Old rules overridden in the new section (delete in step 8, then the override): `section{…}` and the reskin's `section,.ehp{…}` corner brackets on Gear and Curios sections, `.syn-intro`, `.grid` gap, `.radio-row` / `.radio-row .chip` / `.chip:has(input:checked)`, `.bl`, `.bl.on`, `.bl.na{opacity:.5}`, `.bl>input.vh-cb` (hidden checkbox), `.bl-kind`, `.cs-tag`, `.cs-tag.off`, `.cs-tag.syn`, `.bl-ic` float, `.bl-more>summary`, `.mod input,.mod select`, `.btn-add`, `.roll`, `.gpick*` (every rule from line ~704 to ~721 and `.gpick-i:focus-visible` at ~1958), `.wrap` max-width and padding in the editor.

### Behaviour changes
1. **Stat sliders are behind Edit stats** (Jordan's decision, the plan). Closed by default; open per weapon until closed again, including across slider changes and redraws. Within a page visit only (not saved with the build).
2. **The weapon's name is a second way to open the picker**, next to Change weapon (the brief).
3. **The blessing stack cards show their checkbox.** Before, the blessing card's checkbox was visually hidden and the card's gold fill showed "on"; with the fill gone, the tick is the visible state. Clicking the name still toggles it.
4. Nothing else: same pickers, same handlers, same menus.

### Calls I made
1. **"Best changes" is done in group 4, not here.** The brief lists the Best changes lists under the Gear tab, but they live in the Analysis tab and the Test view (`#panel-results .best`), so they are restyled with that tab. Cost: none.
2. **Blessings and perks in the row are bordered buttons** (`.wr-ed`), not plain text with a small Change button: the whole item is the target, which is what the old card did, and a row with nine small Change buttons read badly at 390. Reverse: CSS only.
3. **The control-height check allows taller list-row buttons.** `look()` now accepts a `.wr-ed` or a picker item (`.gpick-i`) taller than 44 px with a mouse (a blessing with its two-line text, a picker row with a picture), and skips `.wr-pick` (the weapon's name, an underlined name inside the row like `.term`; on touch its tap area is widened by `::after` to about 44 px, and Change weapon beside it is 44 px). Single-line `.wr-ed` are 44 px.
4. **No search in the picker.** The brief's "the weapon picker's search" refers to something the picker does not have (it never had a search box on this branch or on `main`); nothing was added or removed.
5. **Curios name themselves "Curio 1/2/3"** above the blessing line, so three "No blessing" lines can be told apart without the pictures. Reverse: drop the `b` in `.cur-lab`.
6. **The class art in the old curio cards is gone** with the cards (the build page's curio lines have none either).

### Tests
- Added `ed_gear` (108 checks): `look()` on the Gear and Curios panels (empty build and the copied build), the open weapon picker and the open sliders at three sizes; no box inside a box on Gear and Curios; weapons are two `.wrow` rows, no `.gcard`, sliders closed, exactly one row says "editing", still one gold button; Change weapon opens the picker and a pick changes the row and the tiles; Edit stats opens labelled 0–80 sliders with Damage first, moving one changes the figure and the tiles and they stay open, and it closes again; a blessing and a perk can be changed; curios are three lines of 12 shared menus and changing one changes the tiles; dimmed buff-card text is at least 4.5:1; no script errors; the copied build's numbers equal the recording.
- `tests/r6_fixes.py` group `editor` found the sliders and the blessing button by `.gcard`; now `.wrow`, and it presses Edit stats before focusing a slider. Same assertions.
- Seen failing first: before the build `ed_gear` failed on every behaviour check and stopped at "Change weapon" (no `.wrow` in the editor).
- Suites at the group 2 commit:
  - `r7_redesign.py frame build copy lists home rest ed_bar ed_gear`: 819 PASS, 0 failed
  - `r6_fixes.py`: 55 PASS, 0 failed (run alone; `editor` group re-run after the last aria fix: 0 failed)
  - `r3test.py`: 70 PASS, ALL PASSED []
  - `r5_picker.py`: 14 PASS, ALL PASSED [] (run alone)
  - `r5_name.py`: 24 PASS, ALL PASSED []
  - `r1view_r2.py`: `errors: []`
  - `node tests/test_phaseb.mjs`: all phase B server tests passed
- axe (phone 390 and laptop 1440): all group 1 states, plus the open weapon picker, the open blessing picker, and both weapons' sliders open: clean. (First run found `label-content-name-mismatch` on Change weapon, which then had an `aria-label`, and `aria-input-field-name` on the picker's list; both fixed as above.)

### Known issues
- The picker still has its own small focus trap (`openPicker`), not `trapDialog()`; unchanged behaviour.
- At 820 the curio menus are full width up to 520 px; fine, but a two-column layout could come in step 8 if wanted.

Commit: `edf6b4f`.

---

## Group 3: Talents tab

### What changed

**The "Selected node" panel and its phone sheet are gone.** `#nodeSec` (with `#treeInfo` and `#nodeX`) stays in the page because `showInfo()` and `useClass()` still write to `#treeInfo`, but it is never shown in the editor (`body:not(.viewing) #nodeSec{display:none!important}`). The pointer-up listener that added `body.node-sheet` on phones and tablets is removed (a comment marks the spot); the old `body.node-sheet …` rules no longer match anything.

**The talent's box (`#nodeTip.tip`) now shows in the editor too** (`assets/app-main.js`)
- `tipOn()` now returns true everywhere the tree is (editor, build page, Test view). `wireTips()` therefore wires hover, focus and blur on every talent in the editor too.
- `showTip(i, g, warn)`: new optional `warn`. In the editor (`body` without `viewing`) the box carries, under the description:
  - `p.tip-src`: the descriptive key, for talents whose English name is not in the game scripts (what `.src` showed in the panel);
  - `p.tip-s`: the same state line the panel had: "Available · tap to pick", "Picked · tap to remove", "Locked", or why it can't be picked ("Pick a connected node above it first.", "No talent points left.", …) in red (`.tip-w`) after an attempt.
  The type line drops its "· picked / · not picked" in the editor (the state line says it). On a shared build and in the Test view the box is exactly as before. The box gets the class `tip-ed` in the editor.
- A start node no longer hides the box on hover (`showTip` returns early instead of calling `hideTip`): after a pick the tree redraws under a still pointer, and the start node's large hit circle could steal the "enter" and hide the box that had just been updated.
- **Picking:** new `TAP` (`{type, armed}`), filled by a capture-phase `pointerdown` listener: the pointer type, and whether that talent's box was already showing when it was pressed. A talent's `onclick` (in `drawTree`): with a mouse it picks or removes at once; with touch or pen, if the box was not already showing for this talent it only shows the box (and picks nothing); if it was, it picks or removes. Enter or Space (`onkeydown`) pick or remove. All three go through new `pickFromTree(i)`: it works out why a locked talent can't be picked, calls the unchanged `toggleNode(i)`, then shows the box again on the redrawn talent with its new state (or the reason, in red).
- Keyboard: focus shows the box (existing `wireTips`), Enter or Space picks or removes and focus stays on the talent (the existing `drawTree` wrapper restores it), Escape hides the box and focus stays (existing `keydown` listener).
- A tap anywhere that is not a talent hides the box (existing listener). Scrolling the tree sideways or resizing hides it (existing).

**Layout and look** (new section)
- The tree, its heading ("Talent tree · N / 30 points") and its tools (Clear tree, Larger tree / Fit tree, now `button.btn.sm` from `drawPresets`) sit on the shared column with no box around the section; the tree box is the build page's (`--c-line` border, `#0b0d11`, no class art, links grey and gold as on the build page; the red "changes damage" dots stay in the editor, they are what its key explains). The key under the tree is 13 px muted Barlow.
- The side column now holds only "Picked talents that change damage, speed or crits" (`#tActive`), not sticky any more (it ran under the pinned bar). Its cards are the group 2 rows. On phones and tablets it follows the tree, as before.
- Larger tree keeps Jordan's rule (unchanged code): the tree goes the full page width and the side list moves below it; the drawing is capped at twice the fitted height, so talents grow up to twice their fitted size.
- The by-name list stays `#talList.sr-only` (checked).

New class names (grepped first): `.tip-s`, `.tip-w`, `.tip-src`, `.tip-ed`.

Ids: all kept.

JS functions touched: `drawTree` (the click and key handlers only), `showTip` (state line, early return on the start node), `tipOn`, `drawPresets` (button classes), new `pickFromTree`, new `TAP` and its listener; the `node-sheet` listener removed.

Old rules overridden: `section` boxes and corner brackets in `#panel-talents`, `.tal-layout .side{position:sticky}`, `.tal-layout .tree-head{position:absolute}` (≥901 px), `.tree-box` per-class backgrounds and `::before` art, `#treeSvg .links line` glow, `.tree-tools button`, `.tree-zoom[aria-pressed=true]` gold fill, `.tree-key` font, `.h2s`. Unused now: `#nodeSec`, `#treeInfo`, `.node-x`, `body.node-sheet …`, `.tree-info`, `.warnTxt`.

### Behaviour changes
1. **Touch: the first tap on a talent shows its box; a second tap on the same talent picks or removes it.** Before this step the first tap picked at once and opened the Selected node sheet. Jordan decided this on 4 Dec. A tap on a different talent moves the box and picks nothing.
2. Mouse: hover shows the box, one click picks or removes (as before, but the information is beside the talent instead of in the side panel).
3. The side list of damage talents is no longer sticky.

### Calls I made
1. **The state line keeps the word "tap" with a mouse too** ("Available · tap to pick"), because the brief asks for the same line as today, which said "tap" everywhere. Changing it to "click" with a mouse is one ternary in `showTip`.
2. **The descriptive talent key is in the box** (small, faint), so nothing the panel showed is lost. The panel's general help text ("Click a talent to pick it. Hover or focus one to read it. Talents with a red dot change damage…") is not shown; the key under the tree already says what the red dot means.
3. **Nothing had to stay behind in a panel:** the Selected node panel showed name, type, the descriptive key, description and the state line; all are in the box. Choices inside a talent and stack settings were never in that panel (they live in the "Picked talents that change damage" list, which stays).
4. The `.skip-tree` link ("Skip the talent tree", off-screen until focused) is ignored by `look()`'s clipping check unless focused.

### Tests
- Added `ed_tal` (57 checks): `look()` on the Talents panel (empty and copied build) at three sizes; no Selected node panel; on touch talents are at least 44 px, the first tap shows the box with "tap to pick" and picks nothing, a tap on another talent moves the box and picks nothing, a second tap picks and the box says "tap to remove", another tap removes, a locked talent says why, a tap elsewhere hides the box; with a mouse hover shows it, one click picks, a second click removes; keyboard focus shows it, Enter picks with focus staying, Escape hides it and keeps focus, Space removes; Larger tree is the full page width and its talents at most twice the size, Fit tree puts it back; the picked-damage list is still on the tab and the by-name list off screen; Clear tree empties the tree; no script errors; the copied build's numbers equal the recording.
- Seen failing first: the first run against this group's own first build found two real faults (the box vanished after a mouse click because the start node took the hover; see above) and two test faults (the test left the Talents tab before checking it; the Larger tree width was measured on the svg box, which is the page width either way), all fixed.
- Suites at the group 3 commit:
  - `r7_redesign.py frame build copy lists home rest ed_bar ed_gear ed_tal`: 876 PASS, 0 failed
  - `r6_fixes.py`: 55 PASS, 0 failed (run alone)
  - `r3test.py`: 70 PASS, ALL PASSED []
  - `r5_picker.py`: 14 PASS, ALL PASSED [] (run alone)
  - `r5_name.py`: 24 PASS, ALL PASSED []
  - `r1view_r2.py`: `errors: []`
  - `node tests/test_phaseb.mjs`: all phase B server tests passed
- axe (phone 390 and laptop 1440): editor Talents, Gear, Analysis (empty build and the copied build), the Test view, All builds: all clean. The copied build's Talents tab, which failed on the dimmed tags at group 1, is clean since group 2.

### Known issues
- **Picking the first talent moves the tree down about 25 px at 1440** (the plain-words line in the pinned bar grows from one to two lines, 148 → 175 px). The same happens at the group 2 commit, so it is not new in this group; on a phone that line scrolls away (`sumPin`) and does not move the tree. Step 8 could reserve two lines for it at desktop widths.


---

## Group 4: Analysis tab and the Test view

### What changed

**New token** `--c-good: #6fb57f` ("better": fewer hits, a better value), in the new section as `:root{--c-good:…}` (not in the tokens block at the top, so no older rule was edited; step 8 can move it up). Contrast 7.74:1 on `--c-bg`, 7.22:1 on `--c-surface`, 6.7:1 on `--c-raise` (the test computes both). It is the same green the old `--won` had after the reskin, so the colour people see does not change; the sentence "**Green** hits mean your talents remove a hit" stays true, as does compare's sentence naming green.

**Breakpoints table `.bp`, restyled once** (rules start `table.bp…`, so they apply in the editor, on the build page and in Build compare alike)
- Group headings (`tr.grp`: "Specialist", "Elite", …) and the weapon headings (`th.bp-slot`: "Melee · …", "Ranged · …") are text colour, Barlow 600 15 px; they were gold display type.
- Every cell Barlow; hits to kill 600 18 px; muted notes `--c-muted`; lines `--c-line`.
- Fewer hits (`td.gain`, `small.hits.gain`, the `.gain` word in the explanation) use `--c-good`; more hits (`.over`) use `--c-red`. Hover and the selected row are raised; the selected row has a faint gold tint (gold = selected).
- Build compare's `.cx-tbl td.win` now uses `var(--c-good)` (replacing `var(--won)`). The movement table's better values (`.mv-tbl td.mv-best`) too.

**Analysis tab in the editor** (`#panel-results`, no markup change)
- On the shared column with no box. Breakpoints, Stats and Synergies are the build page's rows that open (`details.acc` with a chevron, 52 px summary, a line between rows), and in the editor they also show the closed-row line the build page shows (`#numBp`, `#numStats`, `#numSyn`). The small hints in the summaries ("tap a row for the damage breakdown", the class name, the synergy count) are hidden, as on the build page.
- Inside the rows (editor, build page, Test view): no boxes. Weakspot hit / Critical hit are pill toggles (`.chip` restyled like `.dlg-tag`), the enemy-group filter `.filter` and the Melee / Ranged switch `.bp-sw` (markup `.seg.seg-sm` → `.sgm`) are the segmented look, "Which enemies count most" weights are 32 / 44 px fields. Survivability's effective-health block and its two layers are figures and lines (no bordered cards). "How it's calculated" is a row like the others; its formula is Barlow (it was monospace) and unboxed.
- **Best changes** (moved here from group 2, see group 2's call 1): no box; heading 18 px; "Melee" / "Ranged" text colour with a line; cards keep their left rule, the first one gold; "Apply" / "Try it" and "+N more" are `btn sm` (markup classes added: `apply btn sm`, `apply sm btn`, `hmore btn sm`); gains in `--c-good`.
- The six Survivability lines Jordan removed on 4 Dec stay removed (checked in the editor too).

**The Test view** (`#condSec`, `body.testing`)
- `#condSec` is no longer a box: the build line, then on wide screens two columns (conditions on the left, results on the right, 40 px apart), on narrower screens the Conditions / Results switch.
- Markup: `#condBack`, `#condReset`: `chg sm` → `btn sm`; the Conditions / Results switch `.seg.tst-sw` → `.sgm.tst-sw`; the weapon switch in Blessings `.seg.slotseg.cond-slot` → `.sgm.slotseg.cond-slot` (`slotseg` kept: `drawSlotSeg` fills it); `#tstToCond` `primary` → `btn`. JS: the stack steppers made in `setTesting`'s helper (`mk`) are `btn sm` (were `chg`); `#mvReset` ("Back to the build's Mobility") and `#restoreMine` are `btn sm`.
- The conditions strip (heading, Sandbox note, Reset, difficulty, Cold / Flowing / Max) is on `--c-bg` with a line under it; the talent and blessing lists are the group 2 rows; tier headings ("Always on", "Flowing") 12 px faint caps.
- The pinned tiles in the Test view are group 1's. The build stays read-only (checked: no control on the weapons or curios).

New class names: none (one token, `--c-good`).

Ids: all kept.

JS functions touched (classes only): the Best changes card markup in `rankInto` (`apply`, `hmore`), `drawStats` (`#mvReset`), `setTesting`'s stepper helper, `enterView`'s `#restoreMine` note.

Old rules overridden: `.bp .grp td` (two), `.bp2 th.bp-slot{color:gold}`, `.bp td.htk` display font, `.bp td.gain` / `.gain` / `small.hits.gain` `--won`, `.bp tr.sel`, `.cmp-tbl td.win`, `.cx-tbl td.win{color:var(--won)}` (step 7's), `.mv-tbl td.mv-best`, `section.best`, `.best h2`, `.best-slot` (gold, display font), `.bcard.na{opacity}`, `.ehp`, `.ehp-big`, `.ehp-sub div`, `.formula` (monospace, box), `section.fold`, `.filter`, `.filter button`, `.chip`, `#wGrid input`, `details.prio summary`, `.cond`, `.cond-strip`, `.cond-build`, `.cond-box`, `.tst-left` (box), `.tst-grid` padding, `.tst-sw` (sticky bar with `--s1`), `.tst-end button` 48 px, `.atk-pick`, `.cond .tier-h`, `.cond-msg` / `.cond-note b` colours, and the global `section` box inside `#panel-results`.

### Behaviour changes
- None. Every control keeps its handler.

### Calls I made
1. **`--c-good` is the old green (`#6fb57f`).** It already passed 4.5:1 on both backgrounds, and keeping it means the tables look the same to Jordan. Reverse: one value.
2. **The editor's closed Numbers rows show the same one-line summary as the build page** (`.num-line`), so the editor reads as the build page with controls. Reverse: one rule.
3. **The inside of Survivability, Synergies and Breakpoints changed on the build page too.** The markup is shared and the brief asks for one restyle in all places; the build page's own layout (header, order, sections) is untouched.
4. **The formula is Barlow** rather than monospace (one font). It is prose with numbers; nothing lines up by character.
5. **The Test view keeps two gold buttons** (the build header's "Back to the build" and the end-of-page "Back to the build", `#veTest`). Both are the build page's own header and end line, which the brief puts out of scope; noted for step 8.
6. Long weapon names in the Test view's weapon switch wrap to two lines inside a 44 px button.

### Tests
- Added `ed_ana` (114 checks): `--c-good` reaches 4.5:1 on `--c-bg` and `--c-surface`; `look()` on the Analysis tab closed and with all three rows open (empty and copied build) at three sizes; no box inside a box; Breakpoints group headings text colour and every table cell Barlow; fewer-hits values in `--c-good`; the three rows look like the build page's (no side border, 600 summary); the 4 Dec removals stay removed; the Test view: `look()` on `#condSec`, its tiles and its numbers, read-only build, shared buttons and no box inside a box; the build page and compare: headings text colour, fewer hits and compare's better cells in `--c-good`, compare still names green; no script errors; the copied build's numbers equal the recording.
- Seen failing first: 46 failures (no `--c-good`, monospace formula, boxed formula, gold headings, old green, 28–36 px buttons in the Test view, boxes inside `#condSec`, 33 px weight fields, 27 px "+N more").
- Two test adjustments while building: the "shared buttons" check also allows the group filter and the Melee / Ranged switch (segmented buttons); I dropped my own "at most one gold button in the Test view" check (see call 5; it is not in the brief).
- Suites at the group 4 commit:
  - `r7_redesign.py frame build copy lists home rest ed_bar ed_gear ed_tal ed_ana`: 990 PASS, 0 failed
  - `r6_fixes.py`: 55 PASS, 0 failed (run alone)
  - `r3test.py`: 70 PASS, ALL PASSED []
  - `r5_picker.py`: 14 PASS, ALL PASSED [] (run alone)
  - `r5_name.py`: 24 PASS, ALL PASSED []
  - `r1view_r2.py`: `errors: []`
  - `node tests/test_phaseb.mjs`: all phase B server tests passed
- axe (phone 390 and laptop 1440): the 16 editor / Test view / All builds states: all clean. Also compare and the Test view's Results side: clean. The build page with all three Numbers rows open reports `heading-order` (moderate) on an `h4` in the Breakpoints damage breakdown (`.det-slot > h4`); the same result at the group 3 commit, so it was there before this group (the build page is not in this step's list; noted for step 8).

### Known issues
- Two gold buttons in the Test view (call 5).
- The damage breakdown under a Breakpoints row still has its gold "Melee · …" / "Ranged · …" line and gold-bordered "this hit" card from the old look (it is inside the table's detail row, `.bp tr.detail`; gold there marks the body part being hit). Step 8 can decide.


---

## Group 5: class filter on All builds

### What changed
- `index.html`, the class page's filter line (`.lst-tools`): new `select.fld#cpCls` ("Filter by class"), before `#cpTag`, `hidden` in the markup. First option "All classes" (value ""), then one option per class in `CLASSES`, named with `cname()` (Arbites, Skitarii, Hive Scum, Ogryn, Veteran, Zealot, Psyker). No Novitiate (not in `CLASSES` yet).
- `assets/app-community.js`:
  - `BL` gains `fc` (the chosen class on All builds; "" = all).
  - `showClassPage(c)`: when the page changes (`BL.c!==c`) `BL.fc` is reset with the tag and search; `#cpCls` is shown only when `c` is empty (All builds) and is refilled with `BL.fc` selected.
  - `loadList(more)`: on All builds sends `c=<fc>` to `GET /api/builds` when a class is chosen (the endpoint and the sample server already take `c`; neither was changed). Rows are still drawn in the all-classes mode, so each keeps naming its class. A chosen class counts as a filter (count says "found"; the empty state is the filtered one). The empty state names the class: "No Ogryn builds match." and "Try another class, tag or search…".
  - Clear filters resets `BL.fc` and `#cpCls` with the tag, search and tick box.
  - `#cpCls` change handler: sets `BL.fc` and calls `loadList(false)`, which starts from the first page of results (offset 0), as the tag menu does.
- CSS: `.lst-tools #cpCls` takes the width of its longest name (an old `select{width:100%}` rule stretched it across the line).
- The address stays `/?builds` and the heading "Builds" / "All builds". The "Hide builds not saved or re-checked since patch 1.13.0" box is untouched. No patch filter.

New class names: none. New id: `cpCls`. JS functions touched: `showClassPage`, `loadList`, the Clear filters handler inside it, `BL`.

### Behaviour changes
- New: the All classes menu on All builds.
- Leaving All builds (to a class page or anywhere that changes the list's class) and coming back starts on All classes again, the way the tag and search already reset. Not kept in the address (the brief: same address).

### Calls I made
1. **The choice is not in the address.** The brief says the page stays All builds at the same address; so a reload or a shared link shows all classes. Adding `?builds&c=ogryn` later is small.
2. **Class names are the short ones** (`cname`: "Arbites", "Hive Scum"), as the rows name them.

### Tests
- Added `ed_list` (34 checks): `look()` on All builds with the menu at three sizes (lines up with the brand at 1440); `#cpCls` is a `select.fld` before the tags, first "All classes", one option per class; choosing Ogryn lists only Ogryn rows, fewer than before, and the address and heading stay; a search with no matches says "No Ogryn builds match."; Clear filters resets the class and the full list returns; the menu is not shown on a class page; coming back to All builds starts on all classes; no script errors.
- Seen failing first: 3 failures (no `#cpCls`; the later checks in each size were skipped because the menu was missing).
- The existing `lists` group still passes (its "filters on one line at 1440" check included).
- Suites at the group 5 commit (the full default run, every group):
  - `r7_redesign.py` (frame, build, copy, lists, home, rest, editor): 1024 PASS, 0 failed
  - `r6_fixes.py`: 55 PASS, 0 failed (run alone)
  - `r3test.py`: 70 PASS, ALL PASSED []
  - `r5_picker.py`: 14 PASS, ALL PASSED [] (run alone)
  - `r5_name.py`: 24 PASS, ALL PASSED []
  - `r1view_r2.py`: `errors: []`
  - `node tests/test_phaseb.mjs`: all phase B server tests passed
- axe (phone 390 and laptop 1440): the 16 states of `axe6.sh` (editor Talents, Gear, Analysis for the empty and the copied build, the Test view, All builds), All builds with Ogryn chosen, the open weapon picker, both weapons' sliders open: all clean.

### Known issues
- None found.


---

## Current status
- Group 1 (editor bar, pinned bar, tabs): done, `c814a3f`.
- Group 2 (Gear tab): done, `edf6b4f`.
- Group 3 (Talents tab): done, `ca8717c`.
- Group 4 (Analysis tab, Breakpoints table, Test view): done, `4c0f611`.
- Group 5 (class filter on All builds): done, in the commit that carries this line.
- All of step 6's scope is converted. Not done here, by design: the private listing (the reviewer publishes), deleting old rules (step 8). `tests/respcheck.py` (nine sizes) was not run.
- The numbers: the copied sample build's tiles, Breakpoints and Survivability were compared with the recording at the end of every group (laptop) and equal it, text for text (`ed_*` "numbers equal" checks, all passing in the last run).
- Commit trailers: "Claude Opus 5.5", from this session's instructions (the step 7 brief's "Fable 5.2" line was not used, as in step 7).

## What step 8 needs from this work
- **Tokens:** `--c-good` lives in the step 6 section as its own `:root` rule; move it into the tokens block at the top (and into `assets/legal.css`'s copy if the static pages ever need it). `--won` is now unused by converted pages except through old rules.
- **Old rules now unused by the editor** (check against the pages below before deleting): the whole game-style weapon card: `.gcard`, `.gcard.on`, `.gc-top`, `.gc-tag`, `.gc-name`, `.gc-rar`, `.gc-img`, `.gc-swap`, `.gc-mid`, `.gc-bars`, `.gc-bar` (and its range-thumb rules, including the touch ones near the end of the polish layer), `.gc-perks`, `.gc-bls`, `.gc-bl`, `.gc-warn`, `.gc-none`, `.gcards` grid (the editor now uses `.gcards.rows`); keep `.gc-noic` only if the picker still needs it (hidden there now). The curio card: `.cur-card`, `.cur-card.gstyle` and its `::before/::after`, `.cur-perk`, `.roll-fixed`, the `.cur-grid` 3-column rule for the editor. The Selected node panel: `#nodeSec` rules, `.tree-info`, `.node-x`, `body.node-sheet …`, `.warnTxt` (the `#nodeSec` markup itself can go once `showInfo` and `useClass` stop writing `#treeInfo`). The editor bar: `.topbar .chg`, `.topbar select`, `.topbar .seg`, `#clsName` per-class colours, `.cls-name` size, `.hdr-diff` fonts, `#combat` / `.seg.seg-sm` sizes. Tabs: `.tabs` box and mask, `.tabs button.on` gradient and `::after`. Tiles: `.st`, `.st.main`, `.st b` display font, `.st.ehp-st b` gold. Buff cards: `.bl` box, `.bl.on`, `.bl.na{opacity}`, `.bl>input.vh-cb`, `.bl-kind` gold pill, `.cs-tag` filled pills, `.bl-ic` float. Gear: `.radio-row`, `.chip` inside it, `.mod input/select`, `.btn-add`, `.atk-slot` sizes, `.slotbar`. Picker: every `.gpick*` rule from about line 704 to 721 and the 1958 focus rule (the step 6 section restyles all of it). Analysis: `.bp .grp td` (both), `.bp2 th.bp-slot` gold, `.bp td.htk` display font, `.best`, `.best h2`, `.best-slot`, `.bcard.na`, `.ehp`, `.ehp-big`, `.ehp-sub div`, `.formula` monospace and box, `section.fold`, `.filter`, `.filter button`, `#wGrid input`, `details.prio summary`, `.acc section/.eng/.ehp` overrides from line ~1228. Test view: `.cond`, `.cond-strip`, `.cond-build`, `.cond-box`, `.tst-left` box, `.tst-sw` sticky bar, `.tst-end button`, `.atk-pick` box, `.cond .tier-h`, `.stp button`, `.primary` on `#tstToCond`, `.chg` on `#condBack`, `#condReset`, the steppers, `#mvReset`, `#restoreMine`. Compare: `.cx-tbl td.win{color:var(--won)}` (step 7's) is now overridden by `--c-good`.
- **`.chg`, `.seg`, `.primary`:** after this step nothing visible in the editor, the Test view or the build page uses them. A grep of `index.html` and the two scripts finds three left: `#cpRestoreBtn` (`chg`, on the class page, not in this step's scope), the always-hidden `.slotbar`'s `seg slotseg` and the hidden `#nodeSec`'s `node-x chg` (both can go with their markup in step 8; `respcheck.py` still queries `.seg button`, which now matches nothing visible, so update that selector to `.sgm button` when purging). `.primary` remains only where step 7 left it, if anywhere.
- **Pages and states the purge must be checked against (step 6):** the editor's Talents, Gear and Analysis tabs, each with an empty build (`/?resume=arbites`, fresh browser) and the copied sample (`/?l=sarb0xyz` → Copy & edit), at 390, 820 and 1440; the weapon, blessing and perk pickers open; both weapons' sliders open; a talent's box on touch after one tap (available) and after a second tap on a locked talent (the red reason); Larger tree at 1440; Analysis with all three rows open and a Breakpoints row's damage breakdown open; a custom row added under Other buffs; a curio with a blessing that has a value slider (Max Health); the Test view's Conditions and Results sides below 1100 px and the two columns at 1100 and above, with a stack stepper visible; the build page with Numbers open; compare; All builds with a class chosen and with no matches. Also Skitarii and Ogryn in the editor (other trees, other weapon pictures), which these tests did not open.
- **Open questions for Jordan or step 8:** the Test view's two gold buttons (build header and end line); the gold breakdown headings and "this hit" card inside a Breakpoints row; the build page's `heading-order` axe note in the breakdown (`.det-slot > h4`); the 25 px move of the editor's tree at 1440 when the first talent is picked (the pinned plain-words line grows to two lines; pre-existing); whether the state line should say "click" with a mouse.


## Reviewer's notes (4 Dec, after the build)
- Re-ran every suite: `r7_redesign.py` 1024 pass, `r6_fixes.py` 55, `r5_picker.py` 14, `r3test.py` 70, `r5_name.py` 24, `r1view_r2.py` `errors: []`, `test_phaseb.mjs` pass, `respcheck.py` no overflow at nine sizes.
- Looked at the editor's three tabs, the open stat sliders, the weapon and blessing pickers, the talent box, the Test view and All builds with a class chosen, at 390, 820 and 1440.
- Checked by hand on a phone-sized touch screen: first tap on a talent shows its box and picks nothing; a tap on another talent moves the box and picks nothing; a second tap on the same talent picks it; a third removes it. With a mouse one click picks. No "Selected node" panel or sheet shows.
- Opened the editor for Veteran, Zealot, Psyker, Ogryn, Hive Scum and Skitarii at phone and laptop sizes: trees draw, two weapon rows each, no sideways scroll, no script errors.
- Accessibility checker clean on the editor's Talents, Gear (sliders open) and Analysis (all rows open) tabs at phone and laptop sizes.
- Read the script changes word by word: the weapon row and curio rewrites, the class filter, and the tap handling (`TAP`, `pickFromTree`). No older style rule was edited or removed.
- **Changed in review:** the talent box's state line says "click to pick / click to remove" when the last pointer was a mouse and "tap to …" on touch (it said "tap" for both).
- Left as found, for step 8: the Test view has two gold "Back to the build" buttons (top and bottom of the page, same action); the build page with every Numbers row open reports one moderate heading-order note on an `h4` in the damage breakdown, which predates this step; inside a Breakpoints row's breakdown the "Melee / Ranged" heading and the "this hit" card are still gold.
