"""DC, including the old Chemistry link. Values are below the diffusers."""

def lights():
    # Pendant clusters at the double-height clock crossing.
    for x in [207.97, 216.347, 224.776]:
        for z in [-112.719, -106.371]:
            yield x, 12.14, z, 79.45, .37, 2.653
    for h in [4.23, 8.39, 12.55]:
        # The run over Tim Hortons and the library has its own low battens.
        for i in range(6):
            yield 203.519 + 5.133*i, h - .979, -104.58, 10.654, .35, 1.314
        for i in range(8):
            yield 204.624 + i*3.358, h - 1.147, -107.11, 4.471, .49, .918
        for x in [200.665, 231.835]:
            if h < 6:
                for z in [-144.311, -134.878, -124.621, -119.229, -109.218, -98.778, -93.211, -88.338, -82.927, -77.466, -70.444, -62.209, -51.939, -41.562]:
                    yield x, h - 1.127, z, 9.886, .34, 1.127
            else:
                for i in range(15):
                    yield x, h - 1.187, -146.006 + 2.952*i, 6.426, .24, 1.183
                for z in [-151.024, -147.968, -101.774, -97.616, -93.358, -89.021, -84.712, -80.541, -76.181, -72.047, -67.908, -63.779, -59.652, -55.514, -51.394, -47.256, -43.127, -38.987]:
                    yield x, h - .826, z, 9.24, .274, 1.218
        if h > 6:
            for i in range(13):
                yield 146.728 + 3.966*i, h - .939, -150.725, 7.56, .241, .987
            for z in [-150.678, -128.566]:
                for x in [204.703, 209.475, 214.283, 219.055, 223.874, 228.128]:
                    yield x, h - 1.067, z, 8.685, .268, 1.141
    # 2831 and the narrow skylit end of the sloping span.
    for x in [184.493, 188.848, 193.086, 196.975]:
        yield x, 7.209, -83.254, 7.514, .257, 1.141
    for x in [157.923, 161.881, 165.862, 169.86, 173.862, 177.881, 182.06]:
        yield x, 7.073 if x > 181 else 7.779, -83.253, 5.737, .419, 1.038
    # Recessed lights over the north hall and warmer pools at the counters.
    for x in [207.065, 216.32, 225.557]:
        for z in [-116.843, -121.746, -139.45, -144.53, -150.21]:
            yield x, 3.243, z, 11.75, .397, 1.093
    for x in [188.37, 192.34, 171.63, 161.97, 152.44, 158.213, 167.321, 184.542]:
        yield x, 3.523, -150.62, 10.724, .33, 1.262
    for x in [151.736, 156.869, 162.002, 167.135, 172.268, 177.401, 182.534, 187.667, 192.8]:
        yield x, 3.47, -145.99, 8.44, .507, 1.327
    for x in [175.976, 178.202, 180.536]:
        yield x, 2.321, -150.528, 4.687, .749, .822
    for x in [205.972,207.282,209.218,210.962]:
        yield x, 2.603, -105.575, 6.133, .663, .926
    for x in [207.724,209.682]:
        yield x, 2.603, -104.295, 5.483, .645, .735
    for y in [.635, .956, 1.272, 1.557]:
        yield 208.549, y, -106.087, 3.142, .713, .477
    # Stacks and reading rooms, matching the three separate ceiling grids.
    for left, right, north in [(183.37, 195.135, -101.9), (202.28, 230.21, -102.269), (237.516, 249.735, -101.84)]:
        x = left + 1.988
        while x < right - 1:
            z = north + 2
            while z < -36.747:
                if not (x > 239 and z < -95.07):
                    yield x, 3.436, z, 9.451, .157, 1.237
                z += 4.1
            x += 4.22

    # Paired pools along the 5.48 m ceiling runs at 1509 and the five
    # study booth diffusers on the other side of the screen.
    for x in [241.272, 243.114, 244.953, 246.797, 248.628]:
        for z in [-99.92, -97.15]:
            yield x, 3.164, z, 5.553, .235, 1.103
    for x in [240.94, 243.186, 245.04, 246.869, 248.767]:
        yield x, 3.065, -93.61, 5.086, .188, .995
    # Suspended tubes inside Waterloo Blockchain, and the open reading
    # gallery's utility lights below 3820, outside the stair clearance.
    for x, z in [(239.33,-49.375),(241.2,-48.207),(238.564,-47.351),
                 (240.896,-45.623),(238.991,-44.179),(241.462,-42.832),
                 (239.297,-41.848)]:
        yield x, 6.89, z, 10.1, .198, 1.27
    for z in [-82.421,-77.331,-72.026,-52.341,-47.347,-42.348]:
        yield 234.979, 10.27, z + .214, 20.46, .28, 1.65
    for z in [-50.07, -81.64]:
        yield 235.386, 7.384, z, 7.618, .272, 1.189
