"""PAC pool and studios. Match the alternating bays and short stair fittings."""


def lights():
    from pac import fixture

    for i in range(12):
        v = -71.81 + 3.043 * i
        run = [-10.536, -4.294, 1.948, 8.19, 14.432] if i % 2 else [-7.415, -1.173, 5.069, 11.311]
        for u in run:
            if i < 3 and u < -.91:
                continue
            yield fixture(u, 4.644, v, 52.46 if i < 10 else 31.5, .106, 1.897)

    # The white strips below the bleachers face the deck.
    for u in [-11.072, -7.282, -3.607, .086, 3.982, 8.044, 11.429, 15.648]:
        yield fixture(u, -.319, -39.237, 6.175, .261, .991)
    for v in [-47.67, -44.22, -40.563]:
        yield fixture(19.1, 2.772, v, 5.081, .187, .895)
    for u in [-14.22, 18.569]:
        yield fixture(u, 3.523, -36.689, 4.746, .283, .956)

    # 1804, the lower return and the studio entrance alcoves.
    for u in [-14.2, -10.297, -6.235, -2.016, 2.081, 6.172, 10.227, 14.341, 18.542]:
        yield fixture(u, .104, -21.62, 6.172, .235, .921)
    for v in [-24.59, -27.207, -29.786, -32.435, -35.125, -37.504]:
        yield fixture(13.573, .104, v, 4.78, .154, .834)
    yield fixture(17.154, .104, -36.738, 6.355, .227, .864)
    for v in [-31.221, -34.068, -36.603]:
        yield fixture(-16.798, 3.506, v, 5.01, .238, .91)
    for u in [-14.054, -10.205, -6.233, -2.392, 1.521, 5.496, 9.329, 13.113, 17.101]:
        yield fixture(u, 3.486, -21.56, 8.413, .203, 1.066)
    for u in [-12.274, -8.437, -4.609, -.627, 3.31, 7.565, 11.793, 15.717]:
        for v in [-34.152, -31.415, -28.461, -25.288]:
            h = 3.48 if v > -26.651 else 4.625
            yield fixture(u, h, v, 8.537 if u < -6 else 13.47, .149, 1.37)
