"""Boarding pads on King Street North and Kraus Drive."""

import numpy as np
import shapely as geo

from grt_market import market
from grt_pads import add_pads


def normal(t):
    return np.array([-t[1], t[0]])


def boarding_areas():
    # Distance from the bus centre to the existing walk or gravel verge.
    depth = {
        2810: 8.1, 1212: 6,
        2089: 4.7, 3848: 4, 2090: 5.1, 2095: 4, 3847: 5.8,
        3727: 4.12, 3728: 4.1,
    }
    rows = market(21)
    for i, row in enumerate(rows):
        if len(row) != 3 or row[2] not in depth:
            continue
        x, z, sid = row
        t = np.subtract(rows[i + 1], rows[i - 1])
        t /= np.linalg.norm(t)
        d = depth[sid]
        curb = 1.53 if sid == 3727 else 1.36
        end = 9.4 if sid == 2095 else 7.4
        yield [(x, z) + t*s + normal(t)*r for s, r in
               [(-3, curb), (end, curb), (end, d), (-3, d)]]


def apply(result, encode):
    # The King survey ended 60 m short of the next OSM endpoint at Bridge.
    link = geo.Polygon([(2037.98, -3799.34), (2029.22, -3797.28),
                        (2015.32, -3856.98), (2024.08, -3859.02)])
    result["5_-10"]["surfaces"][0].extend(encode(link, 2000, -4000))
    add_pads(result, encode, boarding_areas())
