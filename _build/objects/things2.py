import things as X; from things import *; T=X.T
def sheet(fn):
    def g():
        def f():
            box((0,0,0),(1.5,.12,1.95),'cream',.06); box((0,-.045,.74),(1.1,.06,.13),'green',.02); fn()
        group(f,(0,0,1.04),(-.17,0,0)); box((0,.3,.05),(1.15,.5,.1),'green',.04)
    return g
def Y(p): return [(x,-.12,z) for x,z in p]
def S(n): return lambda f: T.__setitem__('sheet-'+n,sheet(f))
def cd(x,a,b,m,w=.24): box((x,-.13,(a+b)/2),(w,.18,b-a),m,.04); box((x,-.13,(a+b)/2),(.045,.05,b-a+.36),'gold',.01)
S('candles')(lambda:(cd(-.36,-.5,-.02,'red'),cd(.02,-.35,.3,'green'),cd(.4,-.05,.42,'green')))
S('charts')(lambda:(tube(Y([(-.6,-.6),(-.32,.32),(0,-.12),(.32,.32),(.6,-.6)]),.05,'green',smooth=False),tube(Y([(-.62,-.2),(.62,-.2)]),.025,'gold')))
S('indicators')(lambda:(tube(Y([(-.6+i*.06,-.05+.34*math.sin(i*.45)) for i in range(21)]),.045,'green'),tube(Y([(-.6+i*.06,-.05+.24*math.sin(i*.45-1.1)) for i in range(21)]),.035,'gold')))
S('volume')(lambda:[box((-.6+w/2,-.12,.4-i*.24),(w,.14,.16),'gold' if i==2 else 'green',.03) for i,w in enumerate((.4,.8,1.2,.7,.3))])
S('smc')(lambda:(box((.1,-.1,-.42),(1.05,.1,.26),'mint',.03),tube(Y([(-.6,.42),(-.3,-.05),(-.1,.15),(.1,-.44),(.55,.42)]),.045,'gold',smooth=False),ball((.1,-.12,-.44),.09,'red')))
S('setups')(lambda:(box((.12,-.11,.18),(.86,.12,.5),'green',.03),box((.12,-.11,-.34),(.86,.12,.3),'red',.03),tube(Y([(-.62,-.13),(.62,-.13)]),.04,'gold')))
S('orders')(lambda:(ext([(-.1,-.5),(.1,-.5),(.1,.1),(.27,.1),(0,.45),(-.27,.1),(-.1,.1)],.14,'green',(-.31,-.1,0)),ext([(-.1,.45),(.1,.45),(.1,-.15),(.27,-.15),(0,-.5),(-.27,-.15),(-.1,-.15)],.14,'red',(.31,-.1,0))))
S('risk')(lambda:text('1%',(0,-.12,-.08),.72,'green',.14))
S('uk')(lambda:text('£',(0,-.12,-.1),1.15,'gold',.16))
S('slang')(lambda:text('Aa',(0,-.12,-.08),.78,'green',.14))
S('moment')(lambda:text('!',(0,-.12,-.1),1.2,'red',.16))
S('contracts')(lambda:(text('NQ',(0,-.12,.14),.55,'green',.12),text('ES',(0,-.12,-.42),.55,'gold',.12)))
S('news')(lambda:(box((-.3,-.11,.2),(.5,.1,.5),'red',.03),[box((.34,-.09,.38-i*.18),(.5,.05,.06),'ink',.01) for i in range(3)],[box((0,-.09,-.3-i*.18),(1.12-.3*i,.05,.06),'ink',.01) for i in range(2)]))
S('markets')(lambda:[box((-.3+(i%2)*.6,-.12,.2-(i//2)*.58),(.48,.14,.46),m,.06) for i,m in enumerate(('green','gold','red','blue'))])
def _s(): tor((0,-.1,-.1),.46,.05,'gold',(math.pi/2,0,0)); tube(Y([(0,.2),(0,-.1),(.22,-.24)]),.045,'green',smooth=False)
S('sessions')(_s)
S('evals')(lambda:([box((-.42+i*.42,-.12,-.62+(.3+i*.24)/2),(.36,.16,.3+i*.24),'green' if i<2 else 'gold',.03) for i in range(3)],tube(Y([(.42,.1),(.42,.5)]),.022,'gold'),ext([(0,0),(0,.2),(-.3,.1)],.05,'red',(.41,-.12,.3),b=.01)))
S('win')(lambda:tube(Y([(-.4,-.08),(-.1,-.4),(.45,.32)]),.09,'green',smooth=False))
@t
def vote():
    box((0,0,.55),(1.5,1.0,1.1),'green',.07); box((0,0,1.12),(1.6,1.1,.1),'gold',.03); box((0,0,1.18),(.8,.12,.03),'ink',.005); box((0,0,1.5),(.66,.04,.7),'paper',.01,(0,.08,0)); tube([(-.18,-.05,1.58),(-.04,-.05,1.44),(.22,-.05,1.72)],.035,'red',smooth=False)
@t
def weekahead():
    for i in range(5): box((-1.0+i*.5,0,.12+.45),(.4,.34,.9),'green' if i==0 else 'cream',.06); ball((-1.0+i*.5,-.2,.8),.07,'gold')
    box((0,0,.05),(2.7,.7,.1),'stone',.03)
T['week-ahead']=T.pop('weekahead')
@t
def backtests():
    def f():
        ext(rrect(1.9,1.35,.12),.1,'cream',b=.03)
        for i,(a,b,m) in enumerate(((-.4,-.05,'red'),(-.25,.15,'green'),(-.05,.4,'green'))): cd(-.55+i*.4,a,b,m,.22)
    group(f,(-.15,.1,.85),(-.12,0,0)); tor((.72,-.35,.85),.3,.06,'gold',(math.pi/2,0,0)); cyl((.72,-.35,.85),.28,.02,'mint',.005,(math.pi/2,0,0)); cyl((.98,-.35,.42),.06,.5,'green',.02,(0,-.55,0))
@t
def blitz(): ext([(.1,1.0),(-.55,-.08),(-.06,-.08),(-.2,-1.0),(.55,.2),(.06,.2),(.34,1.0)],.42,'gold',(0,0,1.05),b=.06)
def coat(hexc,p,s,yaw=-.55,fn=None):
    old=X.M; m=mat('c'+hexc,hexc,.27,1,0); X.M=lambda k:m if k=='bronze' else old(k); bull(s,p,yaw,fn=fn); X.M=old
@t
def stampede(): bull(.8,(.55,-.75,.02),-.55); coat('#2c4a6e',(-.75,.35,.02),.74); coat('#7a1f16',(.95,1.0,.02),.7)
@t
def duel(): bull(.72,(-1.15,0,.02),-.25); coat('#3a3740',(1.2,0,.02),.74,math.pi+.25,beasts.bear)
@t
def hero():
    cyl((0,0,.23),1.72,.24,'cream',.04,n=160); tor((0,0,.345),1.69,.026,'gold'); cyl((0,0,.06),1.92,.12,'green',.03,n=160)
    for x,y,a,b,m,w in((-1.85,1.5,.5,1.35,'red',.4),(-1.0,1.95,.75,2.0,'green',.44),(-.05,2.2,1.45,2.75,'green',.46),(.95,2.1,1.95,2.95,'cream',.46),(1.95,1.9,2.3,3.4,'green',.46)): candle(x,y,a,b,a-.35,b+.35,m,w)
    bull(1.12,(-.08,-.1,.34),-.5)
if __name__=='__main__':
    n=sys.argv[1:] or [k for k in T if k.startswith('sheet-') or k in('vote','week-ahead','backtests','blitz')]
    for k in n:
        kw={}
        if k=='hero': kw=dict(res=(1300,1150),spl=56,view=((0,-10.5,3.6),(0,0,1.62),66),turn=0)
        if k in('stampede','duel'): kw=dict(res=(960,600),view=((0,-9.4,2.6),(0,0,.85),66))
        if k in('stampede','duel','hero'): X.shoot.__globals__['T'][k]=T[k]
        shoot(k,f'/tmp/w3/out/{k}.png',**kw); print('OK',k,flush=True)
