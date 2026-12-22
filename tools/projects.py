def eyes(y, z):
    box((0, y, z), (2.18, 0.12, 0.93), blue, 0.06)
    for i in [-1, 1]:
        for off, r, d, m in [
            (0.23, 0.41, 0.45, steel),
            (0.45, 0.361, 0.02, rub),
            (0.466, 0.302, 0.02, iron),
        ]:
            cyl((i * 0.592, y - off, z), r, d, m, ay)
        ring((i * 0.592, y - 0.47, z), 0.36, 0.03, steel, ay)
        for j in range(-4, 5):
            w = (0.09 - (j * 0.06) ** 2) ** 0.5
            box((i * 0.592, y - 0.483, z + j * 0.06), (w * 2, 0.012, 0.018), rub, 0)
        for k in [-1, 1]:
            bolt((i * 0.977, y - 0.07, z + k * 0.344), 0.042, ay)
    for j in range(4):
        cyl(((j - 1.5) * 0.13, y, z - 0.535), 0.033, 0.3, gold)


def car():
    global part
    part = "frame"
    for z in [1, 1.72]:
        box((0, 0, z), (3.37, 5.48, 0.154), yellow, 0.074)
        for i in [-1, 1]:
            for j in [-1, 1]:
                cyl((i * 1.427, j * 2.41, 1.39), 0.086, 0.7, gold)
                bolt((i * 1.427, j * 2.41, 1.83))
            for j in range(7):
                box(
                    (i * 1.42, j * 0.22 - 0.66, z + 0.076),
                    (0.27, 0.105, 0.02),
                    dark,
                    0.009,
                )
    part = "power"
    box((0, 1.05, 1.37), (2.22, 2.89, 0.53), rub, 0.11)
    for i in [-1, 1]:
        for j in [-1, 1]:
            part = "motors"
            box((i * 1.404, j * 1.53, 1.25), (0.66, 1.4, 0.52), dark, 0.081)
            part = "wheels"
            y = j * 1.53
            x = i * 2.03
            cyl((x, y, 1), 0.934, 1.05, rub, ax, 0.144)
            for k in range(18):
                a = k * tau / 18
                for side in [-1, 1]:
                    aa = a + side * 0.05
                    box(
                        (x + side * 0.235, y + 0.93 * cos(aa), 1 + 0.93 * sin(aa)),
                        (0.545, 0.158, 0.205),
                        rub,
                        0.038,
                        (aa, side * 0.02, side * 0.051),
                    )
            cyl((i * 2.534, y, 1), 0.628, 0.07, yellow, ax, 0.042)
            ring((i * 2.548, y, 1), 0.545, 0.04, yellow, ax)
            for k in range(5):
                a = k * tau / 5
                cyl(
                    (i * 2.574, y + 0.351 * cos(a), 1 + 0.351 * sin(a)),
                    0.115,
                    0.017,
                    dark,
                    ax,
                    0.004,
                )
            cyl((i * 2.592, y, 1), 0.21, 0.1, yellow, ax)
            bolt((i * 2.655, y, 1), 0.099, ax)
    part = "control"
    board(0, 0.46, 1.96, 2, 2.47, teal)
    for i in [-1, 1]:
        box((i * 0.866, 0.52, 2.079), (0.156, 2.046, 0.215), rub, 0.025)
        for j in range(10):
            box((i * 0.866, j * 0.2 - 0.38, 2.19), (0.068, 0.071, 0.011), steel, 0)
    box((0.502, -0.612, 2.155), (0.43, 0.51, 0.34), steel, 0.02)
    board(0, 1.993, 1.98, 1.366, 0.77, red)
    for j in range(7):
        box((0.115 * (j - 3), 2.03, 2.255), (0.058, 0.494, 0.414), dark, 0.01)
    for i in [-1, 1]:
        for j, m in enumerate([red, blue, yellow, rub]):
            wire(
                [
                    (i * 0.868, j * 0.16 + 0.88, 2.2),
                    (i * (1.3 + j * 0.08), 0.806, 2.68),
                    (i * 1.28, 1.83, 2.33),
                    (i * 0.52, 2.15, 2.08),
                ],
                0.038,
                m,
            )
    part = "sensor"
    box((0, -1.785, 2.037), (1.397, 0.86, 0.489), dark, 0.097)
    eyes(-1.983, 2.76)
    for j, m in enumerate([red, orange, blue, rub]):
        x = (j - 1.5) * 0.129
        wire(
            [(x, -1.897, 2.397), (x - 0.17, -1.13, 2.76), (x - 0.431, -0.35, 2.21)],
            0.038,
            m,
        )
    return (0.8, -1, 0.582)


def arm():
    global part
    part = "frame"
    for z, r, h, m in [
        (0.16, 1.69, 0.32, dark),
        (0.398, 1.55, 0.21, orange),
        (0.541, 1.246, 0.12, rub),
        (0.691, 1.16, 0.25, orange),
    ]:
        cyl((0, 1, z), r, h, m, None, 0.058, 64)
    for j in range(10):
        bolt((1.37 * cos(j * tau / 10), 1 + 1.37 * sin(j * tau / 10), 0.515))
    part = "control"
    board(0, 2.353, 0.585, 1.12, 0.63, blue)
    part = "power"
    box((0, 2.59, 0.29), (1.57, 0.92, 0.514), rub, 0.085)
    a = (0, 1, 1.427)
    e = (0, 2.07, 4.601)
    w = (0, -0.947, 4.006)
    for p, q, r, key in [(a, e, 0.606, "upper"), (e, w, 0.483, "lower")]:
        part = key
        link(p, q, 0, orange, (r * 1.72, r * 1.55), 0.125)
        for i in [-1, 1]:

            def lerp(k, off):
                return (i * off, p[1] * (1 - k) + q[1] * k, p[2] * (1 - k) + q[2] * k)

            link(
                lerp(0.16, r * 0.85),
                lerp(0.84, r * 0.85),
                0,
                dark,
                (0.049, 0.451),
                0.021,
            )
            link(
                lerp(0.23, r * 0.91),
                lerp(0.77, r * 0.91),
                0,
                orange,
                (0.055, 0.137),
                0.019,
            )
            for j in [0.211, 0.793]:
                bolt(lerp(j, r * 0.91), 0.058, ax)
    part = "upper"
    box((0, 1, 1.045), (1.536, 1.356, 0.725), orange, 0.121)
    for p, r, key in [(a, 0.679, "upper"), (e, 0.624, "lower"), (w, 0.473, "claw")]:
        part = key
        cyl(p, r, r * 2.31, orange, ax, 0.059)
        for i in [-1, 1]:
            for off, rad, m in [
                (1.169, 0.817, dark),
                (1.268, 0.552, iron),
                (1.315, 0.433, rub),
                (1.36, 0.202, steel),
            ]:
                cyl((i * r * off, p[1], p[2]), r * rad, 0.093, m, ax, 0.016)
            for j in range(6):
                bolt(
                    (
                        i * r * 1.253,
                        p[1] + 0.683 * r * cos(j * tau / 6),
                        p[2] + 0.683 * r * sin(j * tau / 6),
                    ),
                    0.047,
                    ax,
                )
    part = "claw"
    link(w, (0, -1.517, 3.478), 0.274, iron)
    box((0, -1.615, 3.385), (1.266, 0.51, 0.456), dark, 0.085, (-0.61, 0, 0))
    for i in [-1, 1]:
        pts = [
            (i * 0.428, -1.61, 3.36),
            (i * 0.811, -2.23, 2.849),
            (i * 0.486, -2.85, 2.424),
            (i * 0.445, -3.233, 2.095),
        ]
        for j in range(3):
            link(pts[j], pts[j + 1], 0, [orange, iron, rub][j], (0.222, 0.25), 0.036)
        for p in pts[:3]:
            cyl(p, 0.187, 0.32, carbon, ax)
            bolt((p[0] + i * 0.166, p[1], p[2]), 0.093, ax)
    part = "control"
    for i, m in enumerate([dark, red, dark]):
        x = -0.23 + i * 0.183
        wire(
            [
                (x, 2, 0.735),
                (x, 2.527, 2.385),
                (x, 2.753, 4.927),
                (x, 1.65, 5.401),
                (x, 0.731, 4.675),
            ],
            0.078,
            m,
        )
    return (1, -0.49, 0.424)


def tank():
    global part
    olive = mat("738748", 0.24)
    armor = mat("525f39", 0.35)
    part = "frame"
    box((0, 0, 1.201), (3.656, 5.6, 1.278), armor, 0.29)
    box((0, 0, 1.885), (3.72, 5.65, 0.21), olive, 0.1)
    box((0, -2.761, 1.254), (2.916, 0.236, 0.676), olive, 0.1)
    for i in [-1, 1]:
        cyl((i * 1.15, -2.877, 1.31), 0.214, 0.236, carbon, ay)
        cyl((i * 1.15, -3, 1.31), 0.159, 0.037, white, ay)
        box((i * 2.245, 0, 1.851), (1.266, 5.51, 0.145), armor, 0.055)
        for j in range(9):
            bolt((i * 2.643, j * 0.61 - 2.43, 1.94), 0.066)
        part = "motors"
        cyl((i * 1.54, 2.09, 0.797), 0.396, 1, iron, ax)
        part = "wheels"
        x = i * 2.235
        for j in range(5):
            y = (j - 2) * 1.036
            z = 0.806 if j in [0, 4] else 0.596
            r = 0.671 if j in [0, 4] else 0.476
            cyl((x, y, z), r, 0.893, rub, ax, 0.051)
            cyl((i * 2.686, y, z), r * 0.847, 0.101, olive, ax)
            cyl((i * 2.746, y, z), r * 0.605, 0.048, armor, ax)
            bolt((i * 2.802, y, z), 0.144, ax)
            for k in range(6):
                cyl(
                    (
                        i * 2.776,
                        y + r * 0.391 * cos(k * tau / 6),
                        z + r * 0.391 * sin(k * tau / 6),
                    ),
                    0.061,
                    0.036,
                    dark,
                    ax,
                    0.004,
                    12,
                )
        for side in [-1, 1]:

            def tread(y, z, a):
                box((x, y, z), (1.086, 0.286, 0.198), rub, 0.025, (a, 0, 0))
                box(
                    (x, y - 0.103 * sin(a), z + 0.103 * cos(a)),
                    (0.987, 0.143, 0.077),
                    carbon,
                    0.017,
                    (a, 0, 0),
                )

            for j in range(14):
                tread((j - 6.5) * 0.296, 0.806 + side * 0.733, 0 if side == 1 else pi)
            for j in range(8):
                a = pi * (j + 0.5) / 8 * side
                tread(-2.072 * side - 0.733 * sin(a), 0.806 + 0.733 * cos(a), a)
        part = "frame"
    part = "power"
    box((0, 1.876, 2.185), (2.662, 1.464, 0.501), armor, 0.16)
    for j in range(7):
        box((0, 1.48 + j * 0.123, 2.436), (2.047, 0.064, 0.029), rub, 0.008)
    part = "control"
    board(0, -0.53, 2.083, 2.341, 1.745, teal)
    for i in [-1, 1]:
        link((i * 1.27, 1.29, 2.12), (i * 1.56, 1.56, 3.778), 0.055, carbon)
        cyl((i * 1.27, 1.29, 2.32), 0.112, 0.423, rub)
        for j, m in enumerate([orange, rub, red]):
            wire(
                [
                    (i * 1.47, -0.94, 2),
                    (i * (1.6 + j * 0.083), -0.578, 2.481),
                    (i * 1.143, 0.12, 2.08),
                ],
                0.047,
                m,
            )
    part = "camera"
    cyl((0, -0.872, 2.36), 1.105, 0.324, dark)
    box((0, -0.998, 2.974), (2.123, 2.052, 1.134), olive, 0.247)
    for y, r, m in [(-2, 0.522, rub), (-2.15, 0.454, iron), (-2.28, 0.389, rub)]:
        cyl((0, y, 2.967), r, 0.223, m, ay)
    ball((0, -2.365, 2.967), (0.315, 0.141, 0.315), glass)
    for i in [-1, 1]:
        box((i * 0.768, -2, 3), (0.214, 0.102, 0.447), rub, 0.043)
        for j in range(2):
            cyl(
                (i * 0.768, -2.071, 2.896 + j * 0.216),
                0.077,
                0.043,
                red if j else white,
                ay,
            )
    return (0.876, -1, 0.553)


def weather():
    global part
    ice = mat("058cee", 0.15)
    screen = mat("09203f", 0.21, 0.19)
    part = "frame"
    box((0, 0, 1.875), (5.45, 1.64, 3.68), ice, 0.32)
    box((0, -0.49, 1.875), (5.265, 0.8, 3.46), white, 0.237)
    for i in [-1, 1]:
        box((i * 1.674, 0, 0.047), (0.952, 1.366, 0.252), dark, 0.091)
        for j in [-1, 1]:
            bolt((i * 2.369, -0.896, 1.875 + j * 1.475), 0.065, ay)
        cyl((i * 1.92, 0, 3.772), 0.19, 0.198, white)
    part = "display"
    box((0, -0.859, 1.87), (4.839, 0.184, 2.745), screen, 0.086)
    for x, ch in [(-0.05, "abged"), (1.067, "fgbc")]:
        for seg, dx, dz in [
            ("a", 0, 0.78),
            ("g", 0, 0),
            ("d", 0, -0.78),
            ("b", 0.38, 0.394),
            ("c", 0.38, -0.394),
            ("f", -0.38, 0.394),
            ("e", -0.38, -0.394),
        ]:
            if seg in ch:
                box(
                    (x + dx, -0.975, 1.875 + dz),
                    (0.685 if dx == 0 else 0.131, 0.055, 0.132 if dx == 0 else 0.622),
                    cyan,
                    0.027,
                )
    ring((1.855, -0.98, 2.587), 0.146, 0.048, cyan, ay)
    cyl((-1.564, -0.98, 2.114), 0.396, 0.053, yellow, ay)
    for j in range(10):
        a = j * tau / 10
        link(
            (-1.564 + 0.51 * cos(a), -0.98, 2.114 + 0.51 * sin(a)),
            (-1.564 + 0.713 * cos(a), -0.98, 2.114 + 0.713 * sin(a)),
            0.044,
            yellow,
        )
    box((-1.301, -1.05, 1.493), (1.566, 0.205, 0.632), white, 0.101)
    for x, r in [(-1.811, 0.314), (-1.257, 0.506), (-0.822, 0.362)]:
        ball((x, -1.062, 1.604), (r, 0.115, r), white)
    part = "sensor"
    box((2.708, 0, 2.14), (0.305, 0.862, 1.475), white, 0.105)
    for j in range(7):
        box((2.863, 0, 1.661 + j * 0.154), (0.037, 0.651, 0.063), dark, 0.013)
    part = "control"
    board(0, 0.788, 1.871, 2.161, 1.43, teal)
    box((0, 0.882, 1.849), (2.543, 0.17, 1.623), teal)
    box((0, 1, 1.849), (0.982, 0.179, 0.961), iron)
    part = "power"
    box((2.723, 0, 0.819), (0.094, 0.578, 0.265), steel, 0.04)
    box((2.777, 0, 0.819), (0.047, 0.456, 0.159), rub, 0.033)
    return (0.557, -1, 0.3)


def light():
    global part
    part = "frame"
    box((0, 0, 0.197), (3.276, 2.81, 0.426), yellow, 0.152)
    cyl((0, 0, 1.036), 0.266, 1.327, iron)
    box((0, 0, 3.641), (1.813, 1.096, 4.378), dark, 0.224)
    part = "control"
    board(0.073, -0.409, 0.539, 1.785, 1.43, teal)
    part = "power"
    box((0, 0.656, 0.627), (2, 0.503, 0.496), dark, 0.062)
    for j, m in enumerate([green, yellow, red]):
        part = ["green", "yellow", "red"][j]
        z = 2.32 + j * 1.32
        cyl((0, -0.594, z), 0.621, 0.34, rub, ay)
        ball((0, -0.75, z), (0.503, 0.172, 0.503), m)
        box((0, -0.804, z + 0.554), (1.273, 0.86, 0.126), carbon, 0.058)
        wire(
            [
                ((j - 1) * 0.266, 0.651, z),
                ((j - 1) * 0.464, 0.837, 1.438),
                ((j - 1) * 0.366, 0.267, 0.57),
            ],
            0.035,
            m,
        )
    return (0.586, -1, 0.428)


def radar():
    global part
    part = "frame"
    cyl((0, 0, 0.327), 2.168, 0.641, dark, None, 0.122, 64)
    cyl((0, 0, 0.618), 2.043, 0.143, teal)
    for j in range(36):
        a = j * tau / 36
        box(
            (1.878 * sin(a), 1.878 * cos(a), 0.72),
            (0.049, 0.211, 0.043),
            white,
            0.01,
            (0, 0, -a),
        )
    part = "control"
    board(0, 1.082, 0.765, 1.774, 0.746, blue)
    part = "power"
    box((0, -1.284, 0.849), (1.675, 0.594, 0.324), carbon, 0.049)
    part = "motors"
    box((0, 0, 1.222), (1.436, 0.875, 1.115), blue, 0.104)
    cyl((0, 0, 1.883), 0.582, 0.327, white)
    part = "sensor"
    box((0, 0, 2.156), (2.52, 0.831, 0.211), dark, 0.045)
    eyes(-0.26, 2.791)
    for j, m in enumerate([orange, red, rub]):
        wire(
            [
                ((j - 1) * 0.143, 0.073, 2.63),
                (1.327, 0.631, 2.272 + j * 0.147),
                (0.748, 1.21, 0.828),
            ],
            0.053,
            m,
        )
    return (0.672, -1, 0.521)


def bot():
    global part
    sea = mat("038df4", 0.1)
    part = "frame"
    box((0, 0, 1.7), (2, 1.54, 1.453), white, 0.37)
    box((0, 0, 2.39), (1.47, 1.116, 0.358), sea, 0.163)
    part = "control"
    board(0, 0.188, 2.425, 1.376, 0.722, teal)
    box((0, -0.744, 1.707), (0.886, 0.154, 0.53), sea, 0.077)
    for j in range(3):
        box(((j - 1) * 0.219, -0.822, 1.701), (0.101, 0.035, 0.171), white, 0.016)
    part = "power"
    box((0, 0.812, 1.729), (1.445, 0.321, 1.065), iron, 0.151)
    part = "motors"
    for i in [-1, 1]:
        box((i * 0.654, 0, 0.825), (0.799, 0.94, 0.892), iron, 0.184)
        box((i * 0.741, -0.186, 0.421), (1.234, 1.866, 0.791), sea, 0.281)
        box((i * 0.741, -0.186, 0.122), (1.234, 1.804, 0.276), rub, 0.117)
        ball((i * 1.085, 0, 1.719), (0.406, 0.584, 0.629), sea)
    part = "sensor"
    box((0, 0, 3.591), (3.282, 2.143, 2.204), white, 0.681)
    box((0, -0.763, 3.558), (2.917, 0.834, 1.843), sea, 0.38)
    box((0, -0.854, 3.558), (2.756, 0.824, 1.691), glass, 0.399)
    for i in [-1, 1]:
        ball((i * 0.662, -1.267, 3.655), (0.154, 0.058, 0.278), cyan)
        cyl((i * 1.595, 0, 3.57), 0.502, 0.344, sea, ax, 0.113)
    wire(
        [(-0.23, -1.273, 3.341), (0, -1.282, 3.201), (0.23, -1.273, 3.341)], 0.04, cyan
    )
    link((0.928, 0, 4.388), (1.28, 0, 5.151), 0.055, iron)
    ball((1.28, 0, 5.151), (0.211,) * 3, orange)
    return (0.542, -1, 0.328)
