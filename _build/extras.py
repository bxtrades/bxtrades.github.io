"""Builds /review, /certificate and /plan from the shared shell.   python3 _build/extras.py
The logic lives in review.js, certificate.js and plan.js (served as normal files)."""
import json, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from shell import page  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
C = json.load(open(os.path.join(ROOT, "data/course.json"), encoding="utf-8"))
V = {"review": 1, "certificate": 1, "plan": 1}

def wrap(inner, cls="tst"):
    return f'''  <main class="page {cls}" id="main">
{inner}
  </main>'''

# Review my mistakes
open(os.path.join(ROOT, "review.html"), "w", encoding="utf-8").write(page(
    "/review", "Review my mistakes | Free trading course | BXTrades",
    "Questions you got wrong in the free trading course come back here a day later, then a few days after that, until they stick.",
    wrap('''    <nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li><a href="/learn/">Free course</a></li><li aria-current="page">Review</li></ol></nav>
    <div id="rv" aria-live="polite"></div>'''),
    current="/learn/", crumbs=[("Home", "/"), ("Free course", "/learn/"), ("Review", "/review")],
    scripts=f'<script src="/review.js?v={V["review"]}"></script>'))

# Certificate
cert = {"lessons": sum(len(lv["lessons"]) for lv in C["levels"]), "levels": [{"id": lv["id"], "title": lv["title"]} for lv in C["levels"]]}
open(os.path.join(ROOT, "certificate.html"), "w", encoding="utf-8").write(page(
    "/certificate", "Your course certificate | Trading Made Simple | BXTrades",
    "Pass all 8 level tests of the free Trading Made Simple course and download a certificate with your name on it.",
    wrap('''    <nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li><a href="/learn/">Free course</a></li><li aria-current="page">Certificate</li></ol></nav>
    <div id="cert" aria-live="polite"></div>'''),
    current="/learn/", og="og-certificate.jpg", crumbs=[("Home", "/"), ("Free course", "/learn/"), ("Certificate", "/certificate")],
    scripts=f'<script>window.BX_CERT = {json.dumps(cert, ensure_ascii=False)};</script>\n<script src="/certificate.js?v={V["certificate"]}"></script>'))

# Trading plan builder
open(os.path.join(ROOT, "plan.html"), "w", encoding="utf-8").write(page(
    "/plan", "Free trading plan builder: write your plan in 5 minutes | BXTrades",
    "Build your trading plan step by step: markets, sessions, setup, entry checklist, risk rules and when not to trade. Print it, copy it, or use it as your journal checklist.",
    wrap('''    <nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li><a href="/tools">Tools</a></li><li aria-current="page">Trading plan</li></ol></nav>
    <p class="kicker">Free tool · any market</p>
    <h1 class="page-title">Build your trading plan</h1>
    <p class="lead">Your rules, written down before you trade, so emotions don't make the calls. Takes about 5 minutes.</p>
    <div id="plan"></div>''', cls="pl"),
    current="/tools", og="og-plan.jpg", crumbs=[("Home", "/"), ("Tools", "/tools"), ("Trading plan", "/plan")],
    scripts=f'<script src="/plan.js?v={V["plan"]}"></script>'))
print("review.html, certificate.html, plan.html written")
