"""Warm, short-coated corgi. Articulated glTF parts, continuous coat and batched fur.
The web renderer owns movement; all named pivots retain the original contract.
"""
import bisect
from mathutils import Vector
random.seed(721)

def blend(a,b,t):return tuple(x+(y-x)*t for x,y in zip(a,b))
def smooth(a,b,x):
 t=max(0,min(1,(x-a)/(b-a)));return t*t*(3-2*t)
def srgb(h):return tuple(((int(h[i:i+2],16)/255+.055)/1.055)**2.4 for i in (0,2,4))
GOLD=srgb('AF6E24');LIGHT=srgb('CA8C40');WHITE=srgb('F1E9DA');EAR=srgb('B97D6F')
def fuzzy(x,y,z):return .014*math.sin(x*97+z*53)+.009*math.sin(y*143-x*61)
def body_color(x,y,z):
 collar=smooth(.18,.31,z+fuzzy(x,y,z))*(1-smooth(.85,1.02,y))
 belly=1-smooth(.35,.44,y+fuzzy(x,y,z))
 cream=max(collar,belly)
 return blend(blend(GOLD,LIGHT,smooth(.95,.45,y)),WHITE,cream)
def head_color(x,y,z):
 # An irregular feathered blaze narrows naturally toward the crown.
 width=.036+.045*(1-smooth(-.05,.20,y))
 blaze=1-smooth(width-.018,width+.017,abs(x)+fuzzy(x,y,z)*.55)
 muzzle=(1-smooth(-.07,-.02,y+fuzzy(x,y,z)))*smooth(.17,.30,z)
 cheeks=(1-smooth(-.12,-.055,y+fuzzy(x,y,z)))*smooth(.09,.19,z)
 white=max(blaze*smooth(.12,.22,z),muzzle,cheeks)
 return blend(blend(GOLD,LIGHT,smooth(-.16,.15,y)),WHITE,white)
def leg_color(x,y,z):return blend(LIGHT,WHITE,1-smooth(-.30,-.24,y+fuzzy(x,y,z)))
coatMaterial=bpy.data.materials.new('Soft natural coat');coatMaterial.use_nodes=True
bs=coatMaterial.node_tree.nodes.get('Principled BSDF');bs.inputs['Roughness'].default_value=.88
if 'Sheen Weight' in bs.inputs:bs.inputs['Sheen Weight'].default_value=.18
colorNode=coatMaterial.node_tree.nodes.new('ShaderNodeVertexColor');colorNode.layer_name='FurColor';coatMaterial.node_tree.links.new(colorNode.outputs['Color'],bs.inputs['Base Color'])
M['coat']=mat('coat','C99152',.91);M['coatLight']=mat('coatLight','D8A468',.91);M['furWhite']=mat('furWhite','F1E9DA',.93);M['earPink']=mat('earPink','B97D6F',.88);M['iris']=mat('iris','35271D',.29)

def sculpt(name,parts,parent,color,voxel=.021):
 obs=[sphere(name,pos,scale,'coat',None,40) for pos,scale in parts]
 bpy.ops.object.select_all(action='DESELECT')
 for o in obs:o.select_set(True)
 bpy.context.view_layer.objects.active=obs[0];bpy.ops.object.join();o=obs[0]
 bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
 mod=o.modifiers.new('Continuous anatomy','REMESH');mod.mode='VOXEL';mod.voxel_size=voxel;mod.use_smooth_shade=True;bpy.ops.object.modifier_apply(modifier=mod.name)
 mod=o.modifiers.new('Relaxed muscle transitions','SMOOTH');mod.factor=.65;mod.iterations=5;bpy.ops.object.modifier_apply(modifier=mod.name)
 mod=o.modifiers.new('Mobile surface budget','DECIMATE');mod.ratio=.55;bpy.ops.object.modifier_apply(modifier=mod.name)
 o.parent=parent;o.name=name;o.data.materials.clear();o.data.materials.append(coatMaterial)
 paint=o.data.color_attributes.new(name='FurColor',type='BYTE_COLOR',domain='CORNER')
 for loop in o.data.loops:
  p=o.data.vertices[loop.vertex_index].co;rgb=color(p.x,p.z,-p.y);noise=random.uniform(.97,1.03);paint.data[loop.index].color=(*(min(1,c*noise) for c in rgb),1)
 for f in o.data.polygons:f.use_smooth=True
 return o

def fur_surface(name,o,color,count,length=.035,width=.0022):
 """Area weighted, tapered short fur follows the real sculpt; one draw call."""
 o.data.calc_loop_triangles();tris=list(o.data.loop_triangles);weights=[];total=0
 for t in tris:total+=t.area;weights.append(total)
 verts=[];faces=[];colors=[]
 for i in range(count):
  t=tris[bisect.bisect_left(weights,random.random()*total)];a,b,c=[o.data.vertices[j] for j in t.vertices]
  u=math.sqrt(random.random());w=random.random();p=a.co*(1-u)+b.co*(u*(1-w))+c.co*(u*w)
  normal=(a.normal*(1-u)+b.normal*(u*(1-w))+c.normal*(u*w)).normalized()
  # Lay the coat backwards and slightly downward, instead of spiky radial hair.
  lay=Vector((p.x*.12,.35,-.25));lay-=normal*lay.dot(normal);lay.normalize()
  l=length*random.uniform(.65,1.3);direction=(normal*.48+lay*.82).normalized();side=normal.cross(direction)
  if side.length<.1:side=normal.cross(Vector((1,0,0)))
  side.normalize();side*=width*random.uniform(.75,1.2)
  root=p+normal*.0015;mid=root+direction*l*.60;tip=root+direction*l+normal*.006
  k=len(verts);verts.extend([root-side,root+side,tip]);faces.append((k,k+1,k+2))
  rgb=color(p.x,p.z,-p.y);tone=random.uniform(.88,1.13);colors.extend([(*(min(1,c*tone) for c in rgb),1)]*3)
 me=bpy.data.meshes.new(name);me.from_pydata(verts,[],faces);me.update();hair=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(hair);hair.parent=o.parent;hair.location=(0,0,0);hair.data.materials.append(coatMaterial)
 paint=me.color_attributes.new(name='FurColor',type='BYTE_COLOR',domain='CORNER')
 for loop in me.loops:paint.data[loop.index].color=colors[loop.vertex_index]
 for f in me.polygons:f.use_smooth=True
 return hair

dog=group('Dog',(0,0,1.2));body=group('Body',(0,0,0),dog)
torso=sculpt('Continuous shoulders and ribcage',[
 ((0,.64,-.20),(.35,.315,.77)),((0,.65,-.70),(.35,.31,.32)),((0,.69,.27),(.32,.335,.32)),((0,.82,.43),(.255,.29,.24)),((0,.91,.46),(.22,.25,.22))],body,body_color)
fur_surface('Soft double coat',torso,body_color,9800,.035,.0013)
for i,(x,z) in enumerate([(-.24,.40),(.24,.40),(-.265,-.65),(.265,-.65)]):
 leg=group('Leg'+str(i),(x,.48,z),dog)
 limb=sculpt('Short leg and paw', [((0,-.075,0),(.115,.23,.13)),((0,-.27,.045),(.095,.125,.12)),((0,-.400,.093),(.117,.078,.167))],leg,leg_color,.016)
 # Voxel smoothing slightly retracts the paw; align the real mesh to ground.
 sole=-.48-min(p.co.z for p in limb.data.vertices)
 for point in limb.data.vertices:point.co.z+=sole
 fur_surface('Paw feathering',limb,leg_color,600,.018,.0010)
 for tx in [-.039,.039]:curve('Subtle toe line',[(tx,-.420,.224),(tx,-.383,.237)],.0022,'wood',leg)
head=group('Head',(0,1.07,.49),dog);head.scale=(.98,.98,.94)
skin=sculpt('Soft fox shaped head',[
 ((0,-.018,-.015),(.315,.275,.275)),((-.21,-.088,.095),(.145,.145,.18)),((.21,-.088,.095),(.145,.145,.18)),
 ((0,-.105,.23),(.186,.13,.19)),((0,-.122,.352),(.129,.091,.17))],head,head_color,.016)
fur_surface('Face and cheek short coat',skin,head_color,6000,.019,.0010)
# A compact, gently triangular nose sits at the end of the wedge, rather than on a sphere.
nose=sphere('Velvet nose',(0,-.088,.493),(.087,.051,.045),'nose',head,32)
for side in [-1,1]:sphere('Nostril',(side*.043,-.09,.526),(.018,.009,.007),'eye',head,12)
curve('Mouth corners',[(-.15,-.179,.342),(-.11,-.199,.405),(0,-.211,.455),(.11,-.199,.405),(.15,-.179,.342)],.0045,'dark',head)
curve('Philtrum',[(0,-.126,.529),(0,-.190,.483),(0,-.207,.456)],.0033,'dark',head)
jaw=group('Jaw',(0,-.205,.33),head)
lower=sculpt('Soft lower jaw',[((0,-.005,.028),(.115,.025,.105))],jaw,lambda x,y,z:WHITE,.013)
# The tongue is a tiny relaxed detail and does not permanently make a grin.
# Closed relaxed mouth; jaw pivot still animates during eating.
for i,x in enumerate([-.199,.199]):
 eye=group('Eye'+str(i),(x,.030,.190),head)
 eye.rotation_euler[2]=(-.35 if x<0 else .35)
 sphere('Soft almond lid',(0,0,-.003),(.056,.035,.024),'coat',eye,28)
 sphere('Brown almond eye',(0,0,.010),(.041,.028,.022),'iris',eye,28)
 sphere('Pupil',(0,0,.026),(.024,.025,.010),'eye',eye,24)
 sphere('Eye catchlight',(-.010,.010,.036),(.006,.007,.003),'cream',eye,12)

def ear(name,x,lean):
 g=group(name,(x,.155,-.055),head);verts=[];faces=[]
 # Short, broad, outward swept ears with a rounded apex and concave shell.
 rings=[(0,.16,.047),(.07,.175,.046),(.18,.125,.032),(.26,.060,.020),(.29,.012,.008)]
 for yy,w,d in rings:
  for k in range(16):
   a=k*math.tau/16;verts.append(v((math.cos(a)*w,yy,math.sin(a)*d)))
 for row in range(len(rings)-1):
  for k in range(16):faces.append((row*16+k,row*16+(k+1)%16,(row+1)*16+(k+1)%16,(row+1)*16+k))
 faces+=[tuple(reversed(range(16))),tuple(range(64,80))]
 me=bpy.data.meshes.new(name);me.from_pydata(verts,[],faces);me.update();o=bpy.data.objects.new(name+' cartilage',me);bpy.context.collection.objects.link(o);parented(o,name+' cartilage','coatLight',(0,0,0),g)
 bpy.context.view_layer.objects.active=o;mod=o.modifiers.new('Rounded ear rim','SUBSURF');mod.levels=2;bpy.ops.object.modifier_apply(modifier=mod.name)
 # Inset is a curved tapered triangle, not a second complete ear.
 inner=sphere('Soft inner ear',(0,.125,.039),(.101,.092,.009),'earPink',g,24)
 inner.rotation_euler[0]=-.06
 for ob in [o,inner]:
  for f in ob.data.polygons:f.use_smooth=True
 # Coating is deliberately subtle at the tips.
 g.rotation_euler[1]=lean
 return g
ear('Ear0',-.229,-.34);ear('Ear1',.229,.34)
for side in [-1,1]:
 for j in range(3):curve('Fine whisker',[(side*.105,-.13-j*.019,.43),(side*.21,-.14-j*.02,.45),(side*.27,-.14-j*.02,.44)],.0008,'cream',head)
tail=group('Tail',(0,.72,-.91),dog)
stub=sculpt('Natural bobtail',[((0,-.015,-.04),(.105,.11,.15))],tail,lambda x,y,z:blend(GOLD,WHITE,smooth(-.10,-.20,z)),.018)
fur_surface('Tail fluff',stub,lambda x,y,z:blend(GOLD,WHITE,smooth(-.10,-.20,z)),600,.027,.0011)
