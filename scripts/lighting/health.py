"""Fixture centres and output for the Health Expansion galleries."""

def lights():
    # 1689. The low side entrances stay illuminated under the high rake.
    for side in (-1, 1):
        for x in (-51.261, -46.832, -42.403, -37.974, -34.038):
            yield x, 2.904, -338.024+side*9.475, 3.43, .158, .613
    for i in range(8):
        x = -55.19+i*2.823
        for z in (-347.127, -342.578, -338.024, -333.474, -328.924):
            yield x, 8.771, z, 12.914-.957*i, .126, 1.273
    for z in (-343.897, -338.024, -332.151):
        yield -56.661, 4.687, z, 3.37, -.016, .986
    # 1686 and 2677
    for x in (-53.077, -49.592, -46.107, -42.622):
        for z in (-356.221, -352.636):
            yield x, 4.241, z, 5.36, .136, 1.027
    for x in (-35.144, -32.071, -29.031):
        yield x, 6.733, -316.56, 5.31, .214, .893
    # Promenade and open stair. Divide the lower gallery fittings from
    # the upper ones to avoid washing out the broad white spandrel.
    for z in (-356.92, -353.211, -349.502, -345.793, -342.084,
              -338.375, -334.666, -330.957, -327.248, -323.539, -320.93):
        for x in (-23.535, -20.045):
            yield x, 8.865, z, 8.163 if z < -342.61 else 14.784, .084, 1.67
    for x in (-30.557, -26.98):
        for z in (-349.577, -345.352, -341.127, -336.902, -332.677, -328.452):
            yield x, 4.306, z, 7.843, .133, 1.236
    for y in (4.233, 8.685):
        for z in (-349.613, -326.504):
            for j in range(7):
                yield -55.399+j*3.638, y, z, 4.762, .208, .966
    # Atrium, coffee counter and sheltered entrances
    for x in (-34.069, -30.957, -27.845, -24.733, -21.621, -18.509):
        for z in (-317.369, -313.755, -310.141, -306.527):
            if x > -27 or z > -314:
                yield x, 9.177, z, 11.93, .179, 1.589
    for x in (-35.96, -33.11, -30.26, -27.41, -24.56, -21.71):
        yield x, 3.347, -303.746, 4.14, .139, .694
    for x in (-35.716, -32.83, -30.41):
        yield x, 3.246, -313.116, 3.539, .602, .484
    for x,z in ((-27.647,-315.888), (-24.27,-317.553), (-20.87,-316.941),
                (-17.35,-315.753), (-15.511,-312.219), (-12.621,-309.921)):
        yield x, 3.266, z, 5.361, .163, 1.118
        yield x, 8.746, z, 7.228, .136, 1.132
    # Teaching labs. Position fixtures either side of the centre lines
    # so that the equipment stands don't cast an entire bay into shadow.
    for l,r,n,s in ((-54.727,-45.918,-357.938,-345.112),
                    (-45.918,-37.098,-357.938,-345.112),
                    (-37.098,-25.337,-357.938,-345.112),
                    (-52.306,-39.733,-342.913,-335.104)):
        for i in (1,2,3):
            for j in (.15,.5,.85):
                yield l+(r-l)*i/4, 13.101, n+(s-n)*j, 6.738, -.062, 1.047
    for x in (-56.652,-53.733,-50.814,-47.895,-44.98,-42.064):
        for j in range(4):
            yield x, 13.041, -333.414+j*3.623, 6.071, -.072, 1.036
    for y,z in ((13.016, -343.939),(17.524,-346.662)):
        for j in range(9):
            yield -55.934+j*3.415,y,z,4.42,.158,.714
        for j in range(5):
            yield -27.378, y, -343.112+j*4.224, 5.813, .135, 1.07
        for x in (-37.933, -34.642, -31.351):
            yield x, y, -326.711, 4.36, .163, .649
    # Half-landing lights
    for k in (0, 1, 2, 3):
        for x,z in ((-56.343,-352.231), (-55.936,-356.822),
                    (-32.476,-322.05), (-37.384,-321.331),
                    (-56.894,-321.015), (-56.427,-324.765)):
            if x < -54 and z > -329 and k >= 2:
                continue
            yield x, 4.151+4.365*k, z, 4.164, .143, .821

    # LHN. The room and light centres share the rotation of the piers.
    from math import cos, sin
    c = cos(.02705)
    s = sin(.02705)
    def at(u, y, v, power, radius=.86):
        return (u*c + v*s, y, -300 - u*s + v*c, power, .11, radius)
    for i, y in enumerate([.045,3.789,7.533]):
        ceiling = y + 3.094
        v = -52.53 if i == 1 else -51.33
        for j in range(7):
            yield at(-11.45+j*4.652,ceiling,v,5.83)
        if i==2:
            for u in [-10.158,-5.619,.217,5.396,10.662,15.31]:
                yield at(u,ceiling,-45.846,6.04)
                yield at(u,ceiling,-48.936,5.51)
        else:
            for u in ([-2.35,1.606,5.568,9.582] if i==1 else [-6.184,-2.963,1.316,4.764]):
                yield at(u,ceiling,-45.476,4.256)
        for z in (-50.784,-48.51,-46.236,-43.713):
            yield at(21.047,ceiling,z,4.261)
        for u,v in [(25.808,-48.709),(26.66,-45.361),(27.643,-42.667),(30.563,-39.697),(32.749,-38.108)]:
            yield at(u,ceiling,v,5.675,1.178)
        for u,v in [(21.441,-53.392),(-11.702,-49.972),(-12.857,-46.826)]:
            yield at(u,ceiling,v,6.51)
        if i<2:
            for u,v in [(-13.417,-41.251),(20.768,-58.463)]:
                yield at(u,ceiling+1.673,v,6.926)
            for u in [14.845,17.237]:
                for v in ([-49.685,-46.94,-44.194,-41.841] if i else [-48.654,-46.074,-43.511]):
                    yield at(u,y+2.889,v,5.521)
        else:
            yield at(-11.371,y+2.916,-54.199,7.292)
        if i!=1:
            for u in (20.84,23.274):
                for v in ([-45.487,-43.457,-41.294] if i else [-42.556,-40.514]):
                    yield at(u,y+2.947,v,4.014)
    yield at(-14.963,3.755,-48.373,3.687)

    # LHS. Both stair shafts are isolated from the suspended court walk.
    # At the Sun Life stage, the low board wash and wall sconces sit
    # below the two ceiling light wells.
    for u in (-8.997, -1.027):
        for v in (11.59,15.063,18.459,21.311):
            yield at(u,1.652-(v-11.59)*.127,v,6.83,.577)
    for u in (-7.633,-2.471):
        for i in range(6):
            yield at(u,4.369,10.544+1.978*i,9.246,.927)
            yield at(u,2.369,11.244+1.754*i,4.317,.947)
    for u in (-6.491,-4.865,-2.597):
        yield at(u, .121,20.981,7.642,.931)
    for u,v in [(-8.452,8.735),(-1.621,8.735),(-5.013,9.042),(-5.136,15.321),(-5.019,18.124)]:
        yield at(u,2.941,v,5.752)
    for u in (-25.298,-21.881,-17.311,-12.748,-8.203):
        yield at(u,2.896,26.52,6.142)
    for i in range(6):
        yield at(-30.414,2.908,5.234+i*4.362,5.333)
    for i in range(7):
        yield at(-10.421,2.983,-1.607+i*4.374,5.383)
    for u in (-5.69,2.309,9.188,16.729,21.529,24.211):
        yield at(u,2.897,6.979,6.224)
    for u,v in [(-28.429,30.048),(-31.376,30.091),(-17.616,22.733),(-14.497,22.708),(-10.307,22.698),(-17.621,17.263)]:
        yield at(u,-.503,v,5.69)
    for u,v in [(-31.363,33.648),(-30.469,30.314),(-4.876,24.716),(-6.632,24.823),(-30.426,3.985),(-36.348,1.149),(-36.562,3.939),(-40.495,.025),(-10.388,14.282),(25.722,2.418)]:
        yield at(u,2.942,v,5.947)
    for u in [-70.219,-65.633,-61.023,-56.417,-51.752,-47.112,-42.421]:
        for v in [.836,5.316,9.815]:
            yield at(u,2.998,v,8.529,1.033)
    for u in [-39.318,-36.482,-33.426]:
        for v in [7.862,10.661,13.458]:
            yield at(u,2.991,v,4.461)
    for u in [-17.782,-15.378,-12.955]:
        for v in [-2.849,-.712,1.388]:
            yield at(u,2.918,v,4.282)
    for u in [-15.164,-12.84]:
        for v in [4.491,7.881,10.894]:
            yield at(u,3.112,v,4.669)
    for u in [1.722,4.048,6.272]:
        for v in [12.803,15.496]:
            yield at(u,2.823,v,4.949)
