"""Phillip Street shops, vestibules and entrance vault, in the Davis height datum."""
from math import cos, sin, pi


def lights():
    a = .03235 - pi/2
    def lamp(u, v, y, power, warmth=.32, r=.73):
        return (640 + u*cos(a) + v*sin(a), 4.432 + y, -322 - u*sin(a) + v*cos(a), power, warmth, r)

    for left, right, outer, rear, door, tint in [
        (-44.31, -35.13, 27.611, 18.314, -39.763, .364),
        (-35.13, -25.816, 27.611, 18.314, -30.322, .528),
        (-25.816, -17.207, 25.572, 13.132, -20.994, .443),
        (11.508, 17.584, 25.572, 15.744, 16.061, .282),
        (17.584, 23.764, 25.572, 15.744, 22.011, .447),
        (33.812, 43.074, 27.611, 18.314, 38.011, .187),
    ]:
        for u in [left+.87, door, right-.84]:
            for v in [outer-1.521, (outer+rear)/2, rear+1.387]:
                yield lamp(u,v,2.882,2.819,tint,.968)
    for u in [-42.653,-41.077,-39.49]:
        yield lamp(u,23.033,2.027,1.473,.536,.549)
    for v in [19.747,21.73,23.713,25.696]:
        yield lamp(-26.35,v,1.986,1.384,.62,.486)
    for v in [15.338,18.812,22.132]:
        yield lamp(-19.537,v,1.889,1.875,.54,.497)
    for u in [35.511,37.583,39.655,41.727]:
        yield lamp(u,19.043,1.887,1.481,.157,.627)
    for v in [7.678,12.403,16.832,21.774,25.038]:
        for u in [-7.161,5.952]:
            yield lamp(u,v,2.051,.973,.538,.52)
        for u in [-3.284,2.074]:
            yield lamp(u,v,5.521,4.073,.315,1.742)
    for u in [-59.305,58.095]:
        for j in [-3.44,0,3.44]:
            yield lamp(u+j,23.155,3.652,4.371,.444,1.382)
