# x,y,z are positions in metres, at the luminous face of each fitting.
# A light's last three values control intensity, tint and source radius.
import json
import sys


def lights():
    # The level of both Biology blocks follows the teaching complex.
    datum = json.loads(sys.argv[3]).get("datum", 0)
    for x, y, z, power, tint, spread in fittings():
        yield (x, y + datum, z, power, tint, spread)


def fittings():
    # Daylight through the two arms of the roof lantern.
    for i in range(25):
        yield (-18.8+i*2.55,11.43,46.46,14.6,-.06,3.7)
    for i in range(16):
        yield (45.42,11.28,45.59+i*2.55,13.2,-.047,3.9)
    # Wall washing at the suspended blue wall and clerestory
    for x in [-18.61,-9.18,.28,9.75,19.18,28.61,38.149]:
        yield (x,11.28,49.03,2.12,.64,.55)
        yield (x,11.28,43.98,2.93,.66,.46)
    # Long main corridor, crossing into the study gallery.
    for y in [3.406,7.366,11.181]:
        for x in [-12.16,-6.943,-1.79,3.423,8.702,13.97,19.118,24.197,29.547,34.574,39.18]:
            yield (x,y,51.92,6.7,.25,.95)
    for x,z in [(-15.489,59.873),(-9.747,64.478),(-4.675,67.647),(.314,71.228),(6.719,75.122),(10.648,77.998),(16.41,81.726),(20.66,83.837)]:
        for y in [3.45,7.33]:
            yield (x,y,z,6.58,.18,1.083)
    for z in [52.356,58.778,65.447,70.724,76.18,83.346]:
        for y in [3.34,7.41]:
            yield (25.68,y,z,5.97,.16,.9)
            yield (42.13,y,z,4.8,.21,.9)
    # Pendants inside the glazing and the two banks of lounge tables.
    for u in [4.331,10.836,15.143,25.781,28.97,32.071,35.102,38.491]:
        for depth in ([1.682,4.351] if u>29.5 else [1.682]):
            yield (-18.17+.827*u+.562*depth,2.513,61.76+.562*u-.827*depth,3.478,.741,.673)
    for x,z in [(16.954,74.93),(20.09,74.93),(23.125,74.93),(16.955,77.77),(20.09,77.77)]:
        yield (x,2.542,z,3.743,.771,.698)
    for x in [32.972,36.942]:
        for z in [62.373,65.457,68.586,71.677,74.752,77.913,81.049]:
            yield (x,7.425,z,6.387,.171,.962)
    for x,z in [(18.311,75.712),(17.938,79.127),(21.953,75.786),(22.893,80.161),(27.285,80.237)]:
        yield (x,7.424,z,8.571,.137,.856)
    for x in [18.81,22.02,25.32,28.44]:
        yield (x,7.419,84.328,6.74,.196,.933)
    for x in [1.24,6.69,12.143,18.44]:
        yield (x,3.179,70.712,4.319,.737,.772)
    # Bakery case and espresso counter. Narrow beam on the shelves.
    for z in [81.17,82.11,83.06,83.987,84.94,85.92]:
        yield (25.38,2.819,z,1.89,.82,.42)
        yield (26.827,2.829,z,1.16,.965,.29)
    yield (24.38,1.068,81.099,.49,.61,.56)
    yield (22.168,3.29,84.32,4.91,.24,.986)
    # 1012. The light wells follow the rake up to the rear cross aisle.
    for x in [.415,4.577,8.756,12.896,17.118,21.024]:
        for z in [56.341,59.107,61.425,63.931,66.522,69.138]:
            yield (x,7.369,z,10.45 if z<63 else 6.85,.291,.871)
    for x in [2.11,6.326,10.263,14.46,18.244]:
        yield (x,4.32,55.45,4.262,.312,.87)
    # Labs, student union corridor and basement
    for x in [-7.98,-.315,7.93,15.47,23.484,31.129,39.89,46.03]:
        yield (x,-.466,52.28,8.29,.251,1.06)
        yield (x,-.457,44.26,4.392,.314,.97)
        yield (x,11.042,64.988,7.612,.176,.9)
    for z in [47.272,52.874,59.463,64.886,71.43,77.826]:
        yield (33.86,7.311,z,6.81,.164,.88)
        yield (33.86,11.08,z,5.126,.297,.72)
    # Biology 2 and the galleries to 271.
    for y in [3.149,7.104,11.059]:
        for x in [-24.161,-20.495,-16.839,-13.181,-9.524,-5.866,-2.208,1.449,5.107,8.764,12.422,16.079,19.737,23.395,27.051,30.709,34.367]:
            yield (x,y,27.384,4.66,.18,.933)
        for z in [19.324,23.369,27.387,31.494,35.253,38.635]:
            yield (37.947,y,z,5.17,.189,.914)
        for x,z in [(-24.146,30.115),(34.29,36.123)]:
            yield (x,y+.332,z,4.66,.213,.75)
        # B1's south wing, stair waiting areas and the east vestibule.
        for z in [42.926,46.626,50.302,53.962,57.619,61.293,64.965,68.548,72.271,75.974,79.646,82.597]:
            yield (59.815,y,z,4.95,.174,.981)
        for z in [22.418,25.447,28.514,31.74,34.792]:
            yield (60.948,y,z,6.214,.193,1.137)
        for z in [19.096,38.431]:
            for x in [41.442,45.652,49.461,53.947,59.85,63.312,67.892,70.589]:
                if z<22 and (x>66 or x<55 and y>10):
                    continue
                yield (x,y,z,4.921,.185,.967)
        for x,z in [(66.11,19.093),(57.241,82.151)]:
            yield (x,y,z,4.094,.18,.81)
    # B2 350. The grid turns with the wide boards.
    for x in [-24.476,-21.986,-19.493,-17.024]:
        for z in [16.743,19.725,22.727,24.837]:
            yield (x,10.98,z,4.86,.157,.924)
    # Science C&D, entrance to 188, the high room and the overpass.
    for x in [66.011,69.019]:
        yield (x,3.147,35.22,7.09,.461,1.021)
    for z in [22.005,35.483]:
        yield (53.605,3.19,z,5.375,.239,.838)
        yield (56.997,7.226,z,4.817,.24,.901)
    for x in [41.858,44.366,46.865,49.448,52.045,54.494,57.026]:
        for z in [24.361,27.277,30.199,33.115]:
            yield (x,7.225,z,10.773 if x<48 else 5.146,.328,1.159)
    for z in [9.717,12.849,15.989]:
        yield (38.141,6.893,z,4.864,.117,1.624)
    for z in [43.61,45.923,48.17,50.337]:
        yield (-29.36,3.33,z,2.138,.417,.684)
    yield (-25.81,3.183,46.912,5.102,.273,.819)
    yield (44.346,3.167,92.193,5.33,.207,.833)
