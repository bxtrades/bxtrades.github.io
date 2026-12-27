import bpy,math,numpy as np
from mathutils import Vector
def reset(res=(900,700),spl=48):
    bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.device='CPU'; s.cycles.samples=spl; s.cycles.use_denoising=True; s.cycles.use_adaptive_sampling=True; s.cycles.adaptive_threshold=.03; s.cycles.max_bounces=6
    s.render.resolution_x,s.render.resolution_y=res; s.render.film_transparent=True; s.view_settings.view_transform='AgX'; s.view_settings.look='AgX - Medium High Contrast'; s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGBA'
    w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(1,.97,.92,1); w.node_tree.nodes['Background'].inputs[1].default_value=.55; return s
def lin(h): h=h.lstrip('#'); return tuple(((int(h[i:i+2],16)/255+.055)/1.055)**2.4 if int(h[i:i+2],16)>10 else int(h[i:i+2],16)/255/12.92 for i in(0,2,4))+(1,)
def mat(n,c,rough=.45,metal=0,coat=0,sub=0,emit=0):
    if n in bpy.data.materials: return bpy.data.materials[n]
    m=bpy.data.materials.new(n); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=lin(c); b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal; b.inputs['Coat Weight'].default_value=coat; b.inputs['Coat Roughness'].default_value=.12
    if sub: b.inputs['Subsurface Weight'].default_value=sub; b.inputs['Subsurface Radius'].default_value=(.1,.06,.04)
    return m
def add(name,v,t,m,smooth=True):
    me=bpy.data.meshes.new(name); me.from_pydata([tuple(map(float,x)) for x in v],[],[tuple(map(int,x)) for x in t]); me.update(); o=bpy.data.objects.new(name,me); bpy.context.collection.objects.link(o); me.materials.append(m)
    if smooth: me.shade_smooth()
    return o
def area(loc,to,size,power,col=(1,1,1)):
    l=bpy.data.lights.new('a','AREA'); l.energy=power; l.size=size; l.color=col; o=bpy.data.objects.new('a',l); bpy.context.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); return o
def cam(loc,to,lens=70,ortho=0):
    c=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',c); bpy.context.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); c.lens=lens
    if ortho: c.type='ORTHO'; c.ortho_scale=ortho
    bpy.context.scene.camera=o; return o
def catcher(z=0,s=30):
    bpy.ops.mesh.primitive_plane_add(size=s,location=(0,0,z)); o=bpy.context.object; o.is_shadow_catcher=True; return o
def render(p): bpy.context.scene.render.filepath=p; bpy.ops.render.render(write_still=True)
COL={'hide':('#6b3f28',.5,0,.15),'fur':('#4a3a34',.6,0,.05),'horn':('#f1e4c6',.35,0,.4),'dark':('#1c1412',.4,0,.3),'eye':('#0c0808',.08,0,1),'gold':('#d9a52e',.22,1,0),'tan':('#a68a78',.6,0,0),'red':('#8a2f2a',.5,0,.2)}

def facet(o,n):
    d=o.modifiers.new('d','DECIMATE'); d.ratio=min(1,n/len(o.data.polygons)); bpy.context.view_layer.objects.active=o; o.select_set(True); bpy.ops.object.modifier_apply(modifier='d'); o.data.shade_flat(); return o
def bevel(o,w=.02,seg=3):
    b=o.modifiers.new('b','BEVEL'); b.width=w; b.segments=seg; b.limit_method='ANGLE'; o.data.shade_smooth(); return o
