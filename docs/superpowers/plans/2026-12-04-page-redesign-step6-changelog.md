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

Commit: see Current status.

---

## Current status
- Group 1 (editor bar, pinned bar, tabs): done.
- Groups 2 to 5: not started.
