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
