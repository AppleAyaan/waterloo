"""Centre-court high bays and smaller fittings on the raked decks."""
from math import cos, sin


def lights():
    c, s = cos(.754), sin(.754)

    def local(u, y, v, power, tint=.081, radius=2.388):
        return (-97 + c*u - s*v, y - 3.439, -206 + s*u + c*v, power, tint, radius)

    # A pair of adjacent luminous strips shares one light. The outer
    # fittings sit over the raised seating, closer to the people below.
    for i in range(-4, 5):
        for j in range(-4, 5):
            power = (74, 74, 70, 50, 29)[abs(i)]
            yield local(2.43 + 4.5*i, 12.893, .525 + 4.5*j, power)
    for side in [-1, 1]:
        for j in range(-3, 4):
            yield local(2.43 + 22.64*side, 11.958, .525 + 4.5*j, 14.648, .144, 1.42)

    # The roof over the small gym descends almost six metres to the
    # south service apron. The fittings follow its bottom chord.
    for j, power in enumerate([39, 34, 29, 23, 22]):
        v = 24.574 + 3.325*j - max(0, j-2) * .29
        for i in range(-3, 4):
            yield local(2.43 + 4.5*i, 12.883 - 1.313*j, v, power, .132)
