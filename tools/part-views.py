"""Run blender -b -t 2 -P tools/part-views.py to render the custom parts."""
import bpy as b
import os
import sys

root=os.path.dirname(os.path.abspath(__file__))
def source(file):
    with open(os.path.join(root,file)) as fp:
        return fp.read()

views={
    "pulse":"res0",
    'gate':'mount moving', 'timer':'mount', 'booth':'mount',
    'dial':'mount moving','platter':'moving','touch':'mount moving',
    'lid':'mount moving','door':'mount moving sensor'
}
for model,keys in views.items():
    sys.argv.append(model)
    ctx={}
    exec(source('models.py').split('exec(open("tools/scene.py")')[0],ctx)
    sys.argv.pop()
    ctx['parts_only']=True
    ctx[model]()
    scene=b.context.scene
    # Reuse the same materials, geometry and studio lighting as the catalogue.
    renderer=source('scene.py')
    lights=renderer[renderer.index('    for pos, pow'):renderer.index('    b.ops.render.render')]
    exec('if True:\n'+lights,ctx)
    scene.cycles.samples=8
    scene.render.resolution_x=400
    scene.render.resolution_y=320
    camera=b.data.cameras.new("Parts")
    camera.type="ORTHO"
    cam=b.data.objects.new("Parts",camera)
    scene.collection.objects.link(cam)
    scene.camera=cam
    V=ctx['V']
    b.context.view_layer.update()
    for group in (([] if model=='pulse' else ['frame'])+keys.split()):
        targets=ctx['pieces'][group]
        for objs in ctx['pieces'].values():
            for obj in objs: obj.hide_render=obj not in targets
        angle=V((2,-4,6) if group=='frame' or model in ('platter','lid') else (2,-5,2.7))
        if model=='pulse': angle=V((5,0,3))
        cam.rotation_euler=(-angle).to_track_quat('-Z','Y').to_euler()
        rot=cam.rotation_euler.to_matrix()
        points=[rot.inverted() @ (o.matrix_world @ V(corner)) for o in targets for corner in o.bound_box]
        low=V(tuple(min(v[k] for v in points) for k in range(3)))
        high=V(tuple(max(v[k] for v in points) for k in range(3)))
        cam.location=rot@((low+high)*.5+V((0,0,12)))
        camera.ortho_scale=max(high.x-low.x,(high.y-low.y)*1.25)*1.13
        scene.render.filepath=os.path.abspath('public/parts/'+model+'-'+group+'.webp')
        b.ops.render.render(write_still=True)
