# Brief: "what adds the damage" in the Breakpoints breakdown, and a sweep across every class and weapon

You are building one feature of the Darktide Build Planner and then testing it widely. Jordan (the owner) approved the picture on 5 Dec; the reviewer will run every suite, look at your screenshots and read your changes before it is released to the live site the same day. Be exact about what you ran and saw.

Work in `/home/claude/darktide-build-planner` on branch `page-redesign` (head `c969711`). Read first:

1. `docs/superpowers/plans/2026-12-04-page-redesign-step7-brief.md`: its sections "What the site is", "How to build it", "Running things" and "Rules that are not negotiable" apply to you unchanged.
2. The end of `docs/superpowers/plans/2026-12-04-page-redesign-step8-changelog.md` ("Jordan's comment, 5 Dec: Breakpoints table and the breakdown's talents chip"): the code you are replacing.
3. `docs/superpowers/specs/2026-12-05-damage-sources-mock.html`: **the approved look.** Open it in Chrome at 1180 and 390 wide and screenshot it. Its figures are real (sample build `/?l=sarb0xyz`, Crusher, body, melee Light 1): use them as your first test.

Rules: vanilla JS, no build step. Run `python3 tools/stamp.py` after every edit to `assets/app.css`, `assets/app-main.js` or `assets/app-community.js`. Commit and push after each part (`git -c push.negotiate=true push -q origin page-redesign`). Never commit to `main`, never rebase or force-push, do not publish, open no pull request, do not spawn agents, never type or ask for secrets.

Servers: none are left running, and a background server is stopped after two hours. Start what you need **inside the same script or command as the run** and stop it at the end: `python3 -m http.server 8767` from the repo root for the suites (they expect that port), `python3 /home/claude/scripts/serve.py /home/claude/darktide-build-planner 8771` for screenshots and the capture net. Chrome is `/usr/bin/google-chrome` (Playwright); wait for `window.__dbpReady===true`. The JS files have very long lines: use `grep -o`, `cut -c` and `python3` slices, not whole-file reads.

## What exists now

Pressing a row of the Breakpoints table (`#bpBody`) opens a detail row (`showDetail`, `const detailFor=u=>{…}` in `assets/app-main.js`). For each weapon slot (`#outM`, `#outR`) it draws one card per hit location (`div.arm`, `.target` on the location in use, `.dim` on the others) with: the location and armour name, `before → after` damage, one grey bar, and a `.meta` line ("Armour modifier 67% → 92%", "Hits to kill 12", "Without talents 19", and a green `button.bp-why` chip whose note comes from `bpWhy()`).

The engine: `hit(ai,{tal,…ctx})` returns the damage of one hit (`.dmg`); `enemyCalc`, `zoneOf(en)`, `ectx(en)`, `enemyHP(en)`, `htk(hp,hiDmg,loDmg)` as used in `bpWhy()`; `withState(obj, fn)` runs `fn` with a different build state; `slotState("melee"|"ranged")` gives the state for one weapon. Damage sources are added up in `sum(type,k,ctx)` from three places: `state.mods` (perks, marked `perk:true`, and the visitor's own "Other buffs" rows), blessings (`state.bl[name].on`, listed by `blList()`), and picked talents (`state.picked`, effects in `TAL[NODE[i].k].fx`, used only when `ctx.tal`).

## What to build

Replace each card's body with the layout in the mock. Remove `bpWhy()` and the `.bp-why` chip, its styles and its nine checks in the `fin` group of `tests/r7_redesign.py` (replace them with the checks below).

**Each card, top to bottom:**

1. **Heading line** as now: location, armour name, "· this hit" on the one in use; on the right "damage per hit" and the damage with the build (one decimal, as now).
2. **The damage bar**, full width, three touching segments sized to their share of the damage with the build:
   - white (`--c-text`): **base hit** = the damage with no talents, no blessings, no perks and no "Other buffs" rows (`withState({...S, picked:[], mods:[], bl:{}}, …)`; keep the weapon, its stat sliders, the attack, difficulty and conditions);
   - green (`--c-good`): **talents** = damage with the build minus damage without talents (`tal:false`, or `picked:[]`: check they agree, and use whichever matches the table's "without talents" figure);
   - orange (new token `--c-wpn: #e58a4e`, added to the tokens block in `app.css` and to `legal.css`'s copy): **weapon** = damage without talents minus base hit.
   The three must add up to the damage with the build. Under the bar a key: "Base hit 162.4", "Talents +196.3", "Weapon blessings and perks +185.6" (write "Weapon blessings, perks and other buffs" when the build has an "Other buffs" row). The bar is `role="img"` with an `aria-label` that says the same in words. If a part is negative (a talent or blessing that lowers this hit), give it no segment, show its signed figure in the key, and size the others to add up to the bar. If the damage is 0 (the armour takes none), draw no bar and say "This hit does no damage to <armour>."
3. **Three hit counts**: "Hits to kill" (with the build, green as in the mock), "Without talents", "Without talents, blessings or perks". Use "—" where the engine gives no finite count. Keep the "Armour modifier 67% → 92%" figure on this row, as a fourth, quieter item.
4. **Two lists side by side** (one under the other at 700 px and under, and whenever the card is narrower than about 560 px):
   - **Talents**: every picked talent whose effects feed this kind of hit at all, largest first. A talent that adds nothing to this hit on this enemy is shown greyed with "adds nothing to this hit" (Jordan asked for these to stay visible). Talents with no damage effect at all are not listed. Heading right side: "5 change this hit".
   - **Weapon**: every blessing switched on for that weapon, every perk, and every "Other buffs" row, largest first, each marked "Blessing ·", "Perk ·" or "Other buff ·". One that does not apply to this enemy is greyed with "does not apply to a <enemy>" or "adds nothing to this hit". Heading right side: "2 blessings, 2 perks".
   - Each line: the name; under it what it gives in plain words; a thin bar; on the right the **damage it adds** = damage with the build minus damage with that one thing taken off (talent removed from `picked`; blessing's `on` set false; that row removed from `mods`), rounded to a whole number with a plus sign, "0" when nothing, a minus sign if taking it off raises the damage.
   - **The thin bar is on the same scale as the top bar**: its width is that line's damage as a share of the damage with the build (Opportunist's +147 of 544.2 is 27.1%). Green in the talents list, orange in the weapon list. Jordan asked for this scale by name.
   - "What it gives" for a talent comes from its effects (`fx`): write a small table from effect type to words ("+15% damage", "Enemy takes +15% damage", "+25% rending", "+10% melee damage", and so on for every type `sum()` reads), with the condition in words where there is one ("vs elites and specialists", "on weakspot hits"). Stacking effects show the value the engine counts at the current buffs level, followed by ", as counted at Max buffs" (or Flowing / Cold). For a blessing use its own description from `blList()`. For a perk use its name and value ("Perk · +25% damage vs Carapace").
   - Empty lists say "No picked talent changes this hit." and "No blessing or perk on this weapon changes this hit."
   - Lists are real tables (`th scope`), or lists with the figures readable by a screen reader; the bars are decoration (`aria-hidden`).
5. **The note** at the foot, as in the mock.

**Which cards show the lists:** the card for the location in use ("this hit") shows everything. The other locations' cards show parts 1 to 3 and put parts 4 and 5 inside a closed `<details>` with the summary "What adds the damage". This keeps the breakdown from tripling in length.

**Layout:** when a breakdown is open, the cards stack one under another at full width (today they sit side by side), so the two lists have room. Phone: everything in one column, no sideways scroll at 320 px.

**Where:** the editor's Analysis tab, a shared build's Numbers, the Test view, and anywhere else `detailFor` runs. One piece of code.

**Colour rules:** white, green and orange mean base, talents and weapon here and nowhere else in the card. Every text colour from the tokens; greyed lines use `--c-faint` (it passes 4.5:1 on `--c-surface`). No new `!important` unless an old rule forces it; say where if so.

**Speed:** the figures for a row are worked out when the row is opened, not for the whole table. Opening a row must stay under 150 ms on the sample build on this machine; measure it. Closed `<details>` on the other locations may work theirs out when opened.

**Table note:** under the table the hint says "…open the row to see the count without them and which talent does it": reword the end to "…and what adds the damage".

## Checks to write (in `tests/r7_redesign.py`, group `fin`, replacing the nine `bp-why` checks; see them fail first)

On `/?l=sarb0xyz`, Crusher row, melee, body card, laptop:
- key reads Base hit 162.4, Talents +196.3, Weapon blessings and perks +185.6; damage 544.2; the three segments' widths are 29.8%, 36.1% and 34.1% of the bar within 0.5 points and fill it;
- hits 12, 19 and 41;
- talents list, in order: Nuncio-Aquila +71, Retaliatory Force +48, then three at +32 (No Escape, Melee Damage Boost, Justified Measures in a stable order); weapon list: Opportunist +147, Damage (Carapace) +109, High Voltage +80, Damage (Maniacs) 0 and greyed with a reason;
- each thin bar's width equals its damage ÷ 544.2 of its track within 0.5 points;
- the other location's card has the closed "What adds the damage" and shows the lists when opened;
- no `.bp-why` anywhere; `bpWhy` is not defined.
Then: the same card on a phone and a tablet has no sideways scroll and no text cut off; the editor's Analysis tab and the Test view show the same figures; an empty build (`/?resume=arbites` in a fresh browser, any weapon) shows an all-white bar and the two empty-list sentences; the accessibility checker finds nothing with a breakdown open at 390 and 1440.

`tests/r7_editor_numbers.json` records the Breakpoints text including an open breakdown, so its `bp` entry will change. Re-record it, but **prove first that the table rows themselves did not change**: compare the text with the detail row removed, before and after, and show they are equal. Tiles, result line, Survivability and effective health must not change at all.

## The sweep (Jordan's words: "all classes and weapons … pc desktop, phone, tablet for each class … various weapon/blessing/talent set ups on various target types")

Write `tests/sweep_sources.py` (keep it in the repo). It starts its own server, and has two parts.

**Part 1, every class and every weapon, fast, no pictures.** For each class in `CLASSES` (all of them; list them in your report), for each weapon the class can use in each slot (every family and mark the picker offers), at laptop size: set the weapon, then for a fixed set of at least eight enemies covering every armour type and target kind (horde, infantry, specialist, elite, an Ogryn-sized elite, a monstrosity, a captain; unarmoured, flak, carapace, maniac, unyielding, infested, and any other the data has), work out the card's figures through the same code the page uses and check, for every hit location:
- no script error, no `NaN`, no `undefined`, no "Infinity" in any text;
- base + talents + weapon = damage with the build within 0.05;
- the damage and hits equal the Breakpoints table's own figures for that enemy and slot;
- every line's damage equals the build's damage minus the damage with that one source taken off, recomputed by the test straight from `hit()`;
- segment widths are between 0 and 100% and add up to 100% (or there is no bar and the "no damage" sentence).
Do this for three builds per class: no talents and no blessings; a seeded random build (random legal talent picks to the full point count, random blessings and perks switched on, a random attack choice including heavy, special and aimed where the weapon has them); and a second seeded random build with Weakspot hit and Critical hit ticked and the buffs level set to Cold. Print the seed with any failure so it can be replayed. Report how many class × weapon × enemy × location cards were checked.

**Part 2, what a visitor sees.** For each class, on a phone (390x844, touch), a tablet (820x1180, touch) and a desktop (1440x900): load a seeded random build with both weapons set, open the Analysis tab, open Breakpoints, and open the breakdown for four enemies of different armour and target kinds (not the same four for every class). For each open breakdown check with the page's own layout: no sideways scroll of the page or the card; no element wider than its parent; no two text boxes overlapping; the bar inside the card; every line's figure visible; long names (find the longest talent and blessing names in the data and make sure at least one build uses each) wrap without pushing the figure out. Save one screenshot per class per size of an open breakdown to `/tmp/sweep/<class>_<size>.png`, plus the three worst-looking you find, and **look at every one of them yourself** before reporting. Also run the build page (`/?l=sarb0xyz`, `/?l=sarb2xyz`) and the Test view at the three sizes.

Fix every fault the sweep finds, in the feature or in the engine wiring, and say what each was. If a fault is in the engine's existing numbers (not something this feature introduced), do not change the numbers: list it with the seed.

## Before you hand back

- Every suite: `python3 tests/r7_redesign.py` (all groups; about 17 minutes, run it in the background and poll), `tests/r6_fixes.py` and `tests/r5_picker.py` (each alone), `tests/r3test.py`, `tests/r5_name.py`, `tests/r1view_r2.py` (last line `errors: []`), `tests/respcheck.py`, `node tests/test_phaseb.mjs`. All must pass.
- One capture round with the safety net: `python3 tests/purge_states.py /tmp/sweep/cap --axe /tmp/sweep/cap_axe.json` (about 30 minutes; start a server on 8771 in the same script). The accessibility file must have no findings. Then run one more round on the starting code (`git worktree add /tmp/sweep/before c969711`, served on another port with `--base`) and `python3 tests/purge_diff.py`: **only captures that show an open breakdown may differ**; list them.
- Write `docs/superpowers/plans/2026-12-05-damage-sources-changelog.md`: what changed and where, the effect-type-to-words table, how each figure is worked out, every fault the sweep found and its fix, the sweep's counts, timings, the capture diff list, and anything you could not check.

## Hand back

Reply with: the head commit; the sweep's counts (classes, weapons, enemies, cards) and every fault found with its fix; each suite's result; the capture diff result and the accessibility result; the time to open a row; the paths of the screenshots; anything you kept, could not do, or think the reviewer should look at first. If you run short of room, stop at a clean, pushed point and say exactly what is left.
