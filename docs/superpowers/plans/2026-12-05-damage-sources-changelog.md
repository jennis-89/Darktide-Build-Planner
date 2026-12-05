# Change log: "what adds the damage" in the Breakpoints breakdown, and the sweep

Brief: `2026-12-05-damage-sources-brief.md`. Approved look: `../specs/2026-12-05-damage-sources-mock.html` (screenshotted at 1180 and 390 before any code was written: `/tmp/sweep/mock/mock_1180.png`, `mock_390.png`).

## Part 1: the breakdown cards

### What changed, and where

- `assets/app-main.js`
  - New block just before `function calc()`, starting `/* ---- What adds the damage (the Breakpoints breakdown, Dec 2026) ----`. All global, so tests and the sweep call the same code the page uses:
    - `bdFigures(en, head)`: the bar and the three hit counts for one hit location.
    - `bdSources(en, head, F)`: the two lists (each line's damage).
    - `bdTalFx(k)`, `bdTalWords(k)`, `bdWords(f, val)`, `bdModWords(m)`, `bdPerkName(n)`: the words.
    - `bdTop(F, armourName)`, `bdList(kind, L, full, id)`, `bdNote(F, L)`, `bdBody(F, L, id)`: the markup.
    - Small helpers `bdFig`, `bdSigned`, `bdN`, `bdPl`, `bdArt`, `bdPct`, tables `BD_T`, `BD_W`, `BD_C`, `BD_CS`.
  - `bpWhy()` removed. Inside `calc()`, `detailFor(u)` now builds each card from `bdFigures`; the card for the location in use gets `bdBody(...)`, the other location gets `<details class="bd-more">` with the summary "What adds the damage", filled on its first `toggle` (worked out only when opened). The old grey bar, the `before →` figure and the `.bp-why` chip are gone. `#tgtName*`, `#summary*`, `#cleaveOut*` are unchanged.
- `assets/app.css`: token `--c-wpn:#e58a4e` in the tokens block; the step 8 `.bp-why` rules (5 rules) removed; new section at the end `/* ==== damage sources: … ==== */`. New classes: `bd-seg`, `s-base`, `s-tal`, `s-wpn`, `bd-key`, `bd-none`, `bd-hits`, `bd-now`, `bd-am`, `bd-cols`, `bd-list`, `bd-tal`, `bd-wpn`, `bd-lh`, `bd-lt`, `bd-dot`, `bd-cnt`, `bd-empty`, `bd-tbl`, `bd-n`, `bd-w`, `bd-bar`, `bd-d`, `bd-note`, `bd-more`, `bd-in`. Kept: `.arm`, `.arm.target`, `.arm.dim`, `.arm-top`, `.arm-name`, `.arm-sub`, `.dmg`, `.meta` (the hit counts row is `div.meta.bd-hits`).
  - The detail row's cards stack at full width (`.bp tr.detail .out` is a column now, was a 220 px auto-fit grid).
  - `.det-slot .arm.dim{opacity:1}`: the other location's card was at 86% opacity; at that strength greyed lines would drop under 4.5:1. The card in use is told apart by its gold outline and "· this hit".
  - The two lists sit side by side, one column at 700 px and under (`@media`) and whenever the card is 560 px or narrower (`@container`, the card is `container-type:inline-size`).
  - Old rules that leak: `.bp tr.detail td` / `table.bp tr.detail td` (background and 12 px padding) reach the list cells; overridden by `table.bp tr.detail table.bd-tbl td`. Global `details>summary::before{content:'+ '}` (gold) replaced on `.bd-more` by a muted chevron. No `!important` added.
- `assets/legal.css`: `--c-wpn` added to its copy of the tokens.
- `index.html`: the note under the table now ends "…open the row to see the count without them and what adds the damage."

### How each figure is worked out (all inside the slot's state, for one hit location; `S = {...state, weak: head}`)

| Figure | Worked out as |
|---|---|
| Damage per hit (the build) | `hit(ai, {tal:true, ...ectx(en), hp75:false}).dmg`, as the old card |
| Base hit | same with `{...S, picked:[], mods:[], bl:{}}` and `tal:false` |
| Talents | build − build with `tal:false` (the table's "without talents"; `picked:[]` agrees on the sample, but not where talents switch on blessings or for Veteran's class passive, so `tal:false` is used) |
| Weapon | build with `tal:false` − base hit |
| Hits to kill / Without talents / Without talents, blessings or perks | `htk(hp, hp75:true damage, hp75:false damage)` for the build, `tal:false`, and the base state |
| A talent's line | build − build with that node removed from `picked` |
| Start-node talent (Veteran: Volley Fire, counted until another ability is picked) | build − build with that talent's `fx` hidden for the call (restored in `finally`) |
| Class passive (Veteran: +25% ranged damage) | build − build with `cls.base` hidden for the call (restored in `finally`) |
| A blessing's line | build − build with `bl[name].on=false` |
| A perk's or Other buff's line | build − build with that row removed from `mods` |
| Thin bar width | line ÷ build damage, of its track (capped 0 to 100%; no bar for 0 or negative) |
| Segment widths | each part ÷ (sum of the parts that are not negative) |

Lines are sorted largest first (to 1e-6), ties in build order. A line shows "0" and is greyed when taking it off changes nothing (|d| < 1e-9), "+<1" if it rounds to 0 but is not 0.

Reasons on a greyed weapon line: "does not apply to a <enemy>" for an armour perk/buff whose armour the enemy does not have at any location, a tag perk (Elites, Specialists, Groaners/Poxwalkers) the enemy lacks, or a stagger blessing on an enemy that cannot be staggered; "does not apply to <armour>" when only this location's armour differs; otherwise "adds nothing to this hit". A greyed talent line keeps its words and adds " · adds nothing to this hit".

### Effect type to words

| Type (`fx.t` / mod type) | Words |
|---|---|
| dmg | +X% damage (+X% melee damage / ranged damage when `w` is set) |
| str | +X% strength |
| ws | +X% weakspot damage |
| fin | +X% finesse |
| crit | +X% critical hit damage |
| critws | +X% weakspot critical hit damage |
| rend | +X% rending |
| brit | +X% brittleness |
| tmod, tmul | Enemy takes +X% damage |

Conditions: boss "vs monstrosities", monster "vs Ogryns and monstrosities", elitespec "vs elites and specialists", elite "vs elites", ogryn "vs Ogryns", captain "vs captains", hp75 "vs enemies above 75% health", weak "on weakspot hits", crit "on critical hits", heavy "on heavy attacks", warp "with warp attacks", nonwarp "with non-warp attacks", `arm:a,b` "vs A and B". Stacking talents show `v × stacks + b` (as `activeTalents()` counts it) and ", as counted at Max buffs" (Cold / Flowing). Zealot's Fury of the Faithful charge and Shroudfield backstab extras are added to their talent's words when ticked. Blessings use their own description from `blList()` (trailing full stop dropped). Perks: short name ("Damage (Carapace Armoured Enemies)" → "Damage (Carapace)") and "+25% damage vs Carapace" / "vs elites" / "vs specialists" / "vs Groaners and Poxwalkers".

### Calls I made

- Perks with no damage effect (type `info`: Block Efficiency, Stamina, Reload Speed, crit chance…) are not listed, the same rule as talents with no damage effect. The heading count ("2 blessings, 2 perks") counts the listed lines.
- The last sentence of the note is chosen from the figures: "multiply each other, so the lines add up to more" when a list's lines add up to more than its part, "reach a cap or overlap… less" when less, both, or "add up to their part".
- The list name ("Talents", "Weapon") labels its table through `aria-labelledby`; the wrappers are plain `div`s (as `section`s with a name they became duplicate "region" landmarks, which axe flags).
- Tables: the name cell is `th scope="row"`, column headers `th scope="col"`.

### Tests

`tests/r7_redesign.py`, group `fin`: the nine `bp-why` checks replaced by 25 checks (helpers `BDCARD`, `BDFIT`). Seen failing first: the new file run against c969711 gave 13 failures (every new figure, list, bar, details, `bpWhy` gone, empty build, contrast). `look()` no longer exempts `.bp-why`. `fin` after the change: 88 passed, 0 failed.

`tests/r7_editor_numbers.json`: only `bp` re-recorded (laptop and phone). Proof first (`/tmp/sweep/work/nums.py`): the copied sample build in the editor's Analysis tab, before (c969711) and after; with the detail row removed the Breakpoints text is equal (1,592 characters, laptop and phone); tiles, verdict, Survivability, effective health, LAST_SUM, numBp and numStats are equal before and after and equal the recorded file.

Time to open the Crusher row on the sample build (the click, which redraws the table and both weapons' breakdowns): 28 ms (laptop, this machine).

## Part 2: the sweep (`tests/sweep_sources.py`)

Run: `python3 tests/sweep_sources.py [part1] [part2] [--seed N] [--class a,b]` (default seed 20261205; starts its own server on 8773 and stops it).

**Part 1** (laptop, no pictures). Classes: arbites, skitarii, hivescum, ogryn, veteran, zealot, psyker (all of `CLASSES`). Every family and mark `FAM` offers in each slot. Builds per class: empty; seeded random (random legal talents to the full point count, random stacks and a few switched off, up to 2 random blessings with random stacks, 2 random perks with random values, sometimes a random "Other buffs" row, a random attack including heavy/special/aimed, Special active and the Zealot toggles at random); a second seeded random build with Weakspot hit and Critical hit ticked and Cold buffs. Enemies (chosen to cover every kind, body and head armour and tag): Reaper (elite Ogryn, Flak/Unyielding), Groaner (horde, Unarmoured), Scab Trapper (specialist, Maniac), Beast of Nurgle (monstrosity, Unyielding, no head), Scab Shooter (infantry, Flak), Karnak Twin (captain, Flak/Carapace), Poxwalker (horde, Infested), Scab Rager (elite, Carapace/Flak), Dreg Captain (cultist captain, Flak). Every hit location. Checks per card: no script error and no NaN/undefined/Infinity in the drawn text or its style/aria; base + talents + weapon = damage within 0.05; damage and hits equal the table's own `enemyCalc` for the hit in use, and the without-talents count; every line equals build − build with that source off, recomputed from `hit()` by the test; every picked talent, switched-on blessing or mod that is not listed changes nothing; figures and thin bars as drawn; segments 0 to 100% adding to 100%, or no bar and the no-damage sentence.

Counts (seed 20261205): 7 classes, 330 class × weapon (156 melee, 174 ranged), 3 builds, 9 enemies, **16,830 cards**, 103,725 list lines recomputed, 0 faults. Seeds 1 and 2: 16,830 cards each (111,096 and 105,818 lines), 0 faults. Part 1 takes about 20 s.

**Part 2** (phone 390×844 touch, tablet 820×1180 touch, desktop 1440×900): per class a seeded random build with both weapons, the class's longest damage-talent name reached first and a weapon carrying the class's longest blessing name switched on; Analysis tab, Breakpoints (All groups), four breakdowns of different kind and armour (a different start for each class), both locations' lists open. Layout checks with the page's own boxes: no sideways scroll, nothing wider than its parent or the card, no two text boxes overlapping, the bar inside the card and its segments filling it, every figure visible and inside its row, nothing clipped. Then the build page (`sarb0xyz`, `sarb2xyz`) and the Test view (Results tab on phone) at the three sizes, three breakdowns each. 111 open breakdowns checked, 0 faults. Pictures: `/tmp/sweep/<class>_<phone|tablet|desktop>.png` (21), `build0_*`, `build2_*`, `test_*` (9), and three picked as worst: `worst1_ogryn_desktop_explosion.png`, `worst2_veteran_desktop_negative.png`, `worst3_arbites_phone_long_blessing.png`. Every one was looked at.

### Faults the sweep found, and fixes

1. **Concussive (and any talent that changes a hit only by switching other things on) was not listed** though taking it off changed the hit by up to 400 (e.g. seed 20261205, arbites, random build, Munitorum Mk III Shock Maul atk 2, Dreg Captain head: 405.9). Fix: a picked talent with no damage effect of its own is listed when taking it off changes the hit, with words from `bdLinkWords()` (Concussive: "Melee weakspot hits count as staggering, so stagger bonuses apply"; Lone Wolf; an "always on" enabler from `PROMOS`; otherwise "Switches on/off other bonuses for this hit"). The sweep now expects these lines.
2. **A test bug**: the sweep read `undefined` from its own code on no-damage cards (Scab Rager with some guns). Fixed in the test.
3. Found by looking: Veteran with Infiltrate as the only ability showed "Infiltrate +30% damage −139" on some hits with no reason. Taking Infiltrate off brings back Volley Fire (the start node counts until another ability is picked), which is larger. The line now reads "+30% damage; without it Volley Fire counts". The note's sentence for lines that add up to less says "reach a cap or replace one another".
4. Found by looking: a perk whose armour is only on the other location read "does not apply to Flak"; now "does not apply to Flak armour".

### Engine figures not changed (listed for the reviewer, not this feature)

- An explosion-only attack (`attack().ex`, e.g. Ogryn Blastoom Mk III Grenadier Gauntlet "Aimed (ADS) · explosion only") has no weakspot, so `zoneOf()` gives the body for the "Head (weakspot)" card and both cards show the body figures. The same was true of the old cards. Picture: `worst1_ogryn_desktop_explosion.png`.
- Hand-Cannon ("+60% Rending on Critical Hit") is in `BL_ALWAYS` and adds its rending to hits without Critical hit ticked (seen on Skitarii, Agripinaa Mk XIV Quickdraw Stub Revolver, Scab Trapper body: +103). Reproduce with part 2, seed 20261205, skitarii.

## Status

Parts 1 and 2 done and pushed. Next: every suite, the capture round and its diff against c969711.

## Suites, capture round and review (5 Dec)

- **Suites on the final code** (builder's run): `r7_redesign.py` 1,112 pass, 0 fail; `r6_fixes.py` 0 failed; `r5_picker.py`, `r3test.py`, `r5_name.py` all passed; `r1view_r2.py` `errors: []`; `respcheck.py` no overflow at nine sizes; `test_phaseb.mjs` passed.
- **Capture round** (478 captures) against the code before this work (`c969711`): 412 identical, 66 differ. Every one that differs is a state whose page shows the Breakpoints table with a breakdown open, or the reworded note under it: `b0_all`, `b0_bp`, `b0_breakdown`, `b0_stats`, `b2_all`, `b2_breakdown`, the six other classes' `bx_*_all`, the editor's `ede_ana`, `ede_ana_closed`, `ede_focus_field`, `ede_tab_focus`, `edf_ana`, `edf_breakdown`, and the Test view's `tv`, `tv_best`, `tv_breakdown`, `tv_changed`, `tv_prio`, `tv_results`. Nothing else moved.
- **Accessibility checker** on every captured state at 390 and 1440 (322 states): no findings.
- **Reviewer's own checks:** the sweep's first part run again with a seed the builder did not use (4242): 16,830 cards, 113,084 lines, 0 faults. `r6_fixes.py` and the `fin` group (88 checks) re-run: pass. The Crusher card's figures match a separate hand run of the engine made for the example picture before any code was written (162.4 / 196.3 / 185.6; lines 71, 48, 32, 32, 32 and 147, 109, 80, 0). Screenshots looked at for every class at phone, tablet and desktop, plus the three the builder picked as worst.
- **For Jordan, mechanics (not changed here):** Hand-Cannon's "+60% Rending on Critical Hit" is counted on hits without Critical hit ticked (it is in the engine's always-on list); an explosion-only attack shows the body figures on its "Head (weakspot)" card because an explosion has no weakspot.
