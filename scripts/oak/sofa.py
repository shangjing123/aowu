def build_sofa():
    import bpy, math
    from math import sin, cos, pi, exp, copysign
    from mathutils import Vector, Euler
    cx, cy = -2.48, 2.68
    def surface(name, fabric, verts, faces):
        mesh=bpy.data.meshes.new(name)
        mesh.from_pydata(verts, [], faces)
        mesh.update()
        mesh.materials.append(bpy.data.materials[fabric])
        for p in mesh.polygons: p.use_smooth=True
        obj=bpy.data.objects.new(name,mesh)
        bpy.context.collection.objects.link(obj)
        return obj

    def braid(name, fabric, positions, radius):
        m=5
        n=len(positions)
        V=[]; F=[]
        for i,p in enumerate(positions):
            t=(positions[(i+1)%n]-positions[(i-1)%n]).normalized()
            axis=Vector((0,0,1)) if abs(t.z)<.965 else Vector((0,1,0))
            s=axis.cross(t).normalized()
            b=t.cross(s)
            for j in range(m):
                phi=2*pi*j/m
                V.append(p+radius*(s*cos(phi)+b*sin(phi)))
                a=i*m+j; c=(i+1)%n*m+j
                F.append((a,c,(i+1)%n*m+(j+1)%m,i*m+(j+1)%m))
        return surface(name,fabric,V,[f[::-1] for f in F])

    # A superellipse with controlled arc spacing, including the broad face.
    def ring(t,sharp):
        a=cos(t); b=sin(t)
        scale=(abs(a)**sharp+abs(b)**sharp)**(-1/sharp)
        return a*scale,b*scale

    def cloud(name,mat,xyz,ext,kind='seat',angles=(0,0,0),seed=0,n=40,steps=18):
        center=Vector((cx+xyz[0],cy+xyz[1],xyz[2]))
        rx,ry,rz=[k*.5 for k in ext]
        rot=Euler(angles,'XYZ').to_matrix()
        throw=kind=='pillow'
        power,side={'rail':(8,6),'base':(9,4.7),'seat':(6.8,3.25),'back':(5.5,3.15),'arm':(5.2,3.5),'pillow':(10,1.85)}[kind]
        def point(a,t):
            u,v=ring(a,power)
            scale,w=ring(t,side)
            x=scale*u; y=scale*v
            z=w
            if kind=='seat':
                # slight sink to the back, tension folds close to the seams
                z-=max(0,w)*(.052*y+.041*exp(-2.8*(x*x+y*y)))
                y+=.007*cos(6*x+seed)*max(0,-v)
                z+=.014*sin(19*x+seed)*abs(y)**5*(.25+abs(w))
                y-=.018*(1-x*x)*max(0,-v)*(1-w*w)
                x*=1+.021*(1-y*y)*(1-w*w)
                y+=.008*sin(32*x-3*w+seed)*abs(y)**5*abs(x)**2
            elif kind=='back':
                z+=.075*max(w,0)*(1-x*x)
                y-=.14*(1-x*x)*(1-z*z)
                y+=.038*sin(x*8+seed)*abs(x)**2*(1-abs(w))
                for sx in (-.55,.55):
                    dx=x-sx
                    y+=.095*exp(-dx*dx*50-(z+.03)**2*21)*max(0,-v)
                y+=.023*sin(27*x+seed+z*2)*abs(z)**4
            elif kind=='arm':
                z+=.14*y*(.4+.6*w)
                x*=1+.055*(1-y*y)*(1-z*z)
                z+=.037*cos(y*3.2+seed)*max(w,0)
            elif throw:
                # Pinch the sewn perimeter, loft the body and pull up the four corners.
                x*=.914+.086*abs(y)**3
                y*=.925+.075*abs(x)**3
                y+=.048*sin(x*4.2+seed)*abs(v)**6
                z*=1-.20*abs(x*y)
                z+=.065*sin(4*x+seed+2*y)+.043*cos(6*y+seed+2*x)
                edge=(abs(x)**5+abs(y)**5)
                z+=.050*edge*sin(26*(x+y)+seed+.8*sin(15*y))*sin(7*x-5*y+seed)
                z-=.12*exp(-((x-.17)**2+(y+.1)**2)*5)
                z-=.052*max(0,z)*exp(-(((x-.3*y+.3)*11)**2))*abs(y)**2
            return center+rot@Vector((x*rx,y*ry,z*rz))
        V=[point(0,-pi/2)];F=[]
        for row in range(1,steps):
            a=pi*(row/steps-.5)
            for j in range(n):V.append(point(j*2*pi/n,a))
        top=len(V);V.append(point(0,pi/2))
        for j in range(n):
            j2=(j+1)%n
            F.append((0,1+j2,1+j))
            for row in range(steps-2):
                k=1+row*n
                F.append((k+j,k+j2,k+j2+n,k+j+n))
            F.append((top,top-n+j,top-n+j2))
        surface('Sofa '+name,mat,V,F)
        levels={'seat':(.48,), 'back':(.88,), 'pillow':(0,), 'arm':(.77,)}.get(kind,())
        for t in levels:
            path=[point(j*2*pi/(n*2),t) for j in range(n*2)]
            braid('Sofa cord '+name,mat if throw else 'seam',path,.007 if throw else .0065)

    cloud('shadow plinth','walnut',(0,.015,.08),(3.91,1.56,.16),'rail',n=28,steps=10)
    cloud('upholstered base','linen',(0,0,.255),(4.29,1.768,.34),'base',n=40,steps=12)
    cloud('back rail','linen',(0,.763,.707),(4.23,.338,1.08),'base',n=32,steps=12)
    for i in (-1,0,1):
        cloud('seat','cream',(i*1.191,-.177,.560),(1.231,1.464,.467),'seat',(.009*i,0,.007*i),2.7*i)
        cloud('back','cream',(i*1.182,.519,1.138),(1.258,.58,.963),'back',(-.173+.027*i,.021*i,.009*i),i*2.34)
    for i in (-1,1):
        cloud('arm','linen',(i*1.944,-.022,.677),(.453,1.787,.94),'arm',(.026,-.025*i,0),i*1.71)
    # Throw pillows are built flat, with their local +Z facing out.
    cloud('burnished linen','honey',(-1.352,.007,1.106),(.89,.883,.402),'pillow',(1.208,.21,.24),.7,n=56,steps=22)
    cloud('pearl','linen',(1.305,.060,1.133),(.89,.868,.435),'pillow',(1.27,-.13,-.23),4.3,n=56,steps=22)
    cloud('terracotta','clay',(1.113,-.268,1.031),(.77,.707,.398),'pillow',(1.02,.15,-.17),1.75,n=56,steps=22)
build_sofa()
