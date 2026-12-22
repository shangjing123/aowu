"""Reproducible Blender source for AOWU's mobile, real-time pet loft.
Run: Blender -b --python scripts/build-room.py
All coordinates in helpers use web world x, up y, front z.
"""
import bpy, math, random, os
from mathutils import Vector
random.seed(42)
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.delete(use_global=False)
def v(p): return (p[0],-p[2],p[1])
def mat(name,h,rough=.65,metal=0):
 c=tuple(((int(h[i:i+2],16)/255+.055)/1.055)**2.4 for i in (0,2,4)); m=bpy.data.materials.new(name);m.diffuse_color=(*c,1);m.use_nodes=True
 s=m.node_tree.nodes.get('Principled BSDF');s.inputs['Base Color'].default_value=(*c,1);s.inputs['Roughness'].default_value=rough;s.inputs['Metallic'].default_value=metal
 return m
M={k:mat(k,*a) for k,a in {
'wall':('E8C8AE',),'wallTrim':('FFF0DB',),'wood':('B77846',),'woodLight':('DBA76C',),'cream':('FFF2DB',),'sofa':('E9989E',),'sofaDark':('CB717F',),'pillow':('F7CB55',),'rug':('A8BDA0',),'rugEdge':('DDE6C2',),'leaf':('698B56',),'leafLight':('A1B778',),'ceramic':('E9CF98',.23),'coral':('DA7759',),'dark':('54453B',),'gold':('D9AD59',.25,.55),'sky':('A0C7D7',),'blue':('89A9B9',),'glass':('B8D1CD',.12),'bookPink':('B98D9E',),'bookBlue':('7F9DA9',),'coat':('C98945',.9),'coatLight':('E1A762',.9),'furWhite':('FFF0D4',.94),'earPink':('D89B91',.8),'eye':('241D1A',.12),'nose':('302625',.28),'tongue':('D87D82',.5),'collar':('8E82B4',),'kibble':('765033',),'plantPot':('CDA078',),'floor0':('D0A071',),'floor1':('D5AA7A',),'floor2':('DAB487',),'floor3':('D7AC80',),'floor4':('CE9F70',)
}.items()}
def parented(o,name,m,p,parent=None):
 o.name=name;o.location=v(p)
 if parent:o.parent=parent
 if m:o.data.materials.append(M[m] if isinstance(m,str) else m)
 if hasattr(o.data,'polygons'):
  for f in o.data.polygons:f.use_smooth=True
 return o
def group(name,p=(0,0,0),parent=None):
 o=bpy.data.objects.new(name,None);bpy.context.collection.objects.link(o);o.location=v(p);o.parent=parent;return o
def box(name,p,s,m,r=.08,parent=None):
 bpy.ops.mesh.primitive_cube_add(size=1);o=bpy.context.object;o.scale=(s[0],s[2],s[1]);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 if r:
  b=o.modifiers.new('Soft upholstered edges','BEVEL');b.width=r;b.segments=3;bpy.context.view_layer.objects.active=o;bpy.ops.object.modifier_apply(modifier=b.name)
  n=o.modifiers.new('Weighted corner normals','WEIGHTED_NORMAL');bpy.ops.object.modifier_apply(modifier=n.name)
 return parented(o,name,m,p,parent)
def sphere(name,p,s,m,parent=None,segments=24):
 bpy.ops.mesh.primitive_uv_sphere_add(segments=segments,ring_count=16,radius=1);o=bpy.context.object;o.scale=(s[0],s[2],s[1]);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);return parented(o,name,m,p,parent)
def cyl(name,p,r,d,m,parent=None,r2=None):
 bpy.ops.mesh.primitive_cone_add(vertices=40,radius1=r if r2 is None else r2,radius2=r,depth=d);o=bpy.context.object
 b=o.modifiers.new('Rounded rim','BEVEL');b.width=min(.035,d*.2);b.segments=2;bpy.ops.object.modifier_apply(modifier=b.name)
 return parented(o,name,m,p,parent)
def torus(name,p,r,t,m,parent=None):
 bpy.ops.mesh.primitive_torus_add(major_segments=48,minor_segments=10,major_radius=r,minor_radius=t);return parented(bpy.context.object,name,m,p,parent)
def curve(name,pts,r,m,parent=None):
 c=bpy.data.curves.new(name,'CURVE');c.dimensions='3D';c.resolution_u=12;c.bevel_depth=r;c.bevel_resolution=2;s=c.splines.new('BEZIER');s.bezier_points.add(len(pts)-1)
 for bp,p in zip(s.bezier_points,pts):bp.co=v(p);bp.handle_left_type=bp.handle_right_type='AUTO'
 o=bpy.data.objects.new(name,c);bpy.context.collection.objects.link(o);o.parent=parent;o.data.materials.append(M[m]);return o
room=group('Loft')
box('Floating foundation',(0,-.23,0),(10.3,.4,8.3),'wallTrim',.18,room)
for z in range(16):
 for x in range(5):
  box('Oak parquet',(x*2-4,0,z*.5-3.75),(1.984,.055,.485),'floor'+str(random.randrange(5)),.012,room)
# Low cutaway side walls, high back wall, frame and panelling.
box('Back wall',(0,1.83,-4),(10.2,3.6,.18),'wall',.07,room)
box('Side wall',(-5,1.83,0),(.18,3.6,8),'wall',.07,room)
for x in [-4,-2,0,2,4]:
 box('Wall panel',(x,.65,-3.88),(1.85,1.16,.065),'wallTrim',.025,room)
box('Chair rail',(0,1.28,-3.8),(10,.06,.10),'cream',.02,room)
box('Skirting',(0,.12,-3.82),(10,.2,.10),'cream',.02,room)
box('Side skirting',(-4.83,.12,0),(.10,.2,8),'cream',.02,room)
# Wide window with deep sill, rolling hills and draped curtains.
box('Window casing',(-2.45,2.5,-3.83),(3.8,1.7,.19),'cream',.14,room)
box('Window sky',(-2.45,2.5,-3.70),(3.5,1.43,.06),'sky',.12,room)
sphere('Sun',(-1.3,2.93,-3.64),(.22,.22,.035),'pillow',room)
for x,z,sz in [(-3.6,-3.64,.28),(-2.8,-3.63,.20),(-1.9,-3.63,.38)]:sphere('Distant hill',(x,1.94,z),(.85,sz,.04),'leafLight',room)
for x in [-3.3,-1.6]:
 for i in range(3):sphere('Cloud',(x+i*.13,2.73+(i%2)*.06,-3.63),(.19,.10,.04),'cream',room)
for x in [-3.3,-1.6]:box('Window mullion',(x,2.5,-3.57),(.065,1.48,.06),'cream',.01,room)
box('Window crossbar',(-2.45,2.45,-3.56),(3.52,.065,.07),'cream',.01,room)
box('Deep sill',(-2.45,1.68,-3.59),(3.95,.12,.44),'cream',.045,room)
for side in [-1,1]:
 for i in range(5):
  x=-2.45+side*(1.75+i*.065);sphere('Linen curtain',(x,2.43,-3.37),(.075,.91,.105),'rugEdge',room,16)
curve('Curtain rail',[(-4.48,3.42,-3.35),(-.38,3.42,-3.35)],.025,'gold',room)
# Hero sofa, seams, piping, plush cushions.
sofa=group('FurnitureSofa',(-2.55,0,-2.3),room)
for x in [-1.42,1.42]:
 for z in [-.47,.47]:cyl('Walnut leg',(x,.2,z),.085,.4,'wood',sofa)
box('Sofa foundation',(0,.43,0),(3.4,.38,1.4),'sofaDark',.17,sofa)
box('Sofa back',(0,1.03,-.55),(3.38,1.12,.32),'sofa',.15,sofa)
for x in [-1.55,1.55]:box('Padded arm',(x,.83,.02),(.43,.82,1.43),'sofa',.20,sofa)
for x in [-.91,0,.91]:
 box('Seat cushion',(x,.72,.13),(.89,.34,1.04),'sofa',.16,sofa)
 curve('Cushion piping',[(x-.35,.81,.57),(x+.35,.81,.57)],.012,'sofaDark',sofa)
 box('Back cushion',(x,1.13,-.29),(.88,.7,.32),'sofa',.20,sofa)
p=box('Squishy yellow pillow',(-1,1.12,.06),(.63,.61,.23),'pillow',.18,sofa);p.rotation_euler[1]=-.2
p=box('Cream pillow',(1.02,1.13,.02),(.6,.6,.24),'rugEdge',.18,sofa);p.rotation_euler[1]=.25
for x in [-1.12,-.9]:sphere('Pillow stitch',(x,1.14,.19),(.025,.025,.015),'cream',sofa,12)
# Quilted little blanket draped on one arm.
for z in range(9):box('Knitted throw',(-1.55,.97,z*.11-.33),(.48,.065,.09),'rug',.035,sofa)
# Large organic rug and coffee table; reachable circulation space.
cyl('Woven round rug',(-.2,.06,.75),2.18,.035,'rug',room)
for r in [2.07,2.10,2.13]:torus('Rug woven edging',(-.2,.085,.75),r,.013,'rugEdge',room)
for i in range(52):
 a=i*math.tau/52;curve('Rug fringe',[(-.2+math.cos(a)*2.18,.08,.75+math.sin(a)*2.18),(-.2+math.cos(a)*2.28,.08,.75+math.sin(a)*2.28)],.014,'rugEdge',room)
table=group('FurnitureTable',(-2.7,0,.2),room)
for x,z in [(-.45,-.22),(.45,-.22),(0,.34)]:cyl('Tapered table leg',(x,.38,z),.07,.7,'wood',table,r2=.045)
box('Pebble coffee table',(0,.77,0),(1.63,.15,1.05),'cream',.35,table)
box('Magazine',(0,.86,0),(.55,.025,.4),'bookPink',.01,table)
box('Magazine cover',(0,.877,0),(.44,.008,.31),'cream',.005,table)
cyl('Tea cup',(.48,.97,.1),.10,.20,'ceramic',table)
cyl('Tea surface',(.48,1.075,.1),.075,.006,'wood',table)
# Feeding station with proper bowl depression and individual kibble.
bowl=group('FurnitureBowl',(3.15,0,.65),room)
box('Feeding mat',(0,.075,0),(1.8,.06,.95),'rugEdge',.25,bowl)
for x,m in [(-.45,'coral'),(.45,'blue')]:
 cyl('Ceramic bowl',(x,.20,0),.32,.25,m,bowl,r2=.4)
 cyl('Bowl inside',(x,.335,0),.265,.014,'dark' if x<0 else 'glass',bowl)
 torus('Glazed rolled rim',(x,.335,0),.29,.035,m,bowl)
food=group('Kibble',(0,0,0),bowl)
for i in range(30):
 a=random.random()*math.tau;r=math.sqrt(random.random())*.23
 sphere('Crunch',(-.45+math.cos(a)*r,.36+random.random()*.055,math.sin(a)*r),(.042,.033,.04),'kibble',food,12)
# Small credenza and daily-life objects.
box('Console legs',(2.8,.18,-3.2),(3.4,.27,.52),'wood',.03,room)
box('Console cabinet',(2.8,.73,-3.15),(3.55,1.03,.72),'cream',.09,room)
for x in [1.7,2.8,3.9]:
 box('Cabinet front',(x,.75,-2.77),(1.03,.85,.07),'woodLight',.035,room)
 cylob=sphere('Brass handle',(x,.91,-2.69),(.08,.026,.03),'gold',room)
box('Console countertop',(2.8,1.3,-3.15),(3.7,.11,.87),'cream',.05,room)
# Ribbed food storage jar.
cyl('Food container',(3.8,1.62,-3.15),.25,.54,'ceramic',room)
cyl('Jar oak lid',(3.8,1.92,-3.15),.28,.08,'woodLight',room)
sphere('Jar knob',(3.8,1.99,-3.15),(.07,.06,.07),'gold',room)
for i in range(20):
 a=i*math.tau/20;curve('Jar fluting',[(3.8+math.cos(a)*.25,1.4,-3.15+math.sin(a)*.25),(3.8+math.cos(a)*.25,1.84,-3.15+math.sin(a)*.25)],.008,'cream',room)
# Art print.
box('Gallery frame',(2.6,2.45,-3.82),(1.18,1.28,.14),'wood',.035,room)
box('Art paper',(2.6,2.45,-3.73),(1.04,1.14,.035),'cream',.01,room)
sphere('Abstract sun',(2.6,2.58,-3.70),(.31,.31,.012),'coral',room)
for i in range(4):curve('Artwork landscape',[(2.13,2.15+i*.06,-3.68),(2.5,2.23+i*.06,-3.68),(3.05,2.16+i*.06,-3.68)],.025,'rug',room)
# Clock, books, lamp.
c=cyl('Wall clock',(4.25,2.8,-3.78),.36,.08,'cream',room);c.rotation_euler[0]=math.pi/2
curve('Clock hands',[(4.1,2.98,-3.68),(4.25,2.8,-3.68),(4.43,2.8,-3.68)],.017,'dark',room)
for i in range(5):
 b=box('Stack of books',(1.6,1.38+i*.065,-3.15),(.5,.06,.4),['bookBlue','bookPink','rug','pillow','cream'][i],.012,room);b.rotation_euler[2]=i*.08
lamp=group('Lamp',(4.23,0,-1.8),room)
cyl('Lamp foot',(0,.11,0),.35,.12,'gold',lamp);cyl('Lamp stem',(0,1.03,0),.035,1.9,'gold',lamp)
cyl('Pleated shade',(0,1.98,0),.32,.62,'cream',lamp,r2=.57)
for i in range(40):
 a=i*math.tau/40;curve('Shade pleat',[(math.cos(a)*.57,1.67,math.sin(a)*.57),(math.cos(a)*.32,2.29,math.sin(a)*.32)],.007,'ceramic',lamp)
# Plants with stems and shaped leaves.
def plant(name,p,size=1):
 g=group(name,p,room);g.scale=(size,size,size);cyl('Terracotta pot',(0,.3,0),.34,.55,'plantPot',g,r2=.27);torus('Planter lip',(0,.55,0),.33,.035,'cream',g);cyl('Soil',(0,.57,0),.28,.015,'wood',g)
 for i in range(9):
  a=i*2.4;h=.85+i*.095;dx=math.cos(a)*(.25+i*.01);dz=math.sin(a)*(.25+i*.01)
  curve('Stem',[(0,.57,0),(dx*.35,h-.18,dz*.35),(dx,h,dz)],.012,'leaf',g)
  leaf=sphere('Velvet leaf',(dx,h,dz),(.16,.28,.045),'leaf' if i%2 else 'leafLight',g,16);leaf.rotation_euler[0]=.6;leaf.rotation_euler[2]=a
 return g
plant('FurniturePlant',(-4.1,0,2.65),1.2);plant('Little plant',(2.65,1.36,-3.15),.48)
# Pet bed in sunny corner and scattered toys.
bed=group('PetBed',(3.05,0,2.9),room)
cyl('Bed base',(0,.2,0),.84,.28,'sofaDark',bed)
torus('Bolster bed',(0,.36,0),.65,.19,'sofa',bed)
cyl('Bed cushion',(0,.31,0),.55,.12,'rugEdge',bed)
ball=sphere('PlayBall',(1.45,.24,2.45),(.23,.23,.23),'pillow',room)
for a in [0,1.57]:
 stripe=torus('Ball stripe',(1.45,.24,2.45),.225,.018,'cream',room);stripe.rotation_euler[0]=a
curve('Rope toy',[(-1.9,.16,2.6),(-1.65,.16,2.8),(-1.43,.16,2.6)],.065,'coral',room)
for x in [-1.9,-1.43]:sphere('Rope knot',(x,.16,2.6),(.1,.09,.1),'cream',room,16)
# The unused mesh dog is omitted; the runtime uses the existing character atlas.
# Alternate theme props: garden flowers or dreamy moon-and-star string lights.
garden=group('GardenDecor',(0,0,0),room)
for x,z in [(-4.35,-3.15),(-.7,-3.15)]:
 g=plant('Garden plant',(x,1.73,z),.55);g.parent=garden
for x in [1.45,1.7,1.95]:
 curve('Flower stem',[(x,1.4,-3.1),(x+.07,1.86,-3.1)],.012,'leaf',garden)
 for j in range(6):
  a=j*math.tau/6;sphere('Daisy petal',(x+.07+math.cos(a)*.09,1.88+math.sin(a)*.09,-3.1),(.057,.057,.025),'cream',garden,12)
 sphere('Daisy heart',(x+.07,1.88,-3.065),(.045,.045,.02),'pillow',garden,12)
dream=group('DreamDecor',(0,0,0),room)
curve('String of lights',[(-4.5,3.37,-3.35),(-2.4,3.15,-3.35),(0,3.35,-3.35),(2.2,3.12,-3.35),(4.55,3.35,-3.35)],.012,'gold',dream)
for i in range(19):
 x=-4.45+i*.49;y=3.13+abs(math.cos(i*.28))*.18
 sphere('Fairy light',(x,y,-3.35),(.045,.045,.045),'pillow',dream,12)
for x,y in [(1.0,2.8),(.65,2.35),(1.5,2.12),(-.45,2.9)]:
 pts=[]
 for k in range(10):
  a=k*math.pi/5;r=.16 if k%2==0 else .074;pts.append((x+math.sin(a)*r,y+math.cos(a)*r,-3.65))
 pts.append(pts[0]);curve('Golden star',pts,.027,'gold',dream)
# Crescent made from an open luminous arc.
curve('Moon crescent',[(1.15+math.cos(a)*.32,2.67+math.sin(a)*.32,-3.66) for a in [math.pi*.35+i*math.pi*1.3/20 for i in range(21)]],.07,'pillow',dream)
exec(compile(open(os.path.join(ROOT,'scripts/scenes.py')).read(), 'scenes.py', 'exec'))
# v6: layered cozy details, softer textiles and warm practical lights.
M['blush']=mat('blush','DAAAA2',.85);M['lavender']=mat('lavender','AAAAC9',.88)
# Back-wall floating shelf and stacked objects to frame the health board.
box('Floating oak shelf',(.15,2.34,-3.6),(1.65,.12,.4),'woodLight',.055,room)
for i in range(6):
 box('Little shelf books',(-.46+i*.15,2.62,-3.65),(.11,.44+(i%3)*.07,.21),['bookPink','bookBlue','cream','rug'][i%4],.015,room)
plant('Shelf fern',(.62,2.42,-3.6),.28)
# Cozy little pouf and a two-tone woven rug; leave the walking route clear.
for i in range(6):
 box('Woven rug stripe',(-.2,.082,-.9+i*.6),(2.8,.006,.15),'rugEdge',.01,room)
# Soft overhead string lights by the window.
curve('Warm string cord',[(-4.4,3.42,-3.3),(-2.3,3.26,-3.3),(-.3,3.42,-3.3)],.012,'wood',room)
for i in range(9):
 x=-4.25+i*.47;h=3.26+.12*((x+2.3)/2.1)**2
 sphere('Warm little bulb',(x,h-.07,-3.3),(.047,.07,.047),'glow',room,12)
# Layer a few fabric cushions, keeping the sofa silhouette rounded.
pillow=box('Blush velvet cushion',(-2.55,1.16,-2.13),(.65,.62,.28),'blush',.20,room);pillow.rotation_euler[1]=.13
# No disconnected procedural dog is exported: the live character is supplied by the runtime.

# Configure a useful Blender viewport / render for hand editing.
world=bpy.data.worlds.new('Warm daylight');bpy.context.scene.world=world;world.use_nodes=True;world.node_tree.nodes['Background'].inputs[0].default_value=(.7,.8,1,1);world.node_tree.nodes['Background'].inputs[1].default_value=.5
bpy.ops.object.light_add(type='AREA',location=(1,4,8));bpy.context.object.name='Softbox';bpy.context.object.data.energy=1300;bpy.context.object.data.shape='DISK';bpy.context.object.data.size=7
bpy.ops.object.camera_add(location=(11,-17,12));cam=bpy.context.object;cam.rotation_euler=(Vector((0,0,1))-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.type='ORTHO';cam.data.ortho_scale=14;bpy.context.scene.camera=cam
bpy.context.scene.render.engine='CYCLES';bpy.context.scene.cycles.samples=32
os.makedirs(os.path.join(ROOT,'artifacts'),exist_ok=True)
bpy.ops.object.select_all(action='DESELECT')
for o in bpy.context.scene.objects:
 if o.type not in ['LIGHT','CAMERA']:o.select_set(True)
bpy.ops.export_scene.gltf(filepath=os.path.join(ROOT,'docs/app/assets/pet-loft.glb'),export_format='GLB',use_selection=True,export_apply=True,export_lights=False,export_cameras=False)
print('AOWU Blender scene exported')

for name in ['Garden','Terrace','Coast']:
 o=bpy.data.objects.get(name)
 for ch in [o,*o.children_recursive]:ch.hide_set(True)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(ROOT,'artifacts','嗷呜-可编辑宠物小屋.blend'))
