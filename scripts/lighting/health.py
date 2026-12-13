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
