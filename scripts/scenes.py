# v7: distinct furnished interiors, reusing the original locally authored furniture.
M['glow']=mat('glow','FFE3B3',.3)
s=M['glow'].node_tree.nodes.get('Principled BSDF');s.inputs['Emission Color'].default_value=(1,.68,.3,1);s.inputs['Emission Strength'].default_value=.8
M['walnut']=mat('walnut','765644',.8)
M['windowDay']=mat('windowDay','D8E3D6',.7)
M['fire']=mat('fire','E8A562',.8)
def dup_tree(src,parent,name,pos):
 def cp(o,par):
  n=o.copy();bpy.context.collection.objects.link(n);n.parent=par
  for ch in o.children:cp(ch,n)
  return n
 n=cp(src,parent);n.name=name;n.location=v(pos);return n

def pot(g,pos,scale=1):
 p=plant('Interior plant',pos,scale);p.parent=g

def shell(g):
 box('Floating plinth',(0,-.23,0),(10.3,.4,8.3),'cream',.18,g)
 for z in range(16):
  for x in range(5):box('Oak floor',(x*2-4,0,z*.5-3.75),(1.984,.055,.485),'floor'+str(random.randrange(5)),.012,g)
 box('Warm plaster back',(0,1.83,-4),(10.2,3.6,.18),'wall',.06,g)
 box('Warm plaster side',(-5,1.83,0),(.18,3.6,8),'wall',.06,g)
 box('Back skirting',(0,.14,-3.84),(10,.22,.08),'cream',.02,g)
 box('Side skirting',(-4.84,.14,0),(.08,.22,8),'cream',.02,g)

def window(g,x,w=3.5,arch=False):
 box('Window oak casing',(x,2.35,-3.82),(w+.23,2.25,.18),'woodLight',.14,g)
 box('Soft daylight glass',(x,2.35,-3.69),(w,2.04,.06),'windowDay',.15 if arch else .03,g)
 for dx in [-w/6,w/6]:box('Window mullion',(x+dx,2.35,-3.59),(.045,2.04,.05),'cream',.01,g)
 box('Window crossbar',(x,2.25,-3.57),(w,.05,.06),'cream',.01,g)
 box('Window sill',(x,1.24,-3.54),(w+.4,.14,.42),'woodLight',.04,g)
 for side in [-1,1]:
  for i in range(5):sphere('Linen drape',(x+side*(w/2+.05+i*.075),2.2,-3.34),(.085,1.15,.12),'cream',g,16)
 if arch:
  curve('Arched plaster surround',[(x+math.cos(a)*1.78,2.0+math.sin(a)*1.5,-3.48) for a in [i*math.pi/32 for i in range(33)]],.10,'cream',g)

def bookshelf(g,x,z,w=3):
 box('Shelf backing',(x,1.25,z),(w,2.3,.12),'walnut',.025,g)
 for h in [.2,.9,1.6,2.35]:box('Oak shelf',(x,h,z+.3),(w+.1,.09,.66),'woodLight',.035,g)
 for dx in [-w/2,0,w/2]:box('Bookcase divider',(x+dx,1.25,z+.3),(.08,2.3,.66),'woodLight',.02,g)
 for row in range(3):
  for j in range(8):
   if j%4==3:continue
   box('Collected book',(x-w/2+.22+j*w/9,.34+row*.7+.18,z+.29),(.13,.38+(j%3)*.07,.34),['cream','bookPink','rug','bookBlue'][j%4],.012,g)

def rug(g,x,z,round=False):
 if round:
  cyl('Circular woven rug',(x,.065,z),1.9,.04,'rug',g)
  for r in [1.76,1.81,1.86]:torus('Woven border',(x,.09,z),r,.018,'rugEdge',g)
 else:
  box('Linen area rug',(x,.065,z),(4.4,.04,3.6),'rug',.15,g)
  for edge in [-1,1]:
   for i in range(27):box('Rug fringe',(x-2.1+i*.16,.08,z+edge*1.84),(.035,.014,.18),'rugEdge',.004,g)

def complete(g,sofaPos,bowlPos,bedPos):
 dup_tree(sofa,g,'FurnitureSofa_'+g.name,sofaPos)
 dup_tree(bowl,g,'FurnitureBowl_'+g.name,bowlPos)
 dup_tree(bed,g,'PetBed_'+g.name,bedPos)

# BOTANICAL READING ROOM: wide window, library wall and soft reading corner.
g=group('Garden');shell(g);window(g,-2.3,3.7)
complete(g,(-2.55,0,-2.3),(3.15,0,.65),(3.05,0,2.9))
bookshelf(g,2.5,-3.65,3.5);rug(g,-.15,.55)
dup_tree(table,g,'Reading coffee table',(-2.7,0,.2));dup_tree(lamp,g,'Reading lamp',(4.25,0,-1.75))
pot(g,(-4.1,0,2.65),1.35);pot(g,(.2,0,-3.1),1.0)
for x in [-3.1,-1.3]:pot(g,(x,1.32,-3.45),.35)

# WALNUT EVENING ROOM: sofa on the right, a real fireplace and side library.
g=group('Terrace');shell(g);window(g,2.3,3.4)
complete(g,(2.3,0,-2.5),(-2.8,0,.2),(3.1,0,2.7));rug(g,.1,.65,True) # Terrace bowls relocated by room.js after batching
box('Fireplace dark recess',(-2.5,1.0,-3.76),(2.3,1.7,.15),'dark',.14,g)
for x in [-3.72,-1.28]:box('Fireplace stone column',(x,.8,-3.42),(.27,1.5,.6),'cream',.06,g)
box('Fireplace mantel',(-2.5,1.64,-3.43),(2.9,.2,.75),'cream',.07,g)
box('Fireplace hearth',(-2.5,.15,-3.25),(2.9,.22,1.15),'cream',.06,g)
for i in range(5):sphere('Warm fire',(-3+i*.25,.48,-3.55),(.18,.24+(i%2)*.12,.12),'fire',g,12)
for x in [-3.4,-1.55]:cyl('Mantel candle',(x,1.87,-3.45),.09,.26,'glow',g)
bookshelf(g,-4.28,-1.8,1.0);pot(g,(-4.1,0,2.7),1.2)
dup_tree(table,g,'Walnut coffee table',(-2.7,0,-.1));dup_tree(lamp,g,'Evening lamp',(4.3,0,-.7))

# SUNROOM: arched window, slatted side wall, low seat and tactile textiles.
g=group('Coast');shell(g);window(g,-2.4,3.3,True)
complete(g,(-2.55,0,-2.3),(3.15,0,.65),(3.05,0,2.9));rug(g,0,.7,True)
for z in range(22):box('Oak wall slat',(-4.84,1.75,-3.5+z*.23),(.09,3.3,.07),'woodLight',.02,g)
# Low sideboard and asymmetrical cubbies.
box('Sideboard',(2.5,.65,-3.3),(3.8,1.1,.85),'woodLight',.09,g)
for x in [1.15,2.5,3.85]:box('Sideboard linen door',(x,.68,-2.84),(1.2,.86,.035),'rugEdge',.03,g)
pot(g,(1.35,1.22,-3.25),.55);pot(g,(-4.1,0,2.65),1.3)
cyl('Mushroom lamp base',(3.9,1.45,-3.18),.09,.45,'cream',g)
sphere('Mushroom shade',(3.9,1.72,-3.18),(.34,.19,.34),'glow',g)
# Two nesting coffee tables are physically different from the other templates.
for x,z,r,h in [(-2.6,.25,.65,.7),(-1.9,.58,.42,.48)]:
 cyl('Round nesting tabletop',(x,h,z),r,.12,'woodLight',g)
 for a in [0,2.1,4.2]:cyl('Nesting table leg',(x+math.cos(a)*r*.55,h/2,z+math.sin(a)*r*.55),.055,h,'wood',g)
