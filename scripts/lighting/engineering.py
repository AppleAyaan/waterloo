"""Pearl Sullivan Engineering. Luminaires on the common E5 and E7 plan grid."""

levels = [.059, 4.24, 8.61, 12.98, 17.35, 21.72, 26.09]

def emitter(u, height, v, power=8.54, tint=.325, spread=1.18):
    dx = (u-35.276)*.0755468
    dz = (v-6.12)*.07315 - 43.537
    return (365.14+dx*.99974+dz*.0228, height+2.195, -32.37+dz*.99974-dx*.0228,
            power, tint, spread)

# 3818 crosses the overlap of the E3 and E5 volumes. Use the same lens
# centres in both bakes all the way to the two linear runs in 3812.
def overpass():
    for x, z in [
        (303.173, 32.46), (306.037, 31.75), (311.93, 30.297),
        (314.876, 29.57), (320.769, 28.117), (323.716, 27.39),
        (329.609, 25.937), (332.555, 25.21), (338.448, 23.756),
        (341.395, 23.03), (347.288, 21.576), (350.234, 20.85),
        (356.127, 19.396), (359.074, 18.67), (363.648, 16.911),
        (365.447, 15.389), (367.739, 11.384), (368.101, 9.113),
        (368.059, 5.688),
    ]:
        yield x, 13.679, z, 6.826, .169, 1.246
    for v in [713, 762, 811, 860, 909, 958, 1007, 1056, 1085]:
        for u in [54, 100]:
            yield emitter(u, 11.512, v, 4.379, .309, 1.094)


def lights():
    # North lobby, donor wall and atrium. The graduated light panels on
    # the underside of the folded stair follow each offset half landing.
    for u in [514, 568]:
        for v in [85, 123, 172]:
            yield emitter(u, 3.21, v, 7.62, .28)
    for v in [212, 263, 320, 374, 423, 480]:
        yield emitter(476, 4.75, v, 17.29, .37, 1.58)
        yield emitter(581, 5.91, v, 22.34, .329, 2.14)
    for u, v, floor in [(498, 484, 1), (498, 755, 2), (498, 544, 3),
                        (498, 755, 4), (566, 755, 5)]:
        y = (levels[floor]+levels[floor+1])/2
        yield emitter(u, y-.623, v, 17.74, .387, 1.44)
    # RoboHub, upper window and east hall
    for u in [626, 678, 722]:
        for v in [424, 471, 528]:
            yield emitter(u, 7.32, v, 17.62, .152, 1.88)
        for v in [170, 343, 386]:
            yield emitter(u, 3.123, v)
    for v in [217, 295, 367, 433, 502]:
        yield emitter(819, 3.102, v)
    for u in [777, 822, 862, 902, 942, 987]:
        yield emitter(u, 3.111, 170, 7.226)
    # Quiet study, the pair of Outreach classrooms and the operable
    # partition. The strips break either side of the curtain track.
    def outreach(x, z, power=8.4):
        return emitter(908-z/.0755468, levels[0]+2.918, 185+x/.07315,
                       power, .196, 1.309)
    for z in [-5.683, -2.968, -.436, 2.996]:
        for x in [1.567, 4.645, 7.786, 10.878, 13.457, 16.179, 19.525, 22.228, 25.305]:
            if z < 0 or x > 9.485:
                yield outreach(x, z)
    for z in [9.944, 12.061, 14.229, 16.684, 18.996, 21.293]:
        for x in [1.867, 4.921, 7.722]:
            yield outreach(x, z, 8.083)
    for v in [586, 654]:
        for u in [465, 529, 585, 640, 703, 761, 824, 881, 936, 990]:
            yield emitter(u, 3.044, v, 8.81)
    # Coffee and Donuts, outer foyer
    for v in [705, 757, 812, 879, 932, 986]:
        for u in [458, 508, 553, 589]:
            yield emitter(u, 3.105, v, 8.792, .291)
    for v in [783, 841, 889, 947]:
        yield emitter(538, 2.833, v, 6.66, .41)
    # Ground studios. Offsets match the strips between the white service
    # trays in each bay. The narrower wing continues into the test frames.
    def studio(x, z, power=9.43):
        return emitter(908-z/.0755468, levels[0]+2.849, 830+x/.07315,
                       power, .214, 1.314)
    for z in [.927, 3.536, 6.326, 9.167, 12.087, 14.767, 17.133]:
        for x in [1.925, 5.138, 8.562, 12.126, 15.561, 19.164, 23.682, 26.233, 29.221]:
            yield studio(x, z)
    for z in [19.107, 21.371]:
        for x in [.975, 4.379, 7.552, 23.289, 26.206, 29.264]:
            yield studio(x, z, 8.098)
    yield studio(11.586, 21.037, 8.027)
    for x in [-8.195, -4.835, -1.385, 2.097, 5.554, 8.682]:
        yield studio(x, -1.62, 8.915)
    for z in [-3.919, -6.147]:
        for x in [-3.698, -.917, 2.224, 5.341]:
            yield studio(x, z, 8.262)
    # Upper bridges. The two outer ones admit light from both end walls.
    for y in levels[2:]:
        for v in [165, 648, 988]:
            for u in [464, 518, 567]:
                if y > 26 and (u < 540 or v != 648):
                    continue
                yield emitter(u, y-.828, v, 11.45, .206, 1.289)
        for v in [231, 268, 338, 393, 452, 517]:
            yield emitter(613, y+2.552, v, 6.772, .57)
        for v in [239, 367, 521, 786, 913]:
            yield emitter(518, y+2.89, v, 26.26, .07, 3.46)
    # Events, Pitch and Conrad
    for v in [82, 134, 713, 761, 818, 873, 932, 985]:
        for u in [471, 521, 570]:
            yield emitter(u, 7.246, v, 8.369, .325, 1.332)
    for v in [229, 284, 339, 395, 451, 512]:
        yield emitter(449, 7.21, v, 7.46, .393)
    for v in [579, 659]:
        for u in [486, 552]:
            yield emitter(u, 7.487, v, 8.727)
    # The two halves of 2317 and the Hub have four runs. 2324 and
    # 2328 use shorter fittings that stop before the recessed doors.
    def conrad(x, z, h=3.02, power=8.6):
        return emitter(908-z/.0755468, levels[1]+h, 185+x/.07315,
                       power, .226, 1.272)
    for z in [1.526, 3.96, 6.397, 8.833]:
        for x in [1.565, 4.714, 7.751, 10.727, 13.277, 16.09, 19.229, 22.253, 25.309]:
            if z > 8 and x == 13.277:
                continue
            yield conrad(x, z)
    for x in [-10.99, -7.491, -4.697]:
        for mid in [2.735, 12.699]:
            for dz in [-3.047, 0, 3.047]:
                yield conrad(x, mid+dz, 2.987, 9.1)
    for z in [1.516, 4.683, 7.763, 10.852, 13.987]:
        yield conrad(-1.112, z, 2.844, 6.952)
    for x in [17.388, 20.767, 24.146]:
        yield conrad(x, 10.568, 2.844, 6.741)
    for z in [9.916, 13.64]:
        yield conrad(14.416, z, 2.844, 6.992)
    for x in [1.943, 5.262]:
        for z in [11.275, 13.708]:
            yield conrad(x, z, 2.89)
    for x in [1.576, 4.521, 7.526, 10.702, 14.058]:
        for dz in [-1.105, 1.105]:
            yield conrad(x, 20.375+dz, 2.687, 7.73)
    # 2409 and the six breakouts across 2849. Keep the glass line
    # clear for spill from the existing event room and hallway.
    for z in [1.527, 3.962, 6.4, 8.838, 11.278, 13.716]:
        for x in [1.474, 4.69, 7.933, 11.176]:
            yield emitter(908-z/.0755468, levels[1]+3.197, 830+x/.07315,
                          9.206, .23, 1.366)
    for x in [-8.864, -5.911, -2.266, 2.114, 5.539, 9.014]:
        for z in [19.106, 21.314]:
            yield emitter(908-z/.0755468, levels[1]+2.759, 830+x/.07315,
                          8.314, .248, 1.256)
    # Floor seven has its own ceiling plan, separate from the studios.
    # Keep the line of fittings either side of the partition in Faculty
    # Hall and two short rows in the smaller room on passage 7851.
    def faculty(x, z, h=2.757, power=8.63):
        return emitter(908-z/.0755468, levels[6]+h, 185+x/.07315,
                       power, .217, 1.339)
    for z in [2.293, 5.325, 7.311, 9.286, 11.305, 14.183]:
        for x in [16.614, 19.216, 21.842, 24.466, 27.067]:
            yield faculty(x, z, 2.913, 8.574)
    for z in [1.68, 3.986, 6.292, 8.598]:
        for x in [52.293, 55.484]:
            yield faculty(x, z, 2.767, 8.935)
    for z in [5.739, 7.536, 9.335]:
        for x in [-4.158, -1.318]:
            yield faculty(x, z)
    for z in [6.407, 8.861]:
        yield faculty(69.989, z, 2.69, 9.726)
    for x in [-7.031, 7.839, 58.888, 72.718]:
        for z in [1.756, 5.722, 9.689, 13.811]:
            yield faculty(x, z, 2.891, 9.071)
    for z in [-1.133, 16.618]:
        for x in [-5.107, -.766, 3.575, 7.914, 12.254, 16.596, 20.938,
                  25.01, 30.441, 34.348, 40.135, 44.703, 49.046, 53.385,
                  57.731, 62.068, 66.412, 70.748]:
            yield faculty(x, z, 2.891, 8.934)
    for x in [30.794, 34.445]:
        for z in [-4.799, 1.977, 5.896, 9.811, 13.597, 20.261]:
            yield faculty(x, z, 2.891, 9.461)
    for n,y in enumerate(levels[1:6], 2):
        for u in [658 if 2 < n < 7 else 687, 925]:
            for v in [116, 182, 259, 335, 413, 485, 563, 642, 723, 794, 864, 967, 1026, 1103, 1166]:
                if n == 2 and (v < 165 or (u==687 and 413 <= v <= 554)):
                    continue
                yield emitter(687 if u==658 and v>536 else u, y+2.671, v, 8.828)
        for u in [739, 802, 865]:
            for v in [66 if n in [4, 5] else 86, 1239 if n == 4 else 1190]:
                if n == 2 and v < 165:
                    continue
                yield emitter(u, y+2.677, v)
        for u in [627, 697, 762, 825, 888, 946]:
            for v in [579, 655]:
                yield emitter(u, y+2.747, v, 8.928, .26)
    # E7 3343 and 3353. Sample the five recessed LED runs over each
    # audience plus the separate strip above their shared landing.
    def theatre(x, z, h, power):
        return emitter(908-z/.0755468, levels[2]+h, 103+x/.07315,
                       power, .213, 1.352)
    for mirror in (False, True):
        for z in [1.837, 4.876, 7.923, 10.966, 14.016]:
            stations = [4.456, 7.923, 11.39, 14.632]
            if z > 2:
                stations.insert(0, 1.445)
            if z > 13:
                stations = [1.72, 4.524, 7.102, 9.822]
            for x in stations:
                yield theatre(32.9175-x if mirror else x, z, 3.333, 8.976)
    for x in [14.878, 17.93]:
        yield theatre(x, 12.961, 3.29, 7.689)
    # Five lecture halls with paired rear entries. Emit from the
    # length of each strip, with lower output beneath the rear soffits.
    for floor, start, centre in [(4, 82.33, 8.61), (4, 317.67, 8.604),
                                 (4, 830, 8.239),
                                 (5, 82.33, 8.61), (5, 317.67, 8.604)]:
        y = levels[floor-1]
        for z in [1.837, 4.876, 7.923, 10.966, 14.016]:
            for dx in [-6.715, -3.357, 0, 3.357, 6.715]:
                yield emitter(908-z/.0755468, y+3.316, start+(centre+dx)/.07315,
                              8.988 if z < 14 else 8.474, .214, 1.31)
    for offset in [0, 7.7435]:
        for z in [1.872, 5.872]:
            for x in [1.79, 4.835, 7.881, 10.926]:
                yield emitter(908-(offset+z)/.0755468, levels[3]+3.036,
                              1055.4+x/.07315, 9.393, .218, 1.399)
    # E5. Long suspended strips above the open Sedra design bays.
    for u in [64, 132, 197, 251]:
        for v in [98, 169, 231, 299, 367, 432, 508]:
            yield emitter(u, 7.02, v, 18.521, .163, 1.574)
    for u in [131, 188, 248, 311, 361]:
        for v in [575, 654]:
            yield emitter(u, 7.248, v, 9.447, .276, 1.239)
    for u in [43.1, 82.86]:
        for v in [562.4, 596.2, 630.4, 665.2]:
            yield emitter(u, 7.239, v, 4.796, .257, 1.053)
    for v in [571, 618, 665]:
        yield emitter(414, 7.283, v, 8.15, .261, 1.12)
    # South corridor and Commons. Their suspended pendants run along
    # the X direction on sheet 02, where the old bays used cross strips.
    def commons(x, z, power=8.41, h=2.822):
        return emitter(436-z/.0755468, levels[1]+h, 687+x/.07315,
                       power, .268, 1.255)
    for z in [13.471, 16.844, 20.09, 23.61, 26.137, 28.483]:
        for x in [9.46, 13.05, 16.63, 20.215]:
            yield commons(x, z)
    for z in [8.682, 11.522]:
        for x in [16.394, 20.454]:
            yield commons(x, z)
    for z in [1.724, 3.922]:
        for x in [2.657, 7.024, 10.515, 21.824, 24.66, 27.98]:
            yield commons(x, z, 7.5 if x == 2.657 else 5.31)
    for x in [2.67, 6.604, 10.511, 14.449, 18.372, 22.289, 26.201]:
        yield commons(x, 6.384, 8.46)
    for z in [24.078, 27.841]:
        yield commons(5.99, z, 8.24)
        yield commons(2.12, z, 7.39)
    yield commons(9.994, 9.997)
    for z in [16.82, 19.8, 22.478, 25.711, 28.458]:
        for x in [24.845, 28.11]:
            yield commons(x, z, 8.81, 3.13)
    # E5 level 3. Fixtures split around the two deep transverse beams.
    # Bring the diffuse centre below each projector case and the tile.
    def mme(x, z, power=8.31):
        return emitter(337-z/.0755468, levels[2]+2.827, 793+x/.07315,
                       power, .236, 1.246)
    for x in [1.404, 3.327, 5.224, 8.071, 9.983,
              12.904, 14.82, 16.742, 18.652, 20.062]:
        for z in [2.39, 5.521, 8.705, 11.904, 15.102]:
            yield mme(x, z, 7.786 if x in [1.404, 20.062] else 8.112)
    for x in [-24.418, -21.878, -19.337]:
        for z in [2.118, 5.422]:
            yield mme(x, z, 9.186)
    for x in [-7.284, -3.912]:
        yield mme(x, 20.364, 6.388)
    # LED markers under the folded stair and the illuminated treads.
    for y in levels[1:5]:
        for u, offset in [(157, .18), (195, 1.11), (237, 2.19),
                          (276, 3.29), (316, 4.37)]:
            yield emitter(u, y+offset-.595, 622, 4.843, .168, .791)
            for v in [611, 633]:
                yield emitter(u, y+offset+.681, v, 3.582, .133, .714)
    for n, y in enumerate(levels[2:6], 3):
        for v in [570, 649]:
            for u in [119, 178, 240, 313, 365, 411]:
                yield emitter(u, y+2.772, v, 9.216, .261, 1.293)
        if n in [3, 6]:
            for v in [573, 626]:
                for u in [54, 91]:
                    yield emitter(u, y+2.708, v, 8.438, .244)
        for v in [168, 986]:
            for u in ([389, 421] if v == 986 and n == 3 else [188, 261, 322, 389, 421]):
                yield emitter(u, y+2.79, v, 7.263, .266)
        for v in [43, 114, 179, 244, 319, 388, 451, 514]:
            yield emitter(214 if n == 6 else 120, y+2.76, v)
            yield emitter(351, y+2.753, v)
        for v in [713, 774, 844, 913, 973, 1038]:
            if n != 3:
                yield emitter(120, y+2.799, v)
            if n != 3 or v < 1003:
                yield emitter(352, y+2.779, v)
    yield from (p for p in overpass() if p[0] > 353)
    # E7 – E6 link. The three sections of ceiling follow the skew in plan.
    for x,z in [(437.18,-31.533),(439.22,-31.594),(441.45,-31.631),
                (443.4,-31.695),(445.73,-31.74),(448.91,-31.583),
                (451.88,-31.392),(454.82,-31.149),(457.7,-30.923),
                (460.64,-30.857),(463.28,-30.738),(465.52,-30.623),
                (467.77,-30.619),(469.87,-30.738)]:
        yield x,13.681,z,6.58,.283,1.41
    yield from woodbridge()

def woodbridge():
    from math import cos, sin
    c,s=cos(.02125),sin(.02125)
    def lamp(u,v,y,p=7.86,w=.358,r=1.39):
        return (465.04+.01782*(u*c+v*s),y+2.195,-34.96+.01782*(v*c-u*s),p,w,r)
    for u in [206,1945]:
        yield lamp(u,198,3.112)
        yield lamp(u,311,3.112)
    for i, y in enumerate([.059,4.372,8.61,13.026,17.423]):
        for u in [385,581,781,972,1171,1367,1563,1759]:
            if i==1 and 440<u<1712:
                yield lamp(u,181,y+2.534,19.32,.281,2.11)
            else:
                yield lamp(u,181,y+2.603,11.4,.438,1.615)
        for u in [344,520,672,820,969,1133,1321,1477,1635,1793]:
            yield lamp(u,336,y+2.982,5.183,.427,1.042)
        for u,v in [(347,504),(820,517),(1042,642),(1799,501)]:
            yield lamp(u,v,y+2.986)
        for flip in [False,True]:
            def hand(u):
                return 2152-u if flip else u
            yield lamp(hand(236),468,y+2.494,5.54,.275)
            yield lamp(hand(147),477,y+2.028,5.87,.317)
            if i==4:
                continue
            yield lamp(hand(91),641,y+4.354,7.17,.25)
            yield lamp(hand(241),631,y+3.343,5.144,.24)
