import asyncio
from playwright.async_api import async_playwright
rows=[("1 Dec","NQ","Long","NY open pullback","+2.00R","A","Calm","Yes"),("2 Dec","EUR/USD","Short","London sweep","−1.00R","B","Rushed","No"),
      ("3 Dec","Gold","Long","Demand zone","+1.50R","A","Patient","Yes"),("4 Dec","MNQ","Short","Break of structure","+0.80R","B","Confident","Yes"),
      ("5 Dec","NQ","Long","FOMO chase","−1.00R","C","FOMO","No")]
H="".join(f"<tr><td>{a}</td><td>{b}</td><td>{c}</td><td>{d}</td><td class='{'g' if e.startswith('+') else 'r'}'>{e}</td><td>{f}</td><td>{g}</td><td>{h}</td></tr>" for a,b,c,d,e,f,g,h in rows)
html=f"""<html><body style="margin:0;background:#fff;font:13px Arial"><div style="width:620px;padding:14px">
<div style="display:flex;gap:6px;margin-bottom:8px">{''.join(f'<span style="padding:5px 12px;border-radius:6px 6px 0 0;background:{bg};font-weight:bold;font-size:12px">{t}</span>' for t,bg in [('Start here','#eee'),('Trades','#f6d64a'),('Stats','#eee')])}</div>
<table style="border-collapse:collapse;width:100%">
<tr>{''.join(f'<th style="background:#1d1c1a;color:#fff;padding:7px 6px;font-size:11px;text-align:left">{h}</th>' for h in ['Date','Market','Long / Short','Setup','Result','Grade','Feeling','Plan?'])}</tr>
{H}</table>
<div style="display:flex;gap:10px;margin-top:12px">{''.join(f'<div style="flex:1;border:1px solid #ddd;border-radius:8px;padding:8px 10px;background:#f3efe6"><div style="font-size:11px;color:#6a645a">{k}</div><div style="font-size:20px;font-weight:bold">{v}</div></div>' for k,v in [('Win rate','60%'),('Total','+2.30R'),('Profit factor','2.15'),('A trades avg','+1.75R')])}</div>
</div><style>td{{border:1px solid #ddd6c7;padding:6px;background:#fbf6e3;white-space:nowrap}} td.g{{color:#1f7a4d;font-weight:bold;background:#f3efe6}} td.r{{color:#b5392b;font-weight:bold;background:#f3efe6}}</style></body></html>"""
async def m():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"]); pg=await b.new_page(viewport={"width":648,"height":400},device_scale_factor=1)
        await pg.set_content(html); el=await pg.query_selector("div"); await el.screenshot(path="templates/bxtrades-trading-journal.png"); await b.close()
asyncio.run(m())
