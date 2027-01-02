"""Looks for new company reports at the SEC, updates Market City's figures and records what changed.
Free, no keys. Run from the site's top folder: python3 scripts/market_city_update.py
A figure is only replaced when the script can find the same line in the filing that matches our last saved year.
If it can't, it still says a new report is out, without numbers."""
import json, re, time, datetime as dt, urllib.request, urllib.error, os, sys
D = 'data/market-city/'
UA = {'User-Agent': 'BXTrades bxtrades1@gmail.com'}
FORMS = {'10-K', '10-Q', '20-F', '40-F'}
day = lambda s: dt.date.fromisoformat(s)
g4 = lambda v: None if v is None else float(f'{v:.5g}')


def get(u, tries=4):
    for a in range(tries):
        try:
            time.sleep(.13)
            return urllib.request.urlopen(urllib.request.Request(u, None, UA), timeout=60).read().decode('utf8', 'replace')
        except urllib.error.HTTPError as e:
            if e.code in (403, 404): return None
            time.sleep(2 + 3 * a)
        except Exception:
            time.sleep(2 + 3 * a)
    return None


def spans(facts, unit='USD'):
    """{line: {(start, end): value}} for amounts covering a stretch of time, and {line: {end: value}} for amounts on one day"""
    S, P = {}, {}
    for ns in ('us-gaap', 'ifrs-full'):
        for k, f in facts.get(ns, {}).items():
            for x in sorted(f['units'].get(unit, []), key=lambda x: x.get('filed', '')):
                if x.get('start'): S.setdefault(k, {})[(x['start'], x['end'])] = x['val'] / 1e9
                else: P.setdefault(k, {})[x['end']] = x['val'] / 1e9
    return S, P


def days(k): return (day(k[1]) - day(k[0])).days
near = lambda a, b, t=.004: a is not None and b is not None and abs(a - b) <= max(t * abs(b), .0006)


def pick(S, known, names):
    """The line whose yearly amounts match the years we already have"""
    best = None
    for k, m in S.items():
        if not re.search(names, k): continue
        yr = sorted((e[1], v) for e, v in m.items() if 340 <= days(e) <= 380); hit = []
        for end, v in yr:
            for y in (int(end[:4]), int(end[:4]) - 1):
                if near(v, known.get(y)): hit.append((end, y)); break
        if hit:
            sc = (max(h[0] for h in hit), len(hit), max(e[1] for e in m))
            if not best or sc > best[0]: best = (sc, k, int(hit[-1][0][:4]) - hit[-1][1])
    return best and best[1:]


def quarter(m, end):
    """Amount for the three months to `end`, worked out from longer stretches when it isn't given"""
    for (a, b), v in m.items():
        if b == end and 80 <= days((a, b)) <= 100: return v
    for (a, b), v in m.items():
        if b == end and days((a, b)) > 150:
            for (c, d), w in m.items():
                if c == a and 80 <= (day(b) - day(d)).days <= 100: return v - w
    return None


def before(m, end):
    """The matching quarter a year earlier"""
    t = day(end) - dt.timedelta(days=364)
    for e in sorted({k[1] for k in m}, key=lambda e: abs((day(e) - t).days)):
        if abs((day(e) - t).days) > 12: return None
        v = quarter(m, e)
        if v is not None: return e, v
    return None


SALES = r'(?i)revenue|sales|interestanddividendincomeoperating|interestincomeexpensenet|premiums'
PROFIT = r'(?i)^(netincomeloss|profitloss)'


def refresh(c, s, form, acc, doc, filed):
    """Returns the record of what changed. Edits c (index row) and s (detail row) when the figures can be matched."""
    cik = s['l'][1]; rec = dict(id=c['id'], f=filed, k=form, u=f'https://www.sec.gov/Archives/edgar/data/{cik}/{acc}/{doc}')
    if c.get('y') and s.get('cur', 'USD') == 'USD':
        j = get(f'https://data.sec.gov/api/xbrl/companyfacts/CIK{cik:010d}.json'); dash = f'{acc[:10]}-{acc[10:12]}-{acc[12:]}'
        if not j or dash not in j: return None  # the figures aren't out yet, so try again tomorrow
        facts = json.loads(j)['facts']; S, P = spans(facts)
        kn = lambda k: {2009 + i: v for i, v in enumerate(s.get(k) or []) if v is not None}
        end = max((x['end'] for ns in facts.values() for f in ns.values() for u in f['units'].values() for x in u if x.get('accn') == dash and x.get('start') and 80 <= days((x['start'], x['end'])) <= 380), default=None)
        R, N = pick(S, kn('p'), SALES), pick(S, kn('o'), PROFIT)
        if R and end:
            m = S[R[0]]; n = S[N[0]] if N else {}
            for (a, b), v in sorted(m.items(), key=lambda z: z[0][1]):
                y = int(b[:4]) - R[1]
                if 340 <= days((a, b)) <= 380 and c['y'] < y <= 2009 + len(s['p']) and v > 0:
                    while len(s['p']) <= y - 2009: s['p'].append(None); s['o'].append(None)
                    w = next((x for k, x in n.items() if k[1] == b and 340 <= days(k) <= 380), None); pv = s['p'][y - 2010]
                    if pv and not .2 < v / pv < 8: continue
                    s['p'][y - 2009] = g4(v); s['o'][y - 2009] = g4(w); c.update(v=g4(v), y=y, g=round((v / pv - 1) * 100, 1) if pv else None); s['le'] = b
                    if w is not None: c['ni'] = g4(w)
                    else: c.pop('ni', None)
                    c.pop('e', None); rec['yr'] = [y, g4(v), c['g']]
            q, p = quarter(m, end), before(m, end)
            if q and p and p[1] > 0 and q > 0:
                gr = round((q / p[1] - 1) * 100, 1); was = c.get('q')
                if s.get('qq') and s['qq'][0] < end and was is not None: rec['was'] = was
                rec.update(e=end, s=g4(q), sy=g4(p[1]), g=gr); c['q'] = gr; s['qq'] = [end, g4(q), g4(p[1])]
                a, b = quarter(n, end), before(n, end)
                if a is not None and b: rec.update(n=g4(a), ny=g4(b[1]))
            cash = P.get('CashAndCashEquivalentsAtCarryingValue', {}); extra = [P.get(k, {}) for k in ('ShortTermInvestments', 'MarketableSecuritiesCurrent', 'AvailableForSaleSecuritiesDebtSecuritiesCurrent')]
            for x in [{}] + extra:
                old = [e for e in cash if near(cash[e] + x.get(e, 0), c.get('c'), .002)]
                if old and end in cash: c['c'] = g4(cash[end] + x.get(end, 0)); break
    c['f'] = filed; s['l'] = [form, cik, acc, doc]
    return rec


def main(since=None, dry=False):
    rows = json.load(open(D + 'companies.json')); C = {c['id']: c for c in rows}; shards = {}; where = {}
    for n in sorted({c['z'] for c in rows}):
        shards[n] = json.load(open(f'{D}data/{n}.json' if os.path.isdir(D + 'data') else f'{D}{n}.json'))
        for s in shards[n]:
            if s.get('l'): where[s['l'][1]] = (C[s['id']], s, n)
    up = D + 'updates.json'; U = json.load(open(up)) if os.path.exists(up) else {'checked': '2026-12-31', 'wait': [], 'list': []}
    today = dt.date.today(); d = day(since) if since else day(U['checked']) + dt.timedelta(days=1); todo = [tuple(w) for w in U['wait']]; last = U['checked']
    while d <= today:
        if d.weekday() < 5:
            t = get(f'https://www.sec.gov/Archives/edgar/daily-index/{d.year}/QTR{(d.month + 2) // 3}/form.{d:%Y%m%d}.idx', 2)
            if t:
                for l in t.splitlines():
                    m = re.match(r'(\S+)\s.*?\s(\d{1,10})\s+(\d{8})\s+edgar/data/\d+/([\d-]+)\.txt', l)
                    if m and m[1] in FORMS and int(m[2]) in where: todo.append((int(m[2]), m[1], m[4].replace('-', ''), f'{d}', 0))
                last = f'{d}'
        d += dt.timedelta(days=1)
    seen = {u['u'].split('/')[-2] for u in U['list']}; wait = []; new = []; touched = set()
    for cik, form, acc, filed, n in todo:
        c, s, z = where[cik]
        if acc in seen or (not since and c.get('f', '') > filed): continue
        seen.add(acc); doc = ''
        r = json.loads(get(f'https://data.sec.gov/submissions/CIK{cik:010d}.json') or '{}').get('filings', {}).get('recent', {})
        for a, x in zip(r.get('accessionNumber', []), r.get('primaryDocument', [])):
            if a.replace('-', '') == acc: doc = x
        try: rec = refresh(c, s, form, acc, doc, filed)
        except Exception as e: print('skipped figures for', c['id'], repr(e)); rec = dict(id=c['id'], f=filed, k=form, u=f'https://www.sec.gov/Archives/edgar/data/{cik}/{acc}/{doc}')
        if rec is None:
            if n < 6: wait.append([cik, form, acc, filed, n + 1]); continue
            rec = dict(id=c['id'], f=filed, k=form, u=f'https://www.sec.gov/Archives/edgar/data/{cik}/{acc}/{doc}'); c['f'] = filed
        new.append(rec); touched.add(z); print(rec)
    cut = f'{today - dt.timedelta(days=100)}'; rows.sort(key=lambda c: -c['v'])
    U = {'checked': max(last, U['checked']), 'wait': wait, 'list': sorted([u for u in new + U['list'] if u['f'] >= cut], key=lambda u: u['f'], reverse=True)}
    if dry: return U
    J = lambda l: '[\n' + ',\n'.join(json.dumps(x, separators=(',', ':'), ensure_ascii=False) for x in l) + '\n]'
    if new:
        open(D + 'companies.json', 'w').write(J([{k: v for k, v in c.items() if v is not None} for c in rows]))
        for z in touched: open(f'{D}data/{z}.json' if os.path.isdir(D + 'data') else f'{D}{z}.json', 'w').write(J(shards[z]))
    open(up, 'w').write(json.dumps(U, separators=(',', ':'), ensure_ascii=False)); print(len(new), 'new,', len(wait), 'waiting, checked to', U['checked'])
    return U


if __name__ == '__main__': main(sys.argv[1] if len(sys.argv) > 1 else None)
