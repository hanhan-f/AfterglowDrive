"""Afterglow Drive | F series. Run in an isolated factory-startup Blender process."""
import bpy
import bmesh
import json
import math
import sys
from pathlib import Path
from math import pi, cos, sin, radians
from mathutils import Vector, Matrix

DEST = Path(__file__).resolve().parents[1] / 'src/art/vehicles'
DEST.mkdir(parents=True, exist_ok=True)
ARGS = sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
PALETTE = {
    'Tire':'191b26', 'Sole':'242734', 'Carbon':'282e3c', 'Dark':'111823',
    'Steel':'50586a', 'Silver':'bac6cf', 'Glass':'193244', 'White':'fff2d6',
    'Orange':'ff6513', 'Sea':'009caa', 'Gold':'ffb20d', 'Lime':'d6fb10',
    'Panel':'a5b2bc', 'Teal':'056274', 'Red':'f42c21',
    'Headlamp':'fff2c7','TailLamp':'ff3544','FrontFog':'ffd17c','RearFog':'f82a18',
    'Signal':'ff9611','Beacon_L':'0058ff','Beacon_R':'008eff','Boost':'00bfff',
}
LIGHTS = {'Headlamp':2.8,'TailLamp':1.7,'FrontFog':1.2,'RearFog':.62,'Signal':.6,
          'Beacon_L':3.4,'Beacon_R':3.1,'Boost':2.0}
MODELS = {
    'ambulance':('AM','fff1d8',.46), 'nitro':('GT','ef1823',.352),
    'truck':('HX','086978',.5), 'stunt':('RX','7917df',.385),
}
SIDES = [(-1,'L'),(1,'R')]

def rgb(h):
    def linear(c):
        c=c/255
        return c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4
    return tuple(linear(int(h[i:i+2],16)) for i in (0,2,4))+(1,)

def mat(key):
    if key not in materials:
        m=bpy.data.materials.new(prefix+'_'+key)
        if bpy.app.version<(5,0,0):m.use_nodes=True
        c=rgb(PALETTE[key])
        m.diffuse_color=c
        sh=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
        sh.inputs['Base Color'].default_value=c
        sh.inputs['Roughness'].default_value={'Glass':.19,'Tire':.84,'BodyPaint':.32,'Silver':.31}.get(key,.46)
        sh.inputs['Metallic'].default_value={'Steel':.6,'Silver':.65,'Glass':.38,'BodyPaint':.14}.get(key,0)
        if key in LIGHTS:
            sh.inputs['Emission Color'].default_value=c
            sh.inputs['Emission Strength'].default_value=LIGHTS[key]
        materials[key]=m
    return materials[key]

def empty(name,pos=(0,0,0),parent=None):
    ob=bpy.data.objects.new(prefix+'_'+name,None)
    group.objects.link(ob)
    ob.location=pos
    ob.parent=parent
    ob.empty_display_size=.075
    return ob

def socket(name,pos):
    empty('Socket_'+name,pos,root)
    sockets.append(prefix+'_Socket_'+name)

# Keep components editable as separate islands in logical part meshes.
def part(name,origin=(0,0,0)):
    global active
    active=name
    sections.setdefault(name, (origin,[],[],[]))

def solid(color,vertices,faces):
    origin,v,f,m=sections[active]
    k=len(v)
    v.extend(tuple(Vector(p)-Vector(origin)) for p in vertices)
    f.extend([k+i for i in face] for face in faces)
    m.extend([color]*len(faces))

def loft(color,rings):
    n=len(rings[0])
    faces=[list(reversed(range(n))),list(range(n*(len(rings)-1),n*len(rings)))]
    for j in range(len(rings)-1):
        for i in range(n):
            a,b=j*n+i,j*n+(i+1)%n
            faces.append([a,b,b+n,a+n])
    solid(color,[p for ring in rings for p in ring],faces)

def box(color,pos,size,b=0,tilt=0,turn=0):
    x,y,z=[s/2 for s in size]
    b=min(b,min(x,y,z)*.8)
    rot=Matrix.Rotation(tilt,3,'X') @ Matrix.Rotation(turn,3,'Z')
    def ring(a,h,d):
        corners=[(-x+d+a,-y+d),(x-d-a,-y+d),(x-d,-y+d+a),(x-d,y-d-a),
                 (x-d-a,y-d),(-x+d+a,y-d),(-x+d,y-d-a),(-x+d,-y+d+a)]
        if not a: corners=[(-x,-y),(x,-y),(x,y),(-x,y)]
        return [Vector(pos)+rot@Vector((i,j,h)) for i,j in corners]
    if b:
        loft(color,[ring(.34*b,-z,b*.8),ring(b,-z+b,0),ring(b,z-b,0),ring(.34*b,z,b*.8)])
    else:
        loft(color,[ring(0,-z,0),ring(0,z,0)])

def side(color,x,depth,points):
    loft(color,[[(i,y,z) for y,z in points] for i in [x-depth/2,x+depth/2]])

def face(color,y,depth,points):
    loft(color,[[(x,i,z) for x,z in points] for i in [y-depth/2,y+depth/2]])

def hull(color,stations):
    # longitudinal stations: y, half width, bottom, upper edge, bevel, top inset
    rings=[]
    for y,w,z,h,b,d in stations:
        rings.append([(x,y,t) for x,t in [(-w+b,z),(w-b,z),(w,z+b),(w,h-b),
                       (w-d,h),(-w+d,h),(-w,h-b),(-w,z+b)]])
    loft(color,rings)

def rod(color,a,b,r,n=8,r2=None):
    start,end=Vector(a),Vector(b)
    axis=(end-start).normalized()
    u=axis.orthogonal().normalized()
    v=axis.cross(u)
    loft(color,[[p+radius*(u*cos(i*2*pi/n)+v*sin(i*2*pi/n)) for i in range(n)]
                for p,radius in [(start,r),(end,r if r2 is None else r2)]])

def ring_mesh(color,c,axis,profile,n=16):
    # Closed annular section. Profile holds (axial position, radius).
    def point(k,r,a):
        p=(k,r*cos(a),r*sin(a)) if axis=='X' else (r*cos(a),k,r*sin(a))
        return Vector(c)+Vector(p)
    v=[point(k,r,i*2*pi/n) for k,r in profile for i in range(n)]
    f=[]
    for j in range(len(profile)):
        p=j*n
        q=((j+1)%len(profile))*n
        for i in range(n):
            t=(i+1)%n
            f.append([p+i,p+t,q+t,q+i])
    solid(color,v,f)

def wheelset(positions,x,width,style):
    for axle,y in positions:
        for s,lr in SIDES:
            name='Wheel_'+axle+'_'+lr
            c=(s*x,y,radius)
            part(name,c)
            wheels.append(prefix+'_'+name)
            r=radius
            d=width*.5
            def rim(color,profile):
                ring_mesh(color,c,'X',[(s*a,r*b) for a,b in profile])
            rim('Tire',[(-d,.58),(-d,.84),(-.78*d,1),(.78*d,1),(d,.87),(d,.58)])
            rim('Sole',[(d,.65),(d,.81),(d+.009,.77),(d+.009,.675)])
            trim='White' if style=='rally' else 'Silver'
            rim(trim,[(d-.05,.535),(d-.024,.63),(d+.013,.63),(d+.013,.555)])
            def disk(color,t1,t2,rad,n=12):
                rod(color,(s*(x+t1),y,r),(s*(x+t2),y,r),rad*r,n)
            disk('Dark',-d,d-.043,.588,16)
            disk('Steel',d-.041,d-.035,.455)
            count={'race':5,'rally':6,'heavy':8}[style]
            for i in range(count):
                a=i*2*pi/count
                path=[(.15,-.088),(.56,-.115),(.585,.058),(.16,.083)]
                if style=='race':path=[(.13,-.11),(.54,-.2),(.58,.005),(.21,.11)]
                side(trim if style!='race' else 'Steel',s*(x+d-.007),.038,
                     [(y+r*(t*cos(a)-h*sin(a)),r+r*(h*cos(a)+t*sin(a))) for t,h in path])
            disk(trim,d-.04,d+.02,.244,8)
            disk('Dark',d+.018,d+.038,.157,8)
            if style=='race':disk('Red',d+.038,d+.04,.083,8)

def arch(y,r,edge,x,depth,low,color,clearance=.036):
    # Model an open, faceted wheel well rather than sinking a tire into a slab.
    def outline(a):
        return [(y-a,low)]+[(y+a*cos(pi*i/8),r+a*sin(pi*i/8)) for i in range(8,-1,-1)]+[(y+a,low)]
    path=outline(r+edge)+list(reversed(outline(r+clearance)))
    for s,lr in SIDES:
        side(color,x*s,depth,path)

def skirt(ys,back,front,h,low,w,edge=.07,trim='BodyPaint',lip=.042,clearance=.036):
    part('Wheelhouses')
    low=min(low,radius-.026)
    points=[(back,h),(back,low)]
    hole=radius+clearance+.004
    for y in sorted(ys):
        points.append((y-hole,low))
        points.extend((y+hole*cos(pi*i/8),radius+hole*sin(pi*i/8)) for i in range(8,-1,-1))
        points.append((y+hole,low))
        arch(y,radius,edge,w,lip,low-.012,trim,clearance)
    points.extend([(front,low),(front,h)])
    side('BodyPaint',0,w*2,points)

def mirrors(x,y,z,color):
    part('Mirrors')
    for s,lr in SIDES:
        rod('Carbon',(s*(x-.09),y,z-.1),(s*(x+.113),y,z),.028,6)
        box(color,(s*(x+.112),y,z+.027),(.21,.132,.122),.03)
        box('Glass',(s*(x+.118),y-.069,z+.027),(.153,.012,.077))

def lamps(x,y,z,width,height):
    part('Optics')
    for s,lr in SIDES:
        box('Dark',(s*x,y,z),(width+.086,.062,height+.075),.022)
        box('Headlamp',(s*x,y+.035,z),(width,.025,height),.009)
        socket('Headlamp_'+lr,(s*x,y+.064,z))

def materialize():
    for name,(origin,verts,faces,colors) in sections.items():
        if not verts:continue
        mesh=bpy.data.meshes.new(prefix+'_'+name)
        mesh.from_pydata(verts,[],faces)
        keys=list(dict.fromkeys(colors))
        for key in keys:mesh.materials.append(mat(key))
        for p,color in zip(mesh.polygons,colors):p.material_index=keys.index(color)
        assert not mesh.validate(verbose=True), name
        bm=bmesh.new()
        bm.from_mesh(mesh)
        bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
        assert all(e.is_manifold for e in bm.edges), name
        assert all(f.calc_area()>1e-9 for f in bm.faces),name
        bm.to_mesh(mesh)
        bm.free()
        mesh.update()
        ob=bpy.data.objects.new(mesh.name,mesh)
        group.objects.link(ob)
        ob.location=origin
        ob.parent=root

def medical_star(s,y,z,r):
    for j in range(3):
        a=j*pi/3
        side('Sea',s*(1.086+j*.003),.004,
             [(y+t*cos(a)-h*sin(a),z+t*sin(a)+h*cos(a))
              for t,h in ((-r,-.26*r),(r,-.26*r),(r,.26*r),(-r,.26*r))])

def beacon(x,y,z,w,l,lr):
    part('Beacon_'+lr)
    box('Carbon',(x,y,z),(w+.04,l+.035,.067),.016)
    box('Beacon_'+lr,(x,y,z+.081),(w,l,.13),.025)

def utility(ems):
    end=2.87 if ems else 3.58
    cab=end-2.02
    axle=end-.985
    w=1.036 if ems else 1.092
    back=-end+.085
    top=2.60 if ems else 3.08
    roof=2.208 if ems else 2.40
    cargo=cab-.083
    length=cargo-back
    mid=(back+cargo)/2
    hw=1.082 if ems else 1.122
    belt=1.253 if ems else 1.335
    nose=end-.052
    rear=[('Rear',-1.789)] if ems else [('Middle',-1.51),('Rear',-2.648)]
    part('Chassis')
    box('Carbon',(0,0,.535),(1.39,end*2-.36,.325),.065)
    for _,y in rear+[('Front',axle)]:
        rod('Steel',(-.92,y,radius),(.92,y,radius),.113)
    skirt([axle],cab,nose,belt-.169,.48,w,.114,'Steel' if ems else 'Carbon',.096)
    part('Cab')
    box('BodyPaint',(0,(cab+nose)/2,belt-.071),(2*w,nose-cab,.249),.044)
    box('BodyPaint',(0,cab+.089,(belt+roof)/2),(w*1.88,.16,roof-belt),.039)
    # A raked full-width screen with individual side windows, corner pillars and sun visor.
    loft('Glass',[
        [(-w+.044,cab+.09,belt),(w-.044,cab+.09,belt),(w-.044,nose-.06,belt),
         (w-.106,nose,belt),(-w+.106,nose,belt),(-w+.044,nose-.06,belt)],
        [(-w+.092,cab+.09,roof-.05),(w-.092,cab+.09,roof-.05),(w-.092,nose-.26,roof-.05),
         (w-.15,nose-.19,roof-.05),(-w+.15,nose-.19,roof-.05),(-w+.092,nose-.26,roof-.05)]])
    box('BodyPaint',(0,cab+.954,roof),(w*2,1.91,.145),.046)
    box('BodyPaint',(0,cab+.049,roof-.468),(w*1.94,.165,.913),.042)
    for s,lr in SIDES:
        side('BodyPaint',s*(w-.071),.122,[(nose-.153,belt),(nose-.011,belt),
             (nose-.186,roof),(nose-.318,roof)])
        box('BodyPaint',(s*(w-.071),cab+.293,(belt+roof)/2),(.113,.287,roof-belt))
        box('Carbon',(s*(w-.041),cab+.58,(belt+roof)/2),(.045,.047,roof-belt))
        part('CabTrim')
        box('Dark',(s*(w+.006),cab+.507,belt-.117),(.025,.206,.05))
        box('Carbon',(s*(w+.008),cab+.315,belt-.223),(.016,.013,.415))
        box('Steel',(s*(w-.022),cab+.235,.456),(.235,.443,.091),.018)
        box('Signal',(s*(w+.012),nose-.187,1.057),(.034,.161,.066))
        for z in [belt+.176,roof-.24]:
            rod('Carbon',(s*(w-.087),nose-.422,z),(s*(w+.178),nose-.43,z),.024,6)
        box('Carbon',(s*(w+.152),nose-.433,(belt+roof)/2),(.144,.188,.434),.045)
        box('Glass',(s*(w+.152),nose-.529,(belt+roof)/2),(.119,.017,.368))
    part('Bumper')
    box('Carbon',(0,end-.034,.515),(2*w+.134,.244,.282),.047)
    for s,lr in SIDES:
        box('Steel' if ems else 'Gold',(s*(w-.089),end-.015,.52),(.317,.274,.305),.049)
        box('FrontFog',(s*(w-.105),end+.129,.526),(.178,.021,.084))
    box('Dark',(0,nose+.004,.875),(1.132,.069,.414),.02)
    for z in [.762,.887,1.012]:
        box('Steel',(0,nose+.041,z),(1.021,.028,.036))
    lamps(w-.221,nose+.01,.892,.354,.182 if ems else .216)
    if not ems:
        for s,lr in SIDES:box('Dark',(s*(w-.221),nose+.065,.891),(.025,.035,.236))
        for x in [-.75,0,.75]:
            box('Dark',(x,nose-.273,roof+.09),(.24,.144,.088))
            box('Signal',(x,nose-.254,roof+.11),(.187,.153,.08),.017)
    part('CargoBox')
    color='BodyPaint' if ems else 'Panel'
    deck=1.03 if ems else 1.139
    box(color,(0,mid,(deck+top)*.5),(2*hw,length,top-deck),.066)
    box('Steel',(0,mid,deck-.034),(hw*2-.026,length,.086),.027)
    if ems:
        skirt([rear[0][1]],back+.012,cargo-.02,deck-.034,.529,hw-.016,.096,'Steel',.085)
        part('RescueLivery')
        box('Orange',(0,nose+.009,1.184),(2*w,.028,.154))
        for s,lr in SIDES:
            box('Orange',(s*w,(cab+nose)/2,1.184),(.019,nose-cab,.154))
            box('Orange',(s*hw,mid,1.184),(.016,length-.04,.154))
            medical_star(s,mid-.424,1.94,.41)
            for yy in [cargo-.938,cargo-.196]:
                box('Steel',(s*(hw+.01),yy,1.811),(.013,.013,1.432))
            for zz in [1.095,2.526]:
                box('Steel',(s*(hw+.01),cargo-.567,zz),(.013,.75,.013))
            box('Dark',(s*(hw+.024),cargo-.821,1.433),(.036,.097,.179),.009)
            for yy in [back+.264,cargo-.264]:beacon(s*.854,yy,top+.025,.254,.311,lr)
            beacon(s*.474,axle+.32,roof+.091,.468,.26,lr)
            socket('Beacon_'+lr,(s*.854,back+.264,top+.168))
        part('Lightbar')
        box('Carbon',(0,axle+.32,roof+.118),(1.42,.245,.107),.025)
        box('Silver',(0,axle+.32,roof+.177),(.507,.246,.114),.027)
    else:
        part('FreightLivery')
        for s,lr in SIDES:
            for i in range(11):
                yy=back+.119+i*(length-.238)/10
                box('Silver',(s*hw,yy,(top+deck)/2),(.052,.049,top-deck-.042))
            for zz in [deck+.032,top-.032]:
                box('Silver',(s*hw,mid,zz),(.057,length,.063))
            for j,col in enumerate(['Gold','BodyPaint']):
                a=back+.075+j*.478
                side(col,s*(hw+.032),.009,[(a,top-.072),(a+.45,top-.072),
                    (a+1.81,deck+.072),(a+1.36,deck+.072)])
            box('Steel',(s*.899,.435,.698),(.426,1.921,.581),.074)
            for yy in [-.235,1.109]:box('Carbon',(s*.916,yy,.701),(.433,.081,.593))
            box('Carbon',(s*.964,-3.221,.494),(.415,.068,.719))
            if s==1:
                for _,yy in rear:arch(yy,radius,.065,1.101,.167,.427,'Carbon')
            for yy in [back+.153,cargo-.153,mid]:
                box('Signal',(s*(hw+.021),yy,deck-.034),(.045,.105,.05))
    part('RearDoors')
    # Split doors and handles remain readable in the chase camera.
    base=.684 if ems else deck+.015
    box('Dark',(0,back-.018,(base+top-.105)/2),(1.786,.05,top-.105-base))
    for s,lr in SIDES:
        box(color,(s*.441,back-.053,(base+top-.122)/2),(.858,.035,top-.169-base),.013)
        if ems:
            box('Glass',(s*.44,back-.088,1.944),(.67,.067,.571),.024)
            box('Orange',(s*.443,back-.082,1.184),(.858,.022,.152))
            box('Dark',(s*.11,back-.101,1.43),(.057,.055,.212))
        else:
            box('Steel',(s*.296,back-.088,2.042),(.056,.064,1.728))
            box('Gold',(s*.414,back-.114,1.268),(.371,.037,.138))
            for j in range(5):
                box('Silver',(s*.646,back-.075,1.5+j*.28),(.379,.025,.026))
        for z in [base+.278,top-.366]:
            box('Steel',(s*.848,back-.09,z),(.159,.055,.082))
        z=.958 if ems else .801
        box('Carbon',(s*.963,back-.022,z),(.189,.144,.534),.027)
        for col,dz in [('Signal',.15),('TailLamp',0),('RearFog',-.151)]:
            box(col,(s*.963,back-.098,z+dz),(.133,.044,.119),.01)
        box('TailLamp',(s*.921,back-.052,top-.124),(.181,.043,.056))
    box('Carbon',(0,back-.028,.466),(2.196,.201,.204),.036)
    box('Steel',(0,back-.14,.47),(.525,.031,.119))
    for s,lr in SIDES:box('Gold',(s*.876,back-.129,.47),(.262,.017,.072))
    wheelset([('Front',axle)]+rear,w-.092,.315 if ems else .343,'heavy')

def cockpit(base,front,rear,roof_front,roof_rear,top,w,tw):
    part('Greenhouse')
    # Black surround, tapered glazing and matching roof rails.
    def loop(f,b,v,h,k):
        return [(-v+k,b,h),(v-k,b,h),(v,b+k,h),(v,f-k,h),(v-k,f,h),
                (-v+k,f,h),(-v,f-k,h),(-v,b+k,h)]
    loft('Glass',[loop(front,rear,w,base,.097),loop(roof_front,roof_rear,tw,top,.051)])
    loft('BodyPaint',[loop(roof_front+.041,roof_rear-.031,tw+.033,top-.028,.06),
                      loop(roof_front-.016,roof_rear+.033,tw-.028,top+.036,.045)])
    def edge(y,z,t):
        return w+(tw-w)*(z-base)/(top-base)+t
    def pillar(s,profile,color):
        loft(color,[[(s*edge(y,z,t),y,z) for y,z in profile] for t in [-.086,.016]])
    for s,lr in SIDES:
        pillar(s,[(front-.229,base),(front-.046,base),(roof_front+.005,top),(roof_front-.081,top)],'BodyPaint')
        pillar(s,[(rear+.031,base),(rear+.388,base),(roof_rear+.121,top),(roof_rear-.019,top)],'BodyPaint')
        pillar(s,[(-.49,base),(-.431,base),(-.396,top-.034),(-.459,top-.034)],'Carbon')
        pillar(s,[(rear+.073,base),(front-.067,base),(front-.143,base+.036),(rear+.128,base+.036)],'Carbon')

def nitro():
    front=1.362
    rear=-1.344
    skirt([rear,front],-2.128,1.793,.769,.196,.966,.069,'BodyPaint',.048)
    part('Wedge')
    hull('BodyPaint',[(1.778,.966,.217,.764,.025,.035),(2.10,.954,.264,.592,.024,.037),
                      (2.221,.917,.362,.528,.024,.035)])
    hull('BodyPaint',[(-2.208,1.008,.733,.952,.041,.095),(-1.497,1.027,.753,.954,.044,.105),
                      (-.725,.978,.741,.897,.056,.083),(.891,.957,.733,.877,.061,.107),
                      (1.427,1.003,.723,.838,.047,.067),(1.829,.981,.58,.794,.047,.064),
                      (2.226,.92,.417,.568,.044,.07)])
    # The nose tapers below the arch line at the last station.
    part('Splitters')
    box('Carbon',(0,0,.175),(1.831,3.482,.072),.025)
    box('Dark',(0,2.063,.172),(1.984,.391,.092),.031)
    box('Carbon',(0,2.071,.296),(1.879,.292,.194),.036)
    box('Dark',(0,2.218,.334),(1.04,.045,.182))
    for i in range(-3,4):box('Steel',(i*.124,2.239,.335),(.023,.037,.139))
    for s,lr in SIDES:
        part('SideScoops')
        box('Carbon',(s*.961,0,.201),(.118,1.935,.091),.028)
        side('Carbon',s*.968,.021,[(-.967,.31),(-.562,.365),(-.364,.639),(-.85,.612)])
        for i in range(2):
            box('Steel',(s*.989,-.736+i*.051,.419+i*.094),(.04,.334,.026),0,.12)
        box('Dark',(s*.975,-.359,.737),(.018,.191,.039))
        for yy in [-.325,.766]:
            box('Carbon',(s*.968,yy,.482),(.009,.012,.473))
        for a,b in [(-2.128,-1.764),(-.947,.951)]:
            box('White',(s*.968,(a+b)/2,.658),(.012,b-a,.051))
        part('Nose')
        box('FrontFog',(s*.713,2.222,.313),(.286,.034,.055))
        box('Signal',(s*.957,2.045,.477),(.031,.147,.052))
        box('Dark',(s*.633,1.974,.714),(.474,.223,.033),.009,-.517)
        box('Headlamp',(s*.633,1.988,.737),(.412,.139,.024),.006,-.517)
        socket('Headlamp_'+lr,(s*.633,2.104,.702))
    cockpit(.868,1.101,-1.175,.15,-.748,1.255,.852,.672)
    part('Louvers')
    side('Dark',0,1.345,[(-1.876,.941),(-.861,.918),(-.861,1.222)])
    for i in range(7):
        y=-.853-.152*i
        box('Dark',(0,y,1.223-.047*i),(1.352,.158,.047),.014,.218)
    for s,lr in SIDES:
        side('BodyPaint',s*.715,.161,[(-1.963,.904),(-.837,.919),(-.737,1.275),(-.847,1.251)])
    part('Tail')
    box('BodyPaint',(0,-2.137,.951),(2.077,.172,.109),.025)
    box('Dark',(0,-2.155,.649),(1.927,.141,.391),.048)
    box('TailLamp',(0,-2.233,.707),(1.747,.043,.106),.016)
    box('BodyPaint',(0,-2.142,.478),(1.964,.173,.103),.024)
    box('Carbon',(0,-2.116,.296),(1.845,.172,.267),.039)
    for i in [-.77,-.596,.596,.77]:box('Dark',(i,-2.14,.216),(.045,.281,.163))
    for s,lr in SIDES:
        x=s*.16
        box('RearFog',(s*.734,-2.211,.361),(.196,.025,.037))
        ring_mesh('Silver',(x,-2.202,.318),'Y',[(-.131,.114),(-.114,.133),(.082,.119),(.082,.086),(-.131,.091)],8)
        rod('Dark',(x,-2.218,.318),(x,-2.3,.318),.098,8)
        rod('Boost',(x,-2.301,.318),(x,-2.307,.318),.071,8)
        socket('Boost_'+lr,(x,-2.34,.318))
    mirrors(.877,.643,.915,'BodyPaint')
    wheelset([('Front',front),('Rear',rear)],.869,.298,'race')

def stunt():
    front=1.219
    rear=-1.174
    skirt([rear,front],-1.863,1.877,.906,.358,.9,.183,'Carbon',.215,.092)
    part('RallyShell')
    hull('BodyPaint',[(-1.927,.899,.808,1.171,.064,.082),(-1.497,.942,.868,1.194,.068,.084),
        (-.815,.93,.872,1.158,.079,.096),(.718,.915,.855,1.142,.076,.094),
        (1.379,.908,.846,1.055,.069,.072),(1.935,.841,.634,.963,.059,.106)])
    cockpit(1.114,.971,-1.77,.284,-1.301,1.694,.827,.704)
    part('RallyKit')
    box('Carbon',(0,0,.357),(1.613,3.424,.143),.043)
    box('Carbon',(0,-.482,1.751),(.676,.499,.106),.039)
    box('Dark',(0,-.237,1.751),(.511,.028,.074))
    for s,lr in SIDES:
        box('Lime',(s*.448,-.491,1.734),(.119,1.476,.014))
        box('Carbon',(s*.917,.02,.369),(.176,1.313,.118),.029)
        box('Lime',(s*.928,.02,.413),(.141,1.308,.042))
        box('Dark',(s*.945,-.386,1.019),(.029,.183,.05))
        side('Lime',s*.944,.012,[(-1.446,1.115),(-.976,1.115),(-.418,.934),(-.767,.891)])
        side('Lime',s*.914,.028,[(-.665,.897),(-.334,.902),(.546,.468),(.105,.468)])
        box('Carbon',(s*.907,-.606,.691),(.019,.014,.493))
        for yy in [rear,front]:
            rod('Steel',(0,yy,.385),(s*.82,yy,.385),.073)
            # Contrasting coil visible in each wheel well.
            rod('Steel',(s*.732,yy,.51),(s*.732,yy,.916),.061)
            for j in range(4):
                rod('Lime',(s*.732,yy,.611+j*.072),(s*.732,yy,.641+j*.072),.095)
    part('Wing')
    for s,lr in SIDES:
        side('Carbon',s*.612,.067,[(-1.645,1.168),(-1.483,1.179),(-1.748,1.756),(-1.893,1.756)])
        side('Lime',s*.981,.061,[(-2.028,1.719),(-2.023,1.857),(-1.673,1.811),(-1.632,1.751),(-1.697,1.68)])
    box('Lime',(0,-1.824,1.761),(1.984,.338,.085),.021,-.124)
    part('Tail')
    box('Carbon',(0,-1.915,.507),(1.854,.251,.254),.052)
    box('Steel',(0,-2.037,.482),(.92,.035,.106))
    box('Dark',(0,-1.939,.944),(1.743,.097,.292),.032)
    for s,lr in SIDES:
        box('TailLamp',(s*.679,-1.995,.95),(.303,.045,.181),.013)
        box('RearFog',(s*.741,-2.046,.534),(.129,.02,.058))
        rod('Steel',(s*.533,-1.856,.385),(s*.533,-2.076,.385),.071)
        rod('Dark',(s*.533,-2.074,.385),(s*.533,-2.081,.385),.052)
    part('Nose')
    box('Carbon',(0,1.921,.485),(1.821,.196,.221),.036)
    box('Dark',(0,1.938,.722),(.951,.059,.34),.021)
    box('Lime',(0,1.973,.824),(.84,.023,.051))
    lamps(.662,1.919,.796,.327,.14)
    for s,lr in SIDES:box('FrontFog',(s*.624,2.021,.491),(.217,.024,.092))
    mirrors(.83,.552,1.148,'Carbon')
    wheelset([('Front',front),('Rear',rear)],.876,.302,'rally')

def studio():
    global camera
    scene=bpy.context.scene
    stage=bpy.data.collections.new('Studio • excluded from GLB')
    scene.collection.children.link(stage)
    scene.world=bpy.data.worlds.new('Softbox')
    if bpy.app.version<(5,0,0):scene.world.use_nodes=True
    bg=next(n for n in scene.world.node_tree.nodes if n.type=='BACKGROUND')
    bg.inputs[0].default_value=(.55,.685,.92,1)
    bg.inputs[1].default_value=.61
    mesh=bpy.data.meshes.new('Floor')
    mesh.from_pydata([(-90,-90,-.002),(90,-90,-.002),(90,90,-.002),(-90,90,-.002)],[],[(0,1,2,3)])
    floor=bpy.data.objects.new('Floor',mesh)
    stage.objects.link(floor)
    mesh.materials.append(mat('Studio'))
    def light(tag,xyz,power,size,c):
        data=bpy.data.lights.new(tag,'AREA')
        data.energy=power
        data.size=size
        data.color=c
        obj=bpy.data.objects.new(tag,data)
        stage.objects.link(obj)
        obj.location=xyz
        obj.rotation_euler=(Vector((0,0,.7))-Vector(xyz)).to_track_quat('-Z','Y').to_euler()
    light('Apricot',(-4,3,7.8),1060,5,(1,.83,.65))
    light('Horizon',(3,-4,5),980,4.5,(.58,.81,1))
    light('Fill',(-4,-5,3.9),450,4,(.82,.93,1))
    light('Ribbon',(2,4,6),540,3,(1,.91,.79))
    camera=bpy.data.objects.new('Review',bpy.data.cameras.new('Review'))
    stage.objects.link(camera)
    scene.camera=camera
    camera.data.lens=60
    camera.data.clip_end=300
    scene.render.engine='CYCLES'
    scene.cycles.samples=10
    scene.cycles.max_bounces=3
    scene.cycles.use_denoising=True
    scene.render.resolution_percentage=100
    scene.render.resolution_x=1100
    scene.render.resolution_y=700
    scene.render.image_settings.file_format='PNG'
    scene.render.use_file_extension=True
    scene.view_settings.view_transform='Khronos PBR Neutral'
    scene.view_settings.exposure=-.56
    stage.hide_select=True
    stage.hide_viewport=True

def compose(name,direction):
    height={'ambulance':1.28,'truck':1.42,'nitro':.655,'stunt':.907}[name]
    target=Vector((0,0,height))
    dist={'ambulance':13,'truck':15.95,'nitro':10,'stunt':9.6}[name]
    camera.location=target+Vector((-.9,direction*.804,.386 if name!='nitro' else .321)).normalized()*dist
    camera.rotation_euler=(target-camera.location).to_track_quat('-Z','Y').to_euler()
    for screen in bpy.data.screens:
        for area in screen.areas:
            if area.type=='VIEW_3D':
                space=area.spaces.active
                space.overlay.show_extras=False
                space.shading.color_type='MATERIAL'
                space.shading.show_cavity=True
                space.region_3d.view_rotation=camera.rotation_euler.to_quaternion()
                space.region_3d.view_location=target
                space.region_3d.view_distance=dist*.56
    bpy.context.view_layer.update()

def wheel_colors():
    # Retain independent wheel pivots, bake spoke and tire colors only in the GLB.
    PALETTE['WheelFinish']='ffffff'
    finish=mat('WheelFinish')
    bsdf=next(n for n in finish.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
    bsdf.inputs['Roughness'].default_value=.63
    for name in wheels:
        mesh=bpy.data.objects[name].data
        attr=mesh.color_attributes.new(name='Color',type='BYTE_COLOR',domain='CORNER')
        for face in mesh.polygons:
            c=mesh.materials[face.material_index].diffuse_color
            for i in face.loop_indices:attr.data[i].color=c
        mesh.materials.clear()
        mesh.materials.append(finish)
        for face in mesh.polygons:face.material_index=0

def create(name):
    global root,group,materials,prefix,radius,sections,wheels,sockets
    # Only run from --background in a separate Blender process.
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.preferences.filepaths.save_version=0
    scene=bpy.context.scene
    scene.name='Afterglow | '+name
    scene.unit_settings.system='METRIC'
    prefix,PALETTE['BodyPaint'],radius=MODELS[name]
    PALETTE['Studio']='435467'
    materials,sections,wheels,sockets={},{},[],[]
    group=bpy.data.collections.new(name.title())
    scene.collection.children.link(group)
    root=empty('Root')
    if name in ['truck','ambulance']:utility(name=='ambulance')
    elif name=='nitro': nitro()
    else:stunt()
    materialize()
    bpy.context.view_layer.update()
    verts=[ob.matrix_world@v.co for ob in group.objects if ob.type=='MESH' for v in ob.data.vertices]
    dims=[round(max(v[i] for v in verts)-min(v[i] for v in verts),4) for i in (1,0,2)]
    assert abs(min(v.z for v in verts))<.0001
    count=sum(len(ob.data.loop_triangles) for ob in group.objects if ob.type=='MESH')
    info={'dimensions_LWH':dims,'triangles':count,'wheels':{'nodes':wheels,'radius':radius},'paint':prefix+'_BodyPaint',
          'headlights':[s for s in sockets if 'Headlamp' in s], 'sockets':sockets,
          'lenses':dict(zip(['frontLens','rearLens','frontFogLens','rearFogLens'],
                         [prefix+'_'+key for key in ['Headlamp','TailLamp','FrontFog','RearFog']])),
          'materials':[m.name for m in materials.values()]}
    print('VEHICLE',name,dims,count,flush=True)
    direction=1 if name in ['truck','ambulance'] else -1
    studio()
    compose(name,direction)
    base=DEST / name
    bpy.ops.wm.save_as_mainfile(filepath=str(base.with_suffix('.blend')),compress=True)
    if '--render' in ARGS:
        for d,tag in [(direction,'main'),(-direction,'reverse')]:
            compose(name,d)
            scene.render.filepath=str(DEST / (name+'-'+tag+'.png'))
            bpy.ops.render.render(write_still=True)
    # Join only static parts in the export copy to avoid a draw call per trim piece.
    wheel_colors()
    static=[ob for ob in group.objects if ob.type=='MESH' and ob.name not in wheels]
    for obj in static:obj.select_set(True)
    bpy.context.view_layer.objects.active=static[0]
    bpy.ops.object.join()
    bpy.context.object.name=prefix+'_Body'
    info['materials']=sorted({m.name for ob in group.objects if ob.type=='MESH' for m in ob.data.materials})
    for obj in group.objects:obj.select_set(True)
    bpy.ops.export_scene.gltf(filepath=str(base.with_suffix('.glb')),export_format='GLB',
        use_selection=True,export_yup=True,export_cameras=False,export_lights=False,export_animations=False,
        export_texcoords=False,export_normals=True,export_vertex_color='ACTIVE')
    base.with_suffix('.json').write_text(json.dumps(info,indent=2)+'\n',encoding='utf8')

def lineup():
    global materials,prefix
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.preferences.filepaths.save_version=0
    scene=bpy.context.scene
    scene.name='Afterglow | F Series'
    layout=[('ambulance',3.51,-2.84,48),('truck',-3.364,-3.1,-48),
            ('nitro',3.23,4.46,128),('stunt',-3.16,4.52,-128)]
    for name,x,y,yaw in layout:
        with bpy.data.libraries.load(str(DEST/(name+'.blend')),link=False) as (src,dst):
            dst.collections=[name.title()]
        coll=dst.collections[0]
        scene.collection.children.link(coll)
        obj=coll.objects[MODELS[name][0]+'_Root']
        obj.location.x=x
        obj.location.y=y
        obj.rotation_euler.z=radians(yaw)
    prefix='F'
    materials={}
    PALETTE['Studio']='39495d'
    studio()
    for ob in scene.objects:
        if ob.type=='LIGHT':
            ob.location*=1.8
            ob.data.energy*=3.6
            ob.data.size*=1.5
    camera.data.type='ORTHO'
    camera.data.ortho_scale=15.8
    target=Vector((0,-.14,1.035))
    camera.location=target+Vector((0,22,13.6))
    camera.rotation_euler=(target-camera.location).to_track_quat('-Z','Y').to_euler()
    for screen in bpy.data.screens:
        for area in screen.areas:
            if area.type=='VIEW_3D':
                space=area.spaces.active
                space.overlay.show_extras=False
                space.shading.color_type='MATERIAL'
                space.shading.show_cavity=True
                space.region_3d.view_rotation=camera.rotation_euler.to_quaternion()
                space.region_3d.view_location=target
                space.region_3d.view_distance=14
                space.region_3d.view_perspective='ORTHO'
    scene.render.resolution_x=1580
    scene.render.resolution_y=1090
    scene.render.filepath=str(DEST/'lineup.png')
    bpy.context.view_layer.update()
    bpy.ops.wm.save_as_mainfile(filepath=str(DEST/'lineup.blend'),compress=True)
    if '--render' in ARGS:bpy.ops.render.render(write_still=True)

if __name__=='__main__':
    if not bpy.app.background:
        raise RuntimeError('Run this script from a separate Blender background process')
    if '--lineup-only' not in ARGS:
        chosen=[name for name in MODELS if name in ARGS] or list(MODELS)
        for name in chosen:create(name)
    if '--lineup-only' in ARGS or len(chosen)==4:lineup()
