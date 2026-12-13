"""The three Phillip-facing units below the Blair terrace."""
from math import cos, sin, pi


def lights():
    a = .028 - pi/2

    def lamp(u, v, y, power, warmth, radius):
        return (
            623.5841 + u*cos(a) + v*sin(a),
            5.112 + y,
            .01058 - u*sin(a) + v*cos(a),
            power, warmth, radius,
        )

    for l, r, door, tint in [
        (-30.55, -21.437, -27.422, .376),
        (-21.437, -12.518, -14.969, .217),
        (-12.518, 5.454, -1.845, .53),
    ]:
        for u in (l + 1.33, door, r - 1.48):
            for v in (-.417, -4.32, -8.285):
                yield lamp(u, v, 2.901, 3.314, tint, .96)
    for u in (-10.157, -8.257, -6.357, -4.457, -2.557):
        yield lamp(u, -6.61, 2.563, 1.69, .62, .541)
    for u in (-27.366, -25.42, -23.47):
        yield lamp(u, -9.355, 2.191, 1.34, .493, .729)
