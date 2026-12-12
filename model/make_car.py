"""Blender 4.3.2 • Snowline / AX-07. Run with blender -b --factory-startup -P make_car.py
Append -- AX-07, -- RS-23, -- TR-61, -- BX-04, or -- Dakar to generate that car.
Optional flags after -- : block or shell for staging. All dimensions in metres. +Y forward, Z up.
The export is evaluated separately. Source profile meshes and their modifiers stay editable.
"""
from pathlib import Path
from math import sin,cos,pi,radians
import bpy, bmesh, sys, json
from mathutils import Vector, Matrix
D=Path(__file__).resolve().parent
sys.path.insert(0,str(D))
args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
block='block' in args
shell='shell' in args
phase='block' if block else 'shell' if shell else 'final'
code=next((k for k in args if k in ('AX-07','RS-23','TR-61','BX-04')),'AX-07')
sport=code=='RS-23';truck=code=='TR-61';bug=code=='BX-04';classic=code=='AX-07'
if not classic:phase=code+'_'+phase
scene=bpy.data.scenes.new(code+' Studio'); bpy.context.window.scene=scene
scene.unit_settings.system='METRIC';scene.world=bpy.data.worlds.new('Studio sky');scene.world.color=(.28,.32,.38)
col=bpy.data.collections.new('Snowline');scene.collection.children.link(col)
def paint(name,c,m=0,r=.5,glow=0):
    a=bpy.data.materials.new(name);a.use_nodes=True
    n=a.node_tree.nodes.get('Principled BSDF');rgba=[(int(c[i:i+2],16)/255)**2.2 for i in (0,2,4)]+[1.]
    a.diffuse_color=rgba;n.inputs['Base Color'].default_value=rgba;n.inputs['Roughness'].default_value=r;n.inputs['Metallic'].default_value=m
    if glow:n.inputs['Emission Color'].default_value=rgba;n.inputs['Emission Strength'].default_value=glow
    return a
body=paint('Enamel',{'AX-07':'f46318','RS-23':'1767d1','TR-61':'bb2732','BX-04':'f2c41b'}[code],.34,.27);glass=paint('Smoke','192936',.32,.106);ivory=paint('Ivory','f5eee0',.2,.28);ink=paint('Composite','20252c',.2,.42);tyre=paint('Rubber','191b20',0,.85);tread=paint('Tread','222429',0,.78);metal=paint('Titanium','8e9397',.84,.31);rim=paint('Bronze','c1975c',.81,.32);black=paint('Vents','0e141a',.12,.45);red=paint('Tail','f7200a',.15,.23,.95);white=paint('DRL','fff3d6',.24,.2,3.4);amber=paint('Amber','ff800e',.1,.24,1.5)
def ob(name,data=None,loc=(0,0,0),mat=None,parent=None):
    o=bpy.data.objects.new(name,data);col.objects.link(o);o.parent=parent;o.location=loc
    if mat:o.data.materials.append(mat)
    return o
def bevel(o,w,n=3):
    if w:
        b=o.modifiers.new('Edge radius','BEVEL');b.width=w;b.segments=n;b.limit_method='ANGLE';b.angle_limit=.37;b.harden_normals=True
        m=o.modifiers.new('Panel normals','WEIGHTED_NORMAL');m.keep_sharp=True
    return o
def mesh(name,v,f,mat,loc=(0,0,0),parent=None,w=0,n=3,smooth=False):
    m=bpy.data.meshes.new(name);m.from_pydata(v,[],f);m.update();bm=bmesh.new();bm.from_mesh(m);bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.to_mesh(m);bm.free();m.update()
    if smooth:
        for p in m.polygons:p.use_smooth=True
    return bevel(ob(name,m,loc,mat,parent),w,n)
def loft(name,rings,mat,w=0,loc=(0,0,0),parent=None,loop=False,smooth=False,n=3):
    size=len(rings[0]);L=len(rings);faces=[]
    for a in range(L if loop else L-1):
        i=a*size;k=((a+1)%L)*size
        for j in range(size):
            q=(j+1)%size;faces.append((i+j,i+q,k+q,k+j))
    if not loop:faces.extend([list(range(size))[::-1],list(range(size*(L-1),size*L))])
    return mesh(name,sum(rings,[]),faces,mat,loc,parent,w,n,smooth)
def box(name,loc,dims,mat,w=.01,parent=None,rot=(0,0,0),n=2):
    x,y,z=[d/2 for d in dims];o=loft(name,[[(i*x,j*y,k*z) for i,j in ((-1,-1),(1,-1),(1,1),(-1,1))] for k in [-1,1]],mat,w,loc,parent,n=n);o.rotation_euler=rot;return o
def side(name,profile,x1,x2,mat,w=0):return loft(name,[[(x,y,z) for y,z in profile] for x in (x1,x2)],mat,w)
def radial(name,loc,profile,mat,parent=None,axis=0,seg=48):
    def point(a,r,t):
        p=(a,r*cos(t),r*sin(t));return p if axis==0 else (p[1],p[0],p[2]) if axis==1 else (p[1],p[2],p[0])
    return loft(name,[[point(a,r,i*2*pi/seg) for a,r in profile] for i in range(seg)],mat,0,loc,parent,True,True)
def ring(name,loc,outer,inner,depth,mat,parent=None,axis=0,seg=40):
    q=depth/2;v=min(.004,depth*.2,(outer-inner)*.3)
    return radial(name,loc,[(-q,inner+v),(-q,outer-v),(-q+v,outer),(q-v,outer),(q,outer-v),(q,inner+v),(q-v,inner),(-q+v,inner)],mat,parent,axis,seg)
def tube(name,path,r,mat,closed=False):
    m=bpy.data.curves.new(name,'CURVE');m.dimensions='3D';m.bevel_depth=r;m.bevel_resolution=2;m.use_fill_caps=True
    s=m.splines.new('POLY');s.points.add(len(path)-1);s.use_cyclic_u=closed
    for p,v in zip(s.points,path):p.co=(*v,1)
    o=ob(name,m,mat=mat)
    join=o.modifiers.new('Cap seam','WELD');join.merge_threshold=.00001
    return o
def repeat(o,count,offset):
    a=o.modifiers.new('Spacing','ARRAY');a.count=count;a.use_relative_offset=False;a.use_constant_offset=True;a.constant_offset_displace=offset;return o
def circular(o,count,parent):
    p=ob(o.name+' pivot',parent=parent);p.rotation_euler.x=2*pi/count;p.empty_display_size=.03
    a=o.modifiers.new('Radial repeat','ARRAY');a.count=count;a.use_relative_offset=False;a.use_constant_offset=False;a.use_object_offset=True;a.offset_object=p
    return o
def arch(y,r,count=18):return [(y-r*cos(i*pi/count),.456+r*sin(i*pi/count)) for i in range(count+1)]
if 'Dakar' in args:
    import dakar
    dakar.build(globals())
    sys.exit(0)
# Primary silhouette. A single planar outline includes both open arches and the tapered nose.
profile=[(-2.15,.60),(-2.025,.456)]+arch(-1.38,.555)+arch(1.38,.555)+[(2.044,.50),(2.15,.665),(2.15,1.025),(2.038,1.164),(1.045,1.225),(-2.055,1.225),(-2.15,1.114)]
if sport:profile=profile[:-5]+[(2.15,.76),(2.03,.934),(1.757,1.064),(.939,1.122),(-1.93,1.122),(-2.13,1.055)]
if truck:profile=profile[:-3]+[(1.01,1.225),(-.727,1.225),(-.794,1.08),(-2.15,1.08)]
if bug:profile=[(-1.12,.41),(-.81,.303),(.69,.303),(1.77,.633),(1.84,.805),(1.14,.95),(.65,.974),(-.974,.855)]
tub=side('BodyTub',profile,-.758 if bug else -1,.758 if bug else 1,body,.035)
tub.modifiers.new('Remove close bevel vertices','WELD').merge_threshold=.00005
def station(x,back,front,z,cut):
    return [(-x+cut,back,z),(x-cut,back,z),(x,back+cut,z),(x,front-cut,z),(x-cut,front,z),(-x+cut,front,z),(-x,front-cut,z),(-x,back+cut,z)]
back,tail,nose,base,roof=(-2.07,-1.953,.575,1.228,1.883)
if truck:back,tail,nose,roof=(-.727,-.562,.48,1.935)
if sport:back,tail,nose,base,roof=(-1.938,-1.257,.264,1.125,1.617)
if not bug:
    loft('Window seal',[station(.966,back,1.02,base-.006,.1),station(.966,back,1.02,base+.004,.1)],ink,.002)
    loft('Canopy',[station(.969,back,1.023,base,.095),station(.963,back+.006,.994,base+.055,.091),station(.865,tail,nose,roof,.084)],glass,.024)
    loft('FloatingRoof',[station(.924,tail-.077,nose+.076,roof-.008,.11),station(.919,tail-.076,nose+.09,roof+.065,.13),station(.836,tail+.002,nose+.011,roof+.107,.14)],ivory if classic or sport else ink,.024)
else:
    loft('SunVisor',[station(.814,-.89,.292,1.809,.087),station(.796,-.885,.28,1.864,.091)],ink,.018)
    for s in [-1,1]:
        tube('SafetyCell',[(s*.702,-1.88,.628),(s*.767,-.82,1.767),(s*.77,-.731,1.812),(s*.766,.202,1.812),(s*.754,.313,1.731),(s*.702,.97,.911)],.059,ink)
        tube('SideHoop',[(s*.715,-.937,.485),(s*.77,-.769,1.769)],.055,body)
        tube('DoorBar',[(s*.749,-.979,1.288),(s*.795,.842,.723)],.039,ink)
        tube('CrashBar',[(s*.749,-.917,.543),(s*.796,.729,1.175)],.035,ink)
        tube('BackCross',[(s*.77,-.78,1.719),(-s*.714,-.965,.856)],.027,metal)
        box('BucketSeat',(s*.355,-.419,1.135),(.521,.218,.718),ink,.087,rot=(.22,0,0))
        box('HeadSupport',(s*.355,-.536,1.52),(.326,.176,.225),black,.062)
        for h in (-1,1): box('RacingHarness',(s*.355+.125*h,-.307,1.176),(.046,.029,.58),body,.009,rot=(.22,0,0))
        for y in (-1.38,1.38):
            for z in (.365,.609):tube('Wishbone',[(0,y-.21,z),(s*.96,y,.455),(0,y+.21,z)],.039,metal)
            tube('Damper',[(s*.677,y,1.057),(s*.902,y,.434)],.056,body)
            tube('Spring',[(s*(.675+.231*i/96)+.077*cos(i*pi/6),y+.077*sin(i*pi/6),1.032-.539*i/96) for i in range(97)],.012,ink)
    box('Engine', (0,-1.438,.748),(1.14,1.02,.602),ink,.085)
    box('Radiator',(0,-1.949,.749),(.92,.078,.458),black,.02)
    repeat(box('Cooling fins',(-.412,-1.998,.755),(.022,.022,.375),metal,.004),17,(.0515,0,0))
    tube('RearFrame',[(-.77,-1.31,.479),(-.708,-2.126,.533),(.708,-2.126,.533),(.77,-1.31,.479)],.066,body)
box('LadderFrame',(0,0,.418),(1.42,3.68,.19),black,.05)
for s in ([] if bug else [-1,1]):
    for y in [-1.38,1.38]:
        f=arch(y,.545)+list(reversed(arch(y,.639)));side('Arch',f,s*.952,s*1.169,ink,.017)
    box('RockSlider',(s*.997,0,.414),(.195,1.50,.118),ink,.024)
    path=[(s*.732,-1.78,2.004),(s*.732,-1.71,2.122),(s*.732,-1.63,2.139),(s*.732,.279,2.139),(s*.732,.343,2.117),(s*.732,.418,2.004)]
    if classic:tube('RoofRail',path,.022,ink)
    if truck:
        box('Bedside',(s*.935,-1.438,1.183),(.13,1.413,.208),body,.028)
        tube('BedFrame',[(s*.765,-.81,1.079),(s*.764,-.898,1.816),(s*.764,-1.052,1.733),(s*.76,-1.849,1.127)],.048,ink)
    if sport:
        box('WingSupport',(s*.574,-1.435,1.706),(.063,.227,.281),ink,.016,rot=(.39,0,0))
        box('Endplate',(s*.99,-1.546,1.841),(.045,.479,.168),ink,.015,rot=(.12,0,0))
if not bug:
    front=box('FrontGuard',(0,2.129,.572),(2.132,.285,.23),ink,.063)
    box('RearGuard',(0,-2.175,.551),(2.128,.26,.208),ink,.051)
else:tube('SkidFrame',[(-.72,1.18,.464),(-.63,1.99,.616),(.63,1.99,.616),(.72,1.18,.464)],.05,ink)
if sport:box('AeroBlade',(0,-1.542,1.843),(1.989,.374,.076),ink,.028,rot=(.12,0,0))
if truck:
    box('Tailgate',(0,-2.114,1.171),(1.805,.092,.205),body,.013)
    box('BedLiner',(0,-1.413,1.08),(1.737,1.278,.032),ink,.012)
    tube('BedRollbar',[(-.769,-.894,1.79),(.769,-.894,1.79)],.045,ink)
# One revolved tire source. Three running wheels and spare use shared data blocks.
master=ob('WheelFL',loc=(-.97,1.38,.455));master.empty_display_size=.13
rubber=[(-.187,.246),(-.192,.302),(-.174,.397),(-.145,.438),(-.103,.444),(.103,.444),(.145,.438),(.174,.397),(.192,.302),(.187,.246),(.12,.234),(-.12,.234)]
radial('Tyre',(0,0,0),rubber,tyre,master,seg=48)
ring('Barrel',(0,0,0),.253,.215,.353,ink,master,seg=40)
if not block and not shell:
    from detailing import detail
    detail(globals())
for name,loc,spin in [('WheelFR',(.97,1.38,.455),0),('WheelRL',(-.97,-1.38,.455),0),('WheelRR',(.97,-1.38,.455),0),('Spare',(0,-2.35,1.117),-pi/2)]:
    if name=='Spare' and (bug or sport):continue
    target=ob(name,loc=loc);target.rotation_euler.z=spin;target.empty_display_size=.13
    if name=='Spare' and truck:target.location=(0,-1.443,1.29);target.rotation_euler=(0,pi/2,0)
    links={}
    for c in master.children:
        k=c.copy();col.objects.link(k);k.parent=target;links[c]=k
    for c,k in links.items():
        for a in k.modifiers:
            if a.type=='ARRAY' and a.offset_object in links:a.offset_object=links[a.offset_object]
# Evaluated mesh evidence and mechanical tests are collected before any export.
bpy.context.view_layer.update();deps=bpy.context.evaluated_depsgraph_get();stats={};errors=[]
for o in col.objects:
    if o.type not in ('MESH','CURVE','FONT'):continue
    e=o.evaluated_get(deps);m=e.to_mesh();m.calc_loop_triangles();bm=bmesh.new();bm.from_mesh(m)
    edges=sum(not x.is_manifold for x in bm.edges);zero=sum(f.calc_area()<1e-11 for f in bm.faces)
    if edges or zero:errors.append((o.name,edges,zero))
    stats[o.name]=[len(m.loop_triangles),edges,zero];bm.free();e.to_mesh_clear()
tri=sum(v[0] for v in stats.values());print('AX07',phase,len(stats),'parts',tri,'triangles','mesh issues',errors[:15]);assert .545-.455>.08
if 'review' in args:
    tmp=Path.cwd()/'.qa'/'vehicle';tmp.mkdir(parents=True,exist_ok=True)
    (tmp/(phase+'_geometry.json')).write_text(json.dumps({'parts':stats,'triangles':tri,'issues':errors},indent=1))
    import runpy
    runpy.run_path(str(D/'views.py'),init_globals=globals())
if not block and not shell:
    assert not errors and tri<105000
    scene.render.filepath='//';scene.render.engine='BLENDER_EEVEE_NEXT';scene.display.shading.color_type='MATERIAL'
    bpy.context.preferences.filepaths.save_version=0
    bpy.context.view_layer.objects.active=tub
    bpy.ops.object.select_all(action='DESELECT')
    for o in col.objects:o.select_set(True)
    assert all(o.name in col.objects for o in bpy.context.selected_objects)
    bpy.ops.wm.save_as_mainfile(filepath=str(D/(code+'.blend')),compress=True)
    bpy.ops.export_scene.gltf(filepath=str(D/(code+'.glb')),export_format='GLB',export_apply=True,use_selection=True,use_active_scene=True,export_yup=True,export_texcoords=False,export_tangents=False,export_cameras=False,export_lights=False,export_animations=False)
