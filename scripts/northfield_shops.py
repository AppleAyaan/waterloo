"""King at Northfield, in the local frames of the surveyed shopfronts."""
from functools import cache
from math import cos, sin
from pathlib import Path
import json

import shapely as geo
from shapely.affinity import affine_transform

LOT = json.loads((Path(__file__).resolve().parents[1] / "src/northfield-lot.json").read_text())


def combine(items):
    return geo.union_all(list(items), grid_size=.02)


def mark(points, width=.119):
    return geo.LineString(points).buffer(width / 2, cap_style="flat", join_style="mitre")


def place(item):
    x, z, angle = LOT["frame"]
    c, s = cos(angle), sin(angle)
    return geo.set_precision(affine_transform(item, [c, s, -s, c, x, z]), .02)


def rounded(x, z, right, bottom, radius):
    return geo.box(x, z, right, bottom).buffer(-radius).buffer(radius, quad_segs=4)


def paint():
    depth = LOT["depth"]
    for u, near, far, count, side in LOT["rows"]:
        left, right = (u if side > 0 else u-depth), (u if side < 0 else u+depth)
        if side == 0:
            yield mark([(u, near), (u, far)])
        for j in range(count + 1):
            v = near + j * (far-near) / count
            yield mark([(left, v), (right, v)])
    # The two diagonal passenger lanes lead to the covered pro exit and garden gates.
    for u, shift in [(46, 3.4), (95, 5.8)]:
        for dx in [-1.16, 1.16]:
            yield mark([(u+dx, -18.72), (u+shift+dx, -8.08)], .155)
        for i in range(8):
            q = u + (.5 + i) * shift / 8
            v = -18.72 + (.5 + i) * 1.33
            yield mark([(q-1.16, v), (q+1.16, v)], .178)
    for u in (11, 103):
        yield mark([(u-2.5, -98), (u+2.5, -98)], .36)
    yield mark([(18.5, -135.89), (18.5, -140.8)], .38)
    yield mark([(43.2, -163), (43.2, -166.5)], .34)


@cache
def depot():
    # King north survey station 2584.7, skew .028, east arm at offset 37.
    edge = [(2271.9299, -2928.491), (2269.4217, -2939.5091)]
    throat = geo.Polygon([*edge, *[place(geo.Point(p)).coords[0]
                                  for p in [(18, -146.6), (27, -147.6), (28, -135.3), (18, -135.3)]]])
    yard = geo.Polygon([
        (0, -19), (0, -100), (3.5, -100), (3.5, -124.5), (6.1, -124.5),
        (6.1, -131.1), (20.5, -131.1), (21.1, -154.1), (0, -155.9),
        (0, -170.3), (6.1, -170.3), (6.1, -176.4), (30.5, -176.4),
        (30.5, -170.3), (37.8, -170.3), (37.8, -155.9), (39.5, -154.2),
        (46.9, -157.7), (47.8, -164.4), (64.6, -176.4), (100.2, -176.4),
        (106.6, -168.1), (106.7, -126.3), (106.2, -124.8), (86.1, -124.8),
        (85.9, -118.1), (105, -106.2), (106.7, -102), (107, -59),
        (105.5, -52.9), (106.8, -22.1), (113.3, -9.6), (121.6, -4),
        (121.6, 3), (101.1, 3), (101.1, .1), (.1, .1), (-.2, -3.6),
    ])
    leaves = [
        [(39.55, -155), (43.4, -161), (43.5, -185.7)],
        [(84, -112.8), (103.7, -112.8), (116.25, -113.5)],
    ]
    drives = combine(mark(p, w) for p, w in zip(leaves, [8.12, 12]))
    parking = combine([yard, drives]).buffer(1.3, quad_segs=4).buffer(-1.3, quad_segs=4)
    apron = geo.Polygon([
        (-.3, 0), (-.3, -2), (6.6, -2), (6.6, -19.65), (30.4, -19.65),
        (42.4, -8.2), (101.8, -8.2), (113.3, -4.7), (124.2, 1), (0, .48),
    ]).union(mark([(-8, -.58), (7.88, -.58)], 1.96))
    garden = geo.Polygon([(112, 0), (126.9, 0), (140.1, 14.6), (156.8, 25.7),
                          (156.8, 46.6), (153.6, 51.2), (112, 51.2)])
    back = geo.Polygon([(0, 92), (112, 92), (111.4, 113.2), (102.8, 113.2),
                        (84.9, 110.4), (74.6, 124.6), (48.9, 118.4), (26, 114),
                        (13.5, 108.6), (4.8, 99.8), (0, 98)])
    east = geo.Polygon([(111.7, 51), (155.1, 51), (160.4, 48.3), (169, 29.7),
                        (183, 33.5), (174.5, 89.6), (120.1, 77.3), (111.7, 77.3)])
    entry = mark([(105, 107), (103.5, 124), (101, 147)], 8.29)
    # Trim the canopy footprint flush with the sales floor. The open carriage
    # shelter in the north court and the outdoor nursery are paved through.
    blocks = combine([geo.box(.04, -.12, 112.35, 92.15), geo.box(10.08, -18.1, 30, 0),
                      geo.box(6.4, -115.9, 21, -106.35)])
    islands = combine([
        rounded(48, -76.6, 58.9, -73.05, 1.58),
        rounded(30.6, -139.5, 40.6, -134.5, 1.96),
        rounded(67.7, -158.1, 76.5, -154, 1.96),
        rounded(83.5, -163.4, 94.8, -161.1, 1.01),
        geo.Polygon([(47.3, -144), (48.4, -147.5), (57.7, -152), (59, -146),
                     (52.9, -146), (51.7, -142.2)]).buffer(.19),
        geo.box(5.3, -131.7, 20.9, -125.3),
    ])
    kerbs = combine([islands.boundary.buffer(.091), mark([(0, -20.4), (0, -80)], .156),
                     mark([(41.2, -8.24), (101.64, -8.24)], .157)])
    asphalt = combine([parking, back, east, entry]).difference(combine([blocks, islands, apron]))
    pavement = combine([apron, garden]).difference(blocks)
    occupied = combine([asphalt, pavement, islands, blocks])
    road = combine([place(asphalt), throat])
    path = place(pavement).difference(road)
    lip = place(kerbs).intersection(road.union(path))
    white = place(combine(paint())).intersection(road).difference(lip)
    yellow = place(combine([mark([(42, -8.48), (101, -8.48)], .18),
                            mark([(15.49, -141), (27.9, -141), (37.7, -144.9)], .146)]))
    yellow = yellow.intersection(road).difference(lip.union(white).buffer(.043))
    mask = combine([place(occupied), road, path])
    return mask, {0: road.difference(combine([lip, white, yellow])), 1: path.difference(lip),
                  3: lip, 4: white, 5: yellow}


def mask():
    return depot()[0]


def surfaces():
    return depot()[1]
