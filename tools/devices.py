# 0.03 Blender units per millimetre. Frame is the only printed part.
def device():
    global part
    s.cycles.samples=6
    specs={
        "gate":(150,78,"28354d",5),"timer":(94,75,"6144be",4),
        "booth":(138,104,"237969",1),"dial":(134,85,"d97425",6),
        "platter":(152,114,"30384f",8),"touch":(125,90,"6853c8",4),
        "lid":(175,110,"09838c",7),"door":(130,75,"1562a4",4)}
    w,d,color,N=specs[name]
    W,D=.03*w,.03*d
    base=box((0,0,.06),(W,D,.12),mat(color),0)
    for i,(x,y) in enumerate([(x,y) for x in (-W/2+.18,W/2-.18) for y in (-D/2+.18,D/2-.18)]):
        b.ops.mesh.primitive_cylinder_add(vertices=36,radius=.051,depth=.4,location=(x,y,.05))
        cut=b.context.object
        mod=base.modifiers.new("M3","BOOLEAN")
        mod.operation="DIFFERENCE"
        mod.object=cut
        b.context.view_layer.objects.active=base
        b.ops.object.modifier_apply(modifier=mod.name)
        b.data.objects.remove(cut,do_unlink=True)
        part="bolt"+str(i)
        bolt((x,y,.147),.088)
    b.ops.object.select_all(action="DESELECT")
    base.select_set(True)
    if not globals().get("parts_only"): b.ops.wm.stl_export(filepath=os.path.abspath("public/prints/"+name+".stl"),export_selected_objects=True,global_scale=100/3)
    part='control'
    X=-W/2+.79
    if name=='booth':
        board(-.84,0,.24,1.62,2.55,mat("137443"))
        for j in range(3):
            box((-1.37+j*.51,-1.05,.55),(.45,.57,.46),steel)
            for h in [.46,.64]:box((-1.37+j*.51,-1.341,h),(.35,.025,.11),blue)
        box((-.82,.32,.41),(.58,.6,.13),steel)
    else:
        esp=name in ('timer','touch')
        board(X,-.13,.24,.84 if esp else .54,1.48 if esp else 1.35,dark if esp else blue)
        if esp:
            box((X,.14,.39),(.52,.65,.105),steel)
            for j in range(4):box((X,.52+j*.026,.29),(.4,.012,.018),gold,0)
    for i in range(N):
        part="lead"+str(i) if i else "cables"
        if name=='booth':
            wire([(-.23,.36,.31),(.23,.65,1.2),(1,.35,1.79)],.07,white)
        else:
            wire([(X+.24,.41-i*.104,.31),(X+.56+.04*i,.38-i*.09,.45+.05*i),(.37,.37-i*.09,.25)],.021,[red,dark,orange,green,blue,yellow,rub,teal][i])
    part='mount'
    if name=='gate':
        for i in range(6):box((-.44+i*.39,-.74,.135),(.195,.08,.022),white,0)
        box((-.26,0,.72),(.59,.64,1.2),yellow,.052)
        for i in range(3):box((-.26,-.33,.41+i*.18),(.5,.024,.08),dark,.008)
        part='motors'
        box((-.26,0,1.55),(.7,.54,.39),blue)
        cyl((-.26,-.32,1.55),.18,.2,steel,ay)
        part='moving'
        box((.86,-.46,1.55),(2.55,.095,.2),white)
        for j in range(6):box((-.08+j*.395,-.515,1.55),(.2,.023,.2),red,.006)
        cyl((-.26,-.54,1.55),.11,.05,dark,ay)
    if name=='timer':
        box((.54,.18,.76),(1.42,.46,1.28),mat("272335"),.11)
        box((.54,-.08,.77),(1.23,.07,.96),glass)
        part='display'
        box((.54,-.13,.77),(.85,.06,.71),blue)
        box((.54,-.18,.77),(.72,.06,.41),dark)
        for i in range(4):
            x=.264+i*.18
            for z in [.64,.9]:box((x,-.22,z),(.112,.024,.023),cyan,.004)
            for a in [-1,1]:box((x+a*.056,-.22,.77),(.022,.024,.251),cyan,.004)
        part='moving'
        for j in range(5):box((.21+j*.16,-.11,.39),(.127,.05,.047),green,.009)
    if name=='booth':
        cyl((1,.22,.19),.76,.14,carbon)
        cyl((1,.22,.88),.095,1.46,steel)
        box((1,.24,1.89),(1.42,.57,1.16),yellow,.13)
        box((1,.24,2.53),(.46,.28,.15),rub)
        part='camera'
        box((1,-.08,1.89),(.77,.06,.73),teal)
        for r,y,m in [(.33,-.19,dark),(.27,-.31,iron),(.213,-.42,glass)]:cyl((1,y,1.9),r,.16,m,ay)
        ring((1,-.52,1.9),.17,.02,steel,ay)
        part='moving'
        ball((1.54,-.055,2.25),(.065,)*3,red)
    if name=='dial':
        cyl((.49,0,1.33),1.15,.3,carbon,ay)
        box((.49,.04,.39),(.65,.56,.52),dark)
        cyl((.49,-.18,1.33),1.04,.09,white,ay)
        for i in range(17):
            a=(i-8)*pi/24
            box((.49+.89*sin(a),-.236,1.33+.89*cos(a)),(.055,.035,.16),[blue,teal,orange,red][i//5],.007,(0,a,0))
        part='sensor'
        box((-.87,-.78,.45),(.48,.21,.65),white)
        for i in range(5):box((-.87,-.89,.25+i*.092),(.33,.018,.045),iron,.004)
        part='motors'
        box((.49,.53,1.33),(.64,.72,.36),blue)
        cyl((.49,-.25,1.33),.18,.13,iron,ay)
        part='moving'
        box((.49,-.34,1.66),(.07,.058,.81),red)
        cyl((.49,-.39,1.33),.113,.08,red,ay)
    if name=='platter':
        part='driver'
        board(-1.46,.95,.19,.58,.62,teal)
        part='motors'
        cyl((.52,0,.79),.36,1.32,yellow)
        cyl((.52,0,1.55),.098,.25,steel)
        part='moving'
        cyl((.52,0,1.68),1.27,.12,mat("fd7532"))
        cyl((.52,0,1.75),1.16,.06,white)
        for j in range(12):box((.52+1.025*cos(j*pi/6),1.025*sin(j*pi/6),1.79),(.17,.07,.02),dark,.005,(0,0,j*pi/6))
        box((.52,0,2.03),(.76,.76,.52),mat("fc4764"),.087)
        box((.52,0,2.31),(.13,.76,.055),yellow)
        box((.52,0,2.31),(.76,.13,.055),yellow)
    if name=='touch':
        cyl((.59,0,.32),.67,.4,iron)
        cyl((.59,0,.55),.55,.12,gold)
        cyl((.59,0,.94),.15,.81,steel)
        part='sensor'
        cyl((-.54,-.95,.15),.26,.045,mat("cd7437",.72))
        part='moving'
        ball((.59,0,1.64),(.82,.82,.89),mat("ffd768",0,.2,.38))
        for j in [-1,1]:ball((.59+j*.25,-.78,1.66),(.067,.067,.113),rub)
    if name=='lid':
        box((.72,0,.205),(2.08,1.65,.16),teal)
        for j in [-1,1]:
            box((.72,j*.8,1.11),(2.06,.075,1.86),mat("12b9b5"))
            box((.72+j*.99,0,1.11),(.08,1.62,1.86),teal)
        part='motors'
        box((-.6,.79,1.95),(.64,.43,.64),blue)
        cyl((-.18,.8,2.13),.127,.43,steel,ax)
        part='moving'
        box((.72,0,2.13),(2.22,1.78,.12),yellow)
        box((.72,-.53,2.26),(.51,.24,.16),orange)
        part='sensor'
        box((.72,-.88,1.43),(1.35,.08,.6),blue)
        for j in [-1,1]:
            cyl((.72+j*.36,-1.09,1.43),.24,.37,steel,ay)
            cyl((.72+j*.36,-1.28,1.43),.196,.02,dark,ay)
    if name=='door':
        for j in [-1,1]:box((.52+j*.78,0,1.29),(.17,.36,2.34),mat("d08042"))
        box((.52,0,2.5),(1.78,.41,.22),orange)
        part='moving'
        box((.52,0,1.31),(1.32,.13,2.21),mat("ffb134"))
        for h in [.79,1.82]:box((.52,-.08,h),(1,.037,.8),mat("db7724"))
        ball((1,-.18,1.31),(.102,)*3,gold)
        part='sensor'
        box((1.21,0,2.24),(.26,.18,.08),steel)
        part='red'
        ball((.52,0,2.69),(.15,)*3,red)
    return (2.8,-7,4.6)
for key in "gate timer booth dial platter touch lid door".split():
    globals()[key]=device
