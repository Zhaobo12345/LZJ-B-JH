# -*- coding: utf-8 -*-
import fitz, os, glob
pdf = r"d:\TraeProject\LZJPro\LZJ-B-JH\miniapp-mix\_tmp_out.pdf"
outdir = r"d:\TraeProject\LZJPro\LZJ-B-JH\miniapp-mix\_tmp_pages"
os.makedirs(outdir, exist_ok=True)
for f in glob.glob(os.path.join(outdir, "*.png")):
    os.remove(f)
doc = fitz.open(pdf)
print("pages", doc.page_count)
for i, page in enumerate(doc):
    pix = page.get_pixmap(dpi=110)
    p = os.path.join(outdir, f"page{i+1:02d}.png")
    pix.save(p)
    t = page.get_text().strip().split("\n")
    print(f"page{i+1:02d} {pix.width}x{pix.height} | " + " | ".join(t[:2])[:120])
