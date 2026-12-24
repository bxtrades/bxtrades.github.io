"""Builds a printable PDF of each course level into /pdf/.   BX_FONTS=/path/to/fontsource python3 _build/pdf.py
Run it from the repo root after changing data/course.json (and after _build/course.py).
Each PDF: a cover, the lessons with their charts, and an answer key for the quizzes at the end."""
import asyncio, base64, html, json, os, re, sys
sys.path.insert(0, os.path.dirname(__file__))
from charts import svg as chart_svg  # noqa: E402
from playwright.async_api import async_playwright  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
C = json.load(open(os.path.join(ROOT, "data/course.json"), encoding="utf-8"))
OUT = os.path.join(ROOT, "pdf")
os.makedirs(OUT, exist_ok=True)
def font_css():
    """Local fontsource files if BX_FONTS points at them (offline builds), else Google Fonts."""
    import glob
    d = os.environ.get("BX_FONTS")
    if not d:
        return "@import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@500;600&family=IBM+Plex+Sans:ital,wght@0,400;0,600;1,400&family=Source+Serif+4:wght@400;700&display=swap');"
    out = []
    for fam, pkg, w in [("Source Serif 4", "source-serif-4", 400), ("Source Serif 4", "source-serif-4", 700), ("IBM Plex Sans", "ibm-plex-sans", 400),
                        ("IBM Plex Sans", "ibm-plex-sans", 600), ("IBM Plex Mono", "ibm-plex-mono", 500), ("IBM Plex Mono", "ibm-plex-mono", 600)]:
        f = glob.glob(os.path.join(d, "*" + pkg + "*", "package", "files", f"{pkg}-latin-{w}-normal.woff2"))[0]
        out.append(f"@font-face{{font-family:'{fam}';font-weight:{w};src:url(data:font/woff2;base64,{base64.b64encode(open(f, 'rb').read()).decode()}) format('woff2')}}")
    return "".join(out)


def chart_css():
    """The chart rules from pages.css, with the light-mode colours filled in."""
    V = {"--card": "#fbf9f4", "--paper": "#f3efe6", "--ink": "#1d1c1a", "--muted": "#6a645a", "--rule": "#cfc7b6", "--hi": "#f6d64a",
         "--green": "#1f7a4d", "--red": "#b5392b", "--mono": "'IBM Plex Mono',monospace", "--sans": "'IBM Plex Sans',sans-serif", "--paper-2": "#ece7dc", "--body-ink": "#3b3832"}
    rules = [ln for ln in open(os.path.join(ROOT, "pages.css"), encoding="utf-8").read().splitlines() if ln.startswith(".chs") or ln.startswith(".chs ")]
    css = "\n".join(rules)
    return re.sub(r"var\((--[a-z0-9-]+)(?:,[^)]*)?\)", lambda m: V.get(m.group(1), "#1d1c1a"), css)


LOGO = "data:image/png;base64," + base64.b64encode(open(os.path.join(ROOT, "images/logo-bx.png"), "rb").read()).decode()
esc = lambda s: html.escape(str(s), quote=True)  # noqa: E731
# Same highlighted lines as the website (texts in _build/course_marks.txt)
MARKS, _id = {}, None
for _ln in open(os.path.join(ROOT, "_build/course_marks.txt"), encoding="utf-8"):
    if _ln.startswith("@"):
        _id = _ln[1:].strip()
    elif _ln.startswith("= "):
        MARKS.setdefault(_id, []).append(_ln[2:].rstrip("\n"))


def rich(t, lid):
    for m in MARKS.get(lid, []):
        if m in t:
            a, b = t.split(m, 1)
            return esc(a) + "<mark>" + esc(m) + "</mark>" + esc(b)
    return esc(t)


TOTAL = sum(len(lv["lessons"]) for lv in C["levels"])


def slug(lv, n):
    return f"bxtrades-level-{n}-{lv['id']}.pdf"


CSS = font_css() + """
@page{size:A4;margin:16mm 16mm 18mm}
*{box-sizing:border-box}
body{margin:0;font:400 10.5pt/1.55 'IBM Plex Sans',sans-serif;color:#1d1c1a;-webkit-print-color-adjust:exact;print-color-adjust:exact}
h1,h2,h3{font-family:'Source Serif 4',Georgia,serif;font-weight:700;line-height:1.15;margin:0}
.mono{font-family:'IBM Plex Mono',monospace}
.cover{height:257mm;display:flex;flex-direction:column;page-break-after:always;background:#f3efe6;border-radius:6mm;padding:16mm;
  background-image:linear-gradient(rgba(29,28,26,.05) 1px,transparent 1px),linear-gradient(90deg,rgba(29,28,26,.05) 1px,transparent 1px);background-size:7mm 7mm}
.cover .top{display:flex;align-items:center;gap:4mm;font:700 15pt 'Source Serif 4',serif}
.cover .top img{width:12mm;height:12mm;border-radius:50%}
.cover .k{font:600 10pt 'IBM Plex Mono',monospace;letter-spacing:.12em;text-transform:uppercase;color:#6a645a;margin-top:auto}
.cover h1{font-size:40pt;margin:3mm 0 4mm}
.cover .b{font-size:14pt;color:#3b3832;max-width:130mm}
.cover ol{margin:10mm 0 0;padding:0;list-style:none;columns:2;column-gap:10mm}
.cover li{font-size:11pt;padding:1.6mm 0;border-top:1px solid #cfc7b6;break-inside:avoid}
.cover li b{font-family:'IBM Plex Mono',monospace;font-weight:600;color:#6a645a;margin-right:3mm}
.cover .foot{margin-top:auto;padding-top:8mm;font-size:9pt;color:#6a645a}
.lesson{page-break-before:always}
.lesson .k{font:600 8.5pt 'IBM Plex Mono',monospace;letter-spacing:.1em;text-transform:uppercase;color:#6a645a}
.lesson h1{font-size:24pt;margin:1.5mm 0 4mm}
.idea{font:400 13pt/1.45 'Source Serif 4',serif;margin:0 0 4mm}
.box{border:1px solid rgba(29,28,26,.16);border-radius:3mm;background:#fbf9f4;padding:3mm 4mm;margin:0 0 3.5mm;break-inside:avoid}
.box .h{font:600 7.5pt 'IBM Plex Mono',monospace;letter-spacing:.1em;text-transform:uppercase;color:#6a645a;margin:0 0 1mm}
.box p{margin:0}
.box.warn{border-left:2mm solid #b5392b}
.box.rem{border-left:2mm solid #f6d64a}
.box ul{margin:0;padding-left:5mm}
mark{background:#f9e58a;color:#1d1c1a;padding:0 .5mm}
h2{font-size:14pt;margin:5mm 0 2mm}
p{margin:0 0 2.5mm}
figure{margin:2mm 0 4mm;border:1px solid rgba(29,28,26,.16);border-radius:3mm;overflow:hidden;break-inside:avoid;background:#fbf9f4}
figure svg{display:block;width:100%;height:auto;max-height:78mm}
figcaption{font-size:9pt;color:#3b3832;padding:2mm 3mm;border-top:1px solid #cfc7b6;background:#f3efe6}
.chp{display:grid;grid-template-columns:repeat(var(--n,2),1fr);gap:1px;background:#cfc7b6}
table{width:100%;border-collapse:collapse;margin:1mm 0 3mm;font-size:9.5pt;break-inside:avoid}
th{font:600 7.5pt 'IBM Plex Mono',monospace;text-transform:uppercase;letter-spacing:.05em;text-align:left;background:#ece7dc;padding:1.6mm 2mm}
td{padding:1.6mm 2mm;border-bottom:1px solid #e2ddd2;vertical-align:top}
td:first-child{font-weight:600}
ol.steps{margin:0 0 3mm;padding-left:6mm}
ol.steps li{margin:0 0 1mm}
.words{display:grid;grid-template-columns:repeat(3,1fr);gap:2.5mm;margin:0 0 3.5mm}
.words div{border:1px solid rgba(29,28,26,.16);border-radius:2.5mm;padding:2mm 2.5mm;break-inside:avoid}
.words b{display:block;font-family:'Source Serif 4',serif}
.words span{font-size:9pt;color:#3b3832}
.quiz{break-inside:avoid;margin-top:4mm}
.quiz ol{margin:0;padding-left:6mm}
.quiz li{margin:0 0 2mm}
.quiz .opts{display:block;color:#3b3832;font-size:9.5pt}
.try{font-size:9.5pt;color:#3b3832}
.answers{page-break-before:always}
.answers h1{font-size:22pt;margin:0 0 3mm}
.answers table td:first-child{width:45%}
.end{margin-top:8mm;border-radius:4mm;background:#f6d64a;padding:6mm;font-size:11pt;break-inside:avoid}
.end b{font-family:'Source Serif 4',serif;font-size:15pt;display:block;margin-bottom:1mm}
""" + chart_css() + """
/* chart colours (light mode) */
.chs .bg,.chs .pbg{fill:#fbf9f4}.chs .pbg{stroke:#cfc7b6}
.chs .up line,.chs .up rect{stroke:#1f7a4d;fill:#1f7a4d;stroke-width:1.6}
.chs .dn line,.chs .dn rect{stroke:#b5392b;fill:#b5392b;stroke-width:1.6}
.chs .up.focus rect,.chs .dn.focus rect{stroke:#1d1c1a;stroke-width:2}
.chs .up.fade,.chs .dn.fade{opacity:.35}
.chs text{font-family:'IBM Plex Mono',monospace;font-size:12.5px;font-weight:600;fill:#1d1c1a}
.chs .tt{font-family:'IBM Plex Sans',sans-serif;font-size:13px;fill:#6a645a}
.chs .ln{stroke-width:2;fill:none}.chs polyline.ln{fill:none!important}
.chs .k{stroke:#1d1c1a;fill:#1d1c1a}.chs .g{stroke:#1f7a4d;fill:#1f7a4d}.chs .r{stroke:#b5392b;fill:#b5392b}
.chs .m{stroke:#6a645a;fill:#6a645a}.chs .h{stroke:#c9a21a;fill:#b38f0f}
.chs text.g,.chs text.r,.chs text.m,.chs text.h,.chs text.k{stroke:none}
.chs .zone{stroke:none;opacity:.16}.chs .zone.h{fill:#f6d64a;opacity:.45}.chs .zl{font-size:11.5px}
.chs .band{stroke:none;opacity:.08}.chs .band.h{fill:#f6d64a;opacity:.25}
.chs .bl,.chs .vt{font-size:11.5px;fill:#6a645a}
.chs .pth{fill:none;stroke-width:1.6;stroke-dasharray:3 4}
.chs .series{fill:none;stroke:#1d1c1a;stroke-width:2.5;stroke-linejoin:round}
.chs .dot,.chs .bar{stroke:none}.chs .bar.k{fill:#1d1c1a}
.chs .grid,.chs .gl{stroke:#e2ddd2;stroke-width:1}
.chs .subbg{fill:#f3efe6;stroke:#cfc7b6}
.chs .hist.g{fill:#1f7a4d}.chs .hist.r{fill:#b5392b}
"""


def chart(spec, alt):
    return chart_svg(spec, alt)


def lesson_html(le, n, lnum, idx):
    h = [f'<section class="lesson"><p class="k">Level {lnum} · Lesson {n} of {TOTAL}</p><h1>{esc(le["title"])}</h1>',
         f'<p class="idea">{esc(le["idea"])}</p>',
         f'<div class="box"><p class="h">Picture it</p><p>{esc(le["picture"])}</p></div>']
    if le.get("why"):
        h.append(f'<p><b>Why it matters.</b> {esc(le["why"])}</p>')
    for sec in le.get("sections", []):
        h.append(f'<h2>{esc(sec["h"])}</h2>' + "".join(f"<p>{rich(p, le['id'])}</p>" for p in sec.get("p", [])))
        if sec.get("chart"):
            cap = f'<figcaption>{esc(sec["cap"])}</figcaption>' if sec.get("cap") else ""
            h.append(f'<figure>{chart(sec["chart"], sec.get("cap") or sec["h"])}{cap}</figure>')
        if sec.get("table"):
            t = sec["table"]
            h.append("<table><thead><tr>" + "".join(f"<th>{esc(x)}</th>" for x in t["head"]) + "</tr></thead><tbody>" +
                     "".join("<tr>" + "".join(f"<td>{esc(x)}</td>" for x in r) + "</tr>" for r in t["rows"]) + "</tbody></table>")
        if sec.get("after"):
            h.append(f'<p>{rich(sec["after"], le["id"])}</p>')
        if sec.get("example"):
            h.append('<div class="box"><p class="h">Example</p>' + "".join(f"<p>{esc(x)}</p>" for x in sec["example"]) + "</div>")
    if le.get("steps"):
        h.append('<h2>Step by step</h2><ol class="steps">' + "".join(f"<li>{esc(x)}</li>" for x in le["steps"]) + "</ol>")
    h.append(f'<div class="box warn"><p class="h">Watch out</p><p>{esc(le["mistake"])}</p></div>')
    if le.get("words"):
        h.append('<div class="words">' + "".join(f"<div><b>{esc(w)}</b><span>{esc(d)}</span></div>" for w, d in le["words"]) + "</div>")
    h.append('<div class="box rem"><p class="h">Remember</p><ul>' + "".join(f"<li>{esc(p)}</li>" for p in le["points"]) + "</ul></div>")
    h.append('<div class="quiz"><h2>Quick check</h2><ol>' + "".join(
        f'<li>{esc(q["q"])}<span class="opts">' + " · ".join(f"{'abc'[k]}) {esc(a)}" for k, a in enumerate(rotate(q, n, qi))) + "</span></li>"
        for qi, q in enumerate(le["quiz"])) + "</ol></div>")
    h.append(f'<p class="try">Try it on the site: bxtrades.com{esc(le["try"][0])} · Answers at the back.</p></section>')
    return "".join(h)


def rotate(q, n, qi):
    k = (n + qi) % len(q["a"])
    order = list(range(len(q["a"])))[k:] + list(range(len(q["a"])))[:k]
    return [q["a"][i] for i in order]


def answer_letter(q, n, qi):
    k = (n + qi) % len(q["a"])
    order = list(range(len(q["a"])))[k:] + list(range(len(q["a"])))[:k]
    return "abc"[order.index(q["c"])]


def level_doc(lv, lnum, start):
    toc = "".join(f'<li><b>{start + i:02d}</b>{esc(le["title"])}</li>' for i, le in enumerate(lv["lessons"]))
    cover = (f'<section class="cover"><div class="top"><img src="{LOGO}" alt="">BXTrades<span class="mono" style="font:500 10pt IBM Plex Mono;color:#6a645a">· Trading Made Simple</span></div>'
             f'<p class="k">Free course · Level {lnum} of {len(C["levels"])}</p><h1>{esc(lv["title"])}</h1><p class="b">{esc(lv.get("blurb", ""))}</p>'
             f'<ol>{toc}</ol><p class="foot">Free at bxtrades.com/learn, with interactive charts, practice and quizzes. For education only, not financial advice.</p></section>')
    body = "".join(lesson_html(le, start + i, lnum, i) for i, le in enumerate(lv["lessons"]))
    ans = '<section class="answers"><h1>Answer key</h1><table><thead><tr><th>Lesson</th><th>1</th><th>2</th><th>3</th></tr></thead><tbody>' + "".join(
        f'<tr><td>{start + i}. {esc(le["title"])}</td>' + "".join(f"<td>{answer_letter(q, start + i, qi)}</td>" for qi, q in enumerate(le["quiz"])) + "</tr>"
        for i, le in enumerate(lv["lessons"])) + "</tbody></table>" + \
        f'<div class="end"><b>Take the Level {lnum} test</b>Ten questions, pass with eight, at bxtrades.com/learn/test-{lv["id"]}. Pass every level to unlock your free certificate.</div></section>'
    return f'<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Level {lnum}: {esc(lv["title"])} | BXTrades</title><style>{CSS}</style></head><body>{cover}{body}{ans}</body></html>'


async def main():
    async with async_playwright() as p:
        exe = "/usr/bin/google-chrome" if os.path.exists("/usr/bin/google-chrome") else None
        b = await p.chromium.launch(executable_path=exe, args=["--no-sandbox"]) if exe else await p.chromium.launch(executable_path=os.environ.get("BX_CHROME"))
        pg = await b.new_page()
        start = 1
        keep = set()
        for i, lv in enumerate(C["levels"]):
            await pg.set_content(level_doc(lv, i + 1, start), wait_until="load")
            await pg.evaluate("document.fonts.ready")
            name = slug(lv, i + 1)
            await pg.pdf(path=os.path.join(OUT, name), format="A4", print_background=True, display_header_footer=True,
                         header_template="<span></span>",
                         footer_template=f'<div style="width:100%;font:8px IBM Plex Mono,monospace;color:#6a645a;padding:0 16mm;display:flex;justify-content:space-between"><span>BXTrades · Level {i + 1}: {esc(lv["title"])}</span><span>bxtrades.com/learn · <span class="pageNumber"></span></span></div>',
                         margin={"top": "16mm", "bottom": "18mm", "left": "16mm", "right": "16mm"})
            keep.add(name)
            print("pdf", name, os.path.getsize(os.path.join(OUT, name)) // 1024, "KB")
            start += len(lv["lessons"])
        await b.close()
    for f in os.listdir(OUT):
        if f.endswith(".pdf") and f not in keep:
            os.remove(os.path.join(OUT, f))
    json.dump([{"id": lv["id"], "file": "/pdf/" + slug(lv, i + 1)} for i, lv in enumerate(C["levels"])], open(os.path.join(ROOT, "data/pdfs.json"), "w"), separators=(",", ":"))

if __name__ == "__main__":
    asyncio.run(main())
