import sys; sys.path.insert(0,'/tmp/w3')
from stage import *; import beasts, math, random
from mathutils import Vector, Matrix
O=bpy.ops
def M(k): 
    return mat(k,*{'cream':('#efdcb8',.32,0,.55),'paper':('#f5e8cd',.6,0,0),'gold':('#d9a43a',.2,1,0),'green':('#083d2a',.2,0,1),'mint':('#7fb296',.35,0,.4),'red':('#8a2118',.24,0,.9),'ink':('#26221e',.35,0,.5),'blue':('#27496b',.25,0,.8),'bronze':('#5c3216',.3,1,0),'hoof':('#2a1a10',.3,.9,0),'stone':('#e8dfcd',.5,0,.2),'glass':('#2f3a36',.08,0,1)}[k])
def fin(o,m,b=0,seg=4):
    o.data.materials.clear(); o.data.materials.append(M(m) if isinstance(m,str) else m)
    if b: bevel(o,b,seg)
    return o
def box(p,s,m,b=.05,r=(0,0,0)):
    O.mesh.primitive_cube_add(size=1,location=p); o=bpy.context.object; o.scale=s; O.object.transform_apply(location=False,rotation=False,scale=True); o.rotation_euler=r; return fin(o,m,b)
def cyl(p,r,d,m,b=.02,rot=(0,0,0),n=64):
    O.mesh.primitive_cylinder_add(radius=r,depth=d,location=p,rotation=rot,vertices=n); return fin(bpy.context.object,m,b)
def ball(p,r,m):
    O.mesh.primitive_uv_sphere_add(radius=r,location=p,segments=48,ring_count=24); o=bpy.context.object; o.data.shade_smooth(); return fin(o,m)
def tor(p,R,r,m,rot=(0,0,0)):
    O.mesh.primitive_torus_add(major_radius=R,minor_radius=r,location=p,rotation=rot,major_segments=96,minor_segments=20); o=bpy.context.object; o.data.shade_smooth(); return fin(o,m)
def tube(pts,r,m,cyc=False,smooth=True):
    c=bpy.data.curves.new('t','CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=6; s=c.splines.new('NURBS' if smooth else 'POLY'); s.points.add(len(pts)-1)
    for q,p in zip(s.points,pts): q.co=(*p,1)
    s.use_endpoint_u=True; s.order_u=3; s.use_cyclic_u=cyc; c.use_fill_caps=True; o=bpy.data.objects.new('t',c); bpy.context.collection.objects.link(o); c.materials.append(M(m)); return o
def ext(poly,d,m,p=(0,0,0),rot=(math.pi/2,0,0),b=.03):
    """flat outline (x,z) pushed out by d"""
    me=bpy.data.meshes.new('e'); n=len(poly); v=[(x,y,-d/2) for x,y in poly]+[(x,y,d/2) for x,y in poly]; f=[list(range(n))[::-1],list(range(n,2*n))]+[[i,(i+1)%n,n+(i+1)%n,n+i] for i in range(n)]
    me.from_pydata(v,[],f); me.update(); o=bpy.data.objects.new('e',me); bpy.context.collection.objects.link(o); o.location=p; o.rotation_euler=rot; import bmesh; bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); return fin(o,m,b)
def rrect(w,h,r,n=8): return [(sx*(w/2-r)+r*math.cos(a+q*math.pi/2/n),sy*(h/2-r)+r*math.sin(a+q*math.pi/2/n)) for sx,sy,a in((1,1,0),(-1,1,math.pi/2),(-1,-1,math.pi),(1,-1,1.5*math.pi)) for q in range(n+1)]
def text(t,p,s,m,d=.08,rot=(math.pi/2,0,0),b=.015):
    c=bpy.data.curves.new('x','FONT'); c.body=t; c.size=s; c.extrude=d/2; c.bevel_depth=b; c.bevel_resolution=3; c.align_x='CENTER'; c.align_y='CENTER'
    try: c.font=bpy.data.fonts.load('/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf')
    except Exception: pass
    o=bpy.data.objects.new('x',c); bpy.context.collection.objects.link(o); o.location=p; o.rotation_euler=rot; c.materials.append(M(m)); return o
def star(R,r,n=5): return [((R if i%2==0 else r)*math.sin(math.pi*i/n),(R if i%2==0 else r)*math.cos(math.pi*i/n)) for i in range(2*n)]
def group(fn,p=(0,0,0),rot=(0,0,0),s=1):
    a=set(bpy.data.objects); fn(); new=[o for o in bpy.data.objects if o not in a]; e=bpy.data.objects.new('g',None); bpy.context.collection.objects.link(e)
    for o in new:
        if o.parent is None: o.parent=e
    e.location=p; e.rotation_euler=rot; e.scale=(s,)*3; return e
def candle(x,y,z0,z1,lo,hi,m,w=.42): box((x,y,(z0+z1)/2),(w,w,z1-z0),m,.07); cyl((x,y,(lo+hi)/2),.035,hi-lo,'gold',.01)
def bull(s=1,p=(0,0,0),yaw=0,finish='bronze',fn=None):
    P=beasts.whole(fn or beasts.bull)
    def f():
        for k,((v,t),m) in P.items():
            mm={'hide':'bronze','fur':'bronze','dark':'hoof','horn':'gold','gold':'gold','eye':'ink','tan':'hoof','red':'hoof'}[m]
            o=add(k,v,t,M(mm)); n={'skin':1700,'horns':260,'ears':90,'tail':90,'tuft':70}.get(k,170 if m not in('eye','gold') else 0)
            if n: facet(o,n)
    return group(f,p,(0,0,yaw),s)
def pen(p,rot,s=1):
    def f(): cyl((0,0,0),.075,1.35,'green',.02); cyl((0,0,.72),.077,.14,'gold',.02); cyl((0,0,-.62),.078,.06,'gold',.01); O.mesh.primitive_cone_add(radius1=.012,radius2=.07,depth=.26,location=(0,0,-.79)); fin(bpy.context.object,'gold').data.shade_smooth(); box((.085,0,.45),(.03,.05,.42),'gold',.01)
    return group(f,p,rot,s)
T={}
def t(f): T[f.__name__]=f; return f
@t
def today():
    ball((0,0,1.15),.62,'gold')
    for i in range(12):
        a=i*math.pi/6; r=.98+(.06 if i%2 else 0); cyl((r*math.sin(a),0,1.15+r*math.cos(a)),.055,.34 if i%2 else .24,'gold',.02,(0,a,0))
@t
def learn():
    def page(s):
        pr=[(0,.16)]+[(s*(1.28*k/14),.16+.24*math.sin(math.pi*min(1,k/14*1.08))**.7*(1-k/14*.45)) for k in range(1,15)]+[(s*1.28,.08),(0,.08)]
        ext(pr,1.75,'paper',(0,0,0),b=.012)
        for j in range(4): pts=[(s*(.22+.85*k/8),-.52+j*.33,.175+.24*math.sin(math.pi*min(1,(.22+.85*k/8)/1.28*1.08))**.7*(1-(.22+.85*k/8)/1.28*.45)) for k in range(9)]; tube([p for p in pts[:9 if j%3 else 6]],.014,'green' if s<0 else 'gold')
    page(1); page(-1); box((-.67,0,.04),(1.36,1.9,.07),'green',.03,(0,.03,0)); box((.67,0,.04),(1.36,1.9,.07),'green',.03,(0,-.03,0)); box((.12,-1.02,.26),(.14,.5,.02),'red',.005,(.35,0,0))
@t
def plan():
    def f():
        box((0,0,0),(1.5,.09,2.0),'green',.05); box((0,-.07,-.06),(1.28,.03,1.7),'paper',.01); box((0,-.09,.93),(.6,.12,.16),'gold',.04); tor((0,-.09,1.05),.09,.03,'gold',(math.pi/2,0,0))
        for i in range(3): z=.45-i*.48; box((-.42,-.1,z),(.24,.05,.24),'mint',.04); tube([(-.5,-.15,z),(-.44,-.15,z-.07),(-.32,-.15,z+.1)],.022,'gold',smooth=False); box((.18,-.095,z+.05),(.62,.02,.05),'ink',.005); box((.08,-.095,z-.07),(.42,.02,.04),'mint',.005)
    group(f,(0,.1,1.02),(-.18,0,0)); pen((.98,-.42,.72),(.15,-.2,0),1.0)
@t
def risk():
    cyl((0,0,.07),.52,.14,'green',.04); cyl((0,0,1.0),.05,1.8,'gold',.01); ball((0,0,1.95),.1,'gold'); tl=.12
    def beam(): box((0,0,0),(2.1,.07,.07),'gold',.02)
    group(beam,(0,0,1.75),(0,tl,0))
    for s in(-1,1):
        x=s*1.03; z=1.75-s*math.sin(tl)*1.03
        for a in range(3): q=a*2.094+.5; tube([(x,0,z),(x+.36*math.cos(q),.36*math.sin(q),z-.95)],.011,'gold',smooth=False)
        cyl((x,0,z-.97),.42,.06,'cream',.025)
        if s<0:
            for i in range(2): cyl((x-.05+i*.06,0,z-.89+i*.09),.2,.08,'gold',.02)
        else:
            for i in range(5): cyl((x+.02*(i%2),0,z-.89+i*.09),.22,.08,'gold',.02)
@t
def calendar():
    def f():
        box((0,0,0),(1.9,.34,1.7),'cream',.08); box((0,-.03,.68),(1.92,.34,.42),'green',.08)
        for x in(-.5,.5): tor((x,-.02,.95),.12,.035,'gold',(0,math.pi/2,0))
        for i in range(4):
            for j in range(3): box((-.63+i*.42,-.18,.22-j*.36),(.28,.05,.24),'gold' if (i,j)==(2,1) else 'stone',.03)
    group(f,(0,0,.9),(-.12,0,0))
@t
def sessions():
    def f():
        cyl((0,0,0),.98,.26,'gold',.06,(math.pi/2,0,0),96); cyl((0,-.1,0),.86,.12,'cream',.02,(math.pi/2,0,0),96)
        for i in range(12): a=i*math.pi/6; box((.72*math.sin(a),-.17,.72*math.cos(a)),(.035,.03,.15 if i%3==0 else .08),'green',.005,(0,a,0))
        box((.13,-.2,.2),(.07,.04,.54),'green',.02,(0,.58,0)); box((-.02,-.22,-.03),(.05,.04,.72),'green',.02,(0,0,0)).location=(0,-.23,.3); cyl((0,-.23,0),.075,.08,'gold',.02,(math.pi/2,0,0))
    group(f,(0,0,1.06),(-.1,0,0)); box((-.42,.05,.06),(.16,.4,.14),'gold',.05); box((.42,.05,.06),(.16,.4,.14),'gold',.05)
@t
def replay():
    box((0,0,.06),(2.5,.95,.12),'cream',.05); candle(-.8,0,.45,1.0,.2,1.3,'red'); candle(-.2,0,.6,1.45,.35,1.75,'green'); candle(.4,0,1.0,1.95,.75,2.2,'green')
    ext([(-.17,-.24),(.27,0),(-.17,.24)],.16,'gold',(.95,-.2,.42),b=.04)
@t
def backtester():
    box((0,0,.06),(2.5,.95,.12),'cream',.05); H=[.45,.75,.62,1.15,1.6]
    for i,h in enumerate(H): box((-.92+i*.46,.08,.12+h/2),(.32,.42,h),'green' if i!=2 else 'mint',.05)
    P=[(-.92+i*.46,-.28,.12+h+.18) for i,h in enumerate(H)]; tube(P,.035,'gold',smooth=False)
    for p in P: ball(p,.075,'gold')
@t
def bullrun(): bull(.82,(-.08,0,.02),-.55)
@t
def journal():
    def f():
        box((0,0,.17),(1.42,1.9,.26),'paper',.02); box((0,0,.03),(1.5,1.98,.05),'green',.03); box((0,0,.32),(1.5,1.98,.06),'green',.03); cyl((-.74,0,.175),.17,1.98,'green',.03,(math.pi/2,0,0)); box((.52,0,.36),(.07,2.0,.03),'gold',.01); box((-.1,.2,.362),(.62,.36,.02),'gold',.01)
    group(f,(0,.1,0),(.0,0,.32)); pen((.78,-.72,.13),(math.pi/2,.0,.75),1)
@t
def templates():
    for i,(m,a,dx) in enumerate((('green',.22,.16),('mint',.06,.05),('paper',-.12,-.08))):
        def f(m=m,i=i):
            box((0,0,0),(1.45,1.9,.035),m,.012)
            if i==2:
                box((-.25,.66,.03),(.7,.12,.02),'green',.005)
                for j in range(4): box((-.05,.32-j*.24,.03),(1.1,.035,.015),'ink',.003)
                box((0,-.7,.03),(1.1,.22,.02),'gold',.005)
        group(f,(dx,0,.06+i*.14),(0,0,a))
@t
def propfirms():
    box((0,0,.5),(.78,.78,1.0),'green',.05); box((-.8,0,.33),(.78,.78,.66),'cream',.05); box((.8,0,.22),(.78,.78,.44),'cream',.05); text('1',(0,-.41,.55),.5,'gold',.05); text('2',(-.8,-.41,.33),.4,'green',.05); text('3',(.8,-.41,.22),.3,'green',.05); ext(star(.36,.16),.16,'gold',(0,0,1.4),b=.03)
@t
def tracker():
    for i in range(5): h=.22+i*.27; box((-.96+i*.48,0,h/2),(.46,.9,h),'cream' if i<4 else 'green',.04)
    cyl((.96,0,1.85),.03,1.1,'gold',.01); ext([(0,-.2),(.02,.2),(-.62,0)],.05,'red',(.94,0,2.16),b=.015); ball((.96,0,2.42),.06,'gold'); tube([(-.96,-.1,.5),(-.4,-.1,.78),(.1,-.1,1.05),(.62,-.1,1.38)],.03,'gold'); ball((-.96,-.1,.5),.07,'gold')
@t
def propcalculator():
    def f():
        box((0,0,0),(1.4,.24,1.95),'green',.1); box((0,-.11,.62),(1.12,.08,.42),'glass',.04); text('50K',(.25,-.16,.62),.27,'gold',.02,b=.004)
        for i in range(4):
            for j in range(4): box((-.42+i*.28,-.14,.18-j*.29),(.2,.1,.2),'gold' if i==3 else 'cream',.04)
    group(f,(0,0,1.0),(-.2,0,.0))
@t
def simulator():
    def die(m,pm,faces):
        def f():
            box((0,0,0),(.95,.95,.95),m,.13)
            for ax,pts in faces:
                for u,v in pts: p={'f':(u,-.47,v),'r':(.47,u,v),'t':(u,v,.47)}[ax]; ball(p,.082,pm)
        return f
    d=.24; five=[(0,0),(d,d),(-d,d),(d,-d),(-d,-d)]; three=[(0,0),(d,d),(-d,-d)]; six=[(x,y) for x in(-d,d) for y in(-d,0,d)]
    group(die('cream','green',[('f',five),('r',three),('t',six)]),(-.62,-.1,.48),(0,0,.45)); group(die('green','gold',[('f',three),('r',six),('t',five)]),(.62,.15,.62),(.45,.5,.2))
@t
def glossary():
    def b(w,h,m,s):
        def f(): p=rrect(w,h,.18); ext(p,.24,m,b=.05); ext([(s*.12,-h/2+.06),(s*.52,-h/2+.06),(s*.5,-h/2-.3)],.2,m,b=.03)
        return f
    group(lambda:(b(1.35,1.1,'green',-1)(),text('A',(0,-.16,0),.85,'gold',.06)),(-.45,.1,1.35),(0,0,-.12)); group(lambda:(b(1.2,.85,'cream',1)(),[box((-.08 if i else 0,-.13,.17-i*.19),(.7-.16*i,.04,.06),'green',.01) for i in range(3)]),(.62,-.3,.78),(0,0,.15))
@t
def cheatsheet():
    def f():
        ext([(-.75,-1),(.75,-1),(.75,.68),(.43,1),(-.75,1)],.05,'paper',b=.01); ext([(.75,.68),(.43,.68),(.43,1)],.035,'gold',(0,-.035,0),b=.008); box((-.22,-.04,.76),(.72,.03,.1),'green',.008)
        for x,a,b,m in((-.45,-.15,.2,'red'),(-.12,-.02,.42,'green'),(.22,.05,.3,'red'),(.5,.12,.55,'green')): box((x,-.07,(a+b)/2),(.17,.1,b-a),m,.03); box((x,-.06,(a+b)/2),(.03,.04,b-a+.3),'gold',.005)
        for i in range(3): box((-.02-.1*(i==2),-.04,-.45-i*.17),(1.1-.2*(i==2),.02,.04),'ink',.004)
    group(f,(0,0,1.05),(-.17,0,0)); box((0,.3,.05),(1.1,.5,.1),'green',.04)
@t
def about():
    cyl((0,0,.62),.62,1.2,'cream',.06,n=96); cyl((0,0,1.215),.55,.03,'hoof',.005); tor((0,0,1.22),.585,.03,'gold'); tube([(.58,0,.98),(.98,0,.98),(1.08,0,.62),(.95,0,.28),(.55,0,.3)],.085,'cream'); cyl((0,0,.04),.95,.08,'green',.03,n=96)
    for i in range(2): x=-.14+i*.28; tube([(x,0,1.38),(x+.1,0,1.55),(x-.1,0,1.74),(x+.04,0,1.95)],.028,'gold')
@t
def league():
    cyl((0,0,.12),.42,.24,'green',.04); cyl((0,0,.42),.07,.4,'gold',.01); ball((0,0,.62),.12,'gold')
    pr=[(.1,.62),(.34,.74),(.52,1.0),(.58,1.4),(.58,1.62),(.53,1.62),(.52,1.4),(.44,1.05),(.05,.82)]; me=bpy.data.meshes.new('c'); n=72; v=[];F=[]
    for i in range(n): a=2*math.pi*i/n; v+=[(r*math.cos(a),r*math.sin(a),z) for r,z in pr]
    k=len(pr)
    for i in range(n):
        for j in range(k-1): F.append((i*k+j,((i+1)%n)*k+j,((i+1)%n)*k+j+1,i*k+j+1))
    me.from_pydata(v,[],F); me.shade_smooth(); o=bpy.data.objects.new('c',me); bpy.context.collection.objects.link(o); me.materials.append(M('gold'))
    for s in(-1,1): tube([(s*.54,0,1.45),(s*.95,0,1.5),(s*.9,0,1.08),(s*.42,0,.95)],.05,'gold')
    ext(star(.2,.09),.06,'green',(0,-.57,1.28),b=.01)
@t
def certificate():
    for s in(-1,1): ext([(-.16,0),(.16,0),(.2,-1.0),(0,-.82),(-.2,-1.0)],.05,'red',(s*.22,.08,.95),(math.pi/2,s*.22,0),.01)
    def f(): ext([((.78 if i%2 else .7)*math.cos(math.pi*i/16),(.78 if i%2 else .7)*math.sin(math.pi*i/16)) for i in range(32)],.18,'gold',b=.03); cyl((0,-.1,0),.55,.1,'green',.03,(math.pi/2,0,0),72); ext(star(.34,.15),.08,'gold',(0,-.18,0),b=.02)
    group(f,(0,-.05,1.35),(-.06,0,0))
@t
def discord():
    def b(w,h,m,s,pm):
        def f(): ext(rrect(w,h,h/2-.02,12),.3,m,b=.07); ext([(s*.2,-h/2+.1),(s*.6,-h/2+.12),(s*.62,-h/2-.26)],.22,m,b=.03); [ball((-.3+i*.3,-.17,0),.085,pm) for i in range(3)]
        return f
    group(b(1.5,.95,'green',-1,'gold'),(-.3,.15,1.42),(0,0,-.1)); group(b(1.2,.76,'cream',1,'green'),(.6,-.35,.7),(0,0,.12))
@t
def email():
    def f(): box((0,0,0),(1.9,.16,1.25),'cream',.05); ext([(-.93,.6),(.93,.6),(0,-.16)],.06,'mint',(0,-.09,0),b=.015); cyl((0,-.16,-.1),.19,.08,'red',.03,(math.pi/2,0,0)); box((0,.0,.36),(1.5,.05,1.0),'paper',.01)
    group(f,(0,0,.75),(-.14,0,0))
@t
def lost():
    def f():
        cyl((0,0,0),.95,.24,'gold',.07,n=96); cyl((0,0,.09),.82,.1,'cream',.02,n=96)
        for i in range(8): a=i*math.pi/4; box((.66*math.sin(a),.66*math.cos(a),.15),(.04,.16 if i%2==0 else .08,.02),'green',.004,(0,0,-a))
        ext([(-.13,0),(0,.62),(.13,0)],.07,'red',(0,0,.2),(0,0,-.6),.015); ext([(-.13,0),(0,-.62),(.13,0)],.07,'green',(0,0,.2),(0,0,-.6),.015); cyl((0,0,.24),.08,.08,'gold',.02)
    group(f,(0,0,.95),(1.05,0,0)); tor((0,.1,1.98),.14,.04,'gold',(math.pi/2,0,0))
@t
def media():
    def f():
        O.mesh.primitive_cone_add(radius1=.72,radius2=.2,depth=1.25,location=(.35,0,0),rotation=(0,-math.pi/2,0),vertices=96); o=fin(bpy.context.object,'cream',.03); tor((.97,0,0),.72,.06,'gold',(0,math.pi/2,0)); cyl((.96,0,0),.66,.04,'ink',.01,(0,math.pi/2,0)); cyl((-.52,0,0),.26,.55,'green',.05,(0,math.pi/2,0)); box((-.5,0,-.45),(.2,.16,.6),'green',.05,(0,.2,0))
    group(f,(-.05,0,1.05),(0,-.25,-.5))
@t
def playground():
    def f():
        box((0,0,0),(2.0,.16,1.7),'cream',.08)
        for i,(x,m) in enumerate(((-.35,'green'),(.45,'gold'),(-.05,'red'))): z=.5-i*.5; cyl((0,-.12,z),.035,1.6,'gold',.01,(0,math.pi/2,0)); ball((x,-.15,z),.17,m)
    group(f,(0,0,.9),(-.14,0,0))
@t
def progress():
    def f():
        tor((0,0,0),.75,.13,'cream',(math.pi/2,0,0)); tube([(.75*math.sin(a),-.05,.75*math.cos(a)) for a in np.linspace(0,math.pi*1.45,40)],.155,'green'); ball((0,-.05,.75),.155,'green'); e=math.pi*1.45; ball((.75*math.sin(e),-.05,.75*math.cos(e)),.2,'gold'); tube([(-.24,-.05,.0),(-.06,-.05,-.18),(.28,-.05,.22)],.06,'gold',smooth=False)
    group(f,(0,0,1.05),(-.08,0,0))
@t
def quiz(): text('?',(0,0,1.15),2.3,'gold',.34,b=.05); cyl((0,0,.09),.75,.18,'green',.05,n=96)
@t
def review():
    for i,(m,a,x,y) in enumerate((('green',.35,.38,.3),('mint',.12,.12,.1),('cream',-.12,-.18,-.12))):
        def f(m=m,i=i):
            ext(rrect(1.2,1.6,.14),.08,m,b=.025)
            if i==2: tube([(-.3,-.09,-.02),(-.08,-.09,-.26),(.36,-.09,.28)],.065,'green',smooth=False)
        group(f,(x,y,.9),(-.08,a,0))
@t
def videos():
    def f(): ext(rrect(2.0,1.4,.26),.34,'green',b=.08); ext([(-.24,-.34),(.4,0),(-.24,.34)],.16,'gold',(0,-.2,0),b=.05)
    group(f,(0,0,.85),(-.1,0,-.15))
@t
def privacy():
    def f():
        def sh(k): L=[(.8*k,.7*k),(.8*k,0),(.62*k,-.5*k),(.3*k,-.82*k),(0,-1.0*k)]; top=[(0,.92*k),(.42*k,.8*k)]; r=top+L; return r+[(-x,y) for x,y in r[::-1][1:-1]]
        ext(sh(1),.26,'gold',b=.05); ext(sh(.82),.12,'green',(0,-.12,0),b=.03); tube([(-.3,-.24,.02),(-.06,-.24,-.24),(.36,-.24,.3)],.065,'gold',smooth=False)
    group(f,(0,0,1.05),(-.08,0,0))
@t
def bear(): bull(.86,(.1,0,.02),math.pi+.55,fn=beasts.bear)
def shoot(name,out,res=(720,540),spl=26,view=((-.0,-8.6,3.5),(0,0,.95),66),turn=-.38):
    s=reset(res,spl); objs=set(bpy.data.objects); T[name](); top=[o for o in bpy.data.objects if o.parent is None]
    if name not in('bullrun','bear','hero','duel','stampede'): e=bpy.data.objects.new('r',None); bpy.context.collection.objects.link(e); [setattr(o,'parent',e) for o in top]; e.rotation_euler=(0,0,turn)
    if name=='bear': M('bronze').node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=lin('#4a4650')
    catcher(); area((-3.4,-4.5,6),(0,0,.8),2.6,540,(1,.94,.84)); area((5,-3.5,3.2),(0,0,1),3,150,(.82,.9,1)); area((1,5,5),(0,0,1),4,420,(1,.92,.8)); area((0,-7,1.2),(0,0,1),3,60,(1,1,1)); cam(*view); render(out)
if __name__=='__main__':
    import os; os.makedirs('/tmp/w3/out',exist_ok=True)
    for n in (sys.argv[1:] or T): shoot(n,f'/tmp/w3/out/{n}.png'); print('OK',n,flush=True)
