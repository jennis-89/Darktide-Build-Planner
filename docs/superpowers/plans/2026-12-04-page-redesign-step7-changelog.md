# Step 7 change log: the remaining pages

Brief: `docs/superpowers/plans/2026-12-04-page-redesign-step7-brief.md`. Branch `page-redesign`. Nothing here is live.

All new CSS is in one section at the end of `assets/app.css`, starting `/* ==== rest: account pages, compare, moderation, dialogs, footer ==== */`. No older rule was edited or deleted; where an old rule leaked onto new markup it is overridden in that section (each override is listed below so step 8 can delete the old rule and then the override).

Tests: `python3 tests/r7_redesign.py rest` runs five sub-groups that can also be run alone: `rest_acct`, `rest_cmp`, `rest_mod`, `rest_dlg`, `rest_static`. They share one check, `look()`, run on every page and open dialog at phone 390×844 (touch), tablet 820×1180 (touch) and laptop 1440×900:

- top bar shown, old "All classes" back row not shown (pages only, not dialogs)
- every visible text element's first computed font is Barlow
- every visible button, select, input (not checkbox, radio, range or textarea) is 32, 40 or 44 px tall with a mouse; 44 px or more when `(pointer:coarse)` matches or the window is 700 px or narrower
- no sideways scroll; no visible text element sticks out of the window (elements inside a sideways-scrolling box are skipped)
- at 1440, the page's first block lines up with the brand in the top bar within 2 px
- no script errors

Helper scripts used while building (not in the repo): `/tmp/s7/shot.py` (screenshots at 390, 820, 1440 for each state), `/tmp/s7/axe7.py` (axe after logging in), `/tmp/s7/suites.sh` (all suites).

---

## Group 1: My builds, own profile, public profile

### What changed

**All three pages (and Moderation, which shares the switch)**
- `showSub()` in `assets/app-community.js` no longer unhides `#cpBackRow`. The row and its `#cpBack` handler are still in the page (step 8 can remove them once nothing shows the row); `pages()` still hides it.
- They now sit in the shared column the way the class page does: `body.mypage .wrap.top{max-width:none;padding:0}`, and each page draws its own column through `.pgh`, `.lst` or the new `.sp-body`.
- Each page starts with the shared page header `.pgh > .pgh-in > .pgh-text > h2.pgh-name`, drawn like the Builds (all classes) header: surface tint, no class art, grey left edge (`body.mypage .pgh-in`, `body.mypage .pgh-in::before`, `body.mypage .pgh .pgh-name`). The headings stay `h2` with the same ids and `tabindex="-1"` (focus still goes to them).

**My builds** (`#myPage`)
- Old: `h2.front-h#myTitle`, `p.my-intro#myIntro`, `p.my-old#myOld`, `div.cp-empty#myOut`, `p.my-note#myNote`, `ol.my-rows#myRows`, `div.cp-empty#myEmpty`.
- New: `header.pgh` holding `#myTitle` and `#myIntro` (as `.pgh-sub`); then `section.lst` holding `p.sp-warn#myOld` (amber: out of date), `div.lst-empty#myOut` (its login button is now `btn pri login-btn`, the one gold button on the logged-out view), `p.sp-note#myNote`, `ol.lst-rows#myRows`, `div.lst-empty#myEmpty`.
- Rows (`drawMine()`): old `li.my-row > div.cp-main(span.cp-t, span.cp-d) + div.my-acts(button…)`. New `li.my-row.mrow > div.mr-main(span.mr-t, span.mr-sub) + div.mr-act(button.btn.sm…)`. The status is a pill `span.mr-st` (Private, Public) or `b.mr-st.mr-bad` (red: hidden or deleted by a moderator). Facts are `span.mr-i` items plus the existing patch chip. Delete is `btn sm dgr` (red text). `.my-row` and every `data-my` stay, so the click handler and the tests are unchanged.
- Skeleton rows: `li.cp-skel` → `li.lst-skel` (in `showMyPage()`).

**Own profile** (`#profilePage`)
- Old: `h2.front-h`, `p.my-note` ×2, `section.pf-sec` with `h3`, `div.pf-opts`, `div.pf-opt`, `label.sh-chk`, `div.pf-name`, `small.pf-small`, `p.pf-preview`, `p.sh-err`, `p.pf-ok`, `div.btn-row` with `button.primary`, `a.pf-link`, `button.danger`.
- New: `header.pgh` with `#pfTitle`; `div.sp-body` (the column) holding `p.sp-note.sp-bad#pfBanned` (red), `p.sp-note#pfLocked`, and two `section.ac-sec` with `h3.sec-h`, `div.ac-opts`, `div.ac-opt`, `label.ac-chk`, `div.ac-name` with `input.fld#pfName`, `small.ac-small`, `p.ac-preview`, `p.ac-err#pfErr`, `p.ac-ok#pfOk`, `div.ac-act`, `a.ac-link#pfPublic`. Buttons: `#pfSave` is `btn pri` (the one gold button); `#pfLogout`, `#pfLogoutAll` are `btn`; `#pfDelete` is `btn dgr`.
- The avatar checkbox now sits in its own `div.ac-opt` so its note lines up under it like the radio notes.
- `#pfNameMsg` keeps its JS-set `ok` / `bad` classes; restyled from tokens (`bad` red, `ok` plain text).
- The sections are not boxes any more (the old corner-bracket panels): a heading and space, 720 px reading width.

**Public profile** (`#userPage`)
- Old: `div.up-head` (`span.up-av#upAv`, `div.up-text` with `h2.front-h#upName`, `p.up-meta#upMeta`, `button.chg#upReport`), `ol.cp-rows#upRows`, `div.cp-empty#upEmpty`.
- New: `header.pgh` with `div.pgh-text.pgh-who` (`span.pgh-av#upAv`, `#upName`, `p.pgh-sub#upMeta`) and `div.pgh-act` with `button.btn#upReport`; `section.lst` with `ol.lst-rows#upRows` (rows were already `.brow`), `div.lst-empty#upEmpty`.
- Skeleton row `li.cp-skel` → `li.lst-skel` (in `showUser()`).

**Account button in the top bar** (`#acctBtn`, a small part, fixed here because axe failed on every logged-in page)
- It had `aria-label="<name>, account menu"` while showing the letter avatar and the name, which axe reports as `label-content-name-mismatch` (serious). The `aria-label` is gone (from `index.html` and from `paintAcct()`); the button now carries `<span class="sr-only">, account menu</span>` after the name, so it is read as "Tester, account menu" as before.

New class names (each grepped first; none existed): `.mrow`, `.mr-main`, `.mr-t`, `.mr-sub`, `.mr-i`, `.mr-st`, `.mr-bad`, `.mr-act`, `.sp-body`, `.sp-warn`, `.sp-note`, `.sp-bad`, `.ac-sec`, `.ac-opts`, `.ac-opt`, `.ac-chk`, `.ac-name`, `.ac-small`, `.ac-preview`, `.ac-err`, `.ac-ok`, `.ac-act`, `.ac-link`, `.pgh-who`, `.pgh-av`, `.btn.dgr`, `.btn.arm`.

Ids: all kept. None renamed or removed.

Old rules overridden in the new section (delete in step 8, then the override): `section` box-shadow / corner brackets on `.lst` and `.ac-sec` inside `body.mypage`; `#myPage,#profilePage,#userPage,#modPage{padding:8px 0 72px}`; `#pfNameMsg.ok/.bad` colours; `#pfDelete.arm{background:#5a1f17!important…}`; label margin on `.ac-chk`.

### Behaviour changes
- The "All classes" back row no longer shows on My builds, Profile, a public profile or Moderation (the brief: the top bar has Builds and Classes now). Back still works through the browser.
- The account button's spoken name is the same, built from text instead of `aria-label` (fixes an axe failure).
- No other behaviour changed: every button, its `data-my` action, the confirm-twice delete and "Mark as checked", the live name check and Save are as before.

### Calls I made
1. **Account pages use the Builds-page header** (surface tint, grey left edge, no art) rather than a plain heading. They are not class pages, and the Builds page is the existing non-class precedent. Reverse: drop the three `body.mypage .pgh…` rules and the `.pgh` wrapper.
2. **No dots between the facts in a My builds row.** With dots, a wrapped line on a phone started with "·". Items are spaced 12 px instead. Reverse: one rule.
3. **No gold button on My builds when logged in.** Each row's Open is the main action, and gold on every row would break "one primary per view". Logged out, the login button is gold.
4. **Profile buttons stack full width on a phone** (`.ac-act .btn{flex:1 1 100%}` at 700 px and under) so "Delete my account" is never squeezed next to "Log out". My builds row buttons keep their own widths and wrap.
5. **"Mark as checked" confirm state** uses a gold border (`.btn.arm`), Delete's confirm state a red border (`.btn.dgr.arm`). Before, both had the old site's look.

### Tests
- Added `rest_acct` (88 checks): `look()` on My builds (logged in and logged out), Profile, Public profile at three sizes; My builds lists both saved builds with `.btn` buttons, Make public works, Delete asks to confirm, Open opens the build, Edit opens the editor; Profile saves a name and has exactly one `.btn.pri`; the public profile lists the player's builds and a row opens the build; logged-out My builds offers the login.
- Seen failing first: 28 failures before the build (back row shown on every page, 36/37/28 px buttons, nothing lined up with the brand, no `.pri` on Save).
- Suites at the group 1 commit:
  - `r7_redesign.py frame build copy lists home rest_acct`: 253 PASS, 0 failed
  - `r6_fixes.py`: 55 PASS, 0 failed
  - `r3test.py`: 70 PASS, ALL PASSED []
  - `r5_picker.py`: 14 PASS, ALL PASSED [] (it once threw `showFront is not defined` when run in parallel with the other six suites; alone it passes. I now run it after the others.)
  - `r5_name.py`: 24 PASS, ALL PASSED []
  - `r1view_r2.py`: `errors: []`
  - `node tests/test_phaseb.mjs`: all phase B server tests passed
- axe (phone 390 and laptop 1440): `?mine`, `?profile`, `?u=seedUsr1` logged in, `?mine` and `?u=seedUsr1` logged out: all clean.

### Known issues
- The footer is not aligned yet (group 5).

Commit: `161c950`.

---

## Group 2: Build compare

### What changed

**Markup** (`#cmpSec` in `index.html`)
- Old: `section.cmp > div.cmp-head(h2#cmpH, p.cmp-patch#cmpPatch, div.cmp-pick(label > span.cmp-ab + select, button.chg.sm#cmpSwap, …), div.cmp-cond(label > select#cmpDiff, span.seg#cmpCombat, p.hint))`, a boxed panel.
- New: `section.cx > div.cx-head(h2.sec-h#cmpH, p.cx-patch#cmpPatch, div.cx-pick(label.cx-sel > span.cx-ab + select.fld, button.btn#cmpSwap, …), div.cx-cond(label.cx-lab > select.fld#cmpDiff, span.sgm#cmpCombat, p.cx-hint))`. The combat buttons use the shared segmented control `.sgm` (its `aria-pressed` look was already there). No box: a heading and space, 40 px under the build header like the build page's sections.

**`drawCmp()`** in `assets/app-community.js` (output markup only; no numbers or logic touched)
- `span.cmp-ab` → `span.cx-ab`; `span.cmp-warn` → `span.cx-warn` (amber); `p.cmp-vd` → `p.cx-vd`; `section.cmp-sec > h3` → `section.cx-sec > h3.sec-h`; `table.cmp-tbl` → `table.cx-tbl` (kept inside `div.mv-box` for sideways scroll); the three inline-styled `p.hint` → `p.cx-hint`; `div.cmp-trees` → `div.cx-trees`; `p.cmp-key` → `p.cx-key`; `div.cmp-links > a.chg` → `div.cx-links > a.btn`.
- Kept: `svg.cmp-svg` (the shared tree rules `:is(#treeSvg,.cmp-svg)` draw the trees), `td.win`, `td.diff`, and the Breakpoints table `div.bp-box > table.bp.bp2` with `td.gain` / `td.over` (the same table component as the build page's Breakpoints, left on its current look so the two match).
- `tests/r6_fixes.py` read `.cmp-vd`; changed to `.cx-vd` (same check otherwise).

**Regression fixes from step 2** (both in the new section)
- `body.comparing #panel-results{display:none!important}`: step 2's `body.viewing #panel-results{display:block!important}` came later in the file and beat the old `body.comparing` hide, so build A's Numbers section (with "Change conditions") showed under the comparison as if it described both builds.
- `body.comparing #vbVerdict, #vbPatch` hidden: the header showed build A's plain-words result ("Kills a specialist in about 3 melee hits…") above a comparison of two builds; the old rule hid `.vb-verdict`, which step 2 renamed.

New class names (grepped first, none existed): `.cx`, `.cx-head`, `.cx-patch`, `.cx-warn`, `.cx-pick`, `.cx-sel`, `.cx-ab`, `.cx-cond`, `.cx-lab`, `.cx-hint`, `.cx-sec`, `.cx-vd`, `.cx-tbl`, `.cx-trees`, `.cx-key`, `.cx-links`.

Ids: all kept (`cmpSec`, `cmpH`, `cmpPatch`, `cmpSelA`, `cmpSelB`, `cmpSwap`, `cmpDiff`, `cmpCombat`, `cmpOut2`).

Old rules overridden: the global `section{…}` and the reskin's `section,.ehp{…}` corner-bracket background on `.cx` and `.cx-sec` (padding, border, background, shadow reset).

### Behaviour changes
- Build A's Numbers section and plain-words result no longer show on the compare page (they did since step 2; see above). Nothing else: selects, Swap, difficulty, Cold / Flowing / Max, Open A and Open B work as before.

### Calls I made
1. **Green stays for "better" in the compare tables.** The tokens have no green. The Breakpoints table under it is the build page's table and still shows B's fewer hits in green with copy that says "Green under B means B needs fewer hits", so `.cx-tbl td.win` keeps the old `var(--won)` green to match. It is the one non-token colour in the new section. Step 8 should either add a gain token or change both tables and that sentence together.
2. **Swap keeps its "⇄" arrow** (it is a text arrow, not an emoji, and changing it is a copy change).
3. **The trees stay side by side on a phone** (as the brief says), each about 175 px wide at 390; the names above them cut off with an ellipsis.
4. **Open A / Open B are plain `.btn`**, full width on a phone, not gold: the page has no primary action of its own.

### Tests
- Added `rest_cmp` (63 checks): `look()` at three sizes with the build header lining up with the brand; two trees, side by side at 1440; build A's Numbers and result not shown; sections are headings with no boxes; combat conditions still switch; Open A opens build A and leaves compare.
- Seen failing first: 9 failures (40 px and 33 / 36 px controls, Numbers and result showing, five boxed sections).
- Suites at the group 2 commit:
  - `r7_redesign.py frame build copy lists home rest_acct rest_cmp`: 285 PASS, 0 failed
  - `r6_fixes.py`: 55 PASS, 0 failed (one long-task timing check failed once while six suites ran in parallel; alone it passes, so it now runs on its own)
  - `r3test.py`: 70 PASS, ALL PASSED []
  - `r5_picker.py`: 14 PASS, ALL PASSED []
  - `r5_name.py`: 24 PASS, ALL PASSED []
  - `r1view_r2.py`: `errors: []`
  - `node tests/test_phaseb.mjs`: all phase B server tests passed
- axe: `?cmp=sarb0xyz,sarb2xyz` clean at phone and laptop.
- The test server on 8767 and the screenshot server on 8771 had stopped mid-run; both restarted as the brief says.

### Known issues
- The Breakpoints table's group rows ("Specialist", "Elite") and "Melee" / "Ranged" headings are still gold from the old table rules (shared with the build page's Breakpoints). Step 8 should restyle `.bp` once for both.
- The build header on compare shows only the "…" button on the right (its menu holds "Back to … builds"); that is the build page's header, out of scope here.

Commit: `2be4c8b`.

---

## Group 3: Moderation

### What changed

**Markup** (`#modPage` in `index.html`)
- Old: `h2.front-h#mdTitle`, `p.my-intro#mdRole`, `div.seg.md-tabs#mdTabs` (counts in `span.md-n`), `p.my-note#mdNote`, `div#mdBody`.
- New: `header.pgh` with `#mdTitle` and `p.pgh-sub#mdRole`; `section.lst` holding `div.sgm.mo-tabs#mdTabs` (the shared segmented control; counts in `span.mo-n`, ids `mdNRep`, `mdNHid` kept), `p.sp-note#mdNote`, `div#mdBody`. `.md-owner` and every `data-md` stay.

**JS** (`showMod()`, `mdBtn()`, `mdDraw()`, `mdUsers()`, `mdLog()`, the `#mdBody` click handler in `assets/app-community.js`; markup strings only)
- Rows: `ol.md-rows` → `ol.lst-rows.mo-rows` (ids `mdUsers`, `mdLog` kept); `li.md-row > div.md-main(span, span.md-why) + div.my-acts` → `li.md-row.mrow > div.mr-main(span.mo-what, span.mo-why) + div.mr-act` (the same row look as My builds). `span.md-sub` → `span.mo-sub`. Badges `span.badge(.pub)` → `span.mr-st`, `b.badge.bad` → `b.mr-st.mr-bad`.
- `mdBtn()` now always gives `class="btn sm"`, and `btn sm dgr` where it was `danger`.
- The reason form: `div.md-form` → `div.md-form.mo-form` (`.md-form` kept for the JS and `tests/r3test.py`); `label` → `label.mo-lab`; `input.md-reason` → `input.fld.md-reason`; `label.sh-chk` → `label.ac-chk`; `div.btn-row` → `div.ac-act`; the confirm button `danger arm` / `primary` → `btn sm dgr` / `btn sm pri`; Cancel → `btn sm`. `data-md-go`, `data-md-cancel`, `.md-reason`, `.md-hide` kept.
- Empty states `div.cp-empty` / `li.cp-empty` → `.lst-empty`; the players search `div.cp-tools > input#mdQ` → `div.lst-tools.mo-tools > input.fld#mdQ`; skeleton `li.cp-skel` → `li.lst-skel`; "Show older" `button.cp-more#mdLogMore` → `button.btn.lst-more#mdLogMore`; the not-a-moderator login button `button.chg.login-btn#mdLogin` → `button.btn.pri.login-btn#mdLogin`.

New class names (grepped first): `.mo-tabs`, `.mo-n`, `.mo-rows`, `.mo-what`, `.mo-sub`, `.mo-why`, `.mo-form`, `.mo-lab`, `.mo-tools`.

Ids: all kept.

Old rules overridden: `.md-form{…border, background…}` and `.md-form label{display:grid…}` (by `.md-form.mo-form`, `.md-form .mo-lab`, `.md-form .ac-chk`).

### Behaviour changes
- None. Tabs, counts, Hide / Delete / Ban with a reason, Cancel returning focus to its button, Restore, Cancel deletion, the players search and "Show older" are unchanged.

### Calls I made
1. **The reason form opens inside its row under a plain line**, not as a box inside the row (no card inside a card). Its confirm button is gold for Hide and Reset name, red-bordered for Delete and Ban.
2. **Phone tabs are a 2 × 2 grid** for the site owner (four tabs did not fit one line; wrapping left "Activity log" alone on a second line).
3. **Role badges** ("Site owner", "Moderator", "Name locked") use the neutral pill from My builds; "Banned" uses the red one.

### Tests
- Added `rest_mod` (104 checks): for a Moderator and the Site owner at three sizes, `look()` on the page and with the reason form open, and on the owner's Hidden, Players and Activity log tabs; the right tabs as a segmented control; the build report listed; Hide asks for a reason with focus in the box; the owner's tabs switch; the reported build opens from its link.
- Seen failing first: 19 failures (tab buttons not `.sgm`, 35 / 36 / 37 px controls, nothing lined up with the brand).
- Suites at the group 3 commit:
  - `r7_redesign.py frame build copy lists home rest_acct rest_cmp rest_mod`: 389 PASS, 0 failed
  - `r6_fixes.py`: 55 PASS, 0 failed
  - `r3test.py`: 70 PASS, ALL PASSED [] (this runs the whole report, hide, delete-in-7-days and owner flow)
  - `r5_picker.py`: 14 PASS, ALL PASSED []
  - `r5_name.py`: 24 PASS, ALL PASSED []
  - `r1view_r2.py`: `errors: []`
  - `node tests/test_phaseb.mjs`: all phase B server tests passed
- axe (phone and laptop): Moderator reports; Site owner reports with the Ban form open; owner Hidden builds, Players and Activity log; `?mod` logged out: all clean.

### Known issues
- None found.

Commit: `60f8da3`.

---

## Group 4: Dialogs and small parts

### What changed

**Share** (`#shareDlg`), **Report** (`#repDlg`), **Preview login** (`#fakeDlg`) in `index.html`
- `div.sheet` → `div.sheet.dlg` (the Copy & edit dialog's look); `div.btn-row` → `div.dlg-act`; `button.primary` → `button.btn.pri` (the one gold button in each); the other buttons → `button.btn`.
- Each label + field pair is wrapped in `div.dlg-f`; inputs, the textarea and the select get `.fld`.
- Share: `fieldset.sh-tags` → `fieldset.dlg-tags`; `div.sh-list` → `div.dlg-list`; `div.sh-out-login` → `div.dlg-login` (its button `chg login-btn` → `btn login-btn`); `fieldset.sh-save` → `fieldset.dlg-set`; `label.sh-chk` → `label.ac-chk` (the profile's checkbox row); `span.sh-sub` → `span.dlg-sub`; `label.sh-new` → `label.dlg-new`; `p.sh-hint` → `p.dlg-hint`; `p.sh-err` → `p.dlg-err`; `p.sh-out` → `p.dlg-out`.
- Report: `p.rep-what` → `p.dlg-what`; `fieldset.rep-why` → `fieldset.dlg-set`; radios `label.sh-chk` → `label.ac-chk`; `p.sh-err` → `p.dlg-err`.
- `openShare()` in `assets/app-main.js`: each tag is now `label.dlg-tag` (was `label.chip`; `.chip` is still used by other filters in the editor, so the share tags no longer share their look). A chosen tag gets a gold border (`:has(input:checked)`), the rest fade when three are chosen.

**Toast** `#blToast`: class `bl-toast` → `snack`. Same place (bottom centre; top while a dialog is open), now raised surface, token type. Its Undo button (`undoToast()`) `chg` → `btn sm`.

**Account menu** `#acctMenu`: class `acct-menu` → `amenu`. Same JS placement; items 40 px with a mouse, 44 on touch, raised surface, gold focus ring.

**"That build isn't available" note** `#missNote`: class `miss-note` → `mnote`; Dismiss `chg` → `btn sm`. Neutral surface box (was a brown-gold one), heading 18 px Barlow, lines up with the column.

**Term pop-up** `#termPop`: class `term-pop` → `tpop`; its Close button (built in `app-main.js`) `term-x` → `btn sm term-x` (`.term-x` kept: the keyboard trap and `tests/r6_fixes.py` use it). The heading is plain text colour, not gold (gold means selected).

**Focus return from dialogs** (`trapDialog()` in `assets/app-community.js`): see Behaviour changes.

New class names (grepped first): `.dlg-f`, `.dlg-tags`, `.dlg-tag`, `.dlg-set`, `.dlg-sub`, `.dlg-list`, `.dlg-login`, `.dlg-new`, `.dlg-hint`, `.dlg-err`, `.dlg-out`, `.dlg-what`, `.snack`, `.amenu`, `.mnote`, `.tpop`.

Ids: all kept.

Old rules overridden in the new section: `.sheet label,.sheet legend{font…}`, `.sheet input,.sheet textarea{width:100%}` (radios and checkboxes inside `.sheet.dlg` reset), `.sheet fieldset{margin}`.

### Behaviour changes
- **Focus now comes back after the Preview login and Report dialogs close.** Both put focus into their first field as they open, before the dialog trap recorded the opener, so the trap recorded the dialog's own field and gave focus back to nothing. The trap now remembers the last thing focused outside any dialog (`LAST_OUT`, a `focusin` listener). Report is chosen from the build's "more" menu, which has closed by then, so focus goes to the "more" button (`#vbMore`). Share and Copy & edit already did this and are unchanged.
- Everything else as before: the 3-tag limit, save choices and their labels, errors, the link output, Escape and backdrop close.

### Calls I made
1. **Share tags keep a visible checkbox inside the pill**, so it is clear they toggle; gold border when on.
2. **The missing-build note is neutral, not amber or red.** It is information about a link, not a problem with the visitor's build or an out-of-date build.
3. **The term pop-up's heading is text-coloured**, not gold.
4. **Toast, menu and pop-up keep their old positions and timings**; only their look changed.

### Tests
- Added `rest_dlg` (133 checks): at three sizes, Preview login, Report and Share each open with focus inside, use `.sheet.dlg`, fit the screen, pass `look()`, keep focus inside after 18 Tabs, close on Escape and give focus back (login → `#loginBtn`, Report → `#vbMore`, Share → `#shareBuild`); the toast after a real login; the term pop-up opens, passes `look()`, closes; the missing-build note shows, lines up with the brand at 1440 and dismisses; the account menu opens on screen, passes `look()`, and opens My builds.
- Seen failing first: Preview login and Report not `.sheet.dlg`, a 35 px name field, and focus not returned after either dialog; the toast check could not start (the old test called `toast()`, which is private to the script, so the test now logs in through the dialog instead).
- Suites at the group 4 commit:
  - `r7_redesign.py frame build copy lists home rest_acct rest_cmp rest_mod rest_dlg`: 522 PASS, 0 failed
  - `r6_fixes.py`: 55 PASS, 0 failed
  - `r3test.py`: 70 PASS, ALL PASSED []
  - `r5_picker.py`: 14 PASS, ALL PASSED []
  - `r5_name.py`: 24 PASS, ALL PASSED []
  - `r1view_r2.py`: `errors: []`
  - `node tests/test_phaseb.mjs`: all phase B server tests passed
- axe (phone and laptop): Share (before and after saving), Preview login, Report, the toast, the missing-build note, the term pop-up, the account menu: all clean.

### Known issues
- On a phone the Share dialog is taller than the screen when logged in (eleven tags at 44 px plus the save choices) and scrolls inside itself, as it did before.
- The term pop-up is opened from the editor and the build page, which are out of scope; only the pop-up itself was restyled.

Commit: `6f770b1`.

---

## Group 5: Footer and the static pages

### What changed

**Footer on every planner page** (`#siteFoot` in `index.html`)
- Old: `footer.site-foot#siteFoot > p + nav`, capped at 1180 px with its own padding, so its text started 54 px right of the brand at 1440.
- New: `footer.ft#siteFoot > div.ft-in > p + nav`. The line runs the full width like the top bar's; the contents sit in the shared column (text lines up with the brand at every width). Links 40 px with a mouse, 44 on touch. `html.deep .ft{display:none}` keeps the old rule that hides the footer while a deep link is opening.

**Static pages** (`roadmap.html`, `privacy.html`, `terms.html`, `404.html`, `assets/legal.css`)
- `header.top > a.brand + nav(Privacy, Terms / Planner, Roadmap)` → the planner's top bar markup `header.tb > div.tb-in > p.tb-brand > a` + `nav.tb-nav > a.tb-link` with **Builds** (`./?builds`) and **Classes** (`./`). The brand is a `p` here, not an `h1`, because each page has its own `h1`. On `404.html` the three links are `/?builds`, `/` and `/` instead: the 404 page is served at any missing address, including ones inside folders, where `./` would point at a folder that isn't there.
- `footer.foot` → `footer.ft > div.ft-in`, the planner's footer, with `aria-current="page"` on the page's own link (text colour instead of muted).
- `assets/legal.css` is rewritten: a copy of the planner's tokens, the top bar, `.ft`, and the document styles in Barlow from tokens (headings 24 / 18 px Barlow 600, not Cinzel; the gold-tinted summary box is now a surface box; table and list markers in tokens). The content column is the shared column; text keeps a 760 px reading width inside it. The Cinzel font files are no longer loaded by these pages.
- `roadmap.html` own styles: `.rm` uses the shared column (was 1240 px, 20 px off the brand); the poster's `sizes` says 1232 px to match; the phone version's four Cinzel headings (`.rm-head h1`, `.rm-oath`, `.ph h2`, `.ph-sub`) are Barlow at the same sizes, weights and colours. Untouched: the poster and header art, the red "Guard it well", the struck-through finished items, the wax seal (`.ph li.done::after`, its glyph font included) and every word.
- Content check: the `<main>` of privacy, terms and 404 is byte-identical to before; the roadmap's differs only in the poster's `sizes` attribute.

New class names: `.ft`, `.ft-in` (grepped first). The static pages reuse `.tb`, `.tb-in`, `.tb-brand`, `.tb-nav`, `.tb-link` (defined again in `legal.css`, which does not load `app.css`).

Ids: `#siteFoot` kept. The static pages had no ids.

### Behaviour changes
- The static pages' top bar now links to Builds and Classes instead of Privacy / Terms (Privacy, Terms, Roadmap and Planner are all in the footer, as before).
- The 404 page's links are root-absolute (see above).

### Calls I made
1. **Roadmap phone headings moved from Cinzel to Barlow.** The brief asks for Barlow on these pages and to keep the roadmap's art, struck-through items and seal exactly; I read "art" as the poster and header images (the desktop poster carries its own lettering in the image, unchanged). If Jordan wants the gothic headings back on the phone version, put `'Cinzel',Georgia,serif` back in those four rules and the Cinzel `@font-face` rules into `legal.css`.
2. **`legal.css` copies the tokens and frame rules** rather than loading `app.css` (about 15 times larger). The two must be kept in step; step 8 could split the tokens and frame into a shared file.
3. **The footer line is full width**, like the top bar's, with the contents in the column.

### Tests
- `rest_static` (106 checks, written in group 1): the footer passes `look()` on `?mine`, `?class=arbites` and `?l=sarb0xyz` with its text lined up with the brand at 1440; each static page has the top bar with Builds and Classes, keeps its content and passes `look()` (Barlow everywhere, sizes, no sideways scroll, the first block of `main` lined up with the brand at 1440).
- Seen failing first: run against the old files (stashed), it failed "roadmap.html has the top bar" and then stopped with an error because the old pages have no `.tb-brand` to measure. I had not run it against the old files before starting this group; I did so mid-group by stashing my changes. Its 404 word ("not found") was wrong for this page; it now looks for "That page isn't here", the page's actual heading.
- Suites at the group 5 commit (all of `r7_redesign.py`, every group):
  - `r7_redesign.py` (frame, build, copy, lists, home, rest): 628 PASS, 0 failed
  - `r6_fixes.py`: 55 PASS, 0 failed
  - `r3test.py`: 70 PASS, ALL PASSED []
  - `r5_picker.py`: 14 PASS, ALL PASSED []
  - `r5_name.py`: 24 PASS, ALL PASSED []
  - `r1view_r2.py`: `errors: []`
  - `node tests/test_phaseb.mjs`: all phase B server tests passed
- axe (phone and laptop): roadmap, privacy, terms, 404: all clean (with a small script that does not wait for the planner to load).

### Known issues
- None found. `tests/respcheck.py` (listed in the progress file, not in the brief) was not run.

Commit: `53077af`.

---

## Current status
- Group 1 (My builds, profile, public profile): done, `161c950`.
- Group 2 (Build compare): done, `2be4c8b`.
- Group 3 (Moderation): done, `60f8da3`.
- Group 4 (Dialogs and small parts): done, `6f770b1`.
- Group 5 (Footer and static pages): done, `53077af`.
- All of step 7's scope is converted. Not done here, by design: the private listing (the reviewer publishes), deleting old rules (step 8).
- Commit trailers: the brief asked for "Claude Fable 5.2"; the session's own instructions gave "Claude Opus 5.5", which is what these commits carry.

## What steps 6 and 8 need from this work
- Step 6 (editor) can reuse: `.btn.dgr` (destructive), `.btn.arm` (confirm-twice state), `.ac-chk` (labelled checkbox or radio), `.sp-note` / `.sp-warn` / `.sp-bad` (inline notice), `.mrow` / `.mr-*` (a row with actions), `.dlg-f` + `.fld` (labelled field in a dialog), `.dlg-tag` (a toggle pill), `.snack`, `.amenu`, `.tpop`.
- Step 6 should know: the editor still has `#shareBuild` and the term buttons opening restyled dialogs and pop-ups; `openShare()` in `app-main.js` now writes `label.dlg-tag`. The editor's `#topbar` and `#condSec` buttons still use `.chg` / `.seg`.
- Step 6 should keep `trapDialog()`'s `LAST_OUT` opener rule in mind if it adds a dialog that focuses its own field on open.
- Step 8 purge, now unused by these pages: `.front-h` outside `#front`, `.my-intro`, `.my-old`, `.my-note`, `.my-rows`, `.my-acts`, `.cp-main`, `.cp-t`, `.cp-d`, `.cp-empty`, `.cp-skel`, `.cp-rows`, `.pf-sec`, `.pf-opts`, `.pf-opt`, `.pf-name`, `.pf-small`, `.pf-preview`, `.pf-ok`, `.pf-link`, `.pf-av`, `.pf-id`, `.up-head`, `.up-av`, `.up-text`, `.up-meta`, `.badge`, `#upReport` rules. The `#cpBackRow` / `.cp-back` markup and rules once step 8 confirms nothing shows them.
- Step 8 purge, now unused by compare: `.cmp`, `.cmp-head`, `.cmp-pick`, `.cmp-ab`, `.cmp-cond`, `.cmp-sec`, `.cmp-tbl`, `.cmp-vd`, `.cmp-verdict`, `.cmp-trees`, `.cmp-key`, `.cmp-links`, `.cmp-patch`, `.cmp-warn`, `#cmpCombat button` / `.cmp .chg` sizes, and `body.comparing .vb-verdict,.vb-patch`. Keep `.cmp-svg` (tree drawing) and `body.comparing` panel hides.
- Step 8 purge, now unused by moderation: `.md-tabs`, `.md-n`, `.md-rows`, `.md-log`, `.md-main`, `.md-sub`, `.md-why`, `.cp-tools`, `.cp-more`, `.md-form` inner rules (keep the `.md-form` class itself: JS and r3test use it), `.danger`, `.primary` and `.btn-row` once group 4 has moved the dialogs off them.
- Step 8 purge, now unused by dialogs and small parts: `.sh-tags`, `.sh-list`, `.sh-out-login`, `.sh-save`, `.sh-chk`, `.sh-sub`, `.sh-new`, `.sh-hint`, `.sh-err`, `.sh-out`, `.rep-what`, `.rep-why`, `.sheet .btn-row`, `button.primary` inside `.sheet`, `.bl-toast`, `.acct-menu`, `.miss-note`, `.term-pop`, and the `.sheet label/legend/input/textarea/fieldset` rules once the editor (step 6) has no `.sheet` without `.dlg`. Check `.chip` against the editor before touching it.
- Step 8 purge, now unused by the footer and static pages: `.site-foot` rules (and its 1920 px and 1100 px media rules, which also size `.boot-load`: keep that part), and the old `.top`, `.brand`, `.foot` in `legal.css` are already gone.
- Add a gain colour token or drop green from both Breakpoints tables (build page and compare) together, with the sentence that names the colours.
- Pages the purge must be checked against: `?mine` (logged in and out), `?profile`, `?u=<uid>`, `?cmp=sarb0xyz,sarb2xyz`, `?mod` as Moderator and as Site owner (every tab, with a reason form open), and every dialog open: Share logged out and in, Report, Preview login, Copy & edit; the toast, the account menu, `?l=<missing id>`, and a term pop-up in the editor; `roadmap.html`, `privacy.html`, `terms.html`, `404.html` (they use `legal.css`, not `app.css`).


## Reviewer's notes (4 Dec, after the build)
- Re-ran every suite: `r7_redesign.py` 628 pass, `r6_fixes.py` 55, `r3test.py` 70, `r5_picker.py` 14, `r5_name.py` 24, `r1view_r2.py` `errors: []`, `test_phaseb.mjs` pass, `respcheck.py` no overflow at nine sizes.
- Accessibility checker clean at phone and laptop sizes on: My builds, profile, public profile, moderation as Site owner, compare, the login, share and report dialogs, and the four static pages.
- Read the script changes word by word: class renames plus the four behaviour changes listed above. No older style rule was edited or removed.
- **Changed in review (`3a4b270`):** the roadmap's four phone headings (`.rm-head h1`, `.rm-oath`, `.ph h2`, `.ph-sub`) are back in the poster's lettering (Cinzel 700, one font file), to match the desktop poster. `rest_static` allows those four. Jordan to say if he would rather have Barlow there.
- Published to the private listing as version `1796358391-8986`.
