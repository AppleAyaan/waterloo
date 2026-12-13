"""Court luminaires, gallery strips and the activity area above them."""


def lights():
    from pac import fixture

    for v in [-14.595, -10.874, -7.862, -3.359, .571, 4.303, 7.941, 11.765, 15.33]:
        yield fixture(-19.965, 3.436, v, 6.874, .166, .989)
        y = -.458 if -4 < v < 8 else .692
        yield fixture(-19.965, y - .435, v, 5.803, .166, .921)

    for v in [-10.181, -2.846, 5.053, 11.476]:
        glass = -7 < v < 8
        front = -34.701 if glass else -30.774
        for dx in [1.463, 4.874, 8.28]:
            for dv in [-1.51, 1.51]:
                yield fixture(front + dx, 3.428, v + dv, 27.603 if glass else 23.761, .055, 1.392)
        if glass:
            yield fixture(-22.714, 3.402, v, 23.627, .092, 1.446)
    for v in [-15.195, -11.314, -7.437, -3.558, .321, 4.2, 8.079, 11.958, 15.837]:
        for u in [-28.825, -24.926]:
            yield fixture(u, 8.814 + (u + 30.55) * .115, v, 23.613, .161, 1.443)
