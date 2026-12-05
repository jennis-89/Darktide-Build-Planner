"""Step 8: find style rules in assets/app.css that can be deleted, and delete them.

    python3 tests/purge_rules.py find <coverage.json> [--from LINE] [--to LINE] [--out ids.json] [--show]
    python3 tests/purge_rules.py apply <ids.json>

A rule is a candidate only when BOTH hold:
  1. Chrome's rule-usage tracking (tests/purge_states.py --coverage) never saw it match, at any width, in any state;
  2. every selector in its list needs a class, id or data-attribute that appears nowhere in the site's markup or
     scripts (index.html, the two app scripts, the data file, the static pages, functions/). Names built in script
     are respected: a quoted or template stem such as "gc-" or `c-${x}` counts every name starting with it as
     present, and a stem such as "-on" every name ending with it. Names inside :not() are not requirements, and a
     selector using :is(), :where() or :has() is treated as alive.
`apply` removes the listed rules (by start offset, as printed by `find`), then any @media/@supports block left
empty, then lines left blank by a removal. Nothing else in the file is touched.
"""
import glob, json, os, re, sys

CSS = "assets/app.css"
SRC = ["index.html", "assets/app-main.js", "assets/app-community.js", "roadmap.html", "privacy.html", "terms.html", "404.html"] \
      + glob.glob("assets/db.*.js") + glob.glob("functions/**/*.js", recursive=True) + glob.glob("functions/**/*.html", recursive=True)

def parse(t):
    """style rules as dicts {start, end, sel, body, media:[...]} (start = first char of the selector, end = after '}')
    and container at-rules as {start, end, at, kids} so empty ones can be found"""
    out, conts = [], []
    i, n = 0, len(t)
    stack = []   # (kind, start, prelude)
    pre_start = None
    def skip_ws_comments(i):
        while i < n:
            if t.startswith("/*", i): i = t.index("*/", i + 2) + 2
            elif t[i].isspace(): i += 1
            else: break
        return i
    i = skip_ws_comments(0)
    while i < n:
        c = t[i]
        if t.startswith("/*", i): i = t.index("*/", i + 2) + 2; continue
        if c.isspace(): i += 1; continue
        if c == "}":
            k = stack.pop(); c = {"start": k[1], "end": i + 1, "at": k[2], "kids": k[3]}; conts.append(c)
            if stack: stack[-1][3].append(c)
            i += 1; continue
        # a prelude runs to '{' or ';' (outside strings, parens, comments)
        s = i; depth = 0
        while i < n:
            ch = t[i]
            if t.startswith("/*", i): i = t.index("*/", i + 2) + 2; continue
            if ch in "\"'":
                q = ch; i += 1
                while t[i] != q: i += 2 if t[i] == "\\" else 1
                i += 1; continue
            if ch == "(": depth += 1
            elif ch == ")": depth -= 1
            elif depth == 0 and ch in "{;": break
            i += 1
        prelude = t[s:i].strip()
        if t[i] == ";": i += 1; continue    # @import / @charset
        if prelude.startswith("@") and re.match(r"@(media|supports|container|layer|document)\b", prelude):
            stack.append(("cont", s, prelude, [])); i += 1; continue
        # a block: style rule or leaf at-rule (@font-face, @keyframes ...): find its matching '}'
        b = i; depth = 0
        while i < n:
            ch = t[i]
            if t.startswith("/*", i): i = t.index("*/", i + 2) + 2; continue
            if ch in "\"'":
                q = ch; i += 1
                while t[i] != q: i += 2 if t[i] == "\\" else 1
                i += 1; continue
            if ch == "{": depth += 1
            elif ch == "}":
                depth -= 1
                if depth == 0: i += 1; break
            i += 1
        r = {"start": s, "end": i, "sel": prelude, "body": t[b + 1:i - 1], "media": [k[2] for k in stack], "at": prelude.startswith("@")}
        out.append(r)
        if stack: stack[-1][3].append(r)
    return out, conts

def tokens():
    tok, stems, tails = set(), set(), set()
    for f in SRC:
        if not os.path.exists(f): continue
        s = open(f, encoding="utf-8", errors="replace").read()
        tok.update(re.findall(r"[A-Za-z_][\w-]*", s))
        tails.update(re.findall(r"(?<![\w-])-[A-Za-z_][\w-]*", s))
    stems = {x for x in tok if x.endswith("-")}
    return tok, stems, tails

def split_list(sel):
    parts, d, cur = [], 0, ""
    for ch in sel:
        if ch == "(": d += 1
        elif ch == ")": d -= 1
        if ch == "," and d == 0: parts.append(cur); cur = ""
        else: cur += ch
    parts.append(cur); return [p.strip() for p in parts if p.strip()]

def strip_not(sel):
    out, i = "", 0
    while i < len(sel):
        if sel.startswith(":not(", i):
            d = 0; j = i + 4
            while True:
                if sel[j] == "(": d += 1
                elif sel[j] == ")":
                    d -= 1
                    if d == 0: break
                j += 1
            i = j + 1; continue
        out += sel[i]; i += 1
    return out

def required(sel):
    s = re.sub(r"\[[^\]]*\]", lambda m: " ATTR(" + re.match(r"\[\s*([\w-]+)", m.group(0)).group(1) + ") ", strip_not(sel))
    s = re.sub(r'"[^"]*"|\'[^\']*\'', "", s)
    names = [("class", x) for x in re.findall(r"\.([A-Za-z_][\w-]*)", s)] + [("id", x) for x in re.findall(r"#([A-Za-z_][\w-]*)", s)] \
            + [("attr", x) for x in re.findall(r"ATTR\(([\w-]+)\)", s) if x.startswith("data-")]
    return names

def present(kind, name, T):
    tok, stems, tails = T
    if kind == "attr":
        camel = re.sub(r"-([a-z])", lambda m: m.group(1).upper(), name[5:])
        return name in tok or camel in tok
    if name in tok: return True
    for k in range(1, len(name)):
        if name[k - 1] == "-" and name[:k] in stems: return True
        if name[k] == "-" and name[k:] in tails: return True
    return False

def dead_selector(sel, T):
    if re.search(r":(is|where|has|matches|-webkit-any)\(", sel): return False
    names = required(sel)
    return any(not present(k, x, T) for k, x in names)

def lineno(t, off): return t.count("\n", 0, off) + 1

if __name__ == "__main__":
    cmd = sys.argv[1]
    text = open(CSS, encoding="utf-8").read()
    rules, conts = parse(text)
    if cmd == "find":
        cov = json.load(open(sys.argv[2])).get("app.css", [])
        used = {s for s, e in cov}
        args = sys.argv[3:]
        lo = int(args[args.index("--from") + 1]) if "--from" in args else 1
        hi = int(args[args.index("--to") + 1]) if "--to" in args else 10 ** 9
        T = tokens()
        style = [r for r in rules if not r["at"]]
        hit = sum(1 for r in style if r["start"] in used)
        unknown = used - {r["start"] for r in style}
        print(f"{len(style)} style rules; {hit} matched in coverage; {len(unknown)} coverage offsets not at a rule start")
        cands = []
        for r in style:
            ln = lineno(text, r["start"])
            if not (lo <= ln <= hi) or r["start"] in used: continue
            sels = split_list(r["sel"])
            if sels and all(dead_selector(s, T) for s in sels):
                cands.append({"start": r["start"], "end": r["end"], "line": ln, "sel": r["sel"][:160], "media": r["media"]})
        unmatched_alive = [r for r in style if r["start"] not in used and lo <= lineno(text, r["start"]) <= hi and not all(dead_selector(s, T) for s in split_list(r["sel"]))]
        print(f"lines {lo}-{hi}: {len(cands)} candidates (never matched, every selector needs a name nothing uses); "
              f"{len(unmatched_alive)} more never matched but use names that still exist (kept)")
        if "--show" in args:
            for c in cands: print(f"  {c['line']}: {c['sel']}" + (f"   [{' / '.join(c['media'])}]" if c["media"] else ""))
        if "--kept" in args:
            for r in unmatched_alive: print(f"  KEPT {lineno(text, r['start'])}: {r['sel'][:150]}")
        if "--out" in args: json.dump(cands, open(args[args.index("--out") + 1], "w"), indent=0)
    elif cmd == "apply":
        ids = json.load(open(sys.argv[2])); starts = {c["start"] for c in ids}
        by = {r["start"]: r for r in rules}
        assert all(s in by for s in starts), "an offset is not a rule start (file changed since find?)"
        spans = [(by[s]["start"], by[s]["end"]) for s in starts]
        # containers left with no rules (nested ones count as kids of their parent)
        gone = set(starts); changed = True
        while changed:
            changed = False
            for c in conts:
                if c["start"] not in gone and c["kids"] and all(k["start"] in gone for k in c["kids"]):
                    gone.add(c["start"]); spans.append((c["start"], c["end"])); changed = True
        spans.sort()
        merged = []
        for s, e in spans:
            if merged and s < merged[-1][1]: merged[-1] = (merged[-1][0], max(merged[-1][1], e))
            else: merged.append((s, e))
        out, pos = [], 0
        for s, e in merged: out.append(text[pos:s]); pos = e
        out.append(text[pos:]); new = "".join(out)
        # drop lines that the removal left blank (and only those)
        old_lines = text.split("\n"); new_lines = new.split("\n")
        blank_before = sum(1 for l in old_lines if not l.strip())
        # rebuild line by line: a line is dropped if it is blank now and it held removed text before
        NL = "\n"; res = []; o = 0; cut = []
        for s, e in merged: cut.append((s, e))
        # map: walk the old text line by line, keep the parts outside the cuts
        off = 0; ci = 0
        for l in old_lines:
            ls, le = off, off + len(l); off = le + 1
            keep = []; p = ls
            for s, e in cut:
                if e <= ls or s >= le + 1: continue
                if s > p: keep.append(text[p:min(s, le)])
                p = max(p, e)
            if p < le: keep.append(text[p:le])
            touched = any(not (e <= ls or s >= le + 1) for s, e in cut)
            nl = "".join(keep)
            if touched and not nl.strip(): continue
            res.append(nl.rstrip() if touched else nl)
        open(CSS, "w", encoding="utf-8").write("\n".join(res))
        print(f"removed {len(starts)} rules ({len(merged)} spans); {len(text.splitlines())} -> {len(res)} lines, {len(text)} -> {len(NL.join(res))} chars")
