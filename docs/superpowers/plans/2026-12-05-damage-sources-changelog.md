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

## Status

Part 1 done. Next: the sweep (`tests/sweep_sources.py`), then every suite and the capture round.
