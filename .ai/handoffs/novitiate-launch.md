# Sisters Novitiate: launch prep (prepared 2 Dec 2026, launch 7 Dec)

Source: Fatshark, "Feature Highlight: Sisters Novitiate Weapons" (playdarktide.com, 20 Nov 2026). The article has no numbers, mark names or blessings; all of that comes from the game files after the patch. Class name as written: **Sisters Novitiate**.

## Done in PR #13 (backend prep, nothing visible)
- Server: `novitiate` added to `CLASS_IDS` (`functions/_builds.js`) and the `schema.sql` comment. Builds for the class can be saved, listed and counted from launch; the planner only sends it once the class is in `CLASSES`.
- Weapon data: the 17 existing weapon families the article lists are tagged `"Sisters Novitiate"` in `c` (38 marks). Data file re-hashed: `assets/db.41f0143f92.js`.
- `onlyCls(w)`: "<Class> only" labels count only classes already in `CLASSES`, so Heavy Eviscerator and Purgation Flamer still say "Zealot only" until launch.

## Existing weapons (planner family names)
Melee: Assault Chainsword, Assault Chainaxe, Heavy Eviscerator, Heavy Sword, Combat Axe, Tactical Axe, Shock Maul (the generic one, not the Arbites maul), Crusher.
Ranged: Infantry Autogun, Braced Autogun, Vigilant Autogun, Shredder Autopistol, Purgation Flamer, Combat Shotgun, Double-Barrelled Shotgun, Huntsman's Shotgun, Quickdraw Stub Revolver.
Excluded by the article: Boltguns and Bolt Pistols. Check on launch that no other family is shared (the article doesn't say the list is complete).

## New weapons (need game data on launch)
| Weapon | Slot | What the article says (no numbers) |
|---|---|---|
| Mace of the Righteous | Melee, mace | Three-segment heat meter fills on hit and decays; full meter sets the weapon alight and applies Burn. Special spends 1/3 of the gauge for a smoke cloud (some Burn, blocks gunner line of sight). Strong stagger, good vs hordes. |
| Penitent Eviscerator | Melee, chain | Lights are sticky strikedowns (saw through); heavies are wide high-cleave sweeps that stick only when stopped. Special is a unique attack (not an activated special): horizontal swing, heavy damage to whatever is stuck; tap = quick, hold = rev for more damage; direction follows the previous swing. |
| Novitiate Blade and Shield | Melee, sword and shield (two marks, different movesets) | Blocks unblockables (Crusher overheads) and frontal ranged fire. Heavy wind-up holds the shield up. Special spends Faith to bless the shield: cheaper block stamina, stronger bashes, longer push. |
| Novitiate Blade | Melee, sword | Heavy wind-up blocks melee. A block buffs the next strike (riposte). Two modes: Vanguard (default, wide heavies) and Strikedown (thrusts); special during a heavy wind-up thrusts and switches mode. Special otherwise spends Faith to bless the blade (better vs Infested and Unyielding). |
| Hand Flamer | Ranged, flamer | Compact flamer: more mobility, faster draw and reload; less power, reach and magazine. Primary: one staggering burst. Secondary: stream. Special: overcharge stance, much stronger flames, double ammo use. |
| Condemnor Stakethrower | Ranged, semi-auto crossbow | Accurate, slow, long range, solid damage without weak spots. Primary hip, secondary braced. Big magazine. Special spends a little Faith to bless the top bolt: extra damage and Sanctification. Pins corpses to walls 10–20% of the time (cosmetic). |
| Meltagun | Ranged, heavy (melta) | **Also Veteran, free for everyone.** Beam destroys flesh and armour, sets nearby enemies alight; fast damage fall-off with range; limited magazine and reserve; fixed beam length per ammo point; slows the user while firing. Primary hip, secondary braced (slower, more control, longer). Special: bash. |

## New mechanics to model
- **Faith**: new class resource spent by the Blade, Blade and Shield and Stakethrower specials. Need: max, gain rules, costs (source).
- **Burn**: Mace, Hand Flamer, Meltagun and the Mace smoke; several talents use burning enemies. The DoT simulator (roadmap Phase II) should cover it.
- **Sanctification**: from the blessed bolt; details due in a later Feature Highlight.
- Heat meter (Mace), blade modes (Novitiate Blade), rev hold (Penitent Eviscerator) are per-weapon states, like Arbites special actives.

## Launch-day checklist (7 Dec)
1. Update the game source (Aussiemon/Darktide-Source-Code after the patch) and confirm the patch number. Label every number with it.
2. Extract the new weapon templates, damage profiles, stats (base_stats lerps), blessings and perks, and the Sisters talent tree. The db generator isn't in the repo: write or recover an extractor and keep it in the repo this time.
3. Add `TREE_NOVITIATE` / `TAL_NOVITIATE`, talent icons, a `CLASSES.novitiate` entry (`wc:"Sisters Novitiate"`, key `dt-novitiate-bp-v1`, default weapon) and move the class out of `SOON`.
4. Add the 7 new weapon families to the data (Meltagun tagged Veteran too) and re-hash `assets/db.*.js`.
5. Swap the Fatshark key art for Jordan's own banner and tree screenshots; drop the "Art: Fatshark" credit (art rule).
6. Model Faith, Burn and the per-weapon states as far as the source allows; label anything unverified Theory.
7. Refresh the built-in `#classGrid` cards from `showFront()`, run `r5_picker.py`, `r3test.py`, `respcheck.py`, then the Impeccable check at 390/1024/1440.
8. Check share links, saving, listing and counts for a novitiate build on staging, then live.
