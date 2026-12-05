# Step 8 brief: clear out the old styles, fix the leftovers, measure everything

You are building step 8, the last step of the Darktide Build Planner page redesign. Steps 1 to 7 are done, reviewed and on the private listing. The reviewer will run every test, compare screenshots, read your changes and only then publish. Jordan (the owner) reads on a phone and wants plain words.

Work in `/home/claude/darktide-build-planner` on branch `page-redesign` (head `2cd28fc`; the code is the same as `e37eafd`). Read these first, in this order:

1. `docs/superpowers/plans/2026-12-04-page-redesign-progress.md`: the handover note.
2. `docs/superpowers/plans/2026-12-04-page-redesign-step7-brief.md`: **its sections "What the site is", "How to build it", "Running things" and "Rules that are not negotiable" apply to you unchanged.**
3. The last section of both change logs, `…-step7-changelog.md` ("What steps 6 and 8 need from this work") and `…-step6-changelog.md` ("What step 8 needs from this work"). They list the old rules believed unused and **every page and state the clean-up must be checked against**.
4. `docs/superpowers/specs/2026-12-04-page-redesign-design.md`: the colour and type rules.

**The one rule of this step: the clean-up must not change a single thing a visitor sees.** The only visible changes allowed are the named fixes in part C. If you cannot prove a rule is unused, keep it and list it.

Starting point (measure again yourself and record it): `assets/app.css` 230,944 bytes, 2,965 lines, 335 `!important`; `assets/legal.css` 5,150 bytes; 21 files in `assets/fonts`. The redesign's own styles start at `/* ==== frame (page redesign) ==== */` (line 2065); the tokens block is at the top; everything between is older work that the redesign overrides.

Servers: `http://localhost:8767` (plain, for tests) and `http://localhost:8771` (compressed, for screenshots and speed runs) serve the working folder and are already running. They stop after about two hours or if the workspace restarts. Check with `curl`; restart in the background with a two-hour limit: `cd /home/claude/darktide-build-planner && python3 -m http.server 8767` and `python3 /home/claude/scripts/serve.py /home/claude/darktide-build-planner 8771`. Do not use other ports for the suites; they expect 8767.

Run `python3 tools/stamp.py` after every edit to `assets/app.css`, `assets/app-main.js` or `assets/app-community.js`. `tests/r7_redesign.py` takes about 12 minutes for all groups: run it with `nohup` in the background and poll. Run `tests/r6_fixes.py` and `tests/r5_picker.py` alone, never beside another suite.

**Commit and push after each part** (`git -c push.negotiate=true push -q origin page-redesign`). Never commit to `main`, never rebase or force-push, do not publish, open no pull request.

## Part A: the safety net (build this before deleting anything)

Write `tests/purge_states.py`. It visits a fixed list of states and, for each, at 390x844 (touch), 820x1180 (touch) and 1440x900:

- saves a full-page screenshot to an output folder given on the command line;
- with `--coverage`, records which style rules matched (Chrome's rule-usage tracking through a CDP session: `CSS.startRuleUsageTracking` / `CSS.takeCoverageDelta`, or Playwright's CSS coverage), and writes the union across all states to a JSON file.

The state list must cover, at the least: home (fresh, and with the "Choose a class for your new build" heading); the class page for each of the eight classes (Arbites in full: sorted each way, a tag chosen, a search with no results, compare mode with two rows ticked, the Continue line, logged in and out; the other seven as loaded); All builds with and without a class chosen; a shared build `/?l=sarb0xyz` and `/?l=sarb2xyz` (as loaded; every Numbers row open; a Breakpoints row's damage breakdown open; the more menu open; the talent box open on a picked, an available and a locked talent; the Copy & edit question open); the Test view (conditions changed, Best changes shown); Build compare `/?cmp=sarb0xyz,sarb2xyz`; the editor for Arbites empty (`/?resume=arbites`, fresh browser) and filled (Copy & edit from the sample) on each of the three tabs, with: both weapons' sliders open, the weapon picker, a blessing picker and a perk picker open, the attack choice, a custom row under Other buffs, a curio menu, the talent box after one tap, Larger tree at 1440, Clear tree's confirm, the class banner / Change class open; the editor as loaded for the other seven classes; logged in (sample mode: `#loginBtn` → `#fkName`, `#fkRole` → `#fkGo`, wait 5 s) as user, moderator and owner: the account menu open, My builds (with builds, empty, a row's menu open, delete armed), Profile, another author's page `/?u=seedUsr1`, the moderation page `/?mod` on each tab with a report open; every dialog open (Share when logged out and logged in, Save, Report, Rename/Delete, sign-in, the copy question, patch notes if there is one); a toast and a snackbar showing; the footer; `roadmap.html`, `privacy.html`, `terms.html`, `404.html`; keyboard focus on a top-bar link, a button, a list row, a field and a talent; hover on a button, a row and a talent at 1440; an empty and a loading list (`.lst-skel`); an error state where the sample server lets you force one.

Use the lists in the two change logs and read `tests/r7_redesign.py` for how each state is reached. If a state in those lists is missing from yours, add it. Aim for 150 or more captures per width.

Then:

1. Run it twice on the untouched code into `/tmp/s8/base1` and `/tmp/s8/base2`. Write `tests/purge_diff.py` (PIL: compare two folders, report per file the count of differing pixels and save a difference image). Anything that differs between two runs of the same code is noise (relative dates, caret blink, animation): make the capture stable (freeze `Date`, disable animations and transitions with an injected style, hide carets, wait for fonts and images) until base1 and base2 are identical. **The net is only worth anything once two runs of the same code give zero differences.**
2. Commit the two scripts.

## Part B: the clean-up

Delete an old rule (anything above the `frame` marker, plus anything in the redesign sections that only exists to beat an old rule) only when **both** hold:

- coverage from part A never matched it at any width, and
- no class name, id or attribute in its selector appears in `index.html`, `assets/app-main.js`, `assets/app-community.js`, `assets/db.*.js` (class names built from data), `roadmap.html`, `privacy.html`, `terms.html` or `404.html`. Mind names built in script by joining strings (`"gc-"+x`, `cls+"-on"`): search for the stem, and when unsure keep the rule.

A rule on the change logs' "believed unused" lists still has to pass both tests.

Work in passes, smallest risk first, and after **each** pass: stamp, re-run `purge_states.py` into a new folder, run `purge_diff.py` against `base1`, and fix or put back anything that differs. Zero differing pixels is the bar. Suggested passes:

1. Whole dead components (the game-style weapon card `.gcard…`/`.gc-*`, `.cur-card…`, `.slotbar`/`.slotseg`, `#nodeSec` and the phone sheet, the old banner and back row, and the rest of the change logs' lists).
2. Other never-matched old rules, a few hundred lines at a time.
3. Rules that are matched but entirely overridden by a later redesign rule (every declaration loses). Only where the diff stays at zero.
4. `!important`: where the old rule it had to beat is gone, drop the `!important` (and any doubled-up selector that was only there for weight). The plan's target was under 30 forced overrides in the whole file; get as close as you safely can and list what remains and why.
5. Per-class rules: `body[data-cls=…]` rules should end up setting only `--c-accent`, the class face `--f-cls` and class art. Remove or fold anything else that passes the tests above.
6. Tidy: move `--c-good` into the tokens block at the top of `app.css` (delete its separate `:root` rule in the step 6 section); remove old colour variables no rule reads any more (search the scripts too: some are read with `getComputedStyle` or set inline); keep `legal.css`'s copy of the tokens identical in value to `app.css`'s.

Do not reorder surviving rules (order decides which rule wins). Do not rename anything. Do not reformat lines you are not deleting, so the reviewer's diff is deletions only. After the last pass run every suite (list at the end) and commit.

Dead markup and script, only after the styles are done and with the same proof: `#nodeSec` and its handlers, `.slotbar`, `#cpBackRow`. Remove an element only if no script reads or writes it (`getElementById`, `querySelector`, `$()`), or remove those lines too if they are plainly dead; when in doubt leave it and list it. The diff must still be zero.

## Part C: the named fixes (the only visible changes; one commit, after part B is clean)

For each: write or extend a check in `tests/r7_redesign.py` (a new group `fin`), see it fail, fix, see it pass. After this part, re-capture and list every capture that changed against `base1` with one line saying why; nothing else may differ.

1. **Test view, one gold button.** `#copyEdit` in the header stays gold ("Back to the build"); the second one at the end of the page (`#veTest`) becomes a plain `.btn`.
2. **Damage breakdown inside a Breakpoints row** (editor, build page, compare): the "Melee / Ranged" heading takes the text colour like other headings. The "this hit" card keeps a gold outline as its "selected" mark but its text and fill come from the tokens, not gold. Text must reach 4.5:1.
3. **Heading order:** the build page with every Numbers row open reports a moderate `heading-order` on `.det-slot > h4`. Give it the right level (or a non-heading element if it is a label) without changing how it looks. axe must be clean on that state.
4. **The tree must not move when the first talent is picked** in the editor at 1440 (today the pinned plain-words line grows from one line to two and pushes the tree down about 25 px). Reserve the space at desktop widths so the tree's top stays put between zero and one talent picked, without adding empty space on phones. Check the pinned bar still behaves (`sumPin()`).
5. **`#cpRestoreBtn`** takes `btn sm` in place of `chg`.
6. **Share dialog on a phone when logged in** is taller than the screen. The dialog must fit a 390x664 viewport (a phone with the address bar showing): the body scrolls inside the dialog and the action buttons stay reachable without scrolling the page. Apply the rule to every `.sheet.dlg` so no dialog can outgrow the screen.
7. `tests/respcheck.py`: the `.seg button` selector becomes `.sgm button`.

Leave the roadmap's four phone headings in the poster lettering (Cinzel 700); that choice is waiting on Jordan.

## Part D: fonts and first paint

- List which font files each page actually loads (`/home/claude/scripts/fonts_used.py http://localhost:8771 "/" "/?class=arbites" …` across every class page, a build, the editor, the roadmap and the static pages). The home page needs the eight class faces; the roadmap needs Cinzel 700; everything else should need Barlow only, plus one class face on that class's pages.
- Delete `@font-face` rules and font files nothing loads. Check `index.html`'s preloads: preload only what the first screen of the home page uses; no preload may go unused (Chrome warns in the console when one does: capture the console and show it is quiet).
- Nothing visible may change: re-run the diff.

## Part E: measure and record

Run each of these on the starting code first if you have not already (check out `2cd28fc` into a scratch folder with `git worktree add /tmp/s8/before 2cd28fc` and serve it on another port), then on your finished code, same machine, same hour, and put both columns in the change log:

- every suite: `python3 tests/r7_redesign.py` (all groups, plus your new `fin`), `tests/r6_fixes.py` (alone), `tests/r5_picker.py` (alone), `tests/r3test.py`, `tests/r5_name.py`, `tests/r1view_r2.py` (last line must be `errors: []`), `tests/respcheck.py`, `node tests/test_phaseb.mjs`. All must pass.
- accessibility: axe (`/home/claude/scripts/axe_one.py`, or load `/home/claude/tools/node_modules/axe-core/axe.min.js` inside `purge_states.py` with an `--axe` switch) on **every state in your list** at 390 and 1440. Zero violations is the bar; list any you cannot fix and why.
- speed: `python3 /home/claude/scripts/measure.py http://localhost:8771 /tmp/s8/lh` (Lighthouse on a simulated phone and a desktop, for home, a class page and a build). Run it three times and take the middle value. The phone figures to hold from 4 Dec are **home 91, class page 76, build 78**; report first paint, largest paint, blocking time and layout shift as well as the scores.
- layout shift on a slow phone: `python3 /home/claude/scripts/cls.py phone`.
- Safari's engine: `xvfb-run -a python3 /home/claude/scripts/wk_cap.py http://localhost:8771 /tmp/s8/wk`, then look at each picture: no sideways scroll, nothing overlapping, fonts loaded.
- sizes: bytes, lines, rule count and `!important` count for `app.css`; bytes for `legal.css`; number and total bytes of font files; compressed size of `app.css` (`gzip -9 -c | wc -c`).

## Part F: the change log

Write `docs/superpowers/plans/2026-12-04-page-redesign-step8-changelog.md` as you go, to the standard of the step 6 one: what was deleted in each pass (selector families and line counts, not every line), what was kept although it looked unused and why, each named fix with before and after, the before/after table from part E, the list of captures that changed in part C, anything you found broken that this brief did not name (do not fix those silently: list them, and fix only if small and clearly a fault), and what is still open for Jordan.

## Hand back

When everything is pushed, reply with: the head commit; the before/after table; the number of captures and the diff result after part B (must be zero) and after part C (the list of intended changes); every suite's result; the axe result; anything you kept, could not do, or think the reviewer should look at first. Be exact about what you ran and saw; if a check was skipped or failed, say so.
