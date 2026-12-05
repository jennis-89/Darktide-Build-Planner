"""Compare two folders of captures from tests/purge_states.py, pixel for pixel.

    python3 tests/purge_diff.py <folder A> <folder B> [<folder for difference images>]

Prints one line per capture that differs (differing pixel count, or a size change, or missing on one side), then a
summary. A difference image (changed pixels in red over a dimmed copy of A) is saved for each differing capture.
Exit status 0 only when every capture is in both folders and identical.
"""
import os, sys
from PIL import Image, ImageChops

a, b = sys.argv[1], sys.argv[2]
out = sys.argv[3] if len(sys.argv) > 3 else os.path.join(b.rstrip("/") + "_diff")
fa = {f for f in os.listdir(a) if f.endswith(".png")}; fb = {f for f in os.listdir(b) if f.endswith(".png")}
bad = 0
for f in sorted(fa - fb): print(f"MISSING in {b}: {f}"); bad += 1
for f in sorted(fb - fa): print(f"MISSING in {a}: {f}"); bad += 1
same = 0
for f in sorted(fa & fb):
    x = Image.open(os.path.join(a, f)).convert("RGB"); y = Image.open(os.path.join(b, f)).convert("RGB")
    if x.size != y.size:
        print(f"SIZE {f}: {x.size} -> {y.size}"); bad += 1
        w, h = max(x.size[0], y.size[0]), max(x.size[1], y.size[1])
        X = Image.new("RGB", (w, h)); X.paste(x); Y = Image.new("RGB", (w, h)); Y.paste(y); x, y = X, Y
    d = ImageChops.difference(x, y)
    if not d.getbbox():
        same += 1; continue
    m = d.convert("L").point(lambda v: 255 if v else 0)
    n = sum(m.histogram()[255:])
    if x.size == y.size: print(f"DIFF {f}: {n} pixels differ, box {d.getbbox()}"); bad += 1
    os.makedirs(out, exist_ok=True)
    base = Image.blend(x, Image.new("RGB", x.size), 0.6); base.paste(Image.new("RGB", x.size, (255, 0, 0)), mask=m)
    base.save(os.path.join(out, f))
print(f"{len(fa | fb)} captures, {same} identical, {bad} differ or missing")
sys.exit(0 if bad == 0 else 1)
