"""Café track heads and Columbia canopy in the Davis frame."""
from math import cos, pi, sin


def lights():
    a = pi+.02191

    def lamp(u, d, h, power, tint, radius):
        return 695.381 + u*cos(a)-d*sin(a), 4.842+h, -432.769-u*sin(a)-d*cos(a), power, tint, radius

    for u in [-8.032, -3.925, .376]:
        for d in [1.248, 3.411, 5.577, 7.743, 9.908]:
            yield lamp(u, d, 3.945, 3.668, .391, .954)
    for u in [-5.917, -4.782, -3.647, -2.512, -1.377]:
        yield lamp(u, 10.413, 2.615, 1.382, .372, .74)
    for u in [-9.527,-7.244,-4.951,-2.635,-.291,2.104,4.446,6.837,9.212]:
        yield lamp(u, -1.003, 4.057, 1.254, .364, .791)
    for u in [2.871,4.724,7.883]:
        yield lamp(u, 3.662, 3.845, 3.973, .476, 1.201)
