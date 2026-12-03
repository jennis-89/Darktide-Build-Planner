# Page redesign: design (4 Dec 2026)

Status: **waiting for Jordan's approval.** Nothing is built. Branch: `page-redesign` (cut from `main` at `26b10ee`).

## Why
A peer reviewed the live site on 3 Dec and proposed a calmer build page (two mockups: the build page, and the same page with an author's guide and changelog). Jordan wants the whole site redrawn along those lines. The peer's points that are still true after the 4 Dec release, and that our own eight reviewers and Impeccable also raised:

- The talent tree is too small on desktop (about 18 px talents) and its text appears in a panel away from the talent.
- Weapons and curios are large orange cards; cards sit inside cards; lines everywhere.
- Seven equal buttons in the build header and no navigation across the site.
- No system in the styling: 25 font stacks, 123 forced overrides in `assets/app.css`, a separate theme per class. Every fix is made several times.
- A visitor cannot make their own copy of a build.

## What Jordan decided (4 Dec)
1. **Whole site at once**: home, class list, build page, editor, My builds, profile, compare, moderation, dialogs, legal pages. One release.
2. **The mockup's way for class identity**: one font and one layout everywhere. A class keeps an accent colour, its icon and a slice of its art in the page header. Class display fonts stay for class names on the home and class pages only.
3. **Include**: Copy & edit, and a top navigation bar. **Leave room for** (server work later): Guide and Changelog, Discussion.
4. **Foundation**: redesign on the current code now. A staged rewrite plan (React, TypeScript, build step) is written up separately for a decision after the Novitiate launch.

## Goals
- Every page uses one set of design tokens and one page frame.
- The build page reads top to bottom in one scroll, in this order: header, weapons, curios, talents, numbers.
- A talent's text appears beside the talent, on hover or tap, on every screen size.
- One primary action per page.
- A visitor can copy a build into the editor.
- The old per-class rules and the override layers are deleted, not covered over.

## Non-goals
- The rewrite (separate plan).
- Splitting the data file by class (belongs with the rewrite plan or its own pass).
- The server side of Guide, Changelog and Discussion.
- Any change to the calculation engine or its numbers.

## Anti-goals (it fails if any of these happen)
- A number on the page changes value because of the redesign.
- A link people already shared stops working (`?l=`, `?b=`, `?class=`, `?cmp=`, `/s/<code>`).
- Patch tags, the amber "before patch" warning, or the plain-words result become harder to find.
- Keyboard use or the accessibility scan gets worse than the 4 Dec release (focus return, no scan failures, no sideways overflow from 360 to 2560 px).
- Phone speed scores fall below the 4 Dec release (home 91, class 76, build 78).
- Placeholder content ships: no fake comments, no search box that does nothing.

## Constraints
- Vanilla JS, no build step. Three files (`assets/app.css`, `assets/app-main.js`, `assets/app-community.js`) stamped by `tools/stamp.py`.
- The Novitiate patch lands on 7 Dec. This redesign will not be finished by then, so the Novitiate launch goes out on the current look from its own branch, and `page-redesign` merges `main` afterwards.
- Art: Jordan's own screenshots only.
- Difficulty: Auric and Havoc only.

## Approaches considered
1. **Another layer on top of the current stylesheet.** Fast to start. Rejected: it is how the stylesheet reached 123 forced overrides, and Impeccable has flagged the drift in every round.
2. **New stylesheet from tokens, old rules deleted page by page (chosen).** Write the tokens and the page frame first, then convert one page at a time on the branch: new markup in that page's render functions, new rules written against tokens, that page's old rules deleted in the same commit. The private listing is updated after each page so Jordan sees progress; nothing goes live until all pages are converted.
3. **Rewrite in React now.** Rejected for this piece of work by Jordan's fourth decision; planned separately.

## The design

### Tokens (one file section at the top of `app.css`)
- **Font:** Barlow for all working text (already shipped, so no new download). Class display fonts only for the class name on the home cards and the class page heading. Target: 9 font families down to Barlow plus the class display faces, loaded only on the two pages that show them.
- **Sizes:** four (13, 15, 18, 24 px). **Weights:** two (400, 600).
- **Colour meanings:** gold = selected or the primary action; red = a problem (a breakpoint missed, an error); amber = out of date; one accent per class for links and the header rule. Neutrals for everything else.
- **Controls:** three heights (32, 40, 44 px on touch), three corner radii.
- **Lines rule:** sections are separated by space and a heading. A line only goes between sibling rows (weapon and weapon, build and build in a list). The page header is the only tinted block.

### Page frame (every page)
- Slim top bar: site name, **Builds**, **Classes**, **New build**, and on the right the login button or the account menu (this also answers the missing account button in the editor).
- One column, 1232 px at most, same gutters on every page; one footer.
- Search is not drawn until it works (builder's call, see below).

### Build page (follows the mockup)
1. **Header:** title; class, author, saved date, views, patch tag on one line; tags; the author's description. Right side: vote, **Copy link**, **Copy & edit** (gold), and a "more" menu holding Compare and Report. Class art fades in from the right.
2. **Weapons:** one row each: picture, slot, name, the five stats as numbers, two blessings with their text, perks. A line between the two rows.
3. **Curios:** one line each, side by side on wide screens. Empty slots are not drawn.
4. **Talents:** the tree at the full column width, talents about 50 px on desktop and no smaller than 33 px on a phone (it scrolls sideways there if needed). No side panel. Hover, keyboard focus or tap shows a small box beside the talent: its type, name and description with the numbers highlighted. Picked talents and their links are bright; the rest dimmed. The list of talents by name stays underneath for keyboard and screen-reader users.
5. **Numbers:** three rows that open: **Breakpoints** (closed: the plain-words result sentence; open: the table), **Survivability** (closed: effective health; open: the breakdown), **Synergies** (closed: how many are active and the main one). The conditions line (difficulty, buffs, game-data patch, bonuses counted) sits under the section heading. "Test this build" becomes **Change conditions** here, with Best changes inside it.
6. **Reserved places**, not drawn until they work: Guide and Changelog between Talents and Numbers (narrower reading column, as in the second mockup); Discussion at the end.

### Copy & edit
Opens the editor with a copy of the build as the visitor's own unsaved build, logged in or not. The editor header shows "Copy of <title> by <author>". Saving it creates a new build of the visitor's; the original is untouched. This replaces "Test this build" as the main action.

### Editor
Same frame and the same parts as the build page, with editing turned on: a weapon row opens the picker when chosen and expands to show its stat sliders; curio lines edit in place; in the tree, the box beside a talent carries the **Pick** or **Remove** button, so on touch a talent can be read before it is picked. The pinned bar keeps the number tiles. Tabs (Talents, Gear, Analysis) stay for now.

### Class page, home, the rest
- **Class page:** header with the class name in its display font and the art slice; filters on one line; builds as dense rows with a line between them.
- **Home:** the class cards keep their art and class-name fonts (this is where identity lives); everything else on the page uses the tokens.
- **My builds, profile, compare, moderation, dialogs, legal pages:** same frame, rows and controls.

## Order of work (each step ends with the private listing updated)
1. Tokens, page frame, top bar.
2. Build page.
3. Copy & edit.
4. Class page.
5. Home.
6. Editor.
7. My builds, profile, compare, moderation, dialogs, legal pages.
8. Delete what is left of the old themes and override layers; full checks (regression tests, overflow, accessibility scan, speed, Safari engine); independent reviewer round and Impeccable; then release on Jordan's word.

## Calls the builder made (Jordan can overrule any of them)
- Barlow as the one font, because it is already loaded.
- Search is left out of the top bar until it does something.
- Guide, Changelog and Discussion have reserved places but nothing is drawn for them on the live site.
- "Test this build" moves into the Numbers section as "Change conditions".
- The editor keeps its three tabs in this pass.
- The Novitiate launch goes out on the current look.
- Copy & edit asks before replacing an unsaved build the visitor already has for that class, and stores no "based on" credit on the server in this pass (the line shows in the editor only).
- A shared build on a phone opens with talents at 33 px or more and scrolls sideways if it must; this settles the open question from round three.

## Left to the builder
Exact colour values and spacing steps, the tooltip's placement rules at screen edges, how the weapon row collapses on a phone, and how tests are updated as selectors change.
