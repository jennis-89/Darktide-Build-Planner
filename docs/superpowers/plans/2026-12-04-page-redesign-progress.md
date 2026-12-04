# Page redesign: progress (branch `page-redesign`)

Plan: `docs/superpowers/plans/2026-12-04-page-redesign.md`. Design: `docs/superpowers/specs/2026-12-04-page-redesign-design.md`.
Nothing here is live. Live is still `main` = `26b10ee`.

## Done (5 of 8), all on the private listing

| Task | Commit | What |
|---|---|---|
| 1 Tokens, frame, top bar | `6956198` | `--c-*` colours, Barlow, new top bar on every page |
| 2 Build page | `6928c84` | header, weapon and curio rows, tree with a box beside the talent, Numbers rows |
| 3 Copy & edit | `db3373b` | copies the open build into the visitor's editor, asks before replacing, Undo, "Copy of …" label |
| 4 Class page and Builds | `d19b667` | compact class header, one-line filters, dense rows, `/?builds` for every class, API `c` optional |
| 5 Home | `d3c3bfd` + follow-up | shared column, shared type outside the class names and mottos |

Private listing: artifact `3b66ce29-c09d-4ba7-8294-3d8b7df67df1`, see the last line of this file for the version.

## Left

6. **Editor** (largest): weapon cards → editable rows, curios, talent box with Pick/Remove, test mode's look. Known: dimmed "does not apply" talent cards have tags at 2.25:1 (same on live).
7. **My builds, profile, public profile, compare, moderation, dialogs, footer, legal pages.** The profile list already uses the new rows inside the old frame.
8. **Purge old rules, full checks** (Lighthouse against 91 / 76 / 78 on a phone, Safari engine, every width), independent reviewer round, Impeccable, handover. Release only on Jordan's word.

Also open: the staged rewrite plan (React/TypeScript) as its own document, for a decision after the Novitiate launch.

## Names that differ from the plan text

- Sizes are `--t1..--t4` (13/15/18/24 px) and control heights `--k1..--k3` (32/40/44 px). `--s2` was already taken.
- Page header classes are `pgh-*`, list classes `lst-*`, rows `.brow` / `br-*`, segmented control `.sgm`, field `.fld`. `.ph`, `.ph-note` and `.bl` were already taken.

## Calls made while building (each is small to reverse)

1. Talents on a shared build follow the window height, 36–50 px on wide screens; a flat 50 px made the tree 1,281 px tall on a 900 px laptop. One constant (`TREE_VIEW_LOW`).
2. The by-name talent list stays under the tree but starts closed; the box beside each talent does that job and the open list added about 900 px on a phone.
3. Copy & edit asks only when the editor holds a different build for that class with talents picked or a saved build open. It always keeps the earlier build for Undo.
4. The share box does not reuse the original's title on a copy; tags carry over.
5. The big class banner and the "All classes" back row are gone from the class page. The banner still exists in the editor.
6. Mottos on the home cards stay in each class's own face, so home still loads eight display faces. Captions and counts moved to Barlow.
7. The all-classes list has no index of its own. Fine at today's size; add `(vis, hidden, created)` if the table grows.

## Tests

`python3 tests/r7_redesign.py [frame build copy lists home]` (165 checks), plus `r6_fixes.py` 55, `r3test.py` 70, `r5_picker.py` 14, `r5_name.py` 24, `r1view_r2.py`, `respcheck.py`, `node tests/test_phaseb.mjs`. All pass at the commit below. axe is clean on home, class, Builds, build, editor and My builds at phone and laptop sizes. Lighthouse has not been re-run yet.

## Jordan's review comments, 4 Dec (done, `c666719`)
On a shared build: the by-name talent list is no longer shown (a plain copy stays for screen readers); the same in the editor and the test view (`f2e7649`). Removed from Survivability: the effective health explanation, knocked-down health, toughness damage while dodging / sliding, "Other toughness talents" with its note, the stamina note, and the paragraph under the run-around line. These also apply in the editor's Analysis tab, which shares the code.

Also fixed (`e68c97e`): the closed Synergies row said "None found" until the section had been opened; it now counts the synergies itself.

Also (`999c4f9`): the synergy key keeps each label beside its explanation on a phone.

Private listing version `1796349444-bf48` = commit `999c4f9` (files identical at later doc-only commits). Publish with base_version set to that.
