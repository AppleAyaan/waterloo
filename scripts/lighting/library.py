"""Dana Porter. The core lights are separate from the two banks of stacks."""
def lights():
    levels = [-2.615, 1.227, 5.675, 9.333, 12.99, 16.546, 20.102, 23.658, 27.214, 30.77]
    for n, y in enumerate(levels):
        for x, z in [(51.724, 187.885), (72.596, 187.885), (68.473, 203.218)]:
            if n > 2 and x == 68.473: continue
            yield x, y + 2.642, z, 8.217, .422, .923
            if n < (2 if x == 68.473 else 9):
                yield x, (y + levels[n + 1]) * .5 + 2.163, z + 5.077, 7.885, .456, .974
        for z in [189.352, 192.268]:
            yield 55.146, y + 1.967, z, 5.188, .536, .693
        if n >= 5:
            # Paired tile fixtures with their centres on the visible grid.
            ceiling = y + (2.926 if n == 5 else 2.659)
            def slot(i,j,power):
                return i*.6096, ceiling-.173, j*.6096, power, .205, 1.156
            for j in [286.5,335.5]:
                for i in range(79,125,3): yield slot(i,j,5.834)
            for i in [77.5,126.5]:
                for j in range(288,334,3): yield slot(i,j,5.834)
            for j in [289.5,332.5]:
                for i in range(82,122,3): yield slot(i,j,4.715)
            for i in [80.5,123.5]:
                for j in range(291,331,3): yield slot(i,j,4.715)
            for x in [55.719,60.458,65.047,70.061]:
                for z in [180.304,184.341,187.395,190.099,192.776,195.166,197.85,200.516]:
                    if x<56.42 and 187.5<z<194 or x>69.62 and 186<z<194 or 56<x<67.7 and z<185: continue
                    if n==9 and x==60.458 and z==187.395: continue
                    yield slot(round(x/.6096),int(z/.6096)+.5,8.411)
            for z in [189.2,192.236,195.165,199.06,201.652]:
                yield slot(94.5,round(z/.6096),5.971)
            if n == 5:
                # Devitt's pendant sits under the dropped ceiling.
                yield 59.532, y + 2.495, 183.819, 8.895, .234, 1.326
            else:
                yield (59.586 if n == 9 else 59.623), ceiling - .231, (183.644 if n == 9 else 183.129), 8.895, .234, 1.326
            if n == 9:
                yield 63.481, ceiling - .231, 185.625, 7.538, .212, 1.087
                yield 68.298, ceiling - .269, 189.187, 5.131, .19, .968
            if n == 6:
                for z in [189.683, 192.334]:
                    yield 69.236, ceiling - .232, z, 6.874, .211, 1.115
    # Main floor linear coves and recessed downlights.
    for z in [179.87, 183.52, 187.15, 190.78, 194.41, 198.04, 201.67, 205.3, 208.93]:
        for x in [58.394, 62.166, 65.941]:
            yield x, 4.741, z, 11.554, .56, 1.376
    for x in [42.45, 46.02, 49.59, 53.16, 56.73, 68.914, 72.48, 76.05, 79.62, 82.4]:
        for z in [195.147, 198.471, 201.795, 205.119, 208.443]:
            yield x, 4.699, z, 8.22, .395, 1.22
    for x in [62.38, 66.233, 70.086, 73.939, 77.792, 81.645]:
        for z in [170.014, 173.883, 177.752, 181.621, 185.49, 189.359, 193.228]:
            if x<68 and z>177 or 70<x<75 and z>186: continue
            yield x, 4.77, z, 11.16, .246, 1.244
    for x,z in [(52.345,198.33),(56.037,196.32),(69.714,197.673),(72.375,197.883),(60.583,209.403),(63.786,209.402)]:
        yield x, 3.893, z, 5.511, .712, 1.081
    # Lower floor and archives lobby
    for x in [58.157,61.342,64.528]:
        for z in [188.453,191.734,195.015,198.296,201.577,203.704,208.139]:
            yield x, .511, z, 7.211, .378, 1.039
    for x in [39.397,43.124,46.851,50.578,54.305,68.451,72.178,75.905,79.632,83.359,86.141]:
        yield x, .413, 187.427, 6.592, .29, 1.137
        if x>68:
            for z in [178.921,182.021,185.121]:
                yield x, .454, z, 6.753, .262, 1.188
    # Geospatial Centre, Sims, learning lab, study rooms and journal ranges.
    for x in [40.016,43.531,47.046,50.561,54.076,57.591,61.106,64.621,68.136,71.651,75.166,78.681,82.196,85.147]:
        for z in [167.804,171.451,175.098,178.745,182.392,186.039,189.686,193.333,196.98,200.627,204.274,207.921,211.568]:
            if 49.3<x<66.9 and z<177 or 187<z<194 and (49.55<x<54.15 or 70.21<x<74.811): continue
            if x>67.3 and z<181.31 or x>76.31 and z<200.649: continue
            yield x, 8.59, z, 9.12, .283, 1.289
    # LIB 323, vestibule, Geospatial, Sandbox. Recessed ceiling lights
    # sit below the structural beams in the 03 plate.
    for x in [68.885, 71.322, 73.761]:
        for z in [167.335,170.383,173.431,176.479]:
            if z<176 or x>69: yield x, 8.418, z, 7.39, .18, 1.228
    for x in [70.104,73.152]:
        yield x, 8.418, 179.527, 7.236, .19, 1.124
    for x in [76.809,80.467,84.122]:
        for z in [167.335,170.383,173.431,176.479,179.527]:
            yield x, 8.429, z, 8.00, .23, 1.327
    for x in [78.636,81.074,84.122]:
        for z in [183.794,187.452,190.5,193.548]:
            if z < 185 and x < 79: continue
            yield x, 8.429, z, 8.162, .25, 1.306
    # Two suspended continuous strips along the magazine cases.
    for z in [195.755,198.803]:
        for x in [78.071,80.32,82.57,84.793]:
            yield x, 7.96, z, 5.065, .268, 1.12
