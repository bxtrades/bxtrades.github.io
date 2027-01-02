import sys,json;sys.path.insert(0,'scripts')
import market_city_update as up
rows={c['id']:dict(c) for c in json.load(open(up.D+'companies.json'))}
U=up.main('2026-12-15',True)
print('LIST',len(U['list']),len(U['wait']),U['checked'])
for u in U['list']:
    c=rows[u['id']];print('#',u['id'],u['k'],u['f'],'q had',c.get('q'),'new',u.get('g'),'yr',u.get('yr'),'had',c.get('y'),c.get('v'),c.get('g'),'n',u.get('n'),u.get('ny'),u.get('e'))
