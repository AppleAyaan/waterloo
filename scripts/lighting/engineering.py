"""Pearl Sullivan Engineering. Luminaires on the common E5 and E7 plan grid."""

levels = [.059, 4.24, 8.61, 12.98, 17.35, 21.72, 26.09]

def emitter(u, height, v, power=8.54, tint=.325, spread=1.18):
    dx = (u-35.276)*.0755468
    dz = (v-6.12)*.07315 - 43.537
    return (365.14+dx*.99974+dz*.0228, height, -32.37+dz*.99974-dx*.0228,
            power, tint, spread)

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
    for v in [199, 267, 328, 393, 459, 509]:
        yield emitter(819, 3.102, v)
    for v in [586, 654]:
        for u in [465, 529, 585, 640, 703, 761, 824, 881, 936, 990]:
            yield emitter(u, 3.044, v, 8.81)
    # IDEA Clinic, Coffee and Donuts, outer foyer
    for v in [705, 757, 812, 879, 932, 986]:
        for u in [458, 508, 553, 589, 691, 923]:
            yield emitter(u, 3.105, v, 8.792, .291)
    for v in [783, 841, 889, 947]:
        yield emitter(538, 2.833, v, 6.66, .41)
    for u in [653, 732, 812, 879]:
        for v in [871, 936, 1006, 1093]:
            yield emitter(u, 3.113, v, 9.891, .24, 1.449)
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
    for v in [414, 471, 526]:
        for u in [784, 855]:
            yield emitter(u, 7.236, v, 9.898, .411)
    for n,y in enumerate(levels[1:], 2):
        for u in [658 if 2 < n < 7 else 687, 925]:
            for v in [116, 182, 259, 335, 413, 485, 563, 642, 723, 794, 864, 967, 1026, 1103, 1166]:
                yield emitter(687 if u==658 and v>536 else u, y+2.671, v, 8.828)
        for u in [739, 802, 865]:
            for v in [86, 1190]:
                yield emitter(u, y+2.677, v)
        for u in [627, 697, 762, 825, 888, 946]:
            for v in [579, 655]:
                yield emitter(u, y+2.747, v, 8.928, .26)
