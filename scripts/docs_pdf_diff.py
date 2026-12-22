# Changed src/docs/*.pdf vs HEAD, pages side by side, changed words highlighted -> docs_changes.html (repo root)
# Usage: PYTHONIOENCODING=utf-8 python scripts/docs_pdf_diff.py "$(pwd -W)" [base commit, default HEAD]   (needs MiKTeX poppler tools)
import base64, difflib, glob, html, os, re, subprocess, sys, tempfile
root = sys.argv[1]
BASE = sys.argv[2] if len(sys.argv) > 2 else "HEAD"
BIN = "C:/Users/Ari/AppData/Local/Programs/MiKTeX/miktex/bin/x64/"  # poppler tools with -bbox
run = lambda *a: subprocess.run(a, cwd=root, capture_output=True)
names = [n for n in run("git", "diff", "--name-only", BASE, "--", "src/docs/*.pdf").stdout.decode().split()
         if not n.endswith("all_docs.pdf")]  # merge of the others
tmp = tempfile.mkdtemp()
PAGE = re.compile(r'<page width="([\d.]+)" height="([\d.]+)">')
WORD = re.compile(r'<word xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">(.*?)</word>')

def words(pdf):
    """[(page, x0, y0, x1, y1, text)] in % of page size"""
    out, pg, w, h = [], -1, 1, 1
    for line in subprocess.run([BIN + "pdftotext", "-bbox", pdf, "-"], capture_output=True).stdout.decode("utf-8", "replace").splitlines():
        m = PAGE.search(line)
        if m: pg += 1; w, h = map(float, m.groups()); continue
        m = WORD.search(line)
        if m:
            x0, y0, x1, y1 = map(float, m.groups()[:4])
            out.append((pg, 100*x0/w, 100*y0/h, 100*x1/w, 100*y1/h, html.unescape(m.group(5))))
    return out

def images(pdf, prefix):
    subprocess.run([BIN + "pdftoppm", "-png", "-r", "80", pdf, prefix], check=True)
    return [base64.b64encode(open(p, "rb").read()).decode() for p in sorted(glob.glob(prefix + "*.png"))]

def render(img, marks, cls):
    boxes = "".join(f"<div class='{cls}' style='left:{x0:.2f}%;top:{y0:.2f}%;width:{x1-x0:.2f}%;height:{y1-y0:.2f}%'></div>" for x0, y0, x1, y1 in marks)
    return f"<div class='pg'><img src='data:image/png;base64,{img}'>{boxes}</div>"

out, summary = [], []
for n in names:
    base = os.path.basename(n)[:-4]
    old = os.path.join(tmp, base + "_old.pdf")
    open(old, "wb").write(run("git", "show", BASE + ":" + n).stdout)
    new = os.path.join(root, n)
    wa, wb = words(old), words(new)
    sm = difflib.SequenceMatcher(None, [w[5] for w in wa], [w[5] for w in wb], autojunk=False)
    ma, mb = {}, {}
    for op, i1, i2, j1, j2 in sm.get_opcodes():
        if op == "equal": continue
        for w in wa[i1:i2]: ma.setdefault(w[0], []).append(w[1:5])
        for w in wb[j1:j2]: mb.setdefault(w[0], []).append(w[1:5])
    a, b = images(old, os.path.join(tmp, base + "_o")), images(new, os.path.join(tmp, base + "_n"))
    summary.append(f"<a href='#{base}'>{base}.pdf</a> ({len(a)}→{len(b)} pages, {round(100*sm.ratio())}% same)")
    out.append(f"<h2 id='{base}'>{base}.pdf</h2><table><tr><th>before ({BASE})</th><th>after</th></tr>")
    for i in range(max(len(a), len(b))):
        ca = render(a[i], ma.get(i, []), "del") if i < len(a) else "<i>(no page)</i>"
        cb = render(b[i], mb.get(i, []), "ins") if i < len(b) else "<i>(no page)</i>"
        out.append(f"<tr><td>{ca}</td><td>{cb}</td></tr>")
    out.append("</table>")

css = """body{font-family:sans-serif;margin:1em}table{width:100%;border-collapse:collapse}td,th{width:50%;vertical-align:top;padding:4px}
.pg{position:relative;border:1px solid #999}.pg img{width:100%;display:block}.pg div{position:absolute}
.del{background:rgba(255,0,0,.25);outline:1px solid rgba(255,0,0,.6)}.ins{background:rgba(0,200,0,.25);outline:1px solid rgba(0,160,0,.6)}
h2{margin-top:2em;border-top:2px solid #333;padding-top:.5em}"""
legend = "<p><span class='del' style='padding:0 4px'>removed / changed</span> on the old page, <span class='ins' style='padding:0 4px'>added / changed</span> on the new page. Words are compared in reading order; equations are compared symbol by symbol.</p>"
doc = f"<!DOCTYPE html><html><head><meta charset='utf-8'><title>Docs PDF changes</title><style>{css}</style></head><body><h1>Calculator docs: PDF changes</h1>{legend}<p>{' · '.join(summary)}</p>{''.join(out)}</body></html>"
open(os.path.join(root, "docs_changes.html"), "w", encoding="utf-8").write(doc)
print("\n".join(re.sub("<[^>]+>", "", s) for s in summary))
