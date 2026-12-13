"""PAC East across the SLC expansion joint. Units in metres."""
from math import cos, sin

c, s = cos(.754), sin(.754)
def fixture(u, y, v, flux, tint=.33, radius=.864):
    return (-97 + c*u - s*v, y, -206 + s*u + c*v, flux, tint, radius)

def east_lights():
    # White diffusers suspended between the maple baffles.
    for u in [30.175,34.238,38.42,42.326]:
        for v in [-31.343,-29.186,-27.029,-24.87]:
            yield fixture(u,3.587,v,8.683,.401,1.196)
        if u > 40:
            yield fixture(u,3.587,-22.296,9.214,.446)
    for u in [34.184,36.548,38.912]:
        yield fixture(u,3.487,-22.725,5.918,.246)
    for v in [-30.882,-27.84,-24.63,-21.712]:
        yield fixture(46.138,4.935,v,11.734,.183,1.767)

    for u in [22.104,25.795,28.064]:
        for v in ([-20.62,-24.226,-27.88,-30.24] if u>25 else [-22.537,-26.557,-30.24]):
            yield fixture(u,3.708,v,6.921,.276)
    # Jugo Juice shutter, overhang and gallery above the service desk
    for v in (-38.055,-36.204,-34.228):
        yield fixture(42.597,2.818,v,3.45,.227,.697)
        yield fixture(44.231,3.499,v,5.006,.253)
    for u in (45.57,49.26,52.95,56.64):
        for v in (-23.12,-26.84,-29.27,-32.51,-35.84,-39.18):
            yield fixture(u,7.744,v,12.364,.307,1.573)
    for v in (-25.343,-28.572,-32.241,-35.942,-39.246):
        yield fixture(41.014,7.606,v,6.294,.352)

def lights():
    from pac_court import lights as arena
    yield from east_lights()
    yield from arena()
