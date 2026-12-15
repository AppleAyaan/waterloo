"""Hagey roundabouts measured from Waterloo's 2024 orthophoto, layer 44."""

from math import cos, radians, sin

import shapely as geo
from king_street import Survey


def apply(scene, district, result, encode):
    p = Survey(0, 0, 0, 1)

    def circle(x, z, island, apron, outside, segments, entries):
        centre = geo.Point(x, z)
        inner, rim, outer = [centre.buffer(r, quad_segs=segments) for r in (island, apron, outside)]
        # The source reduces the entire north circle to a repeated node.
        # Join each severed arm at the outside of the circulating lane.
        p.zone = p.zone.union(outer)
        p.bed = p.bed.union(outer.difference(inner))
        p.refuge = p.refuge.union(rim.difference(inner))
        p.extra_curbs.append(inner.boundary.buffer(.11, join_style="mitre"))
        for bearing, sweep in entries:
            arc = [radians(bearing + i*sweep/4) for i in range(5)]
            p.dash(*[(x+(outside-.68)*cos(a), z+(outside-.68)*sin(a)) for a in arc],
                   run=.7, pitch=1.34)

    circle(16.3, -778.8, 7.85, 11.62, 18.5, 12,
           [(65, 16), (161, 15), (253, 16), (341, 15)])
    circle(18.75, -1107.5, 26.55, 30.18, 39.58, 20,
           [(62, 12), (153, 10), (245, 10), (334, 11)])
    p.apply(scene, district, result, encode)
