import { textures as t, PI } from "./build";
import { fitOut } from "./retail";
import { byId } from "./places";
import {
  healthHeight,
  healthSides,
  healthFoyer,
  healthHall,
} from "./health-floor";
const white = 0xe4e0d7,
  oak = 0xc0975e,
  metal = 0x383938,
  steel = 0xa6a7a5,
  floor = 0.045;
// The upper walkway past Hallman South is a bridge. The walk below runs
// to the south EXP door, in between the separate ground footprints.
export function health(b, data) {
  const w = b.walls;
  const edge = (...p) => w.poly(p);
  const near = (a, c, r, high = true) => w.add(a, c, r, high);
  const tile = (q) => b.floor(q, floor, t.tile);
  // The three visible grades of the promenade meet a short terrace stair.
  for (const [n, s] of [
    [-358.068, -348.14],
    [-348.14, -337.956],
    [-337.956, -324.929],
    [-324.929, -318.566],
  ]) {
    const east = (z) => Math.max(-19.392, -18.39 - 0.0278 * (z + 358.056));
    const q = [
      [-24.465, n],
      [east(n), n],
      [east(s), s],
      [-24.465, s],
    ];
    b.face(
      q.map(([x, z]) => [x, healthHeight(-21, z), z]),
      t.tile,
      q,
      [0, 2, 1, 0, 3, 2],
    );
  }
  // Five risers and a landing matching the atrium threshold.
  for (let i = 0; i < 5; i++) {
    const h = 0.045 + 0.123 * (i + 1),
      x = -17.9215 - 0.267 * i;
    b.box(x, h / 2, -326.533, 0.271, h, 3.188, 0xbbb8ab);
    b.box(x + 0.103, h + 0.004, -326.533, 0.053, 0.011, 3.197, 0xbab19a);
  }
  b.box(-19.223, 0.33, -326.545, 0.254, 0.658, 3.208, steel);
  for (const z of [-324.938, -328.117]) {
    b.tube([-19.32, 1.597, z], [-17.52, 0.824, z], 0.043, metal);
    b.pole(-17.713, 0.468, z, 0.047, 0.886, metal);
    b.pole(-19.099, 1.071, z, 0.049, 0.874, metal);
    near([-19.28, z], [-17.587, z], 0.067, false);
  }
  // Ground-level outline of the four-storey block.
  edge(
    [-23.77, -358.069],
    [-58.6, -358.196],
    [-58.425, -318.481],
    [-38.04, -318.546],
    [-37.66, -304.616],
  );
  edge([-37.6, -302.269], [-22.97, -302.234], [-22.966, -299.435]);
  edge(
    [-20.779, -299.463],
    [-17.272, -299.46],
    [-17.262, -303.921],
    [-14.869, -304.118],
  );
  edge(
    [-7.391, -309.821],
    [-9.74, -311.991],
    [-19.381, -322.251],
    [-19.308, -325.094],
  );
  edge([-19.209, -327.994], [-18.396, -358.044], [-18.766, -358.043]);
  edge([-21.284, -358.056], [-21.068, -358.056]);
  edge([-24.478, -358.069], [-24.478, -318.561], [-38.06, -318.561]);
  // The classroom corridor is open to the dining void.
  tile(healthFoyer);
  b.line([-35.724, -302.157], [-22.681, -302.137], 2.033, 0.126, 4.018, white);
  for (const [x, z] of [
    [-32.32, -307.362],
    [-27.69, -307.362],
    [-24.26, -307.362],
    [-24.261, -314.229],
  ])
    w.rect(x, z, 0.393, 0.395);
  w.rect(-31.876, -316.542, 11.213, 2.424, false);
  b.sign(-24.025, 2.241, -347.174, 0.71, 0.33, PI / 2, "EXP 1689");
  b.sign(
    -22.83,
    4.791,
    -318.81,
    2.465,
    0.329,
    PI,
    "BMH   ↑     Dining   →",
    "#f6f6f2",
    "#22272a",
  );
  // Lobby into the old southeast block. Keep the route on the hall side
  // of the exterior walls even where the roof polygons intersect.
  b.line([-17.247, -303.881], [-14.808, -304.064], 2.237, 0.162, 4.393, white);

  b.box(-19.172, 7.085, -307.206, 4.258, 4.516, 12.778, white);
  fitOut(b, byId.AHS, b.actions, b.layout);
  for (const [x, z] of [
    [-36.32, -308.461],
    [-36.29, -311.748],
    [-32.008, -312.98],
    [-28.815, -312.955],
  ]) {
    b.box(x, 0.777, z, 1.328, 0.088, 0.835, oak);
    b.pole(x, 0.414, z, 0.104, 0.721, steel);
    b.pole(x, 0.093, z, 0.612, 0.061, steel);
    for (const s of [-1, 1]) {
      b.box(x, 0.516, z + s * 0.699, 0.457, 0.071, 0.429, metal);
      b.box(x, 0.721, z + s * 0.908, 0.456, 0.384, 0.054, metal);
      b.pole(x, 0.272, z + s * 0.697, 0.078, 0.468, steel);
    }
    b.contact(x, z, 1.87, 2.431, 0.056);
    w.rect(x, z, 1.386, 1.789, false);
  }
  b.actions.push({
    name: "Study in Health",
    x: -30.88,
    z: -311.12,
    building: "AHS",
  });
  // West end and south frontage across the green.
  edge(
    [-19.913, -299.489],
    [-19.065, -271.027],
    [1.262, -271.841],
    [1.188, -280.938],
    [10.988, -281.371],
    [10.685, -287.791],
    [30.696, -288.463],
    [30.698, -292.88],
    [28.42, -292.85],
    [28.408, -303.001],
    [34.505, -302.995],
  );
  edge(
    [36.678, -302.995],
    [38.624, -302.213],
    [41.193, -305.216],
    [54.065, -292.94],
    [70.534, -311.542],
    [68.335, -313.44],
    [73.308, -314.28],
    [73.28, -331.818],
    [67.236, -331.802],
    [69.803, -335.123],
    [50.69, -351.761],
    [39.373, -338.71],
    [36.604, -341.554],
    [34.237, -339.373],
    [33.469, -340.179],
  );
  edge(
    [31.823, -341.756],
    [29.925, -343.332],
    [29.99, -346.261],
    [31.423, -346.222],
    [31.357, -351.351],
    [29.734, -351.302],
    [29.526, -361.692],
    [26.122, -361.65],
    [26.087, -360.277],
    [18.13, -360.07],
    [18.111, -356.851],
    [-10.177, -355.625],
    [-10.223, -357.458],
    [-14.477, -357.309],
    [-16.124, -347.445],
    [-18.703, -347.26],
  );
  edge(
    [-18.721, -343.855],
    [-16.21, -343.852],
    [-16.966, -340.419],
    [-11.78, -340.038],
    [0.109, -340.085],
    [18.781, -341.82],
    [18.728, -339.331],
    [26.372, -340.151],
    [29.342, -337.786],
    [31.122, -336.096],
    [17.067, -320.062],
    [8.311, -328.948],
    [-9.735, -312.001],
  );
  hallway(b);
  court(b, data);
}
function hallway(b) {
  // Two sides of the corridor were traced separately around the changes
  // of direction under the glazed roof. The bridge lobby is off the spine.
  const [north, south, east] = healthSides;
  for (const path of [north, south, east]) {
    for (let i = 1; i < path.length; i++) {
      const a = path[i - 1],
        q = path[i];
      b.line(a, q, 2.023, 0.226, 4.032, white);
      b.line(a, q, 0.179, 0.282, 0.223, metal);
      b.line(a, q, 2.928, 0.266, 0.131, oak);
      b.walls.add(a, q, 0.117);
    }
  }
  b.floor(healthHall, floor, t.tile);
  const notice = (x, z, a, width, txt) => {
    b.box(x, 1.711, z, width, 1.377, 0.112, metal, a);
    b.box(x, 1.717, z + 0.056, width - 0.103, 1.26, 0.066, oak, a);
    b.sign(x, 2.263, z + 0.119, width - 0.109, 0.192, a, txt);
    for (let i = 0; i < 6; i++)
      b.box(
        x - width * 0.395 + width * i * 0.158,
        1.65,
        z + 0.112,
        width * 0.135,
        0.644 + (i % 2) * 0.195,
        0.019,
        [0xded4a0, 0xe3bb58, 0xe6dfd9][i % 3],
      );
  };
  notice(9.89, -305.206, 0.026, 3.17, "B.C. Matthews Hall");
  notice(27.75, -305.691, 0.026, 2.44, "Faculty of Health");
  for (const [x, z, face] of [
    [0, -304.91, 0],
    [4.83, -305.037, 0],
    [14.11, -305.32, 0],
    [19.38, -305.46, 0],
    [23.756, -305.58, 0],
    [31.89, -305.81, 0],
    [4.73, -301.627, PI],
    [11.716, -301.801, PI],
    [19.33, -301.941, PI],
    [24.645, -302.073, PI],
  ]) {
    const a = face + 0.026;
    b.box(x, 1.359, z, 1.278, 2.631, 0.086, metal, a);
    b.box(x, 1.318, z + Math.cos(a) * 0.062, 1.161, 2.498, 0.079, oak, a);
    b.box(
      x - 0.356,
      1.734,
      z + Math.cos(a) * 0.121,
      0.298,
      0.824,
      0.058,
      0x445050,
      a,
    );
    b.box(
      x + 0.411,
      1.119,
      z + Math.cos(a) * 0.166,
      0.218,
      0.039,
      0.048,
      steel,
      a,
    );
  }
  for (const [x, z, rot] of [
    [39.32, -309.553, 0.824],
    [45.614, -316.29, 0.824],
    [50.64, -322.41, 2.394],
    [41.054, -331.326, 2.395],
    [35.836, -336.37, 2.395],
  ]) {
    b.box(x, 3.667, z, 1.452, 0.304, 0.085, metal, rot);
    b.sign(
      x + 0.069 * Math.sin(rot),
      3.666,
      z + 0.069 * Math.cos(rot),
      1.417,
      0.268,
      rot,
      "←  BMH   •   EXP",
      "#24252a",
    );
  }
  // The university's building record places vending at the SE entrance.
  for (const [x, c] of [
    [30.744, 0x243658],
    [32.033, 0x7e241f],
  ]) {
    b.box(x, 1.076, -303.532, 1.151, 2.059, 0.704, c);
    b.box(x + 0.097, 1.296, -303.904, 0.792, 1.377, 0.057, 0x161719);
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 4; i++)
        b.box(
          x - 0.164 + 0.176 * i,
          0.828 + j * 0.305,
          -303.945,
          0.112,
          0.213,
          0.039,
          [0xe9b448, 0x972d23, 0x2c5c83, 0xeee5cb][(i + j) % 4],
        );
    b.walls.rect(x, -303.532, 1.152, 0.704);
  }
}
function court(b, data) {
  b.floor(
    [
      [-14.8, -339.93],
      [18.151, -340.903],
      [26.177, -339.342],
      [31.042, -336.054],
      [17.193, -320.475],
      [9.073, -329.172],
      [5.624, -332.102],
      [-1.121, -333.718],
      [-9.497, -332.191],
    ],
    0.028,
    t.court,
  );
  b.floor(
    [
      [-19.335, -328.31],
      [-11.708, -328.59],
      [-9.52, -331.56],
      [6.922, -332.912],
      [10.55, -326.24],
      [-8.471, -313.195],
      [-18.044, -322.863],
    ],
    0.029,
    t.court,
  );
  b.floor(
    [
      [-24.001, -299.44],
      [-19.82, -299.445],
      [-18.991, -271.005],
      [-15.447, -267.131],
      [-21.74, -257.079],
      [-22.607, -260.015],
    ],
    0.028,
    t.court,
  );
  b.floor(
    [
      [-25.08, -358.055],
      [-15.134, -358.1],
      [-14.55, -369.988],
      [-30.34, -370.043],
    ],
    0.034,
    t.court,
  );
  b.floor(
    [
      [-37.596, -302.197],
      [-47.576, -301.77],
      [-47.576, -309.119],
      [-37.821, -310.048],
    ],
    0.033,
    t.court,
  );
  b.floor(
    [
      [28.403, -302.963],
      [38.319, -302.963],
      [40.332, -300.839],
      [37.939, -294.91],
      [30.615, -294.79],
      [30.093, -296.35],
    ],
    0.032,
    t.court,
  );
  b.floor(
    [
      [30.971, -342.743],
      [30.51, -354.392],
      [35.773, -355.281],
      [40.982, -348.614],
      [34.391, -339.433],
    ],
    0.029,
    t.court,
  );
  for (let x of [-30.98, -30.213, -29.446, -28.679, -27.912, -27.145]) {
    for (let d of [-0.361, 0.361])
      b.pole(x, 0.478, -361.517 + d, 0.052, 0.931, steel);
    b.box(x, 0.924, -361.517, 0.053, 0.051, 0.729, steel);
  }
  b.walls.rect(-29.121, -361.51, 4.487, 0.803, false);
  // The seats along the shade face the gallery from the other side of the court.
  for (const [x, z, a] of [
    [22.657, -328.663, 0.836],
    [20.392, -326.091, 0.836],
    [17.494, -332.341, 3.023],
  ]) {
    b.box(x, 0.512, z, 1.855, 0.098, 0.441, 0x343a37, a);
    for (const u of [-0.72, 0.72])
      b.box(
        x + u * Math.cos(a),
        0.27,
        z - u * Math.sin(a),
        0.098,
        0.442,
        0.32,
        metal,
        a,
      );
    for (let i = 0; i < 14; i++) {
      const u = -0.863 + i * 0.132;
      b.box(
        x + Math.cos(a) * u + 0.217 * Math.sin(a),
        0.82,
        z - Math.sin(a) * u + 0.217 * Math.cos(a),
        0.09,
        0.562,
        0.043,
        0x343a37,
        a,
        0.131,
      );
    }
    b.walls.add(
      [x - 0.92 * Math.cos(a), z + 0.92 * Math.sin(a)],
      [x + 0.92 * Math.cos(a), z - 0.92 * Math.sin(a)],
      0.234,
      false,
    );
  }
  // Two inlaid courses run back from the glazing toward the steep roof.
  for (let x of [11.34, 12.52, 21.183, 22.368, 24.705, 25.892]) {
    for (let k = 0; k < 5; k++)
      b.box(x, 0.036, -338.638 + k * 1.242, 0.569, 0.011, 0.58, 0x797a78);
  }
  for (const x of [5.74, 15.069, 22.098]) {
    b.box(x, 0.514, -338.576, 1.833, 0.115, 0.447, 0x444b4c);
    b.box(x, 0.797, -338.783, 1.821, 0.459, 0.066, 0x373e41);
    for (const s of [-0.709, 0.709])
      b.box(x + s, 0.258, -338.565, 0.071, 0.457, 0.295, metal);
    b.walls.rect(x, -338.58, 1.84, 0.46, false);
  }
  for (const [x, z, tree, scale] of [
    [-41.1, -363.92, 1, 0.373],
    [-51.11, -363.78, 1, 0.338],
    [1.63, -362.44, 0, 0.7],
    [31.05, -295.935, 0, 0.496],
    [62.24, -300.51, 0, 0.569],
    [68.783, -338.261, 2, 0.746],
    [-39.339, -264.238, 1, 0.94],
    [-65.429, -281.091, 0, 0.8],
    [18.303, -328.992, 1, 0.344],
    [27.445, -335.713, 0, 0.276],
  ]) {
    data.trees.push([x, z, tree, scale]);
    b.contact(x, z, 6.7 * scale, 6.4 * scale);
  }
  for (const tree of data.trees) {
    if (tree[0] === 39.51 && tree[1] === -353.99) tree.splice(2, 2, 0, 0.446);
    if (tree[0] === 16.4 && tree[1] === -339.49) tree.splice(2, 2, 1, 0.311);
  }
  // Gardens inside the triangular space between Hallman North and BMH.
  b.floor(
    [
      [10.02, -328.884],
      [13.962, -331.224],
      [17.437, -331.782],
      [20.668, -329.563],
      [17.178, -322.126],
    ],
    0.046,
    t.grass,
  );
  b.floor(
    [
      [25.286, -337.81],
      [28.737, -336.606],
      [28.904, -335.296],
      [23.539, -330.119],
      [21.774, -330.472],
    ],
    0.049,
    t.grass,
  );
  b.floor(
    [
      [-14.8, -339.94],
      [-16.628, -340.341],
      [-17.207, -334.21],
      [-15.046, -331.109],
      [-7.172, -330.238],
      [-2.683, -334.119],
      [-1.307, -337.186],
    ],
    0.044,
    t.grass,
  );
  for (const [x, z] of [
    [14.182, -331.319],
    [34.18, -350.226],
  ]) {
    b.pole(x, 2.307, z, 0.101, 4.617, metal);
    b.pole(x, 4.651, z, 0.618, 0.189, metal);
    b.pole(x, 4.568, z, 0.531, 0.063, 0xe1d8bb);
    b.walls.rect(x, z, 0.17, 0.17);
  }
  for (const [x, z] of [
    [12.052, -332.107],
    [32.359, -302.228],
    [-24.704, -358.849],
  ]) {
    b.pole(x, 0.54, z, 0.557, 1.04, 0x353735);
    b.pole(x, 1.072, z, 0.601, 0.092, steel);
    b.pole(x, 1.126, z, 0.279, 0.019, 0x151515);
    b.walls.rect(x, z, 0.58, 0.58, false);
  }
  for (const [x, z] of [
    [-25.529, -358.883],
    [-26.289, -358.884],
    [74.76, -327.19],
    [74.765, -326.43],
    [74.78, -325.67],
    [74.795, -324.91],
  ]) {
    b.box(x, 0.58, z, 0.688, 1.082, 0.719, 0x114782);
    b.box(x, 1.142, z, 0.732, 0.108, 0.732, 0x1e60a9);
    b.box(x, 0.826, z - 0.371, 0.191, 0.142, 0.019, white);
    for (const u of [-0.276, 0.276])
      b.pole(x + u, 0.138, z + 0.326, 0.217, 0.076, 0x292928, 0, 0, PI / 2);
    b.walls.rect(x, z, 0.697, 0.735, false);
  }
  b.box(33.499, 0.56, -302.023, 1.567, 0.135, 0.476, 0x994638);
  for (const x of [32.898, 34.112])
    b.box(x, 0.309, -302.021, 0.213, 0.496, 0.396, metal);
  b.walls.rect(33.499, -302.023, 1.572, 0.476, false);
  b.walls.rect(30.615, -300.494, 3.484, 1.958, false);
  b.walls.rect(74.679, -321.013, 2.085, 5.261, false);
  // Freestanding BMH name pylon set back from the path.
  b.box(32.25, 1.47, -290.574, 1.231, 2.891, 0.177, 0x323638, 0.16);
  b.panel(32.27, 1.47, -290.466, 1.179, 2.841, 0.16, (g, W, H) => {
    g.fillStyle = "#272933";
    g.fillRect(0, 0, W, H);
    g.fillStyle = "#edd461";
    for (let i = 0; i < 18; i++)
      for (let j = 0; j < 43; j++)
        if (j < 7 || j > 28) {
          g.beginPath();
          g.arc(
            ((i + 0.32 + 0.48 * (j % 2)) * W) / 18,
            ((j + 0.45) * H) / 43,
            W * 0.021,
            0,
            PI * 2,
          );
          g.fill();
        }
    g.font = "bold 99px Arial";
    g.fillText("BMH", 48, H * 0.313);
    g.fillStyle = "#fff";
    g.font = "bold 49px Arial";
    for (const [i, text] of ["B.C.", "Matthews", "Hall"].entries())
      g.fillText(text, 48, H * 0.407 + i * 54);
  });

  b.walls.rect(32.25, -290.57, 1.32, 0.292);
  b.panel(-9.99, 4.997, -271.23, 6.195, 1.008, 0.036, (g, W, H) => {
    g.fillStyle = "#352e29";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.font = "bold 31px Arial";
    g.fillText("B.C. MATTHEWS", W * 0.5, H * 0.267, W * 0.93);
    g.fillText("HALL", W * 0.5, H * 0.738);
  });
}
