import json,sys
d=json.load(open('/home/claude/site/repo/data/course.json'))
def ch(c):
    if not c:return ''
    t=c.get('type','candles')
    def one(c):
        r=[]
        if c.get('title'):r.append('T:'+c['title'])
        for k in('lines','overlays','tlines','zones','bands','vlines','more'):
            L=[str(x.get('label')) for x in c.get(k,[]) if x.get('label')]
            if L:r.append(k+':'+','.join(L))
        if c.get('notes'):r.append('notes:'+' | '.join(f"{x.get('i',x.get('at'))}={x['text']}" for x in c['notes']))
        if c.get('n'):r.append('n='+str(c['n']))
        if c.get('sub'):r.append('sub='+c['sub']['type'])
        if c.get('bars'):r.append(str(c['bars']))
        return ' ; '.join(r)
    return f'[{t} '+(' || '.join(one(p) for p in c['panels']) if t=='panels' else one(c))+']'
for n in map(int,sys.argv[1:]):
    v=d['levels'][n-1];print('\n######',n,v['title'])
    for l in v['lessons']:
        if 'clip' in l:continue
        print('\n=====',l['id'],'|',l['title'],'|',l['idea'],'| PIC',l['picture'],'| REM',' / '.join(l['points']),'| X',l['mistake'])
        for i,s in enumerate(l['sections']):print(f'#{i}',s['h'],'::',' '.join(s.get('p',[])),ch(s.get('chart')),s.get('cap') or '','//',s.get('after') or '',json.dumps((s.get('table') or {}).get('rows'),ensure_ascii=False) if s.get('table') else '',json.dumps(s['example'],ensure_ascii=False) if s.get('example') else '')
