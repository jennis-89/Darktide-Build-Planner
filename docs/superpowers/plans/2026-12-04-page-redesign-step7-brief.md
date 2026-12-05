# Step 7 brief: convert the remaining pages to the redesign

You are building step 7 of the Darktide Build Planner page redesign. Another agent built steps 1 to 5 and will review your work line by line, run every test and look at every page before anything is published. Jordan (the owner) approved the design; he reads on a phone and wants plain words.

Work in `/home/claude/darktide-build-planner` on branch `page-redesign`. Read these first, in this order:

1. `docs/superpowers/plans/2026-12-04-page-redesign-progress.md` (what is done, renamed tokens and classes, calls already made)
2. `docs/superpowers/specs/2026-12-04-page-redesign-design.md` (the approved design)
3. `docs/superpowers/plans/2026-12-04-page-redesign.md`, Task 7 only
4. The end of `assets/app.css`, from `/* ==== frame ==== */` onward, and the tokens block at the very top. These are the redesign's styles so far. Copy their patterns.

## What the site is

Vanilla JS, no build step. `index.html` holds all markup. `assets/app.css` is one stylesheet. `assets/app-main.js` is the engine, tree, gear and numbers. `assets/app-community.js` is accounts, lists, shared builds, compare, moderation and routing. Lines in the JS files are very long: use `grep -n … | cut -c1-300` and `sed -n 'N,Mp' file | cut -c1-600`, never print a whole file.

**After every edit to `assets/app.css`, `assets/app-main.js` or `assets/app-community.js` run `python3 tools/stamp.py`.** It rewrites the `?v=` hashes in `index.html`. Tests and screenshots read stale files without it.

## Scope: these and nothing else

| Page or part | Address or element | Notes |
|---|---|---|
| My builds | `/?mine`, `#myPage`, rows `.my-row` in `#myRows` | needs a login |
| Own profile | `/?profile`, `#profilePage` | needs a login |
| Public profile | `/?u=<uid>`, `#userPage`, `#upRows` | its rows already use `.brow`; the frame around them is old |
| Build compare | `/?cmp=sarb0xyz,sarb2xyz`, `#cmpSec`, `#cmpOut2` | two trees side by side stay |
| Moderation | `/?mod`, `#modPage`, `#mdTabs`, `#mdBody` | log in as Moderator, then as Site owner; they see different tabs |
| Dialogs | `#shareDlg`, `#repDlg`, `#fakeDlg` | `#copyDlg` is already converted: match it (`.sheet.dlg`, `.dlg-act`) |
| Small parts | toast `#blToast`, the "that build isn't available" note `.miss-note`, the term pop-up `#termPop`, the account menu `#acctMenu`, the "All classes" back row `#cpBackRow` | the back row should go from these pages: the top bar now has Builds and Classes (the class page already dropped it) |
| Footer | `#siteFoot` on every page | align it to the shared column |
| Static pages | `roadmap.html`, `privacy.html`, `terms.html`, `404.html`, `assets/legal.css` | give them the same top bar look (brand plus Builds, Classes links to `./?builds` and `./`), the shared column and Barlow. Keep every word of their content. On the roadmap keep its art, the struck-through finished items and the wax seal exactly as they are |

**Not in scope, do not touch:** the editor (`#app` when not viewing a shared build), the Test view, the build page, the class page, the Builds list, the home page, anything in `functions/`, deleting old CSS rules (that is step 8), the Novitiate class.

## How to build it (the method steps 1 to 5 used)

- New markup gets **new class names**, styled only from the tokens (`--c-*` colours, `--f` Barlow, `--t1..--t4` sizes 13/15/18/24 px, `--k1..--k3` control heights 32/40/44 px, `--r1..--r3` radii, `--col` column, `--gut` gutter). Before you pick a class name, `grep -n "\.yourname\b" assets/app.css`: `.ph`, `.ph-note` and `.bl` were already taken and broke the layout until renamed.
- Reuse what exists: `.btn`, `.btn.sm`, `.btn.pri`, `.sec-h`, `.sgm` (segmented control), `.fld` (select or input), `.lst`, `.lst-head`, `.lst-tools`, `.lst-rows`, `.lst-empty`, `.brow` and its `br-*` parts, `.pgh` page header and its parts, `.sheet.dlg` with `.dlg-act`, `.tb`.
- Put your CSS in **one new section appended to the end of `assets/app.css`**, starting `/* ==== rest: account pages, compare, moderation, dialogs, footer ==== */`. Do not edit or delete older rules. Where an old rule leaks onto your markup, override it in your section. Known leaks: a global `button…,select…{min-height:44px}` at specificity 0,2,1; per-class heading rules such as `body[data-cls=veteran] h2{text-transform:uppercase}`; `.vote` and `.tag` have old looks; `.wrap.top` caps the column at 1180 px (see how `body.cpage .wrap.top` is handled).
- **Keep every `id` and every behaviour.** The JS finds things by id and by some class names. When you rename a class the JS or a test uses, change both. `grep -rn "the-class" assets/*.js tests/`.
- One font everywhere on these pages: Barlow. Class display faces are only for class names on the home cards and the class page heading.
- Colour meanings: gold is the selected thing or the one primary action on a view, red is a problem or a destructive action, amber is out of date, the class accent is identity only. One primary (`.btn.pri`) per view.
- Touch: anything pressable is at least 44 px on a touch screen or at 700 px wide and under; 32 or 40 px is fine with a mouse.
- No coloured bar down one side of a box (the class accent on the page header is the one approved exception), no card inside a card, no small label above a heading, no emoji as icons. Text contrast at least 4.5:1.
- Words: plain, short, buttons name their action. Do not rewrite existing copy unless it is wrong.

## Test first, then build, one page group at a time

Add a group `rest` to `tests/r7_redesign.py` (read the existing groups first and copy their style). For every page and dialog in scope, at phone (390×844, touch), tablet (820×1180, touch) and laptop (1440×900), check at least:

- the top bar is present and the old back row is not shown
- every visible text element's computed first font family is Barlow
- every visible button, select and input is 32, 40 or 44 px tall with a mouse and at least 44 px on touch
- no sideways scroll, and nothing clipped
- the page's left edge lines up with the top bar's brand (within 2 px) at 1440
- the behaviour still works: My builds lists a saved build and its buttons work; the profile saves a name; the public profile opens a build; compare shows two trees and "Open A" works; a moderator can open a report; dialogs open, trap focus, close on Escape and return focus
- no script errors

Write the checks, run them and watch them fail, then build until they pass. Do the work in this order and **commit and push after each group** so a restart loses little:

1. My builds, own profile, public profile
2. Build compare
3. Moderation
4. Dialogs and small parts
5. Footer and the static pages

### Running things

- Test server: `curl -s -o /dev/null -w "%{http_code}" http://localhost:8767/index.html` should print 200. If not, start it in the background from the repo root: `python3 -m http.server 8767`. Screenshot server (gzip): port 8771, `python3 /home/claude/scripts/serve.py /home/claude/darktide-build-planner 8771`.
- Browser: Playwright with `executable_path="/usr/bin/google-chrome"`. Wait for `window.__dbpReady===true`.
- The local site runs in sample mode: sample builds live in browser storage and login is pretend. Log in with `#loginBtn`, fill `#fkName`, choose `#fkRole` (`user`, `mod`, `owner`), press `#fkGo`, wait 5 s for the toast to go. `tests/r3test.py` shows the whole account and moderation flow.
- Sample addresses: `/?l=sarb0xyz`, `/?l=sarb2xyz`, `/?cmp=sarb0xyz,sarb2xyz`, `/?class=arbites`, `/?builds`.
- All suites, all must pass before each commit:
  `python3 tests/r7_redesign.py` · `python3 tests/r6_fixes.py` · `python3 tests/r3test.py` · `python3 tests/r5_picker.py` · `python3 tests/r5_name.py` · `python3 tests/r1view_r2.py` (last line must be `errors: []`) · `node tests/test_phaseb.mjs`
  Redirect output to a file and read only the failures: `python3 tests/r3test.py > /tmp/r3.log 2>&1; grep -v "^PASS" /tmp/r3.log | cut -c1-300`.
- Accessibility: `python3 /home/claude/scripts/axe_one.py http://localhost:8771/index.html "?mine" "?builds"` prints `clean` or the failures at phone and laptop sizes. A path may end with `|<javascript to run first>`. For logged-in pages write a small Playwright script of your own that logs in first, then injects `/home/claude/tools/node_modules/axe-core/axe.min.js`. Every page and open dialog in scope must be clean.
- **Look at your work.** Screenshot each page at 390, 820 and 1440 wide and read the images. Fix what looks wrong before you call a group done: uneven spacing, text touching edges, a control that looks different from the same control on the class page, anything a careful designer would not ship.

## Rules that are not negotiable

- Stay on `page-redesign`. Never commit to `main`, never rebase, never force-push. Push with `git -c push.negotiate=true push origin page-redesign`.
- Do not publish to any artifact, open a pull request or merge anything. The reviewer publishes after review.
- Never type, ask for or print a secret.
- If something in scope cannot be done without changing behaviour or touching something out of scope, stop that item, write down why in the change log and move on.
- End every commit message with these two lines:
  ```
  Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>
  Claude-Session: https://claude.ai/code/session_01N8DA8m3mLYhZXYbk4wveZe
  ```

## The change log (part of the job, not an afterthought)

Keep `docs/superpowers/plans/2026-12-04-page-redesign-step7-changelog.md` up to date as you go and commit it with each group. It must let someone who was not here pick the work up. For each group:

- **What changed**, page by page: markup (old structure → new), every class name added, every id kept or changed, CSS section and rule names, JS functions touched and how
- **Behaviour changes**, even small ones, each with the reason
- **Calls you made** that the design or plan did not settle: what you chose, why, and what it costs to reverse
- **Tests**: what you added, and the pass counts of every suite at the commit (paste the summary lines)
- **Known issues and anything left undone**, with where to look
- The commit hash

End the file with **Current status** (what is finished, what is not) and **What steps 6 and 8 need from this work** (for example, class names step 6 should reuse, old rules that are now unused and can be purged in step 8, pages the purge must be checked against).

## When you finish

Reply with: the commits, the suite results as last run, the axe results, the calls you made, and anything you are unsure about or did not finish. Do not say something works unless you ran it and saw it pass.
