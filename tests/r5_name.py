# PR #5: the account chip shows the name the player chose (custom, Discord or anonymous),
# and a first-login placeholder name ("Reject 1234") isn't put in the name box.
# Run a static server on :8767 from the repo root first. Sample mode (pretend Discord login).
import re
from playwright.sync_api import sync_playwright
U = "http://localhost:8767/index.html"
errs = []
def check(c, m):
    print(("PASS " if c else "FAIL ") + m)
    if not c: errs.append(m)
def login(pg, name):
    pg.goto(U + "?profile"); pg.wait_for_timeout(1500)
    if pg.is_visible("#loginBtn"): pg.click("#loginBtn"); pg.wait_for_timeout(400)
    pg.fill("#fkName", name); pg.select_option("#fkRole", "user"); pg.click("#fkGo"); pg.wait_for_timeout(1200)
    pg.goto(U + "?profile"); pg.wait_for_timeout(1500)
def save(pg, mode, name=None):
    pg.check(f"input[name=pfMode][value={mode}]")
    if name is not None: pg.fill("#pfName", name); pg.wait_for_timeout(900)
    pg.click("#pfSave"); pg.wait_for_timeout(900)
with sync_playwright() as p:
    br = p.chromium.launch(executable_path="/usr/bin/google-chrome")
    for w, h in [(1366, 860), (390, 844)]:
        ctx = br.new_context(viewport={"width": w, "height": h}); pg = ctx.new_page(); pe = []
        pg.on("pageerror", lambda e: pe.append(str(e)))
        chip = lambda: pg.inner_text("#acctName").strip()
        login(pg, "Tester")
        check(chip() == "Tester", f"{w}: custom name on the chip ({chip()})")
        save(pg, "discord")
        check(chip() == "Tester (Discord)", f"{w}: Discord name on the chip after saving ({chip()})")
        pg.reload(); pg.wait_for_timeout(1500)
        check(chip() == "Tester (Discord)", f"{w}: Discord name on the chip after a reload ({chip()})")
        check(pg.input_value("#pfName") == "Tester", f"{w}: a chosen custom name stays in the box")
        save(pg, "anon")
        check(chip() == "Anonymous", f"{w}: anonymous on the chip ({chip()})")
        check(pg.inner_text("#acctAv").strip() == "A", f"{w}: letter avatar follows the chip name")
        save(pg, "custom", "Tester Two")
        check(chip() == "Tester Two", f"{w}: new custom name on the chip ({chip()})")
        ctx.close()
        # an invalid name at first login gets a placeholder, like a real first Discord login (fresh browser, fresh sample world)
        ctx = br.new_context(viewport={"width": w, "height": h}); pg = ctx.new_page(); pg.on("pageerror", lambda e: pe.append(str(e)))
        login(pg, "x")
        check(re.fullmatch(r"Reject \d+", chip() or "") is not None, f"{w}: placeholder name on the chip at first ({chip()})")
        check(pg.input_value("#pfName") == "" and pg.get_attribute("#pfName", "placeholder") == "Pick a name", f"{w}: placeholder name not put in the name box")
        pg.check("#pfAvatar") if pg.is_enabled("#pfAvatar") else None
        pg.click("#pfSave"); pg.wait_for_timeout(900)
        check(pg.is_visible("#pfOk") and not pg.is_visible("#pfErr"), f"{w}: saving with the box empty keeps the old name, no error")
        save(pg, "discord")
        check(chip() == "x (Discord)", f"{w}: Discord name replaces the placeholder on the chip ({chip()})")
        check(not pe, f"{w}: no script errors {pe[:2]}")
        ctx.close()
    br.close()
print("ALL PASSED" if not errs else "FAILED", errs)
