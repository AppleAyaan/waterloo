"""Phillip Square, 250. Absolute sampling heights referred to Davis."""
from math import cos, sin, pi


def lights():
    angle = .028 - pi / 2

    def lamp(u, v, local, power, tint=.34, radius=.88):
        return (
            623.5841 + cos(angle)*u + sin(angle)*v,
            5.56 + local,
            .01058 - sin(angle)*u + cos(angle)*v,
            power, tint, radius,
        )

    # HEYTEA, milk glass ceiling and counter rail
    for u in [40.98,43.24,45.5]:
        for v in [-1.55,-4.28,-6.74]:
            yield lamp(u,v,2.815,3.69,.292,1.049)
    yield lamp(43.292,-9.2,2.65,3.98,.31,1.36)

    # Hooland, the table pendants are separate from the luminous tiles
    for u in [30.303,34.134,37.019]:
        for v in [-1.268,-4.142,-6.914]:
            yield lamp(u,v,2.899,3.314,.415)
    for v in [-2.235,-4.253,-6.271,-8.289]:
        yield lamp(30.251,v,1.896,1.314,.567,.497)
    for u in [32.866,34.621,36.487]:
        yield lamp(u,-7.67,1.811,1.733,.524,.686)

    # Hi Yogurt, downlights on the three black tracks and two pendants
    for u in [48.038,51.114,52.698]:
        for v in [-1.923,-4.483,-7.384,-9.459]:
            yield lamp(u,v,2.708,1.952,.231,.657)
    for u in [50.977,52.18]:
        yield lamp(u,-1.718,2.14,1.262,.458,.384)

    # Tahini's, strip lights, table pendants and pickup pass
    for v in [-1.167,-3.541,-5.813,-8.419]:
        for u in [55.54,58.621,61.637]:
            yield lamp(u,v,2.621,2.274,.279,.832)
    for v in [-1.975,-3.963]:
        yield lamp(54.968,v,1.986,1.346,.521,.447)
    for u in [56.842,59.252,61.627]:
        yield lamp(u,-6.571,2.046,1.475,.521,.511)
