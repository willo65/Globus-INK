"""Render the original, front-on mechanical chassis. Blender 4.3, Cycles CPU.
Run from the checkout with blender -b -t 8 -P tools/instrument.py.
The 1200 by 800 coordinate system is shared by the browser controls.
"""
import bpy, math, random, os
from math import sin,cos,pi,tau
from mathutils import Vector
random.seed(27)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.render.engine='CYCLES'
scene.cycles.samples=int(os.getenv('SAMPLES',10))
scene.cycles.use_denoising=False
scene.cycles.max_bounces=4
scene.render.resolution_x=2400
scene.render.resolution_y=1600
scene.render.resolution_percentage=int(os.getenv('SCALE',100))
scene.render.film_transparent=True
scene.view_settings.view_transform='AgX'
scene.view_settings.look='AgX - Medium High Contrast'
scene.world=bpy.data.worlds.new("Studio")
scene.world.color=(.19,.215,.26)
def pos(x,y,z):
    return ((x-600)/100,(400-y)/100,z/100)
def material(name,rgb,metal=0,rough=.45,bump=0):
    mat=bpy.data.materials.new(name)
    mat.use_nodes=True
    tree=mat.node_tree
    def new(kind):return tree.nodes.new('ShaderNode'+kind)
    def link(a,b):tree.links.new(a,b)
    p=tree.nodes.get("Principled BSDF")
    p.inputs['Base Color'].default_value=(*rgb,1)
    p.inputs['Metallic'].default_value=metal
    p.inputs['Roughness'].default_value=rough
    if bump:
        co=new('TexCoord')
        def noise(scale):
            n=new('TexNoise')
            n.inputs['Scale'].default_value=scale
            n.inputs['Detail'].default_value=4
            link(co.outputs['Object'],n.inputs[0])
            return n.outputs[0]
        fine=noise(88)
        n=new('Bump')
        n.inputs['Strength'].default_value=bump
        n.inputs['Distance'].default_value=.0035
        link(fine,n.inputs['Height'])
        link(n.outputs[0],p.inputs['Normal'])
        def ramp(fac,lo,hi):
            n=new('ValToRGB')
            for el,k in zip(n.color_ramp.elements,[lo,hi]):
                el.color=(*[v*k for v in rgb],1)
            link(fac,n.inputs[0])
            return n.outputs[0]
        layer=new('MixRGB')
        layer.inputs[0].default_value=.47
        link(ramp(noise(3.5),.63,1.29),layer.inputs[1])
        link(ramp(fine,.21,1.70),layer.inputs[2])
        link(layer.outputs[0],p.inputs['Base Color'])
    return mat
paint=material('Grey-green enamel',(.286,.308,.264),.28,.51,.62)
rim=material('Bezel enamel',(.278,.296,.254),.45,.39,.46)
case=material('Housing',(.133,.146,.135),.52,.5,.45)
al=material('Dull aluminium',(.54,.52,.46),.81,.34,.37)
trim=material('Window frame',(.67,.68,.63),.62,.34,.19)
dark=material('Oxide',(.028,.025,.019),.45,.5,.3)
brass=material('Warm screw heads',(.33,.267,.185),.75,.39,.59)
black=material('Bakelite',(.006,.005,.005),.17,.32,.32)
flat=material('Milled rubber',(.013,.012,.011),0,.47,.6)
ink=material('Screen ink',(.009,.008,.005),0,.67,.5)
bone=material('Ivory lacquer',(.80,.76,.61),.08,.51,.28)
stain=material('Exposed primer',(.172,.157,.103),.3,.58,.25)
def mesh(name,vertices,faces,mat,smooth=False):
    m=bpy.data.meshes.new(name)
    m.from_pydata(vertices,[],faces)
    m.update()
    ob=bpy.data.objects.new(name,m)
    scene.collection.objects.link(ob)
    m.materials.append(mat)
    if smooth:
        for f in m.polygons:f.use_smooth=True
    return ob
def bevel(ob,w):
    mod=ob.modifiers.new('Soft edges','BEVEL')
    mod.width=w/100
    mod.segments=4
    ob.modifiers.new('Weighted','WEIGHTED_NORMAL')
    return ob
def extrude(points,z,h,mat,b=0):
    n=len(points)
    v=[pos(x,y,d) for d in [z,z+h] for x,y in points]
    f=[list(range(n)),list(reversed(range(n,2*n)))]
    f += [(i,i+n,(i+1)%n+n,(i+1)%n) for i in range(n)]
    o=mesh('Casting',v,f,mat)
    return bevel(o,b) if b else o
def rect(x,y,w,h,z,t,r,mat,b=0):
    points=[]
    for k,(a,c) in enumerate([(1,1),(-1,1),(-1,-1),(1,-1)]):
        for i in range(10):
            angle=(k+i/9)*pi/2
            points.append((x+(w/2-r)*a+r*cos(angle),y+(h/2-r)*c+r*sin(angle)))
    return extrude(points,z,t,mat,b)
def lathe(x,y,profile,mat,n=96,wave=None,drop=0):
    v=[];f=[]
    for j,(radius,z) in enumerate(profile):
        for i in range(n):
            a=i*tau/n
            r=radius*(1 if wave is None else wave(a))
            v.append(pos(x+r*cos(a),y+r*sin(a)+drop*(z-profile[0][1]),z))
            if j:
                k=j*n+i;l=j*n+(i+1)%n
                f.append((k-n,k,l,l-n))
    return mesh('Turned part',v,f,mat,True)
def cap(x,y,r,z,h,mat,n=96):
    return lathe(x,y,[(.01,z),(r-.6,z),(r,z+.6),(r,z+h-.8),(r-.7,z+h),(.01,z+h)],mat,n)
def ring(x,y,r,z,t,mat,n=96):
    lathe(x,y,[(r+t*cos(i*pi/9),z+t*sin(i*pi/9)) for i in range(19)],mat,n)
def screw(x,y,z,r=8):
    cap(x,y,r+1,z,1.5,dark,44)
    lathe(x,y,[(r,z+.9),(r*.92,z+2.1),(r*.77,z+2.65),(.01,z+2.9)],random.choice([al,brass]),64)
    a=random.uniform(0,pi)
    def strip(off,w,h,m):
        points=[(x+t*cos(a)-(off+d)*sin(a),y+t*sin(a)+(off+d)*cos(a)) for t,d in ((-r*.92,-w),(r*.92,-w),(r*.92,w),(-r*.92,w))]
        extrude(points,z+2.5,h,m)
    strip(-1.2,.5,.5,al);strip(0,1,.6,dark)
# Cast ears, rolled edges, fasteners and captive washers.
for x in [175,1025]:
    for y in [43,757]:
        offset=12 if y<400 else -12
        rect(x,y+offset,82,87,-26,16,26,case,3)
        rect(x,y+offset,76,82,-11,9,25,paint,3)
        cap(x,y,22,-2,10,case)
        ring(x,y,18,10,3,al)
        screw(x,y,10,14)
rect(600,400,1132,670,-32,26,23,case,5)
rect(600,400,1125,665,-10,8,20,al,2)
rect(600,400,1120,660,-6,6,17,paint,2.6)
for x,y,w,h,mat in [(410,111,282,45,trim),(101,401,53,246,trim),(410,689,259,35,trim),(149,124,109,52,brass),(970,191,157,43,dark),(926,528,156,42,dark),(945,653,119,42,dark)]:
    rect(x,y,w+12,h+12,-1,3,8,case,1)
    rect(x,y,w+9,h+9,1,4,6,mat,1.7)
    rect(x,y,w+1,h+1,4,1.5,3,black,.5)
x,y=410,406
cap(x,y,270,0,3,dark,320)
lathe(x,y,[(270,2),(270,5),(269,6),(266,7),(250,7),(249,6),(245,7),(235,15),(230,17),(228,16),(227,14),(226,4)],rim,400)
ring(x,y,268.7,5.4,.56,al,400)
ring(x,y,248,6.6,.6,case,400)
ring(x,y,229,16.4,.7,al,400)
for i in range(8):
    a=(i+.5)*tau/8
    screw(x+258*cos(a),y+258*sin(a),7)
# Paint loss in discontinuous clusters at corners, machined edges and screws.
def chip(x,y,z,size,theta=0):
    pts=[]
    for i in range(8):
        t=i*tau/8
        a=cos(t)*size*random.uniform(.3,1.1)
        b=sin(t)*size*random.uniform(.11,.54)
        pts.append(pos(x+a*cos(theta)-b*sin(theta),y+a*sin(theta)+b*cos(theta),z))
    mesh('Wear',pts,[list(reversed(range(len(pts))))],random.choice([al,al,stain,case]))
for k in range(55):
    along=random.choice([True,False])
    start=random.uniform(0,1)
    side=random.choice([1,-1])
    for j in range(random.randint(3,18)):
        u=random.gauss(0,7)
        if along:chip(600+side*(556-abs(random.gauss(0,1.6))),99+600*start+u,.12,random.uniform(.5,4),pi/2)
        else:chip(74+1040*start+u,400+side*(326-abs(random.gauss(0,1.8))),.1,random.uniform(.5,4))
for k in range(220):
    a=random.uniform(0,tau);r=random.uniform(251,266)
    chip(410+r*cos(a),406+r*sin(a),7.12,random.uniform(.35,2.65),a+pi/2)
for x,y,r in [(754,210,46),(970,355,46),(1091,528,37),(1091,653,35),(750,605,74),(211,684,35),(609,684,35)]:
    for _ in range(6):
        t=random.uniform(0,tau)
        for j in range(13):
            a=random.gauss(t,.13)
            radius=r+random.gauss(0,4)
            chip(x+radius*cos(a),y+radius*sin(a),.12,random.uniform(.4,2.8),a+pi/2)
for k in range(130):
    px=random.uniform(60,1140);py=random.uniform(82,718)
    for j in range(random.randint(1,5)):
        chip(px+random.gauss(0,2),py+random.gauss(0,2),.1,random.uniform(.28,1.3),random.random()*pi)
for k in range(52):
    x=random.uniform(77,1115);y=random.uniform(98,706);t=random.random()*tau
    a=random.uniform(5,33)*cos(t);b=random.uniform(5,33)*sin(t)
    mesh('Scratch',[pos(x,y,.1),pos(x+.42,y+.4,.1),pos(x+a,y+b,.1)],[(0,1,2)],random.choice([al,case]))
font=bpy.data.fonts.load('/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf')
def label(x,y,text,h,mat=ink,z=.13,rotation=0):
    data=bpy.data.curves.new('Enamel lettering','FONT')
    data.body=text;data.align_x='CENTER';data.align_y='CENTER'
    data.font=font;data.size=h*.0146;data.space_character=1.06
    obj=bpy.data.objects.new(text,data);scene.collection.objects.link(obj)
    obj.location=pos(x,y,z)
    obj.rotation_euler.z=rotation+random.uniform(-.014,.014)
    obj.scale.x=.84
    data.materials.append(mat)
for x,y,text,h in [(251,113,'Д',24),(101,254,'Ш',25),(970,147,'ПЕРИОД',19),(1077,195,'МИН.',14),(926,484,'ВИТКИ',18),(945,609,'УГОЛ ПОСАДКИ',17),(138,663,'ТЕНЬ',16),(137,701,'СВЕТ',16),(697,706,'УСТАНОВ. С.Т.',15),(676,150,'МП',20),(754,108,'З',20),(843,151,'ОТКЛ.',18)]:
    label(x,y,text,h)
for a in [-48,0,48]:
    r=math.radians(a)
    cap(754+78*sin(r),210-78*cos(r),3.1,.1,.4,ink,24)
# Bakelite bosses. White knob rings catch glancing light.
for x,y in [(754,210),(970,355)]:
    cap(x,y,42,0,6,black)
    ring(x,y,39,6,2,flat)
    cap(x,y,33,5,12,black)
def grip(x,y,z=0,r=23):
    cap(x,y,r+9,z,6,black)
    ring(x,y,r+6,z+6,2,flat)
    lathe(x,y,[(r+2,z+5),(r,z+13),(r,z+45),(r-1,z+49),(r-3,z+50),(.01,z+50)],flat,216,lambda a:1+.036*cos(54*a),.28)
    ring(x,y+12.32,r-3,z+49,1.7,bone)
    cap(x,y+12.6,r-5,z+48,2.2,black)
for x,y in [(1091,528),(1091,653),(211,684),(609,684)]:grip(x,y)
x,y=750,605
cap(x,y,60,0,6,black)
lathe(x,y,[(55,6),(65,9),(68,13),(68,27),(64,31),(62,32),(60,32),(57,31),(.01,31)],black,288,lambda a:1+.049*cos(8*a))
grip(x,y,31,21)
def light(x,y,z,energy,size,color):
    bpy.ops.object.light_add(type='AREA',location=pos(x,y,z))
    l=bpy.context.object
    l.data.energy=energy;l.data.shape='DISK';l.data.size=size/100;l.data.color=color
    l.rotation_euler=(Vector((0,0,0))-l.location).to_track_quat('-Z','Y').to_euler()
light(-420,-485,840,2320,410,(1,.944,.854))
light(1320,300,750,340,610,(.83,.91,1))
light(460,1450,540,240,880,(1,.91,.81))
bpy.ops.object.camera_add(location=(0,0,23))
scene.camera=bpy.context.object
scene.camera.data.type='ORTHO'
scene.camera.data.ortho_scale=12
if os.getenv('SWITCHES'):
    for ob in list(scene.objects):
        if ob.type not in ('CAMERA','LIGHT'):
            bpy.data.objects.remove(ob,do_unlink=True)
    # Six indexed positions, fixed studio lighting. Each cell spans 180 units.
    scene.render.resolution_x=1080
    scene.render.resolution_y=720
    scene.camera.data.ortho_scale=5.4
    for row in [0,1]:
        for i,theta in enumerate([-48,0,48] if not row else [-29,0,29]):
            x=420+180*i;y=310+180*row
            a=math.radians(theta)
            def place(p,q):
                return (x+p*cos(a)-q*sin(a),y+p*sin(a)+q*cos(a))
            def lever(points,z,h,mat,b):
                extrude([place(p,q) for p,q in points],z,h,mat,b)
            lever([(-5,-68),(5,-68),(16,-24),(21,-10),(18,17),(14,49),(9,56),(-9,56),(-14,49),(-18,17),(-21,-10),(-16,-24)],0,22,black,4.6)
            lever([(-2,-64),(2,-64),(2,-21),(-2,-21)],22,.4,bone,.12)
            if row:
                grip(x,y,20,23)
            else:
                cap(x,y,14,22,6,flat)
                screw(x,y,28,8)
scene.render.filepath=os.getenv('TARGET','/tmp/ink-body.png')
scene.render.image_settings.file_format='PNG'
bpy.ops.render.render(write_still=True)
