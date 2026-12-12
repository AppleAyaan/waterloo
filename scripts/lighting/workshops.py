"""Engineering 3, the lift tower and the glazed E5 overpass."""

def lights():
    # Suspended lights above the three landings.
    for y in [.054, 4.23, 8.61]:
        for x in [294.808, 298.69, 300.51]:
            yield (x, y+2.961, 39.754, 5.47, .279, 1.074)
        yield (300.13, y+2.901, 36.918, 7.84, .217, 1.24)
        if y < 8:
            yield (303.181, y+2.96, 39.402, 6.027, .342, 1.101)
    for y in [2.142, 6.42]:
        yield (294.192, y+2.085, 37.023, 6.618, .254, 1.291)
    # Overpass. Alternate pairs of recessed fixtures are separated by
    # a grille. Shorter intervals along the inside of the bend.
    for x in [302.99, 306.09, 312.14, 315.24, 321.22, 324.26, 330.33,
              333.36, 339.41, 342.48, 348.53, 351.55, 357.61, 360.55]:
        yield (x, 11.484, 32.295-(x-303.827)*.2118, 6.826, .169, 1.246)
    for x,z in [(299.67,33.23), (365.09,18.698), (367.421,16.815),
                (369.71,12.49), (370.14,9.05), (370.09,5.83)]:
        yield (x, 11.484, z, 7.1, .168, 1.263)
