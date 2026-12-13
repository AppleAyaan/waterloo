"""Environment 1. Lamps below the slabs and in the three stair wells."""


def lights():
    for i, floor in enumerate((-2.769, 1.246, 5.26)):
        y = floor + 2.798
        # Cross-halls around the core, the west landing and the lift.
        for z in (313.938, 326.318):
            for j in range(9):
                yield -49.931 + j * 3.169, y, z, 3.58, .142, .773
        for x in (-57.855, -53.844):
            yield x, y, 326.314, 3.421, .189, .806
        for z in (317.291, 321.901):
            yield -49.933, y, z, 4.786, .16, .976
            yield -24.125, y, z, 4.938, .121, .943
        # The eastern arm narrows above the first storey.
        for z in ((312.282, 326.316) if not i else (310.059, 330.234)):
            for j in range(8):
                yield -20.626 + j * 3.638, y, z, 4.142, .124, .862
        for z in (313.823, 318.081, 322.347, 326.597):
            yield 7.296 if i else 5.276, y, z, 4.226, .121, .927
        for z in (332.951, 337.16):
            yield 5.253, y, z, 4.529, .232, .854
        for x, z in ((-62.474, 326.332), (-26.968, 320.173)):
            yield x, y, z, 4.45, .094, .858
        if i != 2:
            for x, z in ((-67.316, 326.382), (-30.808, 320.091), (5.27, 342.055)):
                yield x, y + 1.482, z, 4.987, .131, 1.047
        # The teaching wall and the ends of both banks of desks.
        if i != 1:
            for x in (-46.538, -43.18, -39.837):
                for z in (316.996, 320.091, 323.188):
                    yield x, y, z, 4.115, .078, .786
    # Coffee shop, lounge and ecology teaching suites.
    for x in (-49.45, -46.051, -42.635, -39.245, -36.342):
        for z in (307.986, 310.972):
            yield x, .068, z, 4.144, .165, .881
    for x in (-57.38, -54.237):
        for z in (320.592, 323.641):
            yield x, .145, z, 4.141, .218, .871
    for x, z in ((-53.35, 312.627), (-54.513, 316.627), (-58.04, 316.445),
                 (-54.415, 329.414), (-28.123, 329.64), (-28.159, 332.596)):
        yield x, .084, z, 4.181, .217, .862
    for i in range(6):
        for z in (329.549, 332.372):
            yield -50.684 + i * 3.654, .132, z, 4.524, .098, .914
    # Main foyer, vestibules, the ring around 250 and the Galileo desks.
    for z in (306.422, 313.794, 317.085, 320.477, 323.826, 327.129, 333.881):
        yield -20.613, 4.148, z, 4.016, .205, .796
    for z in (317.135, 323.127):
        for x in (-15.539, -11.755, -7.863):
            yield x, 6.417, z, 7.581, .188, 1.31
    for z in (329.258, 331.329, 333.462):
        for x in (-40.836, -37.022, -33.213, -29.398):
            yield x, 4.17, z, 3.646, .072, .747
    for z in (318.279, 321.91):
        for x in (-4.038, -.594, 2.769, 5.331):
            yield x, 4.156, z, 4.61, .118, .978
    for z in (312.539, 314.787):
        yield -3.228, 4.084, z, 4.068, .133, .756
    for x in (1.796, 4.99):
        for z in (325.625, 328.168):
            yield x, 4.113, z, 3.498, .143, .716
    # Third floor seminar and conference suites and graduate lounge.
    for z in (314.437, 317.299, 320.546, 323.432):
        for x in (-58.644, -55.86, -53.16):
            yield x, 8.116, z, 3.85, .156, .803
    for z in (312.519, 316.003):
        for x in (-2.259, .317):
            yield x, 8.122, z, 3.755, .179, .761
    for z in (319.453, 322.806):
        for x in (-1.799, 1.574, 5.205):
            yield x, 8.104, z, 4.228, .186, .88
    yield 4.477, 8.037, 315.348, 4.209, .146, .88
    yield -55.925, 4.176, 321.624, 4.58, .166, .849
    yield -55.925, 4.173, 317.249, 4.58, .166, .849
    yield -55.925, 4.173, 312.867, 4.58, .166, .849
