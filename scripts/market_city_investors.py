"""Builds data/market-city/investors.json from the quarterly 13F lists that big investors file with the SEC.
Free, no keys. Run from the site's top folder: python3 scripts/market_city_investors.py"""
import json, re, html, time, urllib.request, urllib.error, os
D = 'data/market-city/'
UA = {'User-Agent': 'BXTrades bxtrades1@gmail.com'}
# id | SEC numbers, newest first | name | who | about
WHO = '''brk|1067983|Berkshire Hathaway|Warren Buffett's company|Warren Buffett built it over six decades. Greg Abel took over as chief executive in 2026.
ackman|2026053,1336528|Pershing Square|Bill Ackman's firm|Known for owning only a few companies at a time and holding big amounts of each.
druck|1536411|Duquesne Family Office|Stanley Druckenmiller's money|He looks after his own money now, and often changes his mind quickly.
ark|1697748|ARK Invest|Cathie Wood's firm|Picks companies it thinks are changing the world, such as electric cars, AI and gene medicine.
nvidia|1045810|Nvidia|The chip company's own shares in others|Nvidia owns pieces of other companies, mostly ones linked to AI.
gates|1166559|Gates Foundation Trust|Money behind the Gates Foundation|Invests the money that pays for the foundation's charity work.
tepper|1656456|Appaloosa|David Tepper's firm|Run by the owner of the Carolina Panthers American football team.
tiger|1167483|Tiger Global|Chase Coleman's firm|Mostly owns big technology companies.
coatue|1135730|Coatue|Philippe Laffont's firm|A technology investor that also backs young private companies.
loeb|1040273|Third Point|Daniel Loeb's firm|Known for pushing the companies it owns to change how they're run.
klarman|1061768|Baupost|Seth Klarman's firm|Looks for shares it thinks are selling for less than they're worth.
lilu|1709323|Himalaya Capital|Li Lu's firm|Holds very few companies for a long time.
terry|1569205|Fundsmith|Terry Smith's firm|A British fund house that says it buys good companies and then does as little as possible.
icahn|921669|Carl Icahn|Carl Icahn's holdings|Famous for buying into companies and pushing for big changes. Much of it is his own firm.
soros|1029160|Soros Fund Management|Founded by George Soros|Looks after money for the Soros family and its foundations.
dalio|1350694|Bridgewater|Founded by Ray Dalio|One of the world's biggest hedge funds. It spreads its money over hundreds of shares.'''


def get(u, data=None, hd=UA, tries=5):
    for a in range(tries):
        try:
            time.sleep(.13)
            return urllib.request.urlopen(urllib.request.Request(u, data, hd), timeout=60).read().decode('utf8', 'replace')
        except urllib.error.HTTPError as e:
            if e.code == 404: return None
            time.sleep(7 if e.code == 429 else 1 + a)
        except Exception:
            time.sleep(1 + a)
    raise RuntimeError('no answer from ' + u)


def table(cik, acc):
    base = f'https://www.sec.gov/Archives/edgar/data/{cik}/{acc.replace("-", "")}/'
    xml = [f['name'] for f in json.loads(get(base + 'index.json'))['directory']['item'] if f['name'].endswith('.xml') and f['name'] != 'primary_doc.xml']
    x = re.sub(r'<(/?)\w+:', r'<\1', get(base + xml[0])); d = {}
    for t in re.findall(r'<infoTable>(.*?)</infoTable>', x, re.S):
        g = lambda k: (re.search(f'<{k}>\\s*(.*?)\\s*</{k}>', t, re.S) or [0, ''])[1]
        if g('putCall') or g('sshPrnamtType') == 'PRN': continue  # options and loans aren't shares they own
        a = d.setdefault(g('cusip').upper().zfill(9), [html.unescape(g('nameOfIssuer')), 0, 0]); a[1] += float(g('value') or 0); a[2] += float(g('sshPrnamt') or 0)
    px = sorted(a[1] / a[2] for a in d.values() if a[2])
    if px and px[len(px) // 2] < 1.5:  # a few still report in thousands of dollars
        for a in d.values(): a[1] *= 1000
    return d, base


FIX = {'NATL': 'National', 'RY': 'Railway', 'HLDNGS': '', 'PL': '', 'PLC': '', 'TECHNOLOGY': 'Technology', 'SYS': 'Systems', 'INDS': 'Industries', 'ENTMT': 'Entertainment', 'SPA': '', 'SAB': '', 'DE': '', 'CV': '', 'TR': 'Trust', 'SOCIEDAD': '', 'ANONIMA': ''}


def pretty(n):
    n = ' '.join(x for x in (FIX.get(w.strip(',').upper(), w) for w in n.replace(',', ' ').split()) if x)
    n = re.sub(r"(\s+(INC|CORP|CORPORATION|CO|COMPANY|PLC|LTD|LIMITED|NV|N V|SA|AG|SE|HLDGS?|HOLDINGS?|GROUP|GRP|DEL|NEW|L P|LP|CL [ABC])\.?)+$", '', n.strip(), flags=re.I)
    return ' '.join(w.capitalize() if w.isupper() and (len(w) > 3 or w in ('AND', 'OF', 'THE')) else w for w in n.split())


def main():
    own = {}; byname = {}
    for c in json.load(open(D + 'companies.json')) + json.load(open(D + 'funds.json')):
        for k in [c['id']] + c.get('alt', []):
            if not c['id'].endswith('.L'): own.setdefault(k, c['id'])
        if not c.get('t'): byname[c['n'].lower()] = c['id']
    mp = 'scripts/market_city_codes.json'; CU = json.load(open(mp)) if os.path.exists(mp) else {}
    got = []
    for l in WHO.split('\n'):
        i, ciks, n, who, d = l.split('|'); q = []
        for c in ciks.split(','):
            r = json.loads(get(f'https://data.sec.gov/submissions/CIK{int(c):010d}.json'))['filings']['recent']
            for a in range(len(r['form'])):
                if r['form'][a] == '13F-HR' and r['reportDate'][a] not in [z[1] for z in q]: q.append((c, r['reportDate'][a], r['filingDate'][a], r['accessionNumber'][a]))
        q.sort(key=lambda z: z[1], reverse=True); got.append((i, n, who, d, q[0], table(q[0][0], q[0][3]), table(q[1][0], q[1][3])[0], q[1][1]))
        print(n, q[0][1], len(got[-1][5][0]))
    need = sorted({c for g in got for c in list(g[5][0]) + list(g[6]) if not CU.get(c)})
    for a in range(0, len(need), 10):
        js = json.loads(get('https://api.openfigi.com/v3/mapping', json.dumps([{'idType': 'ID_CINS' if c[0].isalpha() else 'ID_CUSIP', 'idValue': c, 'exchCode': 'US'} for c in need[a:a + 10]]).encode(), {'Content-Type': 'application/json'}, 12))
        for c, r in zip(need[a:a + 10], js): CU[c] = (r.get('data') or [{}])[0].get('ticker', '').replace('/', '.')
        time.sleep(2.5)
    json.dump(CU, open(mp, 'w'), separators=(',', ':'), sort_keys=True)
    out = []
    for i, n, who, d, (cik, end, filed, acc), (now, url), old, oldend in got:
        def group(t):
            m = {}
            for c, (nm, v, s) in t.items():
                k = own.get(CU.get(c, '')) or byname.get(pretty(nm).lower()); a = m.setdefault(k or pretty(nm), [k, None if k else pretty(nm), 0, 0]); a[2] += v; a[3] += s
            return m
        A, B = group(now), group(old); tot = sum(a[2] for a in A.values()); h = []
        for k, a in sorted(A.items(), key=lambda z: -z[1][2]):
            b = B.get(k); ch = 'new'
            if b and b[3]:
                r = a[3] / b[3]; p = (a[2] / a[3]) / (b[2] / b[3]) if b[2] and a[3] else 1
                if (r > 1.8 or r < .55) and .7 < r * p < 1.4 and abs(p - 1) > .4: r = r * p  # a share split, not buying
                ch = round((r - 1) * 100)
            h.append([a[0], a[1], round(a[2] / tot * 100, 2), ch])
        gone = [[b[0], b[1]] for k, b in sorted(B.items(), key=lambda z: -z[1][2]) if k not in A][:6]
        out.append(dict(id=i, n=n, who=who, d=d, e=end, f=filed, pe=oldend, tot=round(tot / 1e9, 2), cnt=len(h), h=h[:50], gone=gone, u=url))
    json.dump(out, open(D + 'investors.json', 'w'), separators=(',', ':'), ensure_ascii=False)
    print('saved', len(out))


if __name__ == '__main__': main()
