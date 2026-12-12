"""AX-07 collection • mechanical fittings and model-specific trim."""
def detail(context):
    globals().update({k:v for k,v in context.items() if not k.startswith('_')})
    def pattern(name,loc,dims,m,count,slant=0,edge=0):
        o=box(name,(0,0,0),dims,m,edge,master,n=1);o.data.transform(Matrix.Translation(loc)@Matrix.Rotation(slant,4,'Z'))
        return circular(o,count,master)
    # Repeated blocks share a radial control. Smoothed barrel and separate machined lip.
    count=30 if not sport else 38
    for sign in [-1,1]:
        pattern('Shoulder lug',(sign*.096,0,.44),(.148,.066,.03),tread,count,sign*.26,0)
        pattern('Spoke',(sign*.163,0,.145),(.045,.038,.166),ivory if sport else rim,10 if sport else 6,.12)
        ring('Lip',(sign*.182,0,0),.247,.216,.033,ivory if sport else rim,master,seg=32)
        ring('Sidewall',(sign*.184,0,0),.329,.316,.021,tread,master,seg=32)
        ring('Brake disc',(sign*.108,0,0),.199,.031,.022,metal,master,seg=24)
        ring('Axle cap',(sign*.168,0,0),.08,.01,.063,ink,master,seg=16)
        pattern('Stud',(sign*.203,0,.056),(.011,.016,.016),metal,6)
    pattern('Central block',(0,0,.445),(.078,.063,.019),tread,count,.24)
    for axle in (-1.38,1.38):ring('Axle shaft',(0,axle,.455),.088,.034,1.93,ink,axis=0,seg=12)
    if not bug:
        box('Grille',(0,2.132,.866 if not sport else .776),(1.884,.099,.373 if not sport else .24),black,.039)
        repeat(box('Louver',(-.46,2.198,.871 if not sport else .773),(.038,.032,.237 if not sport else .148),ink,.006),13,(.076,0,0))
        box('Front skid',(0,2.196,.417),(1.313,.146,.098),metal,.023)
        box('Rear skid',(0,-2.231,.417),(1.472,.102,.107),metal,.018)
        box('Bonnet scoop',(0,1.486,1.213 if not sport else 1.123),(.835,.685,.073),ink,.032,rot=(-.054,0,0))
        repeat(box('Hood rib',(0,1.344,1.258 if not sport else 1.168),(.714,.028,.019),black,.006,rot=(-.054,0,0)),6,(0,.064,0))
        for s in [-1,1]:
            # A, B, C frames align with the tapered glass section loops.
            def pillar(name,y0,y1,width,material):
                rows=[]
                for x,y,z in [(.967,y0,base+.008),(.966,y0,base+.053),(.872,y1,roof+.005)]:
                    rows.append([(s*(x+dx),y+dy,z) for dx,dy in [(-.041,-width/2),(.016,-width/2),(.016,width/2),(-.041,width/2)]])
                loft(name,rows,material,.008)
            pillar('Front pillar',.931,nose-.057,.115,body)
            pillar('Rear pillar',back+.103,tail+.092,.177,body)
            if classic or sport:pillar('B pillar',-.292,-.351,.104,black)
            if classic:pillar('C pillar',-1.196,-1.19,.133,body)
            box('Beltline',(s*.983,(back+1)/2,base-.024),(.051,1.011-back,.051),ink,.009)
            box('Door handle',(s*1.016,-.129,base-.118),(.057,.188,.043),ink,.015)
            if classic:box('Door handle',(s*1.016,-1.011,1.131),(.057,.188,.043),ink,.015)
            tube('Door seam',[(s*1.003,-.306,base-.044),(s*1.003,-.306,.547),(s*1.003,.622,.547),(s*1.003,.72,.672),(s*1.003,.72,base-.044)],.005,ink)
            box('Door sill',(s*1.01,0,.526),(.045,1.555,.089),ink,.012)
            box('Belt insert',(s*1.01,.029,.64),(.018,1.54,.065),ivory,.004)
            for k,m in enumerate([ivory,ink,ivory]):
                y0=-.322-k*.145
                side('Livery',[(y0,.694),(y0-.112,.694),(y0-.362,base-.088),(y0-.248,base-.088)],s*1.002,s*1.008,m)
            box('Mirror stalk',(s*1.067,.754,base+.094),(.235,.061,.073),ink,.018)
            box('Mirror housing',(s*1.193,.755,base+.146),(.23,.159,.166),ink,.049)
            box('Mirror glass',(s*1.193,.674,base+.146),(.173,.017,.114),metal,.008)
            box('Mudflap',(s*.962,-1.926,.361),(.362,.043,.273),black,.011)
            if sport:
                box('Front lamp',(s*.692,2.182,.817),(.423,.046,.085),white,.018)
                box('Tail lens',(s*.648,-2.153,.938),(.596,.079,.118),ink,.017)
                box('Tail strip',(s*.646,-2.199,.955),(.534,.025,.042),red,.01)
            else:
                ring('Light bezel',(s*.712,2.188,.882),.171,.117,.083,metal,axis=1,seg=32)
                ring('Halo',(s*.712,2.231,.882),.141,.118,.017,white,axis=1,seg=32)
                ring('Projector',(s*.712,2.217,.882),.104,.019,.031,glass,axis=1,seg=28)
                box('Signal',(s*.912,2.197,.934),(.053,.054,.115),amber,.015)
                box('Tail surround',(s*.836,-2.163,.907),(.235,.097,.409),black,.034)
                for h,m in [(.797,ivory),(.894,red),(1.021,red)]:box('Lens',(s*.836,-2.219,h),(.172,.035,.068 if h<1 else .105),m,.016)
            for j in [-1,1]:
                ring('Tow eye',(s*.706,j*2.282,.541),.061,.035,.059,body,axis=1,seg=16)
            ring('Tail pipe',(s*.687,-2.211,.336),.071,.051,.241,metal,axis=1,seg=16)
            if classic or truck:
                for y in (-.637,.62):box('Hinge',(s*1.018,y,.843),(.038,.089,.044),ink,.009)
        if not classic:
            box('Hatch recess',(0,-2.155,.851),(.654,.048,.219),ink,.014)
            box('Rear plate',(0,-2.187,.851),(.474,.025,.152),ivory,.006)
        if classic:
            box('Spare mount',(0,-2.133,1.056),(.415,.163,.31),ink,.023)
            box('Rear high brake',(0,-2.042,1.837),(.514,.061,.046),red,.012)
            box('Rear plate',(-.551,-2.22,.703),(.301,.033,.123),ivory,.01)
            tube('Antenna',[(.713,-1.872,1.988),(.718,-1.928,2.519)],.007,ink)
            repeat(box('Roof rack',(0,-1.591,2.101),(1.514,.054,.043),ink,.01),9,(0,.228,0))
            box('Cargo case',(0,-.858,2.237),(1.221,.989,.215),ink,.054)
            repeat(box('Lid ribs',(-.462,-.867,2.349),(.047,.851,.026),black,.008),7,(.154,0,0))
            for s in [-1,1]:box('Clasp',(s*.39,-1.356,2.239),(.093,.021,.088),metal,.009)
        if truck:
            repeat(box('Tail rail',(-.531,-2.165,.961),(.12,.036,.041),metal,.006),6,(.21,0,0))
            box('Cab brake',(0,-.647,1.94),(.524,.059,.052),red,.008)
    else:
        box('Nose panel',(0,1.804,.755),(1.193,.126,.187),black,.037)
        for s in [-1,1]:
            ring('Pod halo',(s*.431,1.883,.778),.112,.071,.074,white,axis=1,seg=24)
            box('Tail',(s*.517,-1.984,.887),(.133,.042,.108),red,.015)
            tube('Exhaust',[(s*.497,-1.204,.947),(s*.612,-1.407,1.125),(s*.604,-1.996,1.12)],.064,metal)
            ring('Exhaust tip',(s*.603,-2.018,1.12),.081,.06,.079,ink,axis=1,seg=16)
        box('Motor cover',(0,-1.335,1.062),(.876,.674,.123),body,.041)
    if not sport:
        y=.259 if classic else .355 if truck else .238
        z=2.19 if classic else 2.118 if truck else 1.925
        box('Lamp bar',(0,y,z),(1.508,.147,.125),ink,.027)
        repeat(box('Beam LED',(-.621,y+.081,z),(.096,.026,.058),white,.004),11,(.124,0,0))
