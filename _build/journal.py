"""Builds journal.html. Page body: _build/journal_main.html. Run: python3 _build/journal.py
Keeps the head (titles, share tags), top bar and footer already in journal.html."""
import re, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
s = (R / "journal.html").read_text(); body = (R / "_build/journal_main.html").read_text().rstrip()
V = dict(css=3, calc=2, app=3)
D = "A free backtesting journal for any market. Link FX Replay sessions, save screenshots, and see your win rate, average R, best session and mistakes."
if 'class="page jx"' not in s:   # first run: swap the old page's own styles for the shared ones
    s = re.sub(r"\n?<style>[\s\S]*?</style>", "", s); s = s.replace('<link rel="stylesheet" href="tools.css?v=6">', '<link rel="stylesheet" href="/style.css?v=43">')
    s = s.replace("A free backtesting and paper trading journal. Log trades, tick your setup checklist and see your win rate, average R and equity curve.", D)
    s = s.replace('<link rel="stylesheet" href="/tool-kit.css?v=2">', '<link rel="stylesheet" href="/pages.css?v=37">\n  <link rel="stylesheet" href="/tool-kit.css?v=2">')
    s = re.sub(r'(<link rel="stylesheet" href="/desk.css\?v=\d+">)', r'\1\n<link rel="stylesheet" href="/journal.css?v=1">', s)
    a = s.index('<div class="wrap">'); b = s.index('<aside class="dc-cta"'); s = s[:a] + "@@MAIN@@\n  " + s[b:]
    a = s.index('<script src="/pro-ink.js'); s = s[:a] + "@@JS@@\n</body>\n</html>\n"
else:
    s = re.sub(r'<main class="page jx"[\s\S]*?</main>', "@@MAIN@@", s); s = s[:s.index("<!-- journal scripts -->")] + "@@JS@@\n</body>\n</html>\n"
js = f"""<!-- journal scripts -->
<script src="/script.js?v=41"></script>
<script src="/pro-ink.js?v=1"></script><script src="/journal-pro.js?v=3"></script><script src="/journal-live.js?v=1"></script>
<script src="/share-card.js?v=4" defer></script><script src="/share.js"></script>
<script src="/desk.js?v=4"></script>
<script src="/journal-calc.js?v={V['calc']}"></script><script src="/journal-app.js?v={V['app']}"></script>
<script src="/import.js?v=2"></script>"""
s = s.replace("@@MAIN@@", body).replace("@@JS@@", js); s = re.sub(r"/journal\.css\?v=\d+", f"/journal.css?v={V['css']}", s)
(R / "journal.html").write_text(s); print("journal.html", len(s))
