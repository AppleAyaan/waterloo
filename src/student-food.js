import { PI, textures as t } from "./build";
import { axes } from "./plan";
import { rectangle } from "./student-market";
import { courtPoint } from "./pac.js";
import { juice } from "./pac-atrium";
import { union } from "./student-floor";
import { service } from "./student-stalls";
import {
  frame,
  oak,
  chalk,
  white,
  card,
  taskLight,
  spot,
  desk,
  studyChair,
  partition,
  closedBay,
} from "./student-room";

const side = PI / 2;
function cooler(b, x, z, a, brand, color) {
  const { point } = axes(x, z, a);
  const box = (u, y, v, w, h, d, c, m) => {
    const [X, Z] = point(u, v);
    b.box(X, y, Z, w, h, d, c, a, 0, 0, m);
  };
  box(0, 1, 0, 0.846, 2, 0.71, 0x292a2b);
  box(0, 1.082, 0.333, 0.794, 1.606, 0.12, 0x424344);
  box(0, 1.11, 0.396, 0.711, 1.471, 0.041, 0x273033);
  for (const u of [-0.384, 0.384])
    box(u, 1.13, 0.513, 0.048, 1.619, 0.246, 0xbac0bd);
  for (let i = 0; i < 5; i++) {
    box(0, 0.341 + i * 0.29, 0.527, 0.768, 0.035, 0.224, 0xb2b2ab);
    for (let j = 0; j < 6; j++) {
      const [X, Z] = point(-0.297 + j * 0.118, 0.544);
      const y = 0.484 + i * 0.29;
      b.pole(X, y, Z, 0.084, 0.222, 0x191911);
      b.pole(
        X,
        y + 0.02,
        Z,
        0.087,
        0.092,
        [0xc02526, 0x3a6282, 0xc08825, 0x9181aa][(i + Math.floor(j / 3)) % 4],
      );
      b.pole(X, y + 0.12, Z, 0.041, 0.054, 0xb0ada5);
    }
  }
  box(0, 1.06, 0.642, 0.745, 1.452, 0.02, 0xadc9cc, t.insideGlass);
  box(0, 1.938, 0.499, 0.866, 0.234, 0.302, 0x353541);
  const [X, Z] = point(0, 0.654);
  b.sign(X, 1.935, Z, 0.781, 0.18, a, brand, color);
  b.walls.add(point(-0.411, 0.518), point(0.411, 0.518), 0.103);
}
function shopAisle(b) {
  // Flock Stop, room 1101. The opening on 1505 leads to the checkout.
  // Stepped tile joint at the short ramp and the freezer under the monitor.
  b.floor(rectangle(-0.783, 14.296, 10.402, 25.638), 0.008, t.quartz);
  partition(b, [-0.914, 14.201], [-0.914, 25.632], 3.751, 0xe3dbce);
  partition(b, [0.941, 14.231], [10.411, 14.231], 3.671, 0xb5946d);
  b.box(5.318, 2.846, 14.069, 10.352, 0.397, 0.278, frame);
  b.sign(
    4.159,
    2.798,
    13.913,
    3.503,
    0.368,
    PI,
    "THE FLOCK STOP",
    "#282a29",
    "#ffd441",
  );
  b.sign(8.081, 2.78, 13.916, 2.648, 0.283, PI, "24 HOURS", "#272725");
  for (const u of [2.447, 3.381, 4.315, 5.249, 6.183, 7.117, 8.051, 8.985]) {
    cooler(b, u, 24.901, PI, "COLD DRINKS", "#263438");
  }
  b.box(4.838, 3.014, 19.847, 11.038, 0.189, 11.229, chalk);
  for (const z of [15.992, 18.492, 20.992, 23.492]) {
    taskLight(b, 1.684, 2.887, z, 2.96);
    taskLight(b, 7.296, 2.887, z, 2.96);
  }
  const rows = [
    [2.543, 20.968],
    [5.199, 20.968],
    [7.825, 20.968],
  ];
  for (const [x, z] of rows) {
    b.box(x, 0.672, z, 0.176, 1.291, 4.127, 0x262529);
    b.walls.rect(x, z, 0.948, 4.141);
    b.contact(x, z, 1.72, 5.488, 0.026);
    for (const h of [0.129, 0.429, 0.729, 1.029]) {
      b.box(x, h, z, 0.94, 0.044, 4.136, 0x282728);
      for (const s of [-1, 1]) {
        b.box(x + s * 0.468, h + 0.051, z, 0.039, 0.114, 4.11, 0xd73928);
        for (let i = 0; i < 17; i++) {
          const v = z + (i - 8) * 0.232;
          const c = [
            0x473396, 0x9f2829, 0xea9f28, 0x368654, 0x2472aa, 0xe2b122,
            0xca4c19,
          ][(Math.round(h * 10) + Math.floor(i / 3) + (x > 6 ? 1 : 0)) % 7];
          b.box(
            x + s * 0.325,
            h + 0.17,
            v,
            0.121,
            0.247,
            0.209,
            c,
            0,
            0,
            -s * 0.26,
          );
          b.box(
            x + s * 0.402,
            h + 0.177,
            v,
            0.014,
            0.076,
            0.171,
            0xffcc67,
            0,
            0,
            -s * 0.26,
          );
        }
      }
    }
  }
  b.box(4.377, 0.508, 15.741, 4.597, 0.997, 0.848, 0x78604b);
  b.box(4.377, 1.062, 15.741, 4.761, 0.113, 0.94, 0x2e2c29);
  b.box(4.261, 1.413, 15.877, 0.477, 0.387, 0.171, frame);
  b.box(4.261, 1.426, 15.968, 0.414, 0.301, 0.041, 0x4e8283);
  b.walls.rect(4.377, 15.741, 4.722, 0.948);
  for (const [z, c, title] of [
    [20.236, 0x2b528d, "DRUMSTICK"],
    [21.243, 0xb04e21, "ICE CREAM"],
  ]) {
    b.box(10.943, -0.213, z, 0.71, 0.834, 0.998, c);
    b.box(10.944, 0.232, z, 0.765, 0.07, 0.961, chalk);
    b.box(10.944, 0.291, z, 0.574, 0.054, 0.752, 0x949f98);
    b.sign(
      11.301,
      -0.179,
      z,
      0.93,
      0.26,
      side,
      title,
      z > 21 ? "#a6381b" : "#15338a",
    );
    b.walls.rect(10.946, z, 0.721, 0.982);
  }
  b.box(10.643, 1.471, 20.667, 0.085, 1.741, 1.768, frame);
  for (const z of [20.248, 21.083])
    b.box(
      10.702,
      1.436,
      z,
      0.083,
      1.476,
      0.742,
      0x566771,
      0,
      0,
      0,
      t.insideGlass,
    );
}
function coffeeRoom(b) {
  // 1124 has its own room, beyond the Ring Road vestibule. Short pendants
  // mark the queue and perpendicular service line on 1503.
  partition(b, [15.422, 17.619], [15.422, 25.929], 3.785, 0xbea380);
  partition(b, [15.522, 12.826], [15.522, 13.807], 3.767);
  partition(b, [19.021, 17.186], [19.021, 21.611], 3.716, 0x6f4c3c);
  b.floor(rectangle(15.548, 11.931, 34.392, 28.101), 0.013, t.terrazzo);
  b.box(25.097, 3.7, 20.144, 18.984, 0.204, 16.43, 0xe8e2da);
  b.box(28.387, 3.357, 20.162, 2.223, 0.312, 12.271, 0x5f4132);
  for (const v of [15.919, 18.796, 21.673, 24.55]) {
    b.pole(28.518, 2.874, v, 0.016, 0.841, frame);
    b.pole(28.518, 2.537, v, 0.362, 0.414, 0x975736);
    b.pole(28.518, 2.331, v, 0.311, 0.046, white, 0, 0, 0, t.lit);
    taskLight(b, 23.166, 3.561, v, 3.348);
  }
  for (const v of [19.283, 23.082])
    desk(b, 22.821, v, 2.383, -side, 2, 0xc69c68);
  for (const x of [25.897, 28.343]) {
    b.pole(x, 0.51, 18.602, 0.062, 0.926, frame);
    b.pole(x, 0.081, 18.602, 0.333, 0.104, frame);
  }
  b.box(27.12, 0.919, 18.602, 2.411, 0.11, 0.042, 0xab2926);
  b.walls.add([25.897, 18.602], [28.343, 18.602], 0.071, false);
  b.sign(18.842, 2.535, 19.241, 2.411, 0.446, -side, "Tim Hortons", "#a72127");
}
function bomber(b) {
  // The terrace door lines up with the gap between the high tables.
  // The central bar sits back from the opening off the Great Hall.
  b.floor(rectangle(15.409, -22.267, 29.601, -7.312), 0.016, t.wood);
  partition(b, [15.004, -22.364], [15.004, -14.777], 3.765, 0x663e29);
  partition(b, [15.004, -10.965], [15.004, -7.255], 3.765, 0x663e29);
  b.box(15.015, 3.131, -12.848, 0.245, 1.297, 4.009, 0x3b2924);
  b.sign(
    14.877,
    2.848,
    -12.858,
    3.356,
    0.49,
    -side,
    "THE BOMBER",
    "#2c2422",
    "#ffdd8d",
  );
  for (const x of [18.66, 22.221, 25.782, 29.343]) {
    desk(b, x, -18.991, 1.774, 0, 2, 0x885231);
    for (const z of [-18.991, -12.694]) {
      b.pole(x, 3.422, z, 0.023, 1.235, frame);
      b.pole(x, 2.874, z, 0.482, 0.245, 0x533c2c);
      b.pole(x, 2.744, z, 0.409, 0.038, white, 0, 0, 0, t.lit);
    }
  }
  for (const x of [24.987, 28.009, 31.031])
    desk(b, x, 3.564, 1.841, 0.432, 2, 0x925438);
  card(
    b,
    15.176,
    1.912,
    -8.481,
    1.641,
    2.383,
    side,
    "THE BOMBER",
    "Live",
    "WATERLOO  /  CAMPUS PUB",
    "#d49e5f",
    "#2e262c",
  );
  for (const u of [18.531, 21.364, 24.197, 27.031])
    b.box(u, 3.886, -11.766, 0.149, 0.277, 21.41, frame);
  // One aisle stays clear between the bar stools and the patio.
  for (const u of [20.828, 22.024, 23.22, 24.416, 25.612, 26.808]) {
    b.pole(u, 0.368, -9.236, 0.123, 0.718, frame);
    b.pole(u, 0.764, -9.236, 0.431, 0.114, 0x784732);
    b.walls.add([u, -9.236], [u, -9.236], 0.24, false);
  }
}
function brubakers(b) {
  // The three bays in the tour footage share pale laminate kick panels.
  // The jambs are small black tile and the piers have ochre wraps.
  for (const [x, z, a, w, name, color] of [
    [-11.785, -43.369, 1.047, 5.071, "TERIYAKI", "#252328"],
    [-9.104, -48.158, 1.167, 5.336, "Quesada", "#a12027"],
    [-6.782, -54.098, 1.246, 5.022, "SUBWAY", "#026137"],
  ]) {
    const { point } = axes(x, z, a);
    const panel = (u, y, v, d, h, l, c, m) => {
      const [p, q] = point(u, v);
      b.box(p, y, q, d, h, l, c, a, 0, 0, m);
    };
    panel(0, 0.604, 0.464, w - 0.281, 0.908, 0.062, 0xf1ede1);
    panel(0, 0.119, 0.478, w - 0.263, 0.14, 0.057, frame);
    panel(0, 1.076, 0.48, w - 0.26, 0.073, 0.116, 0xe7e5df);
    panel(0, 2.994, 0.611, w, 0.814, 0.271, 0x8c8170);
    panel(0, 2.778, 0.829, 3.239, 0.572, 0.219, frame);
    const [p, q] = point(0, 0.951);
    b.panel(p, 2.776, q, 3.241, 0.547, a, (g, W, H) => {
      g.fillStyle = color;
      g.fillRect(0, 0, W, H);
      g.textBaseline = "middle";
      g.fillStyle = "#fff6f0";
      if (name === "SUBWAY") {
        g.font = "italic 900 " + 0.94 * H + "px Arial";
        g.textAlign = "right";
        g.fillStyle = "#ffcb25";
        g.fillText("SUB", W * 0.48, H * 0.55);
        g.fillStyle = "#ffffff";
        g.textAlign = "left";
        g.fillText("WAY", W * 0.48, H * 0.55);
      } else if (name === "Quesada") {
        g.font = "bold " + H * 0.84 + "px Arial";
        g.fillText("Quesada", W * 0.045, H * 0.511, W * 0.621);
        g.font = "bold " + H * 0.21 + "px Arial";
        g.fillText("BURRITOS", W * 0.727, H * 0.358);
        g.fillText("& TACOS", W * 0.727, H * 0.653);
      } else {
        g.font = "italic 900 " + H * 0.593 + "px Georgia";
        g.fillText("Teriyaki", W * 0.143, H * 0.443);
        g.fillStyle = "#ee503d";
        g.fillRect(W * 0.122, H * 0.776, W * 0.741, H * 0.04);
        g.fillStyle = "#ffffff";
        g.font = "bold " + H * 0.195 + "px Arial";
        g.fillText("EXPERIENCE", W * 0.587, H * 0.551);
      }
    });
    panel(0, 3.682, 0.067, w + 0.45, 0.695, 2.289, 0xb3a799);
    panel(0, 3.453, 1.183, w + 0.232, 0.059, 0.171, frame);
    for (let i = -1; i <= 1; i++)
      spot(b, ...spotAt(point, i * 1.549, 2.502, 0.081));
    for (const s of [-1, 1]) {
      panel(s * (w * 0.5 - 0.073), 1.324, 0.338, 0.232, 2.603, 0.862, 0x15171a);
      for (let j = 1; j < 21; j++)
        panel(
          s * (w * 0.5 - 0.073),
          j * 0.122,
          0.778,
          0.229,
          0.009,
          0.02,
          0x909192,
        );
    }
    if (name === "SUBWAY") {
      cooler(b, ...point(-1.934, 0.833), a, "Stay Cool", "#40314c");
      panel(-3.055, 1.173, 0.229, 1.116, 2.309, 0.405, chalk);
      panel(-3.074, 1.489, 0.451, 0.234, 1.466, 0.05, frame);
    }
    if (name === "Quesada") {
      for (const u of [-1.64, 1.64]) {
        const [X, Z] = point(u, 2.147);
        b.pole(X, 0.555, Z, 0.043, 1.084, frame);
        b.pole(X, 0.066, Z, 0.339, 0.091, frame);
      }
      for (const u of [-1.64, 1.64]) {
        const [X, Z] = point(u, 1.34);
        b.box(X, 0.955, Z, 0.024, 0.083, 1.594, frame, a);
        b.walls.add(point(u, 0.604), point(u, 2.147), 0.081, false);
      }
    }
  }
  for (const [x, z, a] of [
    [-12.479, -40.901, 1.051],
    [-9.281, -45.317, 1.062],
    [-7.312, -50.336, 1.188],
    [-5.017, -56.817, 1.307],
  ]) {
    const [l, r] = axes(x, z, a).point(0, 0.31);
    b.pole(x, 1.982, z, 0.596, 3.964, 0xcd8c3f);
    b.walls.add([x, z], [x, z], 0.303);
    b.panel(
      l,
      1.416,
      r,
      0.289,
      2.537,
      a,
      (g, W, H) => {
        g.fillStyle = "#302317";
        g.font = "bold " + W * 0.998 + "px Arial";
        g.textAlign = "center";
        [..."BRUBAKERS"].forEach((s, i) =>
          g.fillText(s, W * 0.5, ((i + 0.869) * H) / 9),
        );
      },
      64,
    );
  }
  function spotAt(point, u, y, d) {
    const [x, z] = point(u, d);
    return [x, y, z];
  }
}
// The 1518 passage and the two shafts separate Brubakers Kitchen from
// the PAC link. Face the counters across a recessed aisle in 1117.
// The drawing shows the counters but does not identify each tenant.
function kitchen(b) {
  b.floor(
    [
      [-20.733, -35.595],
      [-20.733, -48.499],
      [-13.876, -48.499],
      [-12.752, -41.093],
      [-10.904, -35.595],
    ],
    0.018,
    t.clay,
  );
  b.box(-17.273, 3.566, -42.199, 6.957, 0.184, 12.937, frame);
  b.box(-15.824, 3.017, -35.739, 4.572, 0.729, 0.166, 0x1c1b1e);
  b.sign(-15.832, 3.139, -35.646, 3.181, 0.386, 0, "BRUBAKERS", "#222224");
  b.sign(-15.107, 2.81, -35.644, 1.328, 0.231, 0, "kitchen", "#211f21", "#f24031");
  cooler(b, -19.251, -35.218, side, "COLD DRINKS", "#312b2c");
  for (const h of [0.714, 1.287, 1.86, 2.433])
    b.box(-18.787, h, -35.216, 0.141, 0.053, 0.857, 0x764a39);
  // Red tile with a single staggered green run down the centre. The
  // slats, exposed pipes and cooler sit clear of the serving aisle.
  for (let j = 0; j < 38; j++)
    b.box(-16.491 + (j % 2) * 0.293, 0.022, -36.131 - j * 0.307,
      0.298, 0.006, 0.298, 0x526c5a);
  for (const [u, r] of [[-15.86, 0.244], [-15.619, 0.142]]) {
    b.tube([u, 3.246, -46.771], [u, 3.246, -36.062], r, 0x483c33);
  }
  for (const v of [-37.178, -40.046, -42.918, -45.794])
    taskLight(b, -16.705, 3.241, v, 0.943, side);

  // The plan puts the lift west of the Brubakers stairs, opposite the
  // south vestibule. Only the corridor through 1518 is a through route.
  partition(b, [-21.799, -25.086], [-15.933, -25.086], 4.037, 0xd2c7af);
  partition(b, [-15.933, -25.086], [-15.933, -31.339], 4.037, 0xd2c7af);
  partition(b, [-15.933, -31.339], [-17.47, -31.339], 4.037, 0xd2c7af);
  partition(b, [-20.173, -31.339], [-21.844, -31.339], 4.039, 0xd2c7af);
  closedBay(b, -18.104, -31.361, 0.909, PI, "1519", 0x795342);
  closedBay(b, -16.551, -31.341, 0.886, PI, "1807A", 0x866252);
  const strike = -27.719;
  b.box(-15.833, 1.147, strike, 0.104, 2.293, 1.847, frame);
  for (const d of [-1, 1]) {
    b.box(-15.758, 1.083, strike + d * 0.408, 0.052, 2.163, 0.797, 0x98968f);
    b.box(-15.753, 1.108, strike + d * 0.856, 0.106, 2.216, 0.084, 0xc7c3b9);
  }
  b.box(-15.776, 1.089, strike + 1.076, 0.169, 0.266, 0.108, 0x616061);
  b.sign(-15.805, 2.503, strike, 1.47, 0.22, side, "ELEVATOR  •  1806");
  b.sign(-15.807, 2.527, -30.015, 1.722, 0.24, side, "1518  /  EXIT  →");
}

function seating(b) {
  // Radial counter over the lower hall. Individual stools follow the kink
  // in the balustrade, as seen in the University reopening photos.
  for (const [x, z, p, q, count] of [
    [2.644, -44.781, 6.613, -41.799, 6],
    [6.613, -41.799, 8.737, -38.197, 5],
    [8.737, -38.197, 9.79, -34.893, 4],
  ]) {
    const a = -Math.atan2(q - z, p - x);
    const length = Math.hypot(q - z, p - x);
    const { point } = axes(x, z, a);
    const [X, Z] = point(length / 2, -0.278);
    b.box(X, 1.002, Z, length + 0.123, 0.103, 0.676, chalk, a);
    b.walls.add(point(0, -0.91), point(length, -0.91), 0.236, false);
    for (let i = 0; i < count; i++) {
      const [u, v] = point(((i + 0.557) / count) * length, -1.059);
      b.pole(u, 0.411, v, 0.079, 0.784, frame);
      b.pole(u, 0.798, v, 0.402, 0.085, oak);
      b.pole(u, 0.06, v, 0.326, 0.052, frame);
    }
  }
  for (const [u, v, a, n] of [
    [15.072, -35.889, 0, 2],
    [18.477, -35.889, 0, 2],
    [21.88, -35.889, 0, 2],
    [25.28, -35.889, 0, 2],
    [13.818, -40.129, 0, 2],
    [17.39, -40.129, 0, 2],
    [21.111, -40.129, 0, 2],
    [12.197, -44.188, 0.023, 3],
    [16.913, -44.188, 0.023, 3],
    [8.994, -49.038, 0.674, 3],
    [12.342, -51.525, 0.674, 3],
  ]) {
    desk(b, u, v, n === 2 ? 1.862 : 2.62, a, n, 0x9c7750);
  }
  for (const v of [-35.269, -39.749, -44.229]) {
    for (const u of [14.281, 18.989, 23.701]) {
      taskLight(b, u, 3.673, v, 3.094, 0.113);
    }
  }
}
export function foodCourt(b, world) {
  const add = service(b, world);
  add(0, 30.621, 20.203, -side, 9.082);
  add(1, 4.291, 15.741, 0);
  add(2, -6.294, 7.337, PI);
  add(3, ...union.local(...courtPoint(juice.u, juice.v - 1.725)), side);
  add(4, 24.176, -25.758, PI, 7.813);
  add(5, 23.738, -7.413, PI, 8.641);
  add(6, 17.316, -25.758, PI, 5.813);
  add(7, -18.21, -46.315, side, 4.252);
  add(8, -9.104, -48.158, 1.167, 5.336);
  add(9, -6.782, -54.098, 1.246, 5.022);
  add(10, -18.21, -37.881, side, 4.147);
  add(11, -18.21, -42.072, side, 4.163);
  add(12, -11.785, -43.369, 1.047, 5.071);
  add(13, -4.482, -60.218, 1.287, 5.659);
  add(14, -13.046, 8.137, side);
  coffeeRoom(b);
  shopAisle(b);
  bomber(b);
  brubakers(b);
  kitchen(b);
  seating(b);
}
