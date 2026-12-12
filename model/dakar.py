"""911 Dakar: axial sections measured in metres. No CAD or external visual assets.
Generate via make_car.py -- Dakar. The wheelbase and tire sizes use published dimensions.
"""
def build(ctx):
    globals().update({k:v for k,v in ctx.items() if not k.startswith('_')})
    from math import exp,sqrt
    scene.name='911 Dakar';blue=paint('Enzian','103574',.43,.238);coat=paint('Ceramic','f7f6ec',.23,.236);line=paint('Pinstripe','db1a23',.12,.28);gold=paint('Ochre','dca945',.58,.25)
    # Longitudinal stations: half width, hood/deck center, top of rear haunch or front fender.
    data=[(-2.262,.543,.663,.645),(-2.218,.748,.797,.774),(-2.086,.84,.873,.86),(-1.83,.898,.949,.919),(-1.42,.929,.994,.954),(-1.18,.932,.981,.953),(-.838,.914,.947,.939),(-.46,.87,.928,.925),(0,.854,.905,.908),(.54,.861,.877,.891),(.92,.901,.824,.899),(1.24,.924,.762,.895),(1.56,.917,.692,.885),(1.805,.894,.632,.839),(1.971,.868,.599,.725),(2.119,.822,.563,.591),(2.215,.707,.507,.527),(2.265,.412,.484,.49)]
    def sample(y,k):
        j=next((i for i in range(len(data)-1) if y<=data[i+1][0]),len(data)-2);a,b,c,d=[data[min(len(data)-1,max(0,i))] for i in (j-1,j,j+1,j+2)]
        t=min(1,max(0,(y-b[0])/(c[0]-b[0])));l=c[0]-b[0]
        return (1-t*t*(3-2*t))*b[k]+t*t*(3-2*t)*c[k]+l*t*(1-t)*((1-t)*(c[k]-a[k])/(c[0]-a[0])-t*(d[k]-b[k])/(d[0]-b[0]))
    def top(y,u):
        z=sample(y,2);return z+(sample(y,3)-z)*exp(-((abs(u)-.765)/.22)**2)-.018*u*u
    axles=[(-1.225,.372,.786,.295,.423),(1.225,.3516,.8085,.245,.404)]
    ys=[-2.262+i*4.527/136 for i in range(137)]
    for y,r,x,t,a in axles:
        ys=[q for q in ys if abs(q-y)>a+.034]+[y-a*cos(i*pi/36) for i in range(37)]
    def lip(y):
        for center,r,_,_,a in axles:
            if abs(y-center)<a+.00001:return r+sqrt(max(0,a*a-(y-center)**2))
        return .241+.058*(min(1,max(0,abs(y)-1.69))/.58)**1.5
    def section(y):
        w=sample(y,1);b=lip(y);topside=max(b+.035,top(y,.918)-.033)
        def edge(m):return max(b+.012,min(topside-.012,m))
        dye=.403+.16*((1-y/2.265)*.5)**2+.141*exp(-((y+1.66)/.757)**2)
        limit=max(.001,topside-b);c=min(.81,max(.12,(dye-b)/limit))
        profile=[(.80*w,b),(.945*w,b+.006),(.984*w,b+limit*c*.48),(.997*w,b+limit*c),(.999*w,b+limit*(c+.035)),(w,b+limit*(c+.06)),(w,b+limit*(c+.103)),(.998*w,b+limit*(c+.123)),(.997*w,b+limit*(.94+.04*c)),(.989*w,topside),(.966*w,topside+.024)]
        profile += [(w*f,top(y,f)) for f in [.932,.9,.856,.81,.76,.71,.655,.6,.54,.48,.42,.36,.30,.24,.18,.12,.06]]
        return [(x,y,z) for x,z in profile]+[(0,y,top(y,0))]+[(-x,y,z) for x,z in profile[::-1]]
    hull=loft('DakarShell',[section(y) for y in sorted(ys)],coat,smooth=True)
    for m in [blue,gold,line]:hull.data.materials.append(m)
    size=len(section(0))
    for poly in hull.data.polygons:
        if len(poly.vertices)>4:poly.use_smooth=False;continue
        i=poly.index%size;j=min(i,size-2-i);poly.material_index=1 if j<=2 else 2 if j==3 else 3 if j==5 else 0
    box('Undertray',(0,0,.225),(1.234,3.826,.095),black,.035)
    # Sloped rear screen, curved side windows and short roof apex of the 992.
    cab=[(-1.825,.62,.936),(-1.63,.68,1.005),(-1.41,.707,1.099),(-1.154,.727,1.219),(-.91,.742,1.304),(-.637,.749,1.338),(-.3,.75,1.336),(-.083,.753,1.312),(.109,.765,1.239),(.39,.773,1.083),(.73,.783,.878)]
    data0=data;data=cab
    def canopy(y):
        w,z=sample(y,1),sample(y,2);b=.871-.023*y;d=max(.032,z-b)
        coords=[(1.,0),(.996,.10),(.969,.29),(.923,.57),(.862,.809),(.834,.883),(.801,.93),(.756,.947),(.689,.963),(.58,.974),(.49,.983),(.34,.992),(.17,.998)]
        return [(w*x,y,b+d*t) for x,t in coords]+[(0,y,z)]+[(-w*x,y,b+d*t) for x,t in coords[::-1]]
    yc=[-1.825+2.555*i/76 for i in range(77)];rows=[]
    # Warp the section loops to the A and C pillars. Windows end on smooth continuous edges.
    for y in yc:
        row=[]
        for j in range(27):
            h=min(1,max(0,(min(j,26-j)-1)/5));dy=0
            if y<-.5:dy=.45*h*max(0,min((y+1.825)/.53,(-.5-y)/.795))
            if y>-.47:dy=-.516*h*max(0,min((.73-y)/.223,(y+.47)/.977))
            row.append(canopy(y+dy)[j])
        rows.append(row)
    data=data0
    upper=loft('Fastback',rows,coat,smooth=True);upper.data.materials.append(glass);upper.data.materials.append(ink)
    for p in upper.data.polygons:
        if len(p.vertices)!=4:continue
        k=p.index//27;i=p.index%27;j=min(i,25-i);y=yc[k]
        if 1<=j<=5 and -1.30<y<.507:
            p.material_index=2 if -.513<y<-.449 or j==1 else 1
        if j>=7 and ((-.09<y<.68) or (-1.698<y<-1.012)):p.material_index=1
        if j==6 and (-.09<y<.66 or -1.681<y<-1.01):p.material_index=2
    if 'shell' not in args:
        for s in [-1,1]:
            tube('Side window seal',[(s*row[1][0],row[1][1],row[1][2]+.015) for row in rows[16:72]],.009,ink)
            box('Side skirt',(s*.851,-.024,.248),(.081,1.636,.097),ink,.028)
            box('Titanium sill',(s*.894,-.027,.243),(.019,1.474,.034),metal,.007)
            def seam(y,z):return (s*(sample(y,1)*.998+.002),y,z)
            tube('Door shut', [seam(y,z) for y,z in [(-.581,.855),(-.571,.552),(-.489,.341),(-.405,.312),(0,.31),(.463,.31),(.625,.367),(.671,.563),(.695,.819)]],.0046,ink)
            box('Flush handle',seam(-.423,.766),(.027,.181,.031),ink,.013)
            tube('Mirror base',[(s*.789,.407,.84),(s*.937,.397,.957)],.032,ink)
            box('Aeromirror',(s*.984,.403,.98),(.201,.161,.107),ink,.047,n=5)
            box('Mirror cap',(s*.984,.423,1.011),(.202,.137,.058),coat,.028,n=4)
            box('Mirror lens',(s*.988,.322,.973),(.151,.013,.065),metal,.006)
            for yc0,r,x,w,a in axles:
                path=[]
                for i in range(41):
                    t=pi*i/40;y=yc0-a*cos(t);path.append((s*(sample(y,1)*.986+.007),y,r+a*sin(t)+.007))
                tube('Fender edge',path,.024,ink)
            # The oval projector pods tilt with the nose. Four DRLs sit inside each ring.
            center=Vector((s*.674,1.904,.718));R=Matrix.Rotation(-s*.081,4,'Z')@Matrix.Rotation(.783,4,'X')@Matrix.Diagonal((.96,1,1.16,1))
            def lens(name,dy,diam,inner,thick,mat,dx=0,dz=0):
                obj=ring(name,(0,0,0),diam,inner,thick,mat,axis=1,seg=44 if diam>.1 else 18)
                obj.data.transform(Matrix.Translation(center)@R@Matrix.Translation((dx,dy,dz)));return obj
            # Lens perimeter follows the blended crown of each fender.
            hood=radial('Fender crown',(0,0,0),[(-.236,.145),(-.214,.202),(-.15,.209),(-.073,.197),(.013,.177),(.044,.162),(.044,.144),(-.194,.144)],coat,axis=1,seg=52)
            hood.data.transform(Matrix.Translation(center)@R)
            lens('Headlamp rim',.04,.166,.149,.049,black);lens('Headlamp glass',.059,.152,.004,.019,glass);lens('Perimeter DRL',.073,.15,.144,.008,white);lens('BiLED',.07,.058,.043,.015,metal);lens('Main lens',.077,.041,.007,.017,black)
            for i in [-1,1]:
                for j in [-1,1]:lens('Matrix LED',.076,.017,.003,.016,white,.076*i,.065*j)
            box('Nostril',(s*.621,2.199,.424),(.315,.135,.177),ink,.036,rot=(0,0,-s*.345),n=4)
            for h in [.38,.426,.47]:box('Intake vane',(s*.641,2.264,h),(.238,.027,.018),black,.006,rot=(0,0,-s*.345))
            box('Bumper light',(s*.632,2.231,.519),(.264,.038,.021),white,.009,rot=(0,0,-s*.345))
            box('Hood outlet',(s*.196,1.748,.661),(.273,.211,.027),black,.012,rot=(-.21,0,-s*.076))
            tube('Hood line',[(s*x,y,top(y,x/sample(y,1))+.003) for x,y in [(.53,.722),(.5,1.047),(.465,1.44),(.418,1.779),(.357,2.028),(.325,2.061),(.001,2.078)]],.004,ink)
            box('Wing mount',(s*.477,-1.94,.98),(.047,.157,.2),ink,.014,rot=(-.31,0,0))
            box('Rear vent',(s*.71,-2.184,.514),(.177,.068,.228),black,.029,rot=(0,0,s*.222))
            ring('Titanium exhaust',(s*.549,-2.245,.348),.079,.065,.149,metal,axis=1,seg=28)
            ring('Exhaust throat',(s*.549,-2.276,.348),.065,.004,.06,black,axis=1,seg=24)
            box('Corner tail',(s*.749,-2.181,.751),(.224,.047,.05),red,.016,rot=(0,0,s*.632))
        box('Lower grille',(0,2.249,.401),(.885,.068,.163),ink,.028)
        repeat(box('Front slat',(-.394,2.286,.397),(.009,.01,.121),black,.002),30,(.027,0,0))
        # Tapered skid plate follows the rounded lower lip across the front corners.
        loft('Front spoiler', [[(x,y,z) for x,y in [(-.849,1.957),(-.822,2.136),(-.709,2.241),(-.445,2.294),(.445,2.294),(.709,2.241),(.822,2.136),(.849,1.957)]] for z in (.218,.321)],ink,.023)
        box('Skid plate',(0,2.268,.254),(.877,.096,.053),metal,.024)
        for j in [-1,1]:
            tube('Front tie',[(j*.422,2.264,.321),(j*.422,2.314,.284),(j*.356,2.319,.284),(j*.356,2.263,.317)],.011,line)
        # Panel bead, two squeegee blades, and rear heating traces attached to the glass.
        for index in [4,25,52,75]:
            tube('Glass edge',[(x,y,z+.004) for x,y,z in rows[index][7:20]],.0055,black)
        for index in (0,1):
            subset=rows[74][7+index*6:14+index*6]
            tube('Wiper blade',[(x,y,z+.012) for x,y,z in subset],.009,ink)
            q=subset[4];tube('Wiper arm',[(q[0],q[1],q[2]+.014),(q[0]-.114,q[1]+.057,q[2]-.004)],.007,metal)
        for index in [8,11,14,17,20,23]:tube('Rear glass trace' if index==8 else 'Defroster',[(x,y,z+.0012) for x,y,z in rows[index][8:19]],.0017,ink)
        # Small stamped shield on the nose, original geometry and no scanned mark.
        crest=loft('Hood escutcheon',[[(x,y,.592-(y-2.012)*.214+k) for x,y in [(-.034,1.973),(.034,1.973),(.027,2.029),(0,2.055),(-.027,2.029)]] for k in (.008,.013)],gold,.001)
        box('Badge insert',(0,2.014,.607),(.046,.041,.006),black,.002,rot=(-.21,0,0))
        box('Tail panel',(0,-2.22,.72),(1.463,.083,.152),black,.033)
        box('Lightbar',(0,-2.267,.764),(1.457,.02,.028),red,.009)
        box('Rear valance',(0,-2.215,.353),(1.492,.105,.204),ink,.052)
        box('Rear shield',(0,-2.265,.286),(.852,.066,.088),metal,.02)
        box('Plate frame',(0,-2.261,.536),(.544,.036,.143),black,.015)
        box('Plate',(0,-2.284,.536),(.512,.02,.117),ivory,.007)
        box('Carbon rear wing',(0,-2.017,1.073),(1.592,.257,.053),ink,.024,rot=(-.126,0,0),n=5)
        box('Deck vent',(0,-1.848,.945),(1.004,.287,.065),black,.02,rot=(.218,0,0))
        repeat(box('Deck rib',(-.466,-1.846,.974),(.016,.261,.032),ink,.005,rot=(.218,0,0)),25,(.0388,0,0))
        box('Center stop',(0,-1.931,.987),(.024,.124,.021),red,.005,rot=(.219,0,0))
    # 19/20-inch wheels. Different widths, matched tire outer diameters and center locks.
    for center,r,x,w,a in axles:
        f=center>0;hub=ob('WheelF'+'L' if f else 'WheelRL',loc=(-x,center,r));hub.empty_display_size=.068
        width=w*.5;rin=.24 if f else .254
        section0=[(-width*.91,rin-.012),(-width,rin+.026),(-width,r-.043),(-width*.862,r-.016),(-width*.65,r-.009),(width*.65,r-.009),(width*.862,r-.016),(width,r-.043),(width,rin+.026),(width*.91,rin-.012)]
        radial('AllTerrain',(0,0,0),section0,tyre,hub,seg=64)
        ring('Alloy',(0,0,0),rin+.008,rin-.017,w*.92,ink,hub,seg=48)
        ring('Turned rim',(-width*.943,0,0),rin,rin-.009,.016,metal,hub,seg=48)
        ring('Centerlock',(-width*.833,0,0),.056,.004,.064,black,hub,seg=32)
        ring('Lock nut',(-width-.001,0,0),.033,.006,.024,gold,hub,seg=12)
        ring('Disc',(-width*.423,0,0),rin-.037,.027,.018,metal,hub,seg=48)
        for s in [-1,1]:
            pattern=box('All terrain tread',(0,0,0),(width*.95,.049,.015),tread,0,hub);pattern.data.transform(Matrix.Translation((s*width*.45,0,r-.0075))@Matrix.Rotation(.27*s,4,'Z'));circular(pattern,36,hub)
            spoke=box('Fork spoke',(0,0,0),(.041,.022,.212),ink,.004,hub,n=1);spoke.data.transform(Matrix.Translation((-width*.79,s*.028,.131))@Matrix.Rotation(-s*.188,4,'X'));circular(spoke,5,hub)
        hole=box('Rotor vent',(0,0,0),(.004,.008,.008),black,0,hub);hole.data.transform(Matrix.Translation((-width*.43-.011,0,rin-.058)));circular(hole,26,hub)
        right=ob('WheelFR' if f else 'WheelRR',loc=(x,center,r));right.rotation_euler.z=pi;right.empty_display_size=.06
        clones={}
        for c in hub.children:
            k=c.copy();col.objects.link(k);k.parent=right;clones[c]=k
        for k in clones.values():
            for am in k.modifiers:
                if am.type=='ARRAY':am.offset_object=clones[am.offset_object]
        for s in [-1,1]:box('Brake caliper',(s*(x+width*.54),center+.142,r),(.057,.085,.194),line,.022)
    bpy.context.view_layer.update();deps=bpy.context.evaluated_depsgraph_get();issues=[];stats={}
    for o in col.objects:
        if o.type not in ('MESH','CURVE'):continue
        e=o.evaluated_get(deps);m=e.to_mesh();m.calc_loop_triangles();bm=bmesh.new();bm.from_mesh(m);edges=sum(not x.is_manifold for x in bm.edges);zero=sum(f.calc_area()<1e-11 for f in bm.faces)
        if edges or zero:issues.append((o.name,edges,zero))
        stats[o.name]=[len(m.loop_triangles),edges,zero];bm.free();e.to_mesh_clear()
    tri=sum(x[0] for x in stats.values());print('911 Dakar',len(stats),tri,'geometry issues',issues)
    if 'review' in args:
        import runpy
        tmp=Path.cwd()/'.qa'/'vehicle';tmp.mkdir(parents=True,exist_ok=True);phase='Dakar_'+('shell' if 'shell' in args else 'final');(tmp/(phase+'_geometry.json')).write_text(json.dumps({'parts':stats,'triangles':tri,'issues':issues}))
        runpy.run_path(str(D/'views.py'),init_globals={**globals(),**locals()})
    if 'shell' in args:return
    assert not issues and tri<105000
    scene.render.filepath='//';scene.render.engine='BLENDER_EEVEE_NEXT';scene.display.shading.color_type='MATERIAL'
    bpy.context.preferences.filepaths.save_version=0;bpy.ops.object.select_all(action='DESELECT');bpy.context.view_layer.objects.active=hull
    for o in col.objects:o.select_set(True)
    bpy.ops.wm.save_as_mainfile(filepath=str(D/'911-Dakar.blend'),compress=True)
    bpy.ops.export_scene.gltf(filepath=str(D/'911-Dakar.glb'),export_format='GLB',export_apply=True,use_selection=True,use_active_scene=True,export_yup=True,export_texcoords=False,export_animations=False)
