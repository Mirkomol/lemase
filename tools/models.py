"""Run blender -b -t 2 -P tools/models.py -- drone (or another model name)."""

import bpy as b, math, sys, os, random
from math import sin, cos, pi, radians
from mathutils import Vector as V

random.seed(1)
tau = pi * 2
name = sys.argv[-1]
path = os.path.abspath("public/models/" + name)
b.ops.wm.read_factory_settings(use_empty=True)
s = b.context.scene
s.render.engine = "CYCLES"
s.cycles.samples = 22 if name == "drone" else 10
s.cycles.use_denoising = False
s.cycles.max_bounces = 5
s.render.film_transparent = True
s.render.image_settings.color_mode = "RGBA"
s.render.image_settings.file_format = "WEBP"
s.render.image_settings.quality = 96
s.render.filepath = path + ".webp"
s.view_settings.view_transform = "AgX"
s.view_settings.look = "AgX - Medium High Contrast"
s.world = b.data.worlds.new("Studio")
s.world.use_nodes = True
s.world.node_tree.nodes["Background"].inputs[0].default_value = (0.52, 0.57, 0.69, 1)
s.world.node_tree.nodes["Background"].inputs[1].default_value = 0.65


def mat(color, metal=0, rough=0.34, glow=0):
    m = b.data.materials.new(color)
    m.use_nodes = True
    p = m.node_tree.nodes.get("Principled BSDF").inputs
    c = [(int(color[i : i + 2], 16) / 255) ** 2.2 for i in [0, 2, 4]] + [1]
    p["Base Color"].default_value = c
    p["Metallic"].default_value = metal
    p["Roughness"].default_value = rough
    if glow:
        p["Emission Color"].default_value = c
        p["Emission Strength"].default_value = glow
    return m


rub = mat("12141b", 0, 0.63)
dark = mat("1b1e26", 0.28)
carbon = mat("292b34", 0.4)
iron = mat("404552", 0.7)
steel = mat("bbc4d2", 0.85, 0.21)
white = mat("edf1f5", 0.08)
gold = mat("efa838", 0.72)
orange = mat("ff4703", 0.24, 0.33)
red = mat("e32015")
blue = mat("005fc5")
teal = mat("048581")
pcb = mat("213637")
glass = mat("071328", 0.5, 0.115)
cyan = mat("0cddff", 0.22, 0.19, 1.5)
yellow = mat("ffb800", 0.12)
green = mat("25da74", 0, 0.3, 1)
ax = (0, pi / 2, 0)
ay = (pi / 2, 0, 0)
part = "frame"
pieces = {}


def finish(o, m, bev=0, rot=None):
    pieces.setdefault(part, []).append(o)
    if rot:
        o.rotation_euler = rot
    o.data.materials.append(m)
    if bev:
        md = o.modifiers.new("Edges", "BEVEL")
        md.width = bev
        md.segments = 3
        md.harden_normals = True
    return o


def box(loc, dim, m, bev=0.025, rot=None):
    b.ops.mesh.primitive_cube_add(size=1, location=loc)
    o = b.context.object
    for v in o.data.vertices:
        v.co = V([a * d for a, d in zip(v.co, dim)])
    return finish(o, m, bev, rot)


def cyl(loc, r, h, m, rot=None, bev=0.012, n=40):
    b.ops.mesh.primitive_cylinder_add(vertices=n, radius=r, depth=h, location=loc)
    o = b.context.object
    for f in o.data.polygons:
        f.use_smooth = len(f.vertices) == 4
    return finish(o, m, bev, rot)


def ball(loc, dim, m):
    b.ops.mesh.primitive_uv_sphere_add(
        segments=24, ring_count=12, radius=1, location=loc
    )
    o = b.context.object
    o.scale = dim
    for f in o.data.polygons:
        f.use_smooth = True
    return finish(o, m)


def ring(loc, r, t, m, rot=None):
    b.ops.mesh.primitive_torus_add(
        major_radius=r,
        minor_radius=t,
        major_segments=48,
        minor_segments=10,
        location=loc,
    )
    o = b.context.object
    for f in o.data.polygons:
        f.use_smooth = True
    return finish(o, m, 0, rot)


def link(a, z, r, m, rect=None, bev=0.01):
    a = V(a)
    z = V(z)
    d = z - a
    rot = d.to_track_quat("Z", "Y").to_euler()
    return (
        box((a + z) / 2, (*rect, d.length), m, bev, rot)
        if rect
        else cyl((a + z) / 2, r, d.length, m, rot, bev, 20)
    )


def wire(pts, r, m):
    c = b.data.curves.new("Cable", "CURVE")
    c.dimensions = "3D"
    c.resolution_u = 9
    c.bevel_depth = r
    c.bevel_resolution = 2
    c.use_fill_caps = True
    spl = c.splines.new("BEZIER")
    spl.bezier_points.add(len(pts) - 1)
    for p, q in zip(spl.bezier_points, pts):
        p.co = q
        p.handle_left_type = "AUTO"
        p.handle_right_type = "AUTO"
    o = b.data.objects.new("Cable", c)
    s.collection.objects.link(o)
    return finish(o, m)


def bolt(loc, r=0.085, rot=None):
    cyl(loc, r, r * 0.64, steel, rot, 0.008, 16)
    cyl(loc, r * 0.49, r * 0.69, dark, rot, 0.002, 6)


def board(x, y, z, w, d, m):
    box((x, y, z), (w, d, 0.065), m, 0.026)
    box((x, y, z + 0.086), (w * 0.38, d * 0.38, 0.12), dark, 0.018)
    for i in [-1, 1]:
        for j in range(8):
            a = y + (j - 3.5) * d / 9
            cyl((x + i * w * 0.435, a, z + 0.04), 0.04, 0.024, gold, None, 0, 12)
            box(
                (x + i * w * 0.305, a, z + 0.074),
                (0.105, 0.058, 0.066),
                random.choice([steel, rub, dark]),
                0.007,
            )
    box((x, y - d * 0.45, z + 0.11), (0.37, 0.31, 0.16), steel, 0.025)
    box((x, y - d * 0.45 - 0.157, z + 0.11), (0.29, 0.02, 0.094), rub, 0.012)


def blade(x, y, z, a, scale=1, m=orange):
    verts = []
    faces = []
    n = 16
    for j in range(n + 1):
        t = j / n
        w = (0.094 + 0.27 * sin(t * pi * 0.83) ** 0.83) * scale
        for h, k in [(-1, -1), (1, -1), (1, 1), (-1, 1)]:
            u = (0.09 + 2.03 * t) * scale
            v = h * w + (0.36 * t**3 - 0.2 * t) * scale
            verts.append(
                (
                    x + u * cos(a) - v * sin(a),
                    y + u * sin(a) + v * cos(a),
                    z + (k * 0.037 * scale + h * w * (0.52 - 0.35 * t)),
                )
            )
        if j:
            i = j * 4
            for k in range(4):
                faces.append((i + k - 4, i + (k + 1) % 4 - 4, i + (k + 1) % 4, i + k))
    faces.extend([(3, 2, 1, 0), tuple(range(n * 4, n * 4 + 4))])
    mesh = b.data.meshes.new("blade")
    mesh.from_pydata(verts, [], faces)
    mesh.update()
    for f in mesh.polygons:
        f.use_smooth = True
    o = b.data.objects.new("blade", mesh)
    s.collection.objects.link(o)
    finish(o, m, 0.028)


def drone():
    global part
    for side in [-1, 1]:
        for end in [-1, 1]:
            x = side * 2.50
            y = end * 2.35
            part = "frame"
            for z, th, w, ma in [
                (0.13, 0.25, 0.64, carbon),
                (0.265, 0.035, 0.58, iron),
                (0.02, 0.04, 0.67, dark),
            ]:
                link((side * 0.42, end * 0.38, z), (x, y, z), 0, ma, (w, th), 0.033)
            cyl((x, y, 0.12), 0.48, 0.26, carbon)
            cyl((x, y, -0.02), 0.5, 0.19, orange, None, 0.05)
            cyl((x, y, -0.15), 0.32, 0.10, rub)
            part = "motors"
            for z, r, h, ma in [
                (0.32, 0.4, 0.1, dark),
                (0.41, 0.32, 0.13, gold),
                (0.63, 0.427, 0.39, dark),
                (0.48, 0.437, 0.04, iron),
                (0.83, 0.406, 0.062, iron),
                (0.87, 0.22, 0.087, dark),
                (0.97, 0.12, 0.18, steel),
            ]:
                cyl((x, y, z), r, h, ma)
            for j in range(10):
                a = j * tau / 10
                box(
                    (x + 0.42 * cos(a), y + 0.42 * sin(a), 0.64),
                    (0.025, 0.045, 0.22),
                    iron,
                    0.009,
                    (0, 0.2, a),
                )
                box(
                    (x + 0.31 * cos(a), y + 0.31 * sin(a), 0.862),
                    (0.11, 0.073, 0.013),
                    rub,
                    0.006,
                    (0, 0, a + 0.23),
                )
            for j, ma in enumerate([dark, orange, dark]):
                off = (j - 1) * 0.112
                wire(
                    [
                        (x * 0.85 - off * end, y * 0.85 + off * side, 0.36),
                        (x * 0.53 - off * end, y * 0.53 + off * side, 0.34),
                        (side * 0.79, end * 0.72 + off * side, 0.59),
                    ],
                    0.054,
                    ma,
                )
            for k in [0.48, 0.72]:
                box(
                    (x * k, y * k, 0.305),
                    (0.73, 0.226, 0.28),
                    rub,
                    0.035,
                    (0, 0, -side * end * 0.81),
                )
            part = "props"
            for j in range(3):
                blade(x, y, 1.01, j * tau / 3 + 0.49 * end + side * 0.3 + 0.12)
            cyl((x, y, 1.005), 0.216, 0.16, orange)
            cyl((x, y, 1.12), 0.148, 0.094, iron, None, 0.01, 6)
            cyl((x, y, 1.19), 0.089, 0.07, steel)
        part = "frame"
        for a in [-1.38, -0.72, 0.66, 1.42]:
            x = side * 0.705
            cyl((x, a, 0.78), 0.091, 1.16, orange)
            for z in [0.4, 1.21]:
                cyl((x, a, z), 0.115, 0.145, dark)
            bolt((x, a, 1.452))
        for z in [0.245, 1.36]:
            box((0, 0, z), (1.72, 3.27, 0.142), carbon, 0.08)
        box((side * 0.762, -1.15, 0.83), (0.103, 1.04, 0.998), orange, 0.048)
        for y in [-1.38, -0.88]:
            bolt((side * 0.83, y, 0.86), 0.096, ax)
        part = "control"
        for i in range(2):
            a = side * (0.44 + i * 0.14)
            wire(
                [
                    (a, 0.58, 0.62),
                    (a * 1.6, 0.24, 0.93),
                    (a * 1.69, -0.18, 0.81),
                    (a, -0.62, 0.53),
                ],
                0.044,
                [red, orange][i],
            )
        link((side * 0.41, 1.31, 0.98), (side * 0.82, 2.33, 1.67), 0.055, dark)
        link((side * 0.82, 2.33, 1.67), (side * 1.04, 2.82, 2.01), 0.101, carbon)
        part = "frame"
        for j in range(9):
            box(
                (side * 0.52, -0.58 + j * 0.145, 1.436),
                (0.17, 0.07, 0.015),
                rub,
                0.009,
                (0, 0, side * 0.53),
            )
    part = "control"
    for z in [0.46, 0.75, 1.045]:
        board(0, 0, z, 1.42, 1.41, pcb)
    for u in [-1, 1]:
        cyl((u * 0.55, 1.145, 0.83), 0.21, 0.73, dark, ay)
        cyl((u * 0.55, 1.52, 0.83), 0.18, 0.04, steel, ay)
    part = "camera"
    box((0, -1.305, 0.857), (1.22, 0.887, 1.065), dark, 0.145)
    for y, r, h, m in [
        (-1.76, 0.48, 0.14, iron),
        (-1.88, 0.435, 0.184, rub),
        (-1.988, 0.405, 0.09, carbon),
        (-2.039, 0.32, 0.034, rub),
    ]:
        cyl((0, y, 0.87), r, h, m, ay)
    ring((0, -2.06, 0.87), 0.305, 0.018, blue, ay)
    ball((0, -2.052, 0.87), (0.288, 0.108, 0.288), glass)
    for i in [-1, 1]:
        for j in [-1, 1]:
            bolt((i * 0.465, -1.744, 0.866 + j * 0.369), 0.053, ay)
    part = "power"
    box((0, 0.27, 1.76), (1.16, 2.33, 0.62), rub, 0.113)
    for i in [-1, 1]:
        box((0, 0.24 + i * 0.802, 1.79), (1.205, 0.255, 0.64), carbon, 0.066)
        box((i * 0.58, 0.22, 1.77), (0.025, 1.24, 0.27), orange, 0.008)
        for j in range(6):
            box(
                (i * 0.601, 0.59 - j * 0.121, 1.77),
                (0.012, 0.064, 0.274),
                rub,
                0.004,
                (0.31, 0, 0),
            )
        wire(
            [
                (i * 0.17, 1.32, 1.8),
                (i * 0.21, 1.79, 1.56),
                (i * 0.12, 1.99, 1.1),
                (i * 0.12, 1.43, 0.7),
            ],
            0.071,
            red if i == 1 else dark,
        )
    box((0, 0.23, 2.073), (0.46, 0.81, 0.015), iron, 0.014)
    for j in range(4):
        box((0, 0.47 - j * 0.151, 2.084), (0.26, 0.072, 0.01), orange, 0.004)
    return (0.59, -1, 0.588)


exec(open("tools/projects.py").read())
exec(open("tools/bench.py").read())
exec(open("tools/devices.py").read())
exec(open("tools/scene.py").read())
