"""Shared page shell for pages built by scripts in _build/ (course, Today, risk calculator).
Keeps the head, top bar and footer the same as the rest of the site."""
import html, json

V = {"style": 43, "extras_css": 60, "extras_js": 103, "script": 41, "pages_css": 37, "site_fx": 6, "site_fx_js": 5, "finish": 8}

NAV = [("/", "Home", "nav-home"), ("/learn/", "Free course", ""), ("/cheatsheet", "Cheat sheets", ""),
       ("/market-city", "Market City", ""), ("/calendar", "News", ""), ("/tools", "Tools", ""),
       ("https://discord.gg/6UCdDEGptX", "Discord", "nav-dc")]


# Tools share one look: tool-kit.css loads last on these pages (static tool pages link it by hand)
TOOLKIT = '<link rel="stylesheet" href="/tool-kit.css?v=2">'
# The desk look (colour band, tabs): last stylesheet and last script on these pages
DESK_PAGES = {"/risk", "/plan", "/backtester", "/forex-position-size-calculator", "/gold-lot-size-calculator", "/futures-position-size-calculator", "/stock-position-size-calculator", "/crypto-position-size-calculator"}
TOOL_PAGES = {"/risk", "/plan", "/backtester", "/prop-firms", "/today", "/playground", "/forex-position-size-calculator", "/gold-lot-size-calculator",
              "/futures-position-size-calculator", "/crypto-position-size-calculator", "/stock-position-size-calculator"}


def nav_html(current):
    out = []
    for href, text, cls in NAV:
        cur = ' aria-current="page"' if href == current else ""
        c = f' class="{cls}"' if cls else ""
        ext = ' target="_blank" rel="noopener"' if href.startswith("http") else ""
        out.append(f'<a href="{href}"{c}{ext}{cur}>{text}</a>')
    return "\n        ".join(out)


def esc(s):
    return html.escape(s, quote=True)


def fit(d, n=160):
    """Google cuts descriptions at about 160 characters, so stop at the last full sentence (or comma) that fits"""
    if len(d) <= n: return d
    cut = d[:n + 1]
    for stop in (". ", "? ", ", ", " "):
        i = cut.rfind(stop, 70)
        if i > 0: return cut[:i].rstrip(" ,:") + ("?" if stop == "? " else ".")
    return d


import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from og import pick as share_picture


def page(path, title, desc, main, current="", og="og-home.jpg", crumbs=None, head_extra="", scripts="", body_class="subpage"):
    desc = fit(desc)
    og = share_picture(path)  # one picture per part of the site: _build/og.py
    url = "https://bxtrades.com" + path
    ld = ""
    if crumbs:
        items = [{"@type": "ListItem", "position": i + 1, "name": n, "item": "https://bxtrades.com" + h} for i, (n, h) in enumerate(crumbs)]
        ld = '<script type="application/ld+json" data-extras="ld">' + json.dumps({"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": items}) + "</script>"
    return f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>{esc(title)}</title>
  <meta name="description" content="{esc(desc)}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="BXTrades">
  <meta property="og:title" content="{esc(title)}">
  <meta property="og:description" content="{esc(desc)}">
  <meta property="og:image" content="https://bxtrades.com/images/{og}">
  <meta property="og:url" content="{url}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:image" content="https://bxtrades.com/images/{og}">
  <link rel="icon" href="/images/bx-icon-32.png?v=2" sizes="32x32" type="image/png">
  <link rel="icon" href="/images/bx-icon-48.png?v=2" sizes="48x48" type="image/png">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600&family=Source+Serif+4:ital,opsz,wght@0,8..60,400..700;1,8..60,400&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="/style.css?v={V['style']}">
  <link rel="manifest" href="/manifest.webmanifest">
  <link rel="apple-touch-icon" href="/images/apple-touch-icon.png?v=2">
  <meta name="theme-color" content="#f6f6f3">
  <meta name="mobile-web-app-capable" content="yes">
  <meta name="apple-mobile-web-app-capable" content="yes">
  <meta name="apple-mobile-web-app-title" content="BXTrades">
  <script>try{{var t=localStorage.getItem("bxt-theme");if(t)document.documentElement.setAttribute("data-theme",t);}}catch(e){{}}</script>
  <script>window.goatcounter={{referrer:function(){{var r=document.referrer,u=navigator.userAgent||"";if(r)return r;if(/musical_ly|Bytedance|TikTok/i.test(u))return "https://tiktok.com";if(/Instagram/i.test(u))return "https://instagram.com";if(/Snapchat/i.test(u))return "https://snapchat.com";return ""}}}}</script>
  <script data-goatcounter="https://bxtrades.goatcounter.com/count" async src="//gc.zgo.at/count.js"></script>
  <link rel="canonical" href="{url}">
  <link rel="stylesheet" href="/site-extras.css?v={V['extras_css']}">
  <link rel="stylesheet" href="/site-fx.css?v={V['site_fx']}">
  <link rel="stylesheet" href="/pages.css?v={V['pages_css']}">
  <script src="/site-extras.js?v={V['extras_js']}" defer></script>
  <script src="/site-fx.js?v={V['site_fx_js']}" defer></script>
  {ld}
  {head_extra}
  {TOOLKIT if path in TOOL_PAGES else ""}
  <link rel="stylesheet" href="/finish.css?v={V['finish']}">{chr(10) + '  <link rel="stylesheet" href="/desk.css?v=4">' if path in DESK_PAGES else ""}
</head>
<body id="top" class="{body_class}">
  <!-- ===== TOP BAR (same on every page) ===== -->
  <div class="topbar">
    <header class="bar">
      <a href="/" class="logo"><img src="/images/logo-bx.png" alt="" width="36" height="36">BXTrades <span>by Boris</span></a>
      <nav class="links" aria-label="Main">
        {nav_html(current)}
      </nav>
      <button class="theme-btn" type="button" aria-label="Switch dark mode" title="Dark / light mode" onclick="(function(){{var r=document.documentElement,d=r.getAttribute('data-theme')==='dark'?'light':'dark';r.setAttribute('data-theme',d);try{{localStorage.setItem('bxt-theme',d)}}catch(e){{}}document.querySelectorAll('meta[name=theme-color]').forEach(function(m){{m.content=d==='dark'?'#111513':'#f6f6f3'}});window.dispatchEvent(new Event('themechange'))}})()"><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor"/></svg></button>
      <button class="menu-btn" aria-label="Open menu" onclick="document.body.classList.toggle('menu-open')">Menu</button>
    </header>
  </div>

{main}

  <!-- ===== FOOTER ===== -->
  <footer class="site-ft">
    <nav class="ft-dir" aria-label="Site map">
      <div><h2>Plan a trade</h2><ul>
        <li><a href="/plan">Trading plan builder</a></li><li><a href="/risk">Risk calculator</a></li><li><a href="/today">Today</a></li><li><a href="/calendar">News calendar</a></li><li><a href="/sessions">Session clock</a></li><li><a href="/market-city">Market City</a></li></ul></div>
      <div><h2>Practise and review</h2><ul>
        <li><a href="/replay">Trading simulator</a></li><li><a href="/backtester">Strategy backtester</a></li><li><a href="/bullrun">Bull Run</a></li><li><a href="/playground">Playgrounds</a></li><li><a href="/terminal">BX Terminal</a></li><li><a href="/journal">Trade journal</a></li><li><a href="/templates">Free templates</a></li><li><a href="/backtests">Backtests</a></li></ul></div>
      <div><h2>Learn</h2><ul>
        <li><a href="/learn/">Free course</a></li><li><a href="/progress">My progress</a></li><li><a href="/glossary">Glossary</a></li><li><a href="/cheatsheet">Cheat sheets</a></li><li><a href="/videos">Videos</a></li><li><a href="/#faq">FAQ</a></li></ul></div>
      <div><h2>Prop firms and more</h2><ul>
        <li><a href="/prop-firms">Prop firm comparison</a></li><li><a href="/tracker">Eval tracker</a></li><li><a href="/prop-calculator">Prop calculator</a></li><li><a href="/simulator">Pass simulator</a></li><li><a href="/deals">Prop firm deals</a></li>
        <li><a href="https://discord.gg/6UCdDEGptX" target="_blank" rel="noopener">Discord</a></li><li><a href="https://www.tiktok.com/@bxtrades_" target="_blank" rel="noopener">TikTok</a></li><li><a href="/about">About BX</a></li><li><a href="/vote">Vote on what's next</a></li><li><a href="/media">Media kit</a></li></ul></div>
    </nav>
    <div class="ft-foot">
      <p><strong>Not a broker.</strong> BXTrades is my personal education site. I'm not a broker or investment firm, I never manage anyone's money, and I'll never DM you asking you to invest.</p>
      <p><strong>Disclaimer:</strong> Everything here is for education and entertainment, not financial advice. I'm not a financial adviser. Results shown are from a paper (simulated) account or backtests. Trading carries a high risk of loss and isn't suitable for everyone. Past performance doesn't guarantee future results.</p>
      <p>Brand deals or questions: <a href="mailto:bxtrades1@gmail.com">bxtrades1@gmail.com</a> · <a href="/privacy">Privacy</a> · <a href="/terms">Terms</a></p>
      <p class="mono">© <span id="year">2026</span> BXTrades · <span id="updated"></span></p>
    </div>
  </footer>

  <script src="/script.js?v={V['script']}"></script>
  {scripts}{chr(10) + '  <script src="/desk.js?v=4"></script>' if path in DESK_PAGES else ""}
</body>
</html>
"""
