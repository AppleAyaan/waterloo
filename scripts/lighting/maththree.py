"""Lighting under the gallery soffits and the M3 lecture ceiling."""


def lights():
    for k in range(6):
        for j in range(8):
            yield 103.314 + k * 3.479, 4.625, -234.763 + j * 4.227, 6.74, .184, .951
    for i, top in enumerate((5.274, 9.601, 13.835, 18.177)):
        h = top - .607
        for z in (-237.917, -202.196):
            for j in range(8):
                yield 86.388 + j * 4.388, h, z, 5.18, .139, .93
        for j in range(9):
            z = -234.902 + j * 3.755
            yield 98.036, h, z, 4.81, .127, .934
            yield 86.588, h, z, 4.39, .136, .932
            if i:
                yield 118.625, h, z, 4.27, .132, .931
        if i:
            for x in (103.137, 112.911):
                for j in range(8):
                    yield x, h, -234.571 + j * 4.207, 6.13, .169, .935
        for x in (82.91, 121.942):
            for z in (-241.174, -198.466):
                yield x, h, z, 4.63, .168, .933
