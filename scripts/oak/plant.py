def build_olive():
    import bpy, random
    from math import cos,sin,pi
    from mathutils import Vector
    rng=random.Random(675)
    origin=Vector((.35,3.14,0))
    Z=Vector((0,0,1))
    def axis(a):return Vector((cos(a),sin(a),0))
    batches={}
    def add(material,points,faces):
        vertices,indices=batches.setdefault(material,([],[]))
        start=len(vertices)
        vertices.extend(origin+p for p in points)
        indices.extend(tuple(start+i for i in f) for f in faces)
    def loft(material,rings):
        n=len(rings[0])
        faces=[]
        for k in range(len(rings)-1):
            b=k*n
            for i in range(n):
                j=(i+1)%n
                faces.append((b+i,b+j,b+n+j,b+n+i))
        add(material,[p for ring in rings for p in ring],faces)

    # Narrow base, a broad fluted body and rolled unglazed rim.
    def profile(material,n,radii):
        loft(material,[[axis(2*pi*i/n)*(r+(i%2)*flute)+Z*h for i in range(n)] for h,r,flute in radii])
    profile('porcelain',80,[(0,.226,0),(.024,.257,0),(.085,.269,.012),(.49,.333,.012),(.578,.33,.012),(.607,.324,0),(.61,.308,0),(.593,.297,0),(.534,.295,0)])
    profile('putty',48,[(.014,.247,0),(.033,.264,0),(.055,.265,0)])
    profile('soil',48,[(.54,.302,0),(.552,0,0)])
    def limb(path,radii,n=5):
        d=(path[-1]-path[0]).normalized()
        u=d.cross(Vector((1,0,0))).normalized()
        v=d.cross(u).normalized()
        loft('walnut',[[p+r*(cos(i*2*pi/n)*u+sin(i*2*pi/n)*v) for i in range(n)] for p,r in zip(path,radii)])

    def leaf(p,a,scale=1.):
        # A shallow V at the central vein and drooping leaf tips.
        d=axis(a);side=axis(a+pi/2)
        bend=Z*rng.uniform(-.5,.65)
        side=(side+Z*rng.uniform(-.8,.8)).normalized()
        L=scale*rng.uniform(.103,.183)
        w=L*rng.uniform(.128,.213)
        c=p+L*(d+bend+Z*.2)*.46
        end=p+L*(d+bend-Z*.09)
        p1=p+(c-p)*.92
        pts=[p,p1+side*w,c+Z*.011,p1-side*w,end]
        add(rng.choices(['sage','fern','moss'],[2,4,3])[0],pts+pts,[(0,2,1),(0,3,2),(2,4,1),(2,3,4),(6,7,5),(7,8,5),(6,9,7),(9,8,7)])

    trunk=[Vector((x,y,h)) for x,y,h in [(0,0,.535),(.032,0,.78),(-.018,.008,.99),(-.055,.044,1.25),(-.035,.016,1.49),(.052,.026,1.72),(.082,.017,1.95),(.045,.025,2.17),(.11,-.02,2.43),(.06,.02,2.65)]]
    limb(trunk,[.048,.043,.039,.034,.029,.025,.021,.016,.009,.003],8)
    for i in range(12):
        a=.45+i*2.4+rng.uniform(-.2,.2)
        start=trunk[min(8,2+int(i*.55))]
        radius=rng.uniform(.375,.453) if i<8 else .33-(i-8)*.05
        end=axis(a)*radius+Z*(1.39+.1*i+rng.uniform(-.06,.05))
        mid=start.lerp(end,.48)+axis(a+pi*.5)*rng.uniform(-.082,.082)+Z*rng.uniform(-.075,.063)
        prev=end.lerp(mid,.41)+axis(a-pi*.5)*.04
        limb([start,mid,prev,end],[.016,.011,.007,.003])
        for j in range(4):
            branch=mid.lerp(prev,j/2) if j<2 else prev.lerp(end,(j-2)/2)
            direction=a+(-1 if j%2==0 else 1)*rng.uniform(.57,1.64)
            tip=branch+axis(direction)*rng.uniform(.107,.169)+Z*rng.uniform(.085,.191)
            tip.z=min(2.59,tip.z)
            elbow=branch.lerp(tip,.55)+axis(direction+.9)*.026
            limb([branch,elbow,tip],[.006,.004,.0018],4)
            for k in range(8):
                t=(k+1)/8
                p=branch.lerp(elbow,t*2) if t<=.5 else elbow.lerp(tip,t*2-1)
                leaf(p,direction+(-1 if k%2==0 else 1)*rng.uniform(.55,1.67),1-.26*t)
        for k in range(5):leaf(prev.lerp(end,(k+1)/5),a+k*1.73,.83)
    for i in range(7):leaf(trunk[-2].lerp(trunk[-1],i/6),i*2.4,.94)
    for material,(verts,faces) in batches.items():
        mesh=bpy.data.meshes.new('Olive '+material)
        mesh.from_pydata(verts,[],faces);mesh.update()
        mesh.materials.append(bpy.data.materials[material])
        for polygon in mesh.polygons:polygon.use_smooth=True
        obj=bpy.data.objects.new('Olive '+material,mesh)
        bpy.context.collection.objects.link(obj)
build_olive()
