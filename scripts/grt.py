"""Build Waterloo bus paths from the Region of Waterloo static GRT feed."""
import json
import math
import sys
import subprocess
from grt_boardwalk import boardwalk
from grt_columbia import columbia
from grt_king import king
from grt_university import university
from grt_conestoga import conestoga
from grt_waterloo import interline, waterloo
from pathlib import Path

from grt_lanes import Feed, Lanes
from grt_erb import caroline_south, caroline_north


def join(*sections):
    out = []
    for section in sections:
        for row in section:
            point = list(row)
            if out and math.dist(out[-1][:2], point[:2]) < .22:
                if len(point) == 3:
                    out[-1] = point
                continue
            out.append(point)
    return out


class Network:
    def __init__(self, feed, shapes):
        self.feed = Feed(feed, shapes)
        self.lanes = Lanes(self.feed)
        self.lines = []
        self.names = {}

    def block(self, path, changes, interval, offset):
        """One continuous vehicle duty. Only the headsign changes at a through stop."""
        if math.dist(path[0][:2], path[-1][:2]) < .22:
            path.pop()
        start = next(i for i, row in enumerate(path)
                     if len(row) == 3 and row[2] == changes[0][0])
        rows = path[start:] + path[:start]
        calls, knots = [], []
        change = 0
        for i, row in enumerate(rows):
            knots.extend(round(v * 100) for v in row[:2])
            if len(row) < 3:
                continue
            sid = row[2]
            self.names[sid] = self.feed.sites[sid][0].replace("University Of", "University of")
            call = [i, sid]
            if change < len(changes) and sid == changes[change][0]:
                call.extend(changes[change][1:])
                change += 1
            calls.append(call)
        if change != len(changes):
            raise ValueError(f"Unreached route change {changes[change]}")
        self.lines.append(dict(interval=interval, offset=offset, calls=calls, points=knots))

    def through(self, inbound, outbound, sid):
        a, b = inbound[-1], outbound[0]
        if math.dist(a[:2], b[:2]) > 12:
            raise ValueError(f"Unconnected terminal {sid}")
        p = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, sid]
        inbound[-1] = outbound[0] = p

    def erb(self):
        terminal = boardwalk(5)
        section = self.lanes.section
        north, south = king(7, 0), king(7, 1)
        nb = [p for p in north if 1380 < p[1] < 1740]
        sb = [p[:2] if p[2:] == [4048] else p for p in south if 1110 < p[1] < 1736]
        sb = [p for p in sb if p[1] < 1460] + [
            [1244.99, 1464.22], [1239.30, 1474.95], [1236.68, 1482.51],
            [1234.65, 1490.28, 4015], [1232.76, 1498.08], [1230.82, 1509.05],
        ] + [p for p in sb if p[1] > 1510]
        east = join(section(50024, terminal[-1], caroline_south[0]), caroline_south,
                    [[1160.5, 1755.22], [1166.18, 1751.11], [1170.84, 1745.64],
                     [1174.41, 1739.23]], nb, section(50024, start=nb[-1]))
        west = join(section(50021, end=sb[0]), sb,
                    [[1164.51, 1741.3], [1161.95, 1745.14], [1156.55, 1749.91]],
                    caroline_north, section(50021, caroline_north[-1], terminal[0]))
        self.through(east, west, 2434)
        self.block(join(terminal, east, west), [
            (4003, 5, "Daniel / Bloomingdale"),
            (2434, 5, "The Boardwalk"),
        ], 212, 19)

    def bathurst(self):
        terminal = conestoga(14)
        out = self.lanes.section(140012, start=terminal[-1])
        back = self.lanes.section(140014, end=terminal[0])
        self.through(out, back, 1219)
        self.block(join(terminal, out, back), [
            (3800, 14, "Northland / Rupert"),
            (1219, 14, "Conestoga Station"),
        ], 212, 73)

    def columbia(self):
        terminal = conestoga(31)
        a, b = columbia(31, 0)
        c, d = columbia(31, 1)
        east = join(self.lanes.section(310046, end=a[0]), a, waterloo(31, 0), b,
                    self.lanes.section(310046, b[-1], terminal[0]))
        west = join(self.lanes.section(310060, terminal[-1], c[0]), c, waterloo(31, 1), d,
                    self.lanes.section(310060, start=d[-1]))
        self.through(west, east, 4023)
        self.block(join(terminal, west, east), [
            (4005, 31, "Columbia / Sundew"),
            (4023, 31, "Conestoga Station"),
        ], 212, 30)

    def university(self, route, east, west, mall, board):
        c, b = conestoga(route), boardwalk(route)
        i, j = university(route, 0), university(route, 1)
        section = self.lanes.section
        self.block(join(c, section(west, c[-1], j[0]), j, section(west, j[-1], b[0]),
                        b, section(east, b[-1], i[0]), i, section(east, i[-1], c[0])), [
            (mall, route, "The Boardwalk"),
            (board, route, "Conestoga Station"),
        ], 212, 107 if route == 202 else 5)

    def campus(self):
        # Four pairs in the weekday GRT block data serve a common boarding
        # pole at UW. The west and east terminal throats are not turnarounds.
        section = self.lanes.section
        c9, b13 = conestoga(9), boardwalk(13)
        _, nine = columbia(9, 0)
        back, _ = columbia(9, 1)
        _, thirteen = columbia(13, 1)
        lake, _ = columbia(13, 0)
        up, down = university(19, 0), university(19, 1)
        campus = join(interline(30, 9), nine, section(90020, nine[-1], c9[0]), c9,
                      section(90004, c9[-1], back[0]), back, interline(9, 13), thirteen,
                      section(130025, thirteen[-1], b13[0]), b13, section(130029, b13[-1], lake[0]),
                      lake, interline(13, 19), up)
        ring = json.loads(subprocess.check_output(["node", "scripts/grt-ring.mjs"]))
        rows, changes = [], []
        for outward, inward, code, label, terminus in [
                (190039, 190041, "19A", "St. Jacobs Market", 3833),
                (190040, 190042, "19B", "Northfield", 3323)]:
            # The published diagonal through Parkside clips the corporate
            # campus. Follow the right-angle bend and both marked crossings.
            a = join(section(outward, up[-1], [1157.0, -2849]),
                     [[1156.9, -2879], [1156.2, -2888.1], [1154.5, -2892.56],
                      [1150.8, -2897.12], [1145.1, -2900.12], [1138.1, -2901.45],
                      [1074.7, -2903.05], [993, -2904.05], [966.4, -2903.91, 3325],
                      [916.1, -2902.92], [868.4, -2902.28], [861.0, -2903.01],
                      [855.85, -2905.34], [852.13, -2909.37], [850.45, -2914.69]],
                     section(outward, start=[849.8, -2923]))
            if code == "19A":
                b = join(section(inward, end=[844.45, -2931.65]),
                         [[844.74, -2912.68], [846.03, -2907.41],
                          [849.13, -2902.91], [853.85, -2899.83], [860.45, -2898.04],
                          [869.8, -2897.85], [921.4, -2898.5, 2364], [992.7, -2899.51],
                          [1074.7, -2898.49], [1136.45, -2896.99], [1142.27, -2895.75],
                          [1147.37, -2892.48], [1150.75, -2887.21], [1152.12, -2880.4]],
                         section(inward, [1152.21, -2842], down[0]))
            else:
                b = section(inward, end=down[0])
            self.through(a, b, terminus)
            rows = join(rows, campus, a, b, down, interline(19, 30), ring)
            changes.extend([(1078, 9, "Conestoga Station"), (1128, 9, "University of Waterloo"),
                            (1262, 13, "The Boardwalk"), (4002, 13, "University of Waterloo"),
                            (1223, code, label), (terminus, code, "University of Waterloo"),
                            (1264, 30, "Ring Road")])
        self.block(rows, changes, 212, 95)

    def save(self, file):
        payload = dict(names=self.names, lines=self.lines)
        Path(file).write_text(json.dumps(payload, separators=(",", ":")) + "\n")
        print(f"{len(self.lines)} blocks, {len(self.names)} platforms, {sum(len(b['calls']) for b in self.lines)} calls")


if __name__ == "__main__":
    net = Network(sys.argv[1], {50024, 50021, 90020, 90004, 130025, 130029,
        140012, 140014, 190039, 190041, 190040, 190042, 290039, 290040,
        310046, 310060, 2020021, 2020023})
    net.erb()
    net.bathurst()
    net.columbia()
    net.university(29, 290039, 290040, 1129, 4003)
    net.university(202, 2020021, 2020023, 3799, 4001)
    net.campus()
    net.save("public/grt.json")
