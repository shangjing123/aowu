"""Author the oak apartment and bake soft indirect lighting for the web. Blender 4.
AOWU_MODEL must point to Living Room core from gltf-research-scenes, with its bin.
Geometry helpers take (x, height, z) in half-meter units. Open walls are tagged shell.
"""
import bpy, math, random, os, bmesh, numpy as np
from mathutils import Vector, Matrix
from math import pi,cos,sin
from pathlib import Path
root=Path(__file__).resolve().parent
random.seed(62)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.render.engine='CYCLES'
scene.cycles.samples=int(os.getenv('BAKE_SAMPLES',32))
scene.cycles.max_bounces=3
scene.cycles.diffuse_bounces=2
scene.cycles.use_adaptive_sampling=True
scene.cycles.adaptive_threshold=.09
def pos(p):return (p[0],-p[2],p[1])
def col(h):
 return tuple(((int(h[i:i+2],16)/255+.055)/1.055)**2.4 for i in [0,2,4])
pal=dict(wall='F6EBDB',floor='C89F77',ceiling='F9F4EC',linen='E3D2BE',cream='F8EBD7',honey='C88040',clay='AA5936',oak='B68458',walnut='795139',seam='CBB395',porcelain='FAEDDA',putty='BDA383',soil='433124',fern='77913D',sage='9FAE74',moss='415524',gold='AC793E',ash='514539',ink='302B28',wool='E0C9A7',rug='EDDBC2',blue='557986',glass='ABA388',weave='BE895A',shade='FFF2CE',paper='FAF1DE',sand='DBC29A',light='FFE7BB',silk='FFF5E1',sagebook='799278',slate='373F44',wood='CE9A65',sunset='D6773C',alcove='AE845C',sleep='F1D6B7',bowl='C56834',water='98B8AE')
mats={}
for k,h in pal.items():
 m=bpy.data.materials.new(k);mats[k]=m;m.diffuse_color=(*col(h),1);m.use_nodes=True
 bs=m.node_tree.nodes.get('Principled BSDF')
 bs.inputs['Base Color'].default_value=m.diffuse_color
 bs.inputs['Roughness'].default_value=.78
 if k in ['shade','light','silk']:
  bs.inputs['Emission Color'].default_value=m.diffuse_color;bs.inputs['Emission Strength'].default_value=1.2 if k=='silk' else 2.
def mesh(name,vertices,faces,ma,smooth=False):
 g=bpy.data.meshes.new(name);g.from_pydata([pos(p) for p in vertices],[],faces);g.update()
 ob=bpy.data.objects.new(name,g);scene.collection.objects.link(ob);g.materials.append(mats[ma])
 if smooth:
  for f in g.polygons:f.use_smooth=True
 return ob
def grid(name,origin,xvec,yvec,nx,ny,ma):
 v=[];f=[]
 for j in range(ny+1):
  for i in range(nx+1):
   v.append(tuple(origin[k]+xvec[k]*i/nx+yvec[k]*j/ny for k in range(3)))
   if i*j:
    n=len(v)-1;f.append((n-nx-2,n-nx-1,n,n-1))
 return mesh(name,v,f,ma)
def cube(name,p,size,ma,r=0,ang=0):
 x,y,z=[v*.5 for v in size]
 a=mesh(name,[(-x,-y,z),(x,-y,z),(x,-y,-z),(-x,-y,-z),(-x,y,z),(x,y,z),(x,y,-z),(-x,y,-z)],[(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],ma)
 a.location=pos(p);a.rotation_euler.z=ang
 if r:
  b=a.modifiers.new('Edge','BEVEL');b.width=r;b.segments=3;b.harden_normals=False
 return a
def lathe(name,p,profile,ma,n=32,oval=1):
 v=[];f=[]
 for j,(r,h) in enumerate(profile):
  for i in range(n):
   a=i*2*pi/n;v.append((p[0]+r*cos(a),p[1]+h,p[2]-r*sin(a)*oval))
   if j:
    t=(j-1)*n+i;u=(j-1)*n+(i+1)%n
    f.append((t,u,u+n,t+n))
 return mesh(name,v,f,ma,True)
def drum(name,p,r,h,ma,n=24,oval=1):
 return lathe(name,p,[(.001,0),(r*.94,0),(r,.01),(r,h-.01),(r*.96,h),(.001,h)],ma,n,oval)
def rod(name,p,q,r,ma,n=10):
 a,b=Vector(p),Vector(q);vec=b-a
 ob=drum(name,(0,0,0),r,vec.length,ma,n);ob.location=pos(a);ob.rotation_euler=Vector(pos(vec)).to_track_quat('Z','Y').to_euler();return ob
def light(p,power,color,diam,target=None):
 l=bpy.data.lights.new('Softbox','AREA' if target else 'POINT');l.energy=power;l.color=color
 o=bpy.data.objects.new('Softbox',l);scene.collection.objects.link(o);o.location=pos(p)
 if target:
  l.shape='RECTANGLE';l.size=diam[0];l.size_y=diam[1];o.rotation_euler=(Vector(pos(target))-o.location).to_track_quat('-Z','Y').to_euler()
 else:l.shadow_soft_size=diam
 return o
# Keep the ornamental oak pedestal table and wall lights by Wig42 (CC BY 3.0).
bpy.ops.import_scene.gltf(filepath=os.environ['AOWU_MODEL'])
for o in list(scene.objects):
 code=o.name[:2]
 if code not in ('01','02','03','04','05','06','62','63','64') or o.type!='MESH':
  bpy.data.objects.remove(o,do_unlink=True);continue
 t=o.matrix_world.copy();o.parent=None;o.matrix_world=Matrix.Identity(4)
 if code in ['62','63','64']:
  t=Matrix.Translation((-2.64,-.19,.053))@Matrix.Diagonal((2.17,1.72,1.116,1))@Matrix.Translation((-2.582,-1.890,0))@t
  name='oak' if code=='62' else 'walnut'
 else:
  x=.815 if code in ('04','05','06') else 3.05
  t=Matrix.Translation((-4.43 if x<1 else -.52,3.99,3.0))@Matrix.Diagonal((1.55,1.55,1.55,1))@Matrix.Translation((-x,-3.64,-1.77))@t
  name='light' if code in ('01','04') else 'gold'
 o.data.transform(t);o.data.materials.clear();o.data.materials.append(mats[name])
 for layer in list(o.data.uv_layers):o.data.uv_layers.remove(layer)
exec((root/'sofa.py').read_text())
if (root/'plant.py').exists():exec((root/'plant.py').read_text())
# Shell, with gridded surfaces to carry the vertex light bake.
grid('floor',(-5,0,4),(10,0,0),(0,0,-8),120,98,'floor')
grid('back',(-5,0,-4),(10,0,0),(0,5.15,0),80,40,'wall')
grid('shellceiling',(-5,5.15,-4),(10,0,0),(0,0,8),48,38,'ceiling')
grid('shellR',(5,0,-4),(0,0,8),(0,5.15,0),60,40,'wall')
grid('shellF',(5,0,4),(-10,0,0),(0,5.15,0),78,40,'wall')
grid('left',(-5,0,4),(0,0,-8),(0,5.15,0),66,48,'wall')
# Broad backlit voile curtain with irregular folds.
for j,(z0,z1) in enumerate([(-3.83,-1.05),(1.17,3.84)]):
 for i in range(3):
  z=z0+(z1-z0)*i/3
  cube('frame',(-4.956,2.49,z),(.066,4.96,.061),'oak',.009)
 vs=[];fs=[];n=116
 for iy in range(13):
  t=iy/12
  for ix in range(n+1):
   u=ix/n;z=z0+(z1-z0)*u;a=u*2*pi*10+.36*sin(u*20)+.6*t
   x=-4.802+(.051+.043*(1-t))*sin(a)+.021*cos(a*2.0)
   vs.append((x,.055+t*4.88+.021*cos(a)*(1-t)**4,z))
   if ix*iy:
    k=len(vs)-1;fs.append((k,k-n-1,k-n-2,k-1))
 a=mesh('sheer',vs,fs,'silk',True)
for z in [-3.83,-1.13,1.25,3.86]:
 for i in range(5):drum('velvet',(-4.658+sin(i*3.8)*.047,.018,z+.08*(i-2)),.097,4.97,'putty',12)
cube('valance',(-4.78,4.99,0),(.45,.3,8),'ceiling',.012)
cube('edge',(0,.084,-3.969),(10,.168,.058),'oak',.008)
for x in [-4.7,4.72]:
 cube('shellstrip',(x,4.93,0),(.43,.31,8),'wall',.02)
 cube('shellstrip',(x*.95,4.78,0),(.066,.02,8),'light')
for z in [-3.72,3.71]:cube('shellstrip',(0,4.94,z),(9.42,.32,.49),'wall',.014)
for x in [-3,-1.1,1.1,3.35]:
 for z in [-2.65,2.6]:
  drum('shellspot',(x,5.105,z),.098,.035,'ash');drum('shellspot',(x,5.097,z),.079,.01,'light')
  light((x,4.92,z),13,(1,.72,.41),.12)
# Textile with fine pinstripe border.
cube('foundation',(0,-.136,0),(10.1,.25,8.1),'oak',.052)
cube('rugpad',(-2.23,.023,-.32),(4.91,.045,3.64),'putty',.021)
grid('rug',(-4.68,.047,1.49),(4.90,0,0),(0,0,-3.62),80,66,'rug')
for i in [0,.036,.104]:
 for z in [-2.11+i,1.47-i]:cube('rugborder',(-2.23,.048,z),(4.84,.003,.011),'putty')
for i in range(116):cube('fringe',(-4.65+i*.042,.036,1.531),(.027,.014,.086+random.random()*.042),'wool')
# Framed art: ochre sun over overlapping hand-cut hills.
def art(x,y,z,w,h):
 cube('gallery-frame',(x,y,z),(w,.1+h,.054),'walnut',.016)
 cube('gallery-mat',(x,y,z+.035),(w-.065,h+.034,.026),'paper')
 cube('gallery-print',(x,y,z+.054),(w*.82,h*.81,.014),'sand')
 d=drum('sun',(0,0,0),h*.131,.021,'sunset',44)
 d.rotation_euler.x=pi/2;d.location=pos((x-w*.155,y+h*.135,z+.062))
 for j,c in enumerate(['cream','sage','clay','moss']):
  vs=[];fs=[]
  for i in range(41):
   u=i/40-.5;xx=x+u*.82*w;zz=z+.086+j*.004
   yy=y+(.10*cos(u*6+j*2)-.066*j+.02*sin(u*12)) * h
   vs.extend([(xx,y-.405*h,zz),(xx,yy,zz)])
   if i:fs.append((2*i-2,2*i,2*i+1,2*i-1))
  mesh('Horizon',vs,fs,c)
art(-2.46,2.89,-3.951,2.36,1.69)
# Shelves and slatted low console, opposite the window.
def books(x,y,z,n,s=1):
 for i in range(n):
  w=random.uniform(.06,.117)*s;h=random.uniform(.26,.50)*s
  c=random.choice(['cream','sagebook','clay','oak','paper','blue','walnut'])
  cube('book',(x+w/2,y+h/2,z),(w,h,.285*s),c,.005)
  cube('foil',(x+w/2,y+h*.76,z+.144*s),(w*.7,.012,.006),'gold')
  x+=w+.007
def vase(x,y,z,s,ma='porcelain'):
 lathe('stoneware',(x,y,z),[(0,0),(.16*s,.001),(.194*s,.08*s),(.2*s,.2*s),(.17*s,.28*s),(.075*s,.39*s),(.07*s,.46*s),(.055*s,.46*s),(.048*s,.35*s)],ma)
def shade(x,y,z,s):
 drum('lampfoot',(x,y,z),.23*s,.044*s,'gold');rod('lampstem',(x,y,z),(x,y+1.35*s,z),.023*s,'walnut')
 lathe('ricepaper',(x,y+s*.95,z),[(.36*s,0),(.35*s,.07*s),(.22*s,.51*s),(.216*s,.52*s)],'shade',48)
 light((x,y+1.12*s,z),17*s,(1,.54,.25),.21)
cube('unit-back',(2.86,2.33,-3.901),(4.23,4.66,.18),'alcove',.02)
for x in [.79,2.86,4.93]:cube('upright',(x,2.32,-3.54),(.10,4.64,.82),'oak',.015)
for j,y in enumerate([1.12,2.01,2.94,3.84,4.64]):
 cube('shelf',(2.86,y,-3.53),(4.18,.082,.85),'wood',.008)
 if j:
  cube('strip',(2.86,y-.056,-3.27),(3.98,.023,.04),'light')
  for x in [1.83,3.88]:light((x,y-.11,-3.45),4,(1,.61,.33),.45)
for i in range(4):
 cube('cupboard',(1.32+i*1.027,.606,-3.33),(1.015,.935,.53),'wood',.015)
 cube('pull',(1.68+i*1.027,.76,-3.045),(.024,.29,.08),'walnut',.01)
books(1,1.16,-3.34,11);books(3.65,2.05,-3.38,9);books(1.99,2.98,-3.45,8);books(3.2,3.89,-3.42,9)
for x,y,s in [(2.4,1.16,1),(1.6,2.05,1.3),(1.2,2.05,.8),(4.2,1.16,1.44),(3.52,3,1.2),(1.4,3.88,1.2)]:vase(x,y,-3.44,s)
for x,y in [(3.33,1.16),(2.25,2.05),(1.3,2.98),(3.26,2.05)]:
 for i in range(3):cube('album',(x,y+i*.092+.045,-3.39),(.59,.085,.43),['cream','sagebook','walnut'][i],.006,i*.075)
for i in range(16):cube('shellslat',(4.91,2.42,-2.91+i*.099),(.136,4.81,.063),'wood',.01)
for z in [-.34,2.45]:cube('shelltrim',(4.952,2.4,z),(.061,4.8,.028),'gold')
cube('shellconsole',(4.62,.43,-.17),(.74,.55,4.56),'oak',.04)
for i in range(6):cube('shellfront',(4.242,.447,-2.068+i*.757),(.04,.512,.746),'wood',.01)
cube('shellscreen',(4.853,2.37,-.26),(.13,2.15,3.93),'ink',.034)
cube('shellglass',(4.77,2.37,-.26),(.022,2.04,3.824),'slate',.01)
vase(4.48,.71,-1.98,1.16);vase(4.51,.71,-1.6,.7,'gold')
# Shoji doors, linen lamp and recessed clerestory on the fourth wall.
for x in [-2.6,-.82]:
 cube('shelldoor',(x,1.89,3.946),(1.76,3.78,.094),'oak',.015)
 cube('shellpaper',(x,2.15,3.88),(1.57,2.99,.048),'silk')
 for j in range(1,8):cube('shellrail',(x,.65+.375*j,3.84),(1.58,.037,.05),'wood')
 for i in [-1,0,1]:cube('shellrail',(x+.4*i,2.15,3.84),(.026,3,.05),'wood')
cube('shelltrim',(-1.7,3.86,3.865),(3.74,.124,.225),'walnut',.01)
shade(1.19,.01,3.17,2.13)
# Books, teacup and a small seasonal arrangement.
for j in range(2):cube('magazine',(-2.35,.77+j*.057,.23),(.576,.054,.424),['ash','paper'][j],.006,.1*j)
vase(-2.97,.756,.115,1.22,'cream')
for j in range(6):
 a=j*2.4;x=-2.97+.32*cos(a);z=.11+.29*sin(a);y=1.56+random.random()*.42
 rod('branch',(-2.97,1.22,.115),(x,y,z),.008,'moss',6)
 for k in range(3):
  leaf=drum('leaflet',(0,0,0),.084,.018,'fern' if (j+k)%2 else 'sage',9,.38)
  leaf.location=pos((x+.053*cos(a+k*3),y-k*.106,z));leaf.rotation_euler=(.51,.46,a+k)
lathe('cup',(-2.38,.761,.62),[(.076,0),(.099,.032),(.12,.16),(.104,.16),(.095,.098)],'porcelain')
drum('tea',(-2.38,.883,.62),.1,.008,'walnut')
# Bed and two wheel-thrown bowls. Actions are assigned by name on export.
for i in range(2):
 x=2.7+i*.91
 lathe('feed',(x,.008,.658),[(.02,0),(.35,.01),(.39,.042),(.365,.154),(.319,.272),(.332,.311),(.316,.34),(.283,.342),(.267,.306),(.24,.15),(.02,.15)],'bowl' if not i else 'putty',44)
 lathe('feed',(x,.008,.658),[(.391,.042),(.389,.069)],'cream',44)
drum('feed',(3.61,.266,.658),.267,.01,'water')
lathe('bed',(3.05,.01,2.9),[(0,0),(.94,.02),(1,.12),(1,.54),(.95,.605),(.85,.61),(.76,.54),(.72,.34),(.31,.396),(.001,.395)],'sleep',48,.821)
cube('bedcushion',(3.05,.307,2.9),(1.53,.24,1.27),'cream',.117)
# Interior daylight from the left-hand window, warm and diffuse practicals.
light((-4.38,3.28,-2.42),236,(1,.93,.80),(2.52,3.1),(1,0,1))
light((-4.37,3.45,2.51),218,(1,.945,.86),(2.18,3.64),(1,0,-.6))
light((.2,4.82,.3),142,(1,.89,.76),(7,5),(.2,.01,.3))
light((-1.45,3.6,3.65),66,(1,.82,.59),(3,2),(0,1,-2))
for x in [-4.43,-.52]:light((x,3.18,-3.59),14,(1,.67,.39),.23)
print('Begin assembling',len(scene.objects),flush=True)
# Merge by interactive region. Light is sampled once per corner for all static surfaces.
def layer(o):
 if o.name.lower().startswith('sofa'):return 'sofa'
 for k in ['shell','bed','feed']:
  if o.name.startswith(k):return k
 return 'main'
bpy.ops.object.select_all(action='DESELECT')
for ob in list(scene.objects):
 if ob.type=='MESH':ob.select_set(True);bpy.context.view_layer.objects.active=ob
bpy.ops.object.convert(target='MESH')
bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
for k in ['shell','bed','feed','sofa','main']:
 bpy.ops.object.select_all(action='DESELECT')
 for ob in list(scene.objects):
  if ob.type=='MESH' and layer(ob)==k:ob.select_set(True);bpy.context.view_layer.objects.active=ob
 bpy.ops.object.join()
 ob=bpy.context.active_object;ob.name=k;g=ob.data
 # Keep world sized texture coordinates consistent across the parts of each object.
 for l in list(g.uv_layers):g.uv_layers.remove(l)
 for a in list(g.color_attributes):g.color_attributes.remove(a)
 uv=g.uv_layers.new(name='Map')
 for f in g.polygons:
  ma=g.materials[f.material_index].name
  scale={'floor':5.2,'oak':2.1,'wood':2.6,'walnut':2.1,'linen':.64,'cream':.64,'honey':.68,'clay':.68,'rug':.72,'sleep':.8,'wool':.75,'putty':.94}.get(ma,1.9)
  n=f.normal;i=max(range(3),key=lambda j:abs(n[j]))
  for l in f.loop_indices:
   x,y,z=g.vertices[g.loops[l].vertex_index].co
   u,v=[(y,z),(x,z),(x,y)][i]
   uv.data[l].uv=(u/scale,v/scale)
 g.color_attributes.new(name='Lighting',type='FLOAT_COLOR',domain='CORNER')
 g.color_attributes.active_color=g.color_attributes['Lighting'];print(k,len(g.vertices),len(g.loops),g.color_attributes.active_color.name,flush=True)
bpy.ops.object.select_all(action='DESELECT')
for ob in scene.objects:
 if ob.type=='MESH':ob.select_set(True);bpy.context.view_layer.objects.active=ob
print('Bake lighting',flush=True)
scene.render.bake.target='VERTEX_COLORS'
bpy.ops.object.bake(type='DIFFUSE',pass_filter={'DIRECT','INDIRECT'},target='VERTEX_COLORS')
for ob in list(bpy.context.selected_objects):
 g=ob.data;cc=g.color_attributes['Lighting']
 buf=np.zeros(len(cc.data)*4,dtype=np.float32)
 cc.data.foreach_get('color',buf);buf.shape=(-1,4)
 print('Light values',ob.name,np.percentile(buf[:,:3],[1,10,50,90,99,100]),flush=True)
 # Average irradiance across coplanar neighbours, while respecting hard edges
 # of the small furnishings. Avoid clipping the window-facing upholstery.
 loops=np.zeros(len(g.loops),dtype=np.int32);g.loops.foreach_get('vertex_index',loops)
 weights=np.bincount(loops,minlength=len(g.vertices))
 nxt=loops.copy()
 for f in g.polygons:
  ids=range(f.loop_start,f.loop_start+f.loop_total)
  nxt[ids.start:ids.stop-1]=loops[ids.start+1:ids.stop]
  nxt[ids.stop-1]=loops[ids.start]
 grid_mats=['floor','rug','ceiling','wall','silk']
 region=np.zeros(len(g.loops),dtype=bool)
 for f in g.polygons:
  if g.materials[f.material_index].name in grid_mats:region[f.loop_start:f.loop_start+f.loop_total]=True
 for ch in range(3):
  buf[:,ch]=np.clip(buf[:,ch],0,3.2)
  for step in range(7):
   a=np.bincount(loops,weights=buf[:,ch],minlength=len(weights))/np.maximum(1,weights)
   b=np.bincount(nxt,weights=a[loops],minlength=len(weights))/np.maximum(1,weights)
   buf[region,ch]=(.45*a+.55*b)[loops[region]]
   if step==0:buf[~region,ch]=.72*buf[~region,ch]+.28*a[loops[~region]]
 light=buf[:,:3]
 buf[:,:3]=.025+.94*(1-np.exp(-light*.57))
 buf[:,3]=1.
 g.color_attributes.remove(cc);cc=g.color_attributes.new(name='Light',type='BYTE_COLOR',domain='CORNER')
 cc.data.foreach_set('color',buf.flatten())
bpy.ops.export_scene.gltf(filepath='/tmp/oak.glb',use_selection=True,export_format='GLB',export_normals=False,export_colors=True,export_texcoords=True,export_materials='EXPORT',export_yup=True)
