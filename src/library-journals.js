import { westernStudies } from "./porter-study";
import { PI, textures as t } from "./build";
import { axes } from "./plan";
import {
  partition,
  closedBay,
  taskLight,
  armchair,
  desk,
  studyChair,
} from "./student-room";
import { monitor, groupTable, carrel } from "./library-stacks";
import { glassLine, copier, computers, counterRun } from "./library-main";
import { range } from "./bookcase";
import { levels } from "./library-floor";

const violet = "#373169",
  shell = 0xe8e4db,
  pewter = 0x8f8c8c;
function arch(b, x, z, w, h, a, label) {
  const { point } = axes(x, z, a);
  for (const u of [-w * 0.5, w * 0.5]) {
    const [X, Z] = point(u, 0);
    b.box(X, 1.14, Z, 0.093, 2.28, 0.222, 0x9a9894, a);
  }
  b.box(x, (2.278 + h) / 2, z, w + 0.069, h - 2.278, 0.131, shell, a);
  b.box(x, 2.298, z, w + 0.158, 0.108, 0.219, 0x92908d, a);
  const [u, v] = point(0, 0.15);
  if (label)
    b.sign(
      u,
      2.598,
      v,
      Math.max(1.03, Math.min(label.length * 0.179, 3.73)),
      0.307,
      a,
      label,
      violet,
    );
}
function conference(b, h) {
  const wall = (x, z, u, v) => partition(b, [x, z], [u, v], h);
  wall(67.237, 165.481, 67.237, 172.934);
  wall(67.237, 172.934, 69.52, 172.934);
  wall(69.52, 172.934, 69.52, 177.211);
  wall(74.825, 165.481, 74.825, 177.211);
  glassLine(b, [69.52, 177.211], [70.987, 177.211], h, 1);
  glassLine(b, [73.398, 177.211], [74.825, 177.211], h, 1);
  b.box(72.191, 2.278, 177.211, 2.496, 0.139, 0.11, pewter);
  b.box(
    72.192,
    2.857,
    177.211,
    2.425,
    1.018,
    0.044,
    0xedfafa,
    0,
    0,
    0,
    t.insideGlass,
  );
  // White oval lettering above the two glass leaves.
  b.panel(
    72.187,
    2.766,
    177.305,
    1.537,
    0.462,
    0,
    (g, w, h) => {
      g.fillStyle = violet;
      g.beginPath();
      g.ellipse(w * 0.5, h * 0.5, w * 0.492, h * 0.481, 0, 0, PI * 2);
      g.fill();
      g.fillStyle = "#fff";
      g.textAlign = "center";
      g.font = "bold 47px Arial";
      g.fillText("Learning lab", w * 0.5, h * 0.614);
    },
    512,
  );
  for (const x of [70.921, 73.442]) {
    b.box(x, 2.274, 177.293, 0.363, 0.097, 0.158, pewter);
    b.box(x, (2.283 + h) / 2, 177.216, 0.072, h - 2.283, 0.106, pewter);
  }
  // Blinds are behind the tables and line up with the cut-outs in the north wall.
  for (const x of [67.932, 69.581, 71.23, 72.879, 74.528]) {
    b.box(x, 2.247, 165.759, 1.011, 2.07, 0.063, 0x993555);
    b.box(x, 1.21, 165.764, 1.06, 0.047, 0.107, 0x722d47);
  }
  b.pole(71.244, 2.426, 165.832, 0.437, 0.076, 0x29292a, 0, PI / 2);
  b.pole(71.244, 2.426, 165.884, 0.393, 0.026, 0xf0e9d2, 0, PI / 2);
  b.box(71.239, 2.454, 165.902, 0.017, 0.175, 0.016, 0x2e2d2d, 0, 0, 0.343);
  b.box(71.298, 2.435, 165.906, 0.129, 0.015, 0.016, 0x2e2d2d);
  for (const [x, z, a] of [
    [68.964, 167.604, 0.704],
    [72.911, 167.684, -0.464],
    [69.176, 170.953, -0.57],
    [73.096, 171.272, 0.539],
    [72.442, 174.163, 0.312],
  ])
    desk(b, x, z, 1.922, a, 2);
  for (const [x, a] of [
    [67.349, PI / 2],
    [74.711, -PI / 2],
  ]) {
    b.box(x, 1.883, 169.333, 2.515, 1.409, 0.125, 0x3c3d42, a);
    b.box(
      x + Math.sin(a) * 0.071,
      1.883,
      169.333,
      2.408,
      1.297,
      0.024,
      0x303844,
      a,
    );
  }
  b.box(70.235, 0.701, 174.334, 1.314, 0.077, 1.156, 0xbbad94);
  b.box(70.232, 0.337, 174.334, 0.448, 0.676, 0.784, pewter);
  b.walls.rect(70.235, 174.334, 1.308, 1.152, false);
  monitor(b, 70.204, 174.232, 0, 0.748);
  for (const x of [70.201, 72.089, 73.913]) {
    for (let k = 0; k < 4; k++)
      b.box(
        x,
        0.005,
        175.993 - k * 2.342,
        0.408,
        0.009,
        1.754,
        k % 2 === 1 ? 0x9f666b : 0x303238,
      );
  }
}
function sims(b, h) {
  // Reading room front is a wall of sloping magazine racks with low doors below.
  const left = 76.467,
    right = 84.992;
  b.box(80.715, 0.432, 194.571, right - left, 0.861, 0.521, 0x64574b);
  b.walls.add([left + 0.119, 194.527], [right - 0.046, 194.527], 0.358);
  for (let j = 0; j < 10; j++) {
    b.box(
      left + 0.425 + j * 0.852,
      0.482,
      194.846,
      0.839,
      0.695,
      0.048,
      0x7c7064,
    );
    b.box(
      left + 0.758 + j * 0.852,
      0.734,
      194.878,
      0.08,
      0.039,
      0.023,
      0x433932,
    );
  }
  b.box(80.723, 1.556, 194.438, 8.546, 1.54, 0.238, 0x796e5a);
  b.box(80.733, 0.089, 194.58, 8.584, 0.154, 0.365, 0x2f2b29);
  const sample = [
    [0, 0, 0],
    [1, 0, 4],
    [3, 0, 2],
    [4, 0, 5],
    [6, 0, 1],
    [7, 0, 4],
    [10, 0, 6],
    [13, 0, 1],
    [20, 0, 3],
    [23, 0, 2],
    [25, 0, 4],
    [26, 0, 6],
    [28, 0, 7],
    [1, 1, 3],
    [2, 1, 2],
    [3, 1, 6],
    [7, 1, 4],
    [9, 1, 5],
    [12, 1, 2],
    [14, 1, 0],
    [20, 1, 1],
    [21, 1, 4],
    [24, 1, 3],
    [28, 1, 5],
    [0, 2, 6],
    [2, 2, 5],
    [6, 2, 4],
    [7, 2, 1],
    [8, 2, 0],
    [11, 2, 3],
    [13, 2, 4],
    [15, 2, 7],
    [19, 2, 3],
    [25, 2, 5],
    [27, 2, 6],
    [28, 2, 3],
  ];
  const covers = [
    "#805842",
    "#406779",
    "#c28436",
    "#af4234",
    "#f1e0c3",
    "#3c5454",
    "#ece9e1",
    "#3a3442",
  ];
  for (let row = 0; row < 3; row++) {
    const y = 0.82 + 0.482 * row;
    for (let j = 0; j < 8; j++) {
      const c = [
        0x88837b, 0x9f9283, 0xbab3a0, 0xb2a777, 0x867967, 0x939494, 0x97989a,
        0x6c6763,
      ][j];
      b.box(
        left + 0.524 + j * 1.066,
        y + 0.233,
        194.67,
        1.055,
        0.498,
        0.084,
        c,
        0,
        -0.463,
      );
    }
    b.box(80.728, y, 194.841, 8.579, 0.061, 0.216, 0x605649);
    b.box(80.728, y + 0.034, 194.949, 8.577, 0.061, 0.021, 0x888177);
    b.panel(
      80.715,
      y + 0.228,
      194.831,
      8.526,
      0.387,
      0,
      (g, W, H) => {
        const dx = W / 30;
        for (const [j, k, e] of sample) {
          if (k !== row) continue;
          const x = j * dx + 14;
          g.fillStyle = covers[e];
          g.fillRect(x, H * 0.1, dx * 0.765, H * 0.86);
          g.fillStyle = covers[(e + 4) % 8];
          g.fillRect(x + 4, H * 0.33, dx * 0.638, H * 0.526);
          g.fillStyle = e === 4 || e === 6 ? "#362d2c" : "#fffaea";
          g.font = "bold 13px Georgia";
          g.fillText(
            ["ART", "SKY", "CITY", "TIME", "NORTH", "ARTS", "LIFE", "SPACE"][e],
            x + 3,
            H * 0.268,
            dx * 0.683,
          );
          g.beginPath();
          g.arc(x + dx * 0.357, H * 0.544, dx * 0.174, 0, PI * 2);
          g.fill();
          g.fillRect(x + 4, H * 0.806, dx * 0.381, 2);
        }
      },
      2048,
    ).rotation.x = -0.463;
  }
  b.sign(
    81.198,
    2.511,
    194.321,
    3.71,
    0.384,
    0,
    "Peter and Betty Sims Reading Room",
    violet,
  );
  for (const [x, z, a] of [
    [79.167, 196.083, 0.549],
    [81.486, 196.264, -0.474],
    [83.932, 196.239, -0.696],
    [78.442, 199.079, 2.46],
    [81.143, 198.978, 3.172],
    [83.662, 199.037, 3.755],
  ]) {
    armchair(b, x, z, a, 0x674531);
    b.walls.add([x, z], [x, z], 0.39, false);
  }
  for (const x of [80.245, 82.797]) {
    b.pole(x, 0.497, 197.581, 0.703, 0.082, 0x986842);
    b.pole(x, 0.251, 197.581, 0.336, 0.487, 0x715138);
    b.walls.add([x, 197.581], [x, 197.581], 0.352, false);
  }
  b.box(85.892, 0.447, 197.248, 0.398, 0.842, 5.581, 0xdcd9ce);
  for (let k = 0; k < 41; k++)
    b.box(85.852, 0.863, 194.6 + k * 0.13, 0.197, 0.03, 0.072, 0x70685e);
  b.walls.rect(85.892, 197.248, 0.386, 5.618, false);
}
function geospatial(b, h) {
  const wall = (x, z, u, v) => partition(b, [x, z], [u, v], h);
  wall(74.822, 169.003, 86.34, 169.003);
  for (const x of [78.666, 83.328]) wall(x, 165.473, x, 168.998);
  for (const x of [76.429, 80.791, 84.936])
    closedBay(b, x, 169.006, 0.945, 0, "");
  wall(74.82, 177.172, 74.82, 180.57);
  wall(74.82, 180.57, 75.531, 181.439);
  wall(76.32, 182.419, 76.532, 182.712);
  wall(76.532, 182.712, 77.818, 181.953);
  wall(76.532, 182.712, 76.532, 184.381);
  wall(77.818, 181.953, 78.993, 181.953);
  wall(77.818, 181.953, 77.818, 184.381);
  wall(76.231, 184.381, 77.818, 184.381);
  wall(78.993, 181.953, 86.331, 181.953);
  arch(b, 75.926, 181.929, 1.258, h, -0.893, "Geospatial Centre");
  range(b, 76.853, 171.082, 3.127, 0, 4);
  range(b, 75.408, 174.718, 4.621, PI / 2, 4);
  range(b, 84.645, 173.783, 5.002, PI / 2, 5);
  range(b, 85.97, 174.033, 5.898, PI / 2, 5);
  b.box(77.918, 0.568, 174.511, 1.785, 1.131, 3.397, 0xb4a593);
  for (let j = 0; j < 8; j++) {
    for (const s of [-1, 1]) {
      b.box(
        77.918 + 0.91 * s,
        0.116 + 0.125 * j,
        174.511,
        0.093,
        0.108,
        3.352,
        0xc8baac,
      );
      for (const z of [173.566, 175.456])
        b.box(
          77.918 + 0.977 * s,
          0.128 + 0.125 * j,
          z,
          0.058,
          0.035,
          0.352,
          0x575858,
        );
    }
  }
  b.walls.rect(77.918, 174.511, 1.922, 3.43, false);
  desk(b, 81.231, 174.974, 5.632, PI / 2, 5);
  computers(b, 82.765, 181.414, 6.594, PI, 4);
  b.box(76.61, 0.758, 179.29, 1.731, 0.079, 0.937, 0xb3a58c);
  b.box(76.601, 0.361, 179.331, 1.416, 0.718, 0.471, 0xafa595);
  b.walls.rect(76.619, 179.29, 1.721, 0.938, false);
  monitor(b, 76.63, 179.328, PI, 0.801);
}
function westWing(b, h) {
  westernStudies(b, h);
  computers(b, 45.074, 166.142, 3.61, 0, 2);
  b.box(46.723, 0.164, 168.512, 1.829, 0.183, 0.751, 0x3c3c41);
  b.box(46.755, 0.273, 168.512, 1.475, 0.054, 0.619, 0x5b5b5c);
  b.tube([47.449, 0.267, 168.552], [47.235, 1.311, 168.541], 0.096, pewter);
  b.box(47.177, 1.268, 168.52, 0.293, 0.052, 0.576, 0x393849, -PI / 2, -0.47);
  b.walls.rect(46.723, 168.512, 1.768, 0.74, false);
  // Shorter runs of government publications on either side of the rooms.
  for (let i = 0; i < 17; i++) range(b, 45.898, 170.526 + i * 1.505, 4.442);
  b.sign(
    43.619,
    1.746,
    182.568,
    0.541,
    0.261,
    -PI / 2,
    "Gov. Docs",
    "#e2d8c2",
    "#292821",
  );
}
function studyHub(b, h) {
  const wall = (x, z, u, v) => partition(b, [x, z], [u, v], h);
  wall(49.535, 165.491, 49.535, 177.161);
  wall(49.535, 177.161, 69.518, 177.161);
  wall(49.535, 177.161, 49.535, 179.253);
  wall(49.535, 179.253, 51.784, 179.253);
  wall(51.784, 179.253, 51.784, 177.164);
  wall(55.279, 177.173, 55.279, 184.078);
  wall(55.279, 184.078, 56.315, 184.078);
  wall(56.315, 184.078, 56.315, 185.74);
  wall(56.315, 185.74, 58.177, 185.74);
  wall(58.177, 185.74, 58.177, 184.066);
  wall(58.177, 184.066, 66.297, 184.066);
  wall(66.297, 184.066, 66.297, 177.175);
  for (const x of [63.524, 64.679]) carrel(b, x, 184.572, 0);
  closedBay(b, 55.279, 181.433, 1.047, -PI / 2, "");
  closedBay(b, 65.314, 184.066, 0.947, 0, "");
  for (const [x, z, a] of [
    [55.126, 180.331, -PI / 2],
    [64.351, 184.219, 0],
  ])
    b.sign(x, 1.55, z, 0.667, 0.209, a, "Washroom", violet);
  for (let k = 0; k < 4; k++) carrel(b, 58.88 + k * 1.16, 184.586, 0);
  for (let j = 0; j < 4; j++) range(b, 62.04, 189.062 + 1.402 * j, 5.463);
  b.sign(59.232, 1.725, 189.062, 0.496, 0.234, -PI / 2, "Maps", violet);
  wall(67.669, 188.075, 70.529, 188.075);
  wall(67.669, 189.637, 70.529, 189.637);
  wall(67.669, 188.075, 67.669, 189.637);
  wall(67.669, 193.747, 70.514, 193.747);
  for (const z of [188.592, 189.759]) {
    b.box(67.096, 0.968, z, 0.884, 1.932, 1.097, 0x363942);
    b.box(66.641, 1.195, z, 0.037, 1.051, 0.764, 0x3a5064);
    b.box(66.631, 0.348, z, 0.068, 0.274, 0.654, 0x1a1d1f);
    for (let j = 0; j < 6; j++)
      for (let k = 0; k < 4; k++)
        b.box(
          66.618,
          0.781 + j * 0.163,
          z - 0.27 + k * 0.179,
          0.037,
          0.123,
          0.126,
          [0x955746, 0xbf9644, 0x6c8847, 0x975365][(k + j) % 4],
        );
    b.walls.rect(67.096, z, 0.926, 1.102);
  }
  for (const z of [190.844, 191.891, 192.931]) copier(b, 69.63, z, -PI / 2);
  for (const x of [67.332, 68.457])
    for (const z of [183.619, 184.687]) armchair(b, x, z, PI / 2, 0x344767);
  b.walls.add([67.67, 183.679], [67.67, 184.622], 0.677, false);
  for (const z of [177.912, 179.114, 180.316])
    studyChair(b, 74.071, z, -PI / 2, 0x404152);
  counterRun(
    b,
    [
      [66.327, 196.413],
      [67.291, 197.117],
      [68.372, 197.738],
      [69.396, 197.936],
      [70.436, 197.616],
      [71.438, 197.549],
      [72.553, 197.962],
      [73.602, 198.701],
      [74.293, 199.563],
    ],
    0xd9bd94,
    0x484859,
    true,
    true,
  );
}
export function third(b, world, h) {
  westWing(b, h);
  studyHub(b, h);
  conference(b, h);
  geospatial(b, h);
  partition(b, [76.231, 185.768], [76.231, 195.663], h);
  partition(b, [76.231, 197.47], [76.231, 200.326], h);
  arch(b, 76.231, 196.56, 1.83, h, -PI / 2, "Sims Reading Room");
  partition(b, [76.231, 194.21], [86.274, 194.21], h);
  partition(b, [76.231, 200.326], [86.274, 200.326], h);
  partition(b, [76.231, 186.132], [78.484, 186.132], h);

  arch(b, 76.231, 185.075, 1.391, h, -PI / 2, "Computer Lab");
  for (const z of [185.016, 187.491, 189.966, 192.441])
    computers(b, 83.76, z, 4.819, 0, 4);
  for (const z of [187.491, 189.966, 192.441])
    computers(b, 78.502, z, 3.873, 0, 3);
  sims(b, h);
  const rows = (start, end, z, count) => {
    for (let j = 0; j < count; j++)
      range(b, (start + end) * 0.5, z + j * 1.495, end - start, 0, 6, true);
  };
  rows(40.058, 48.116, 196.078, 11);
  rows(49.684, 56.063, 196.078, 11);
  rows(57.792, 64.026, 196.078, 11);
  rows(71.043, 73.738, 202.056, 5);
  rows(75.815, 83.039, 202.056, 7);
  rows(65.712, 74.623, 209.528, 2);
  for (let j = 0; j < 11; j++) carrel(b, 38.543, 196.168 + j * 1.477, PI / 2);
  for (let j = 0; j < 31; j++) carrel(b, 38.961 + j * 1.539, 213.216, PI);
  for (const z of [201.824, 204.559, 207.249, 209.882])
    groupTable(b, 84.927, z, 0);
  for (const x of [
    40.016, 43.531, 47.046, 50.561, 54.076, 57.591, 61.106, 64.621, 68.136,
    71.651, 75.166, 78.681, 82.196, 85.147,
  ]) {
    for (const z of [
      167.804, 171.451, 175.098, 178.745, 182.392, 186.039, 189.686, 193.333,
      196.98, 200.627, 204.274, 207.921, 211.568,
    ]) {
      if (
        (x > 49.3 && x < 66.9 && z < 177) ||
        (z > 187 &&
          z < 194 &&
          ((x > 49.55 && x < 54.15) || (x > 70.21 && x < 74.811)))
      )
        continue;
      taskLight(b, x, h - 0.085, z, 1.557);
    }
  }
  world.actions.push(
    {
      building: "LIB",
      x: 80.787,
      z: 197.383,
      y: levels[3],
      name: "Read the newspapers",
    },
    {
      building: "LIB",
      x: 77.462,
      z: 177.478,
      y: levels[3],
      name: "Browse the maps",
    },
  );
}
