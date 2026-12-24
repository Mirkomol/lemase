# Blender -b -t 2 -P tools/models.py -- pulse
# 30 scene units per metre. Both exports use the same perforated solid.
def bench():
    global part
    s.cycles.samples=5
    sensor=name in ('distance','parking')
    count=dict(alternate=2,clocks=2,chase=3,bounce=3,binary=3,distance=0).get(name,1)
    plate=box((0,0,.045),(4.5,2.4,.09),mat("384769"),0)
    for i,(x,y) in enumerate([(x,y) for x in (-2.08,2.08) for y in (-1,1)]):
        b.ops.mesh.primitive_cylinder_add(vertices=48,radius=.051,depth=.3,location=(x,y,.05))
        cut=b.context.object
        mod=plate.modifiers.new("M3 clearance","BOOLEAN")
        mod.operation="DIFFERENCE"
        mod.object=cut
        b.context.view_layer.objects.active=plate
        b.ops.object.modifier_apply(modifier=mod.name)
        b.data.objects.remove(cut,do_unlink=True)
        part="bolt"+str(i)
        bolt((x,y,.12),.09)
    if name=="pulse" and not globals().get("parts_only"):
        b.ops.object.select_all(action="DESELECT")
        plate.select_set(True)
        b.ops.wm.stl_export(filepath=os.path.abspath("public/prints/bench.stl"),export_selected_objects=True,global_scale=100/3)
    if name=="pulse" and not globals().get("parts_only"):
        plate.hide_render=False
        for obj in s.objects:
            obj.hide_render=obj!=plate
        camera=b.data.cameras.new("Part")
        cam=b.data.objects.new("Part",camera)
        s.collection.objects.link(cam)
        s.camera=cam
        cam.location=V((1,-4,6))
        cam.rotation_euler=(-cam.location).to_track_quat("-Z","Y").to_euler()
        camera.type="ORTHO"
        camera.ortho_scale=5.2
        s.render.resolution_x=500
        s.render.resolution_y=310
        s.render.filepath=os.path.abspath("public/parts/base.webp")
        b.ops.render.render(write_still=True)
        s.render.filepath=path+".webp"
        b.data.objects.remove(cam,do_unlink=True)
        for obj in s.objects:
            obj.hide_render=False
    part="control"
    box((-.96,0,.18),(2.058,1.602,.055),teal,.02)
    box((-1.91,.33,.405),(.49,.35,.4),steel)
    box((-2.16,.33,.41),(.02,.29,.28),rub)
    box((-1.86,-.55,.36),(.43,.29,.31),dark)
    cyl((-2.08,-.55,.36),.125,.06,rub,ax)
    box((-.68,-.31,.3),(1.04,.28,.17),dark)
    for i in range(14):
        for y in (-.47,-.15):
            box((-1.17+i*.076,y,.27),(.035,.05,.1),steel,.003)
    for y in (-.71,.71):
        for i in range(18):
            x=-.07-i*.0762
            box((x,y,.32),(.074,.09,.24),dark,.005)
            box((x,y,.44),(.044,.052,.01),iron,.002)
    for i in range(3):
        cyl((-1.52,-.44+.18*i,.32),.08,.23,steel)
    for x in (-.62,-.38):
        ring((x,.23,.22),.115,.018,white)
    part="board"
    box((1.15,0,.24),(1.65,1.05,.3),white,.04)
    for i in range(17):
        for j in range(10):
            box((.54+i*.0762,(j-4.5)*.0762+(.06 if j>=5 else -.06),.39),(.041,.041,.009),iron,0)
    box((1.15,0,.39),(1.5,.07,.006),steel,0)
    for i in range(count):
        part=['red','yellow','green'][i]
        x=.54+i*.381
        color=[red,yellow,green][i]
        cyl((x+.038,-.17,.59),.08,.2,color)
        ball((x+.038,-.17,.69),(.08,.08,.08),color)
        cyl((x+.038,-.17,.5),.095,.03,color)
        for dx in (0,.0762):
            cyl((x+dx,-.17,.44),.012,.12,steel)
        part='res'+str(i)
        cyl((x,0,.46),.038,.18,mat("efca91"),ay)
        for y in (-.06,-.025,.013,.065):
            cyl((x,y,.46),.039,.015,orange if y<0 else gold if y>.05 else mat('783711'),ay,0)
        wire([(x,-.3267,.39),(x,-.25,.46),(x,.24,.46),(x,.3267,.39)],.009,steel)
        part='lead'+str(i*2) if i else 'cables'
        wire([(-.07-(9+i)*.0762,.71,.44),(.16+i*.15,.55,.85+i*.06),(x,.4029,.39)],.021,color)
        part='lead'+str(i*2+1)
        wire([(x+.0762,-.3267,.39),(x+.15,-.63,.57),(1.58,-.68,.58+i*.12),(1.7592,-.4029+i*.0762,.39)],.019,rub)
        if i==0:
            wire([(-.832,-.71,.44),(.28,-.95,.66),(1.91,-.64,.72),(1.7592,-.0981,.39)],.019,rub)
    if sensor:
        part='sensor'
        box((1.23,-.05,.87),(1.35,.055,.60),blue)
        for x in (.86,1.60):
            cyl((x,-.24,.89),.241,.36,steel,ay)
            cyl((x,-.42,.89),.202,.02,dark,ay)
            ring((x,-.44,.89),.163,.015,iron,ay)
        for i,m in enumerate((red,orange,blue,dark)):
            x=.54+(8+i)*.0762
            cyl((x,.1,.49),.012,.22,gold)
            part='lead'+str(count*2+i) if count or i else 'cables'
            wire([([-.756,-.6034,-.6796,-.908][i],(-.71 if i in (0,3) else .71),.44),(.23,.65,1.2+i*.08),(x,.3267,.39)],.021,m)
    return (2,-6,6)
for key in 'pulse fade beacon alternate chase bounce binary clocks distance parking'.split():
    globals()[key]=bench
