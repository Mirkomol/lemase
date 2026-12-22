def render(view):
    b.ops.object.select_all(action="SELECT")
    b.context.view_layer.objects.active = next(iter(s.objects))
    b.ops.object.convert(target="MESH")
    b.ops.object.select_all(action="DESELECT")
    for key, objs in pieces.items():
        for o in objs:
            o.select_set(True)
        b.context.view_layer.objects.active = objs[0]
        b.ops.object.join()
        o = b.context.object
        o.name = key
        b.ops.object.transform_apply(location=True, rotation=True, scale=True)
        o.select_set(False)
    b.ops.export_scene.gltf(
        filepath=path + ".glb",
        export_format="GLB",
        export_cameras=False,
        export_lights=False,
        export_texcoords=False,
    )
    cam = b.data.cameras.new("Camera")
    cam.type = "ORTHO"
    c = b.data.objects.new("Camera", cam)
    s.collection.objects.link(c)
    s.camera = c
    c.rotation_euler = (-V(view)).to_track_quat("-Z", "Y").to_euler()
    rot = c.rotation_euler.to_matrix()
    pts = [
        rot.inverted() @ v.co
        for o in s.objects
        if o.type == "MESH"
        for v in o.data.vertices
    ]
    l, r = min(v.x for v in pts), max(v.x for v in pts)
    d, u = min(v.y for v in pts), max(v.y for v in pts)
    c.location = rot @ V(((l + r) / 2, (u + d) / 2, 28))
    cam.ortho_scale = max(r - l, u - d) * 1.045
    size = 1200 if name == "drone" else 740
    s.render.resolution_x = round(size * (r - l) / max(r - l, u - d))
    s.render.resolution_y = round(size * (u - d) / max(r - l, u - d))
    for pos, pow, sz, col in [
        ((-5, -5, 9), 1030, 6, (1, 0.94, 0.88)),
        ((4, 5, 7), 1270, 5, (0.84, 0.9, 1)),
        ((7, -4, 4), 495, 4, (1, 0.97, 0.91)),
        ((-4, 2, 3), 410, 3, (0.77, 0.84, 1)),
    ]:
        light = b.data.lights.new("Softbox", "AREA")
        light.energy = pow
        light.shape = "DISK"
        light.size = sz
        light.color = col
        o = b.data.objects.new("light", light)
        s.collection.objects.link(o)
        o.location = pos
        o.rotation_euler = (-V(pos)).to_track_quat("-Z", "Y").to_euler()
    b.ops.render.render(write_still=True)


render(globals()[name]())
