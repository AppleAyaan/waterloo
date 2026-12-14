"""Locations measured in the PAC court frame, in metres."""
from math import cos, sin

c, s = cos(.754), sin(.754)
def fixture(u, y, v, flux, tint=.33, radius=.864):
    return (-97 + c*u - s*v, y, -206 + s*u + c*v, flux, tint, radius)

def east_lights():
    # White inserts in the maple baffles. The north bank ends at its
    # earlier stair. These are below the upper SLC slab.
    for u in [39.55,42.19,44.824,47.464,50.104]:
        for v in ([-31.21,-27.819] if u<50 else [-29.75,-27.36]):
            yield fixture(u,3.231,v,8.981,.35,1.10)
    for u in [39.659,42.316,44.966,46.666]:
        yield fixture(u,3.157,-24.946,4.866,.271,.75)
    # East stair fan and the relief facing the two descending arms.
    for v in [-31.393,-26.245,-22.514,-18.914]:
        for u in ([24.639,28.808,32.237,35.114] if v<-30 else [33.738,36.42]):
            yield fixture(u,3.248,v,5.476,.252,1.008)
    for u in [24.071,27.428,30.491]:
        for v in [-22.163,-26.531]:
            yield fixture(u,6.378,v,11.456,.227,1.338)
    for u,v in ((24.566,-24.612),(26.089,-23.117),(27.486,-21.707)):
        yield fixture(u,1.044,v,1.553,.353,.858)
        yield fixture(u,2.352,v,1.608,.257,.941)
    for v in [-35.941,-32.734,-29.536,-26.428,-22.512]:
        for y in (.188,3.222):
            yield fixture(21.724,y,v,4.177,.255,.864)
    for u in [23.922,27.434,31.182,34.848,38.327,41.956]:
        yield fixture(u,.118 if u<37.82 else -.219,-18.747,5.736,.21,1.014)
    for v in [-14.713,-10.272,-5.84,-1.682,2.734,7.438,11.856,15.378]:
        yield fixture(24.926,.114,v,4.764,.24,.986)
    # Corridor 3814, elevator and the pendants over 3007.
    for u, v in ((28.09,-18.576),(31.36,-18.576),(34.51,-18.576),
                 (36.44,-21.812),(40.95,-18.59)):
        yield fixture(u,6.269,v,6.431,.221,.927)
    for u in (26.318,29.694,33.027):
        for j in range(8):
            yield fixture(u,10.813-.172*(u-25),-14.36+4.226*j,15.666,.163,1.564)
    # Jugo Juice shutter, overhang and gallery above the service desk
    for v in (-38.055,-36.204,-34.228):
        yield fixture(46.494,2.818,v,3.45,.227,.697)
        yield fixture(47.639,3.002,v,5.006,.253)
    for u in (45.57,49.26,52.95,56.64):
        for v in (-23.12,-26.84,-29.27,-32.51,-35.84,-39.18):
            yield fixture(u,7.744,v,12.364,.307,1.573)
    for v in (-25.343,-28.572,-32.241,-35.942,-39.246):
        yield fixture(41.014,7.606,v,6.294,.352)
    for v in [-4.46,1.04,6.54,12.04]:
        yield fixture(39.33,4.773,v,9.036,-.32,1.348)

def lights():
    from pac_court import lights as arena
    from pac_pool import lights as pool
    from pac_west import lights as squash
    yield from east_lights()
    yield from arena()
    yield from pool()
    yield from squash()
