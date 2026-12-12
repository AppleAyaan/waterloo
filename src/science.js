import { scienceCourt } from "./science-court";
import { commons } from "./science-commons";
import { lecture } from "./lecture";
import { exhibits } from "./science-exhibits";
import { axes } from "./plan.js";
import { site } from "./site";
import { textures as t, PI } from "./build";
import { staircase, rail } from "./staircase";
import {
  scienceWalls,
  scienceStairs,
  scienceFloors,
  well,
  stcOutline,
  nhBridge,
  quantumBridge,
} from "./science-floor.js";
import { outlets } from "./directory";

const [basement, g, m, h] = scienceFloors;
const silver = 0xafb6b5,
  white = 0xe4e3d9,
  night = 0x162235,
  timber = 0xb68757;
const rect = (x, z, xx, zz) => [
  [x, z],
  [xx, z],
  [xx, zz],
  [x, zz],
];
export function science(b, data) {
  scienceWalls(b.walls);
  scienceCourt(b, data);
  const tile = (p, y = g, holes = []) => b.floor(p, y, t.slateTile, holes);
  const f = (x, z, xx, zz, y) => tile(rect(x, z, xx, zz), y);
  b.floor(stcOutline, g, t.slateTile, [well]);
  // The floor below is exposed through the opening. Fill in the underside
  // around its rim, leaving the full clear run for the descending stair.
  f(-12.14, 42.938, 48.855, 54.631, basement);
  for (const [x, z, xx, zz] of [
    [-12.17, 42.896, -10.43, 54.737],
    [-10.43, 42.896, 18.041, 43.414],
    [18.041, 42.896, 48.898, 54.737],
    [-10.43, 48.888, -3.261, 54.737],
    [-3.261, 46.32, 18.041, 54.737],
  ])
    b.box((x + xx) / 2, g - 0.171, (z + zz) / 2, xx - x, 0.295, zz - z, white);
  for (const q of scienceStairs) staircase(b, q);
  for (const [x, z, u, v, y] of [
    [-10.43, 46.198, -10.43, 48.888, g],
    [-10.43, 48.888, -3.261, 48.888, g],
    [-3.261, 48.888, -3.261, 46.32, g],
    [-3.261, 46.32, 18.041, 46.32, g],
    [18.041, 46.32, 18.041, 43.208, g],
    [9.064, 43.137, 9.064, 46.589, m],
    [11.688, 43.137, 11.688, 46.589, m],
    [9.064, 48.895, 9.064, 49.704, m],
    [11.688, 48.895, 11.688, 49.704, m],
    [20.031, 43.137, 20.031, 46.589, h],
    [20.031, 48.895, 20.031, 49.704, h],
    [30.172, 43.137, 30.172, 49.697, m],
  ])
    rail(b, [x, z], [u, v], y);
  for (const [x, y, z, d] of [
    [-12.921, g, 46.301, 6.185],
    [-15.096, g, 46.379, 6.367],
    [-17.225, g, 46.38, 6.348],
    [-2.131, basement, 48.923, 10.962],
    [1.743, basement, 48.924, 10.949],
  ]) {
    b.box(x, y + 0.006, z, 0.618, 0.013, d, 0xbcbdb8);
  }
  for (const y of [m, h]) {
    tile(
      [
        [-18.16, 49.731],
        [43.238, 49.731],
        [43.238, 78.031],
        [50.169, 78.031],
        [50.169, 85.441],
        [41.089, 85.441],
        [41.089, 86.986],
        [18.955, 86.986],
        [-18.16, 61.76],
      ],
      y,
      y === m ? [rect(-2.178, 54.239, 23.097, 70.299)] : [],
    );
    f(y === m ? 30.172 : 20.031, 43.041, 42.413, 49.731, y);
    rail(b, [43.27, 49.728], [43.27, 77.983], y);
    rail(b, [43.27, 77.983], [49.938, 77.983], y);
    rail(b, [42.413, 43.19], [42.413, 49.728], y);
    rail(b, [42.413, 49.728], [43.27, 49.728], y);
    rail(b, [41.106, 85.425], [47.676, 85.425], y);
  }
  f(9.064, 43.114, 11.688, 49.731, m);
  tile(nhBridge, h);
  tile(quantumBridge, m);
  for (const y of [g, m, h]) {
    f(-28.203, 26.703, 36.19, 30.223, y);
    f(36.19, 19.66, 39.994, 43.045, y);
    f(39.994, 37.27, 48.43, 40.987, y);
  }
  // Horizontal lines in the recessed doorway and dim under-stair soffit
  // are visible from the lower gallery.
  b.box(36.238, 2.01, 18.279, 0.231, 4.02, 3.118, 0xa5846b);
  for (const z of [44.81, 48.96])
    b.box(-25.948, g + 0.003, z, 0.117, 0.012, 0.127, silver);
  b.floor(rect(-28.107, 44.06, -24.09, 49.772), g + 0.01, t.broadloom);
  b.floor(rect(41.31, 90.967, 47.61, 94.146), g + 0.01, t.broadloom);
  b.sign(-27.634, 2.851, 28.386, 2.089, 0.315, -PI / 2, "BIOLOGY 2");
  // The two entrance plaques sit outboard of the transom mullions.
  b.box(-28.375, 2.879, 46.92, 0.065, 0.368, 3.912, night);
  b.sign(
    -28.413,
    2.879,
    46.92,
    3.866,
    0.327,
    -PI / 2,
    "SCIENCE TEACHING COMPLEX",
  );
  b.box(44.571, 2.939, 94.615, 2.941, 0.279, 0.065, night);
  b.sign(44.571, 2.939, 94.653, 2.895, 0.238, 0, "SCIENCE TEACHING COMPLEX");
  for (const y of scienceFloors.slice(1)) {
    b.sign(38.122, y + 2.851, 43.102, 1.821, 0.327, 0, "BIOLOGY 2   ↑");
    b.sign(38.122, y + 2.851, 42.716, 1.831, 0.327, PI, "STC   ↑");
  }
  b.sign(38.144, 2.85, 19.599, 1.865, 0.347, PI, "BIOLOGY 2");
  b.sign(10.367, m + 2.712, 49.513, 1.631, 0.244, PI, "STC   ·   LEVEL 2");
  b.sign(21.573, h + 2.712, 49.513, 1.631, 0.244, PI, "STC   ·   LEVEL 3");
  b.sign(33.789, 10.453, 65.583, 2.013, 0.383, PI, "Needles Hall   →");
  b.pole(33.791, 11.066, 65.581, 0.034, 0.856, silver);
  b.sign(2.053, 1.814, 54.083, 0.741, 0.405, PI, "STC 1012");
  b.sign(21.433, 1.767, 54.086, 0.74, 0.41, PI, "STC 1012");
  const floor = b.walls.between(-0.31, 2.11);
  lecture(b);
  commons(b);
  scienceCoffee(b, floor);
  exhibits(b, basement);
}
function scienceCoffee(b, floor) {
  // Side-facing espresso bar beside the door. The north side is kept clear
  // for the approach from the student club hallway.
  const store = outlets.STC[0];
  b.actions.push({
    building: "STC",
    store,
    name: "Order at " + store.name,
    x: 23.214,
    y: g,
    z: 83.38,
    face: -PI / 2,
  });
  b.layout.push([26.294, 83.446, 3.371, 6.504]);
  floor.rect(26.294, 83.558, 3.474, 6.626);
  const scene = axes(25.049, 83.378, -PI / 2);
  const { box, pole, point, sign } = site(b, scene);
  const dark = 0x251e1d,
    dry = 0x4e382c,
    chestnut = 0x865f45,
    milk = 0xe9dfc6,
    green = 0x11604b;
  const fixture = (u, v, y) => {
    pole(u, y, v, 0.169, 0.066, dark);
    const [x, z] = point(u, v);
    b.pole(x, y - 0.038, z, 0.134, 0.021, white, 0, 0, 0, t.lit);
  };
  // A continuous walnut return. Only the left section projects into the aisle.
  box(0.065, 1.792, -2.734, 6.752, 3.566, 0.113, dark);
  box(0.202, 0.518, -2.222, 6.422, 0.998, 0.866, dry);
  box(0.215, 1.046, -2.209, 6.443, 0.062, 0.926, milk);
  box(0.29, 1.66, -2.642, 6.029, 1.114, 0.054, 0x392c22);
  box(0.657, 0.461, 0.021, 4.783, 0.814, 0.848, dark);
  box(0.613, 0.967, 0.017, 4.819, 0.083, 0.922, milk);
  for (const u of [-1.157, -0.017, 1.116, 2.261]) {
    box(u, 0.534, 0.464, 1.126, 0.802, 0.074, chestnut);
    for (let j = 0; j < 6; j++)
      box(u, 0.192 + j * 0.13, 0.507, 1.117, 0.008, 0.006, dry);
  }
  for (const x of [-0.39, 0.717, 1.824]) {
    box(x, 2.001, -2.356, 0.066, 1.747, 0.569, dry);
    for (const y of [1.37, 1.891, 2.412, 2.879])
      box(x + 0.555, y, -2.344, 1.114, 0.053, 0.615, dry);
  }
  for (const [u, y, c] of [
    [-0.14, 2.44, chestnut],
    [0.099, 2.44, milk],
    [0.503, 2.44, 0xa59868],
    [1.009, 2.44, green],
    [1.331, 2.44, chestnut],
    [0.267, 1.926, 0xcb8567],
    [0.998, 1.926, 0xb2704c],
    [1.376, 1.926, milk],
    [1.61, 1.926, green],
    [0.097, 1.406, milk],
    [0.423, 1.406, dry],
  ]) {
    box(u, y + 0.133, -2.211, 0.19, 0.29, 0.146, c);
    box(u, y + 0.117, -2.125, 0.143, 0.075, 0.021, milk);
  }
  // Illuminated upright on the side facing the clubs, matching the
  // perpendicular lettering on the narrow end of the canopy.
  box(-3.118, 1.787, -1.226, 0.338, 3.477, 2.747, dark);
  box(0.127, 3.294, -1.161, 6.826, 0.52, 3.446, dark);
  for (let k = 0; k < 13; k++)
    box(-2.948 + k * 0.478, 3.005, -1.013, 0.145, 0.191, 2.815, dry);
  for (const u of [-2.222, -1.289, -0.322, 0.608, 1.562, 2.546]) {
    fixture(u, -0.211, 2.979);
    fixture(u, -1.762, 2.979);
  }
  // Shallow bow in plan. Individual enamel letters follow the curve instead
  // of a flat sign that would sit proud at both ends.
  const letters = "STARBUCKS COFFEE";
  const arc = (u) => 0.783 - 0.029 * u * u;
  for (let i = 0; i < letters.length; i++) {
    const u = 0.361 * (i - 7.5),
      a = Math.atan(0.058 * u);
    box(u, 3.194, arc(u), 0.367, 0.436, 0.117, dark, a);
  }
  // One curved mesh for the lightbox so every letter shares an atlas.
  const label = b.panel(
    0,
    0,
    0,
    5.722,
    0.391,
    -PI / 2,
    (ctx, W, H) => {
      ctx.fillStyle = "#fffefa";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "900 " + H * 0.97 + "px Arial";
      for (let i = 0; i < letters.length; i++)
        ctx.fillText(
          letters[i],
          ((i + 0.5) * W) / letters.length,
          H * 0.555,
          (W / letters.length) * 0.95,
        );
    },
    1536,
  );
  const geo = new label.geometry.constructor(5.765, 0.412, 32, 1);
  label.geometry.dispose();
  label.geometry = geo;
  const loc = geo.getAttribute("position");
  for (let i = 0; i < loc.count; i++) loc.setZ(i, arc(loc.getX(i)) + 0.069);
  label.position.set(25.049, 3.195, 83.378);
  const [sx, sz] = point(-3.305, -0.22);
  b.panel(
    sx,
    1.716,
    sz,
    0.384,
    2.935,
    PI,
    (ctx, W, H) => {
      ctx.fillStyle = "#211b1b";
      ctx.fillRect(0, 0, W, H);
      ctx.translate(W, 0);
      ctx.rotate(PI / 2);
      ctx.fillStyle = "white";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "900 " + Math.round(W * 0.721) + "px Arial";
      ctx.fillText(letters, H * 0.498, W * 0.54, H * 0.956);
    },
    128,
  );
  // Lit bakery case, drinks and the low wire rack built into its plinth.
  box(-2.282, 0.414, -0.18, 1.35, 0.722, 0.232, dark);
  for (const end of [-2.943, -1.624])
    box(end, 0.414, 0.126, 0.072, 0.72, 0.969, dark);
  box(-2.282, 0.118, 0.127, 1.349, 0.133, 0.984, dark);
  for (const y of [0.177, 0.434, 0.766, 1.029, 1.318]) {
    box(-2.287, y, 0.134, 1.361, 0.039, 0.969, 0x302d2a);
    if (y > 0.76)
      box(-2.287, y - 0.037, 0.528, 1.256, 0.036, 0.028, white, 0, t.lit);
  }
  for (const end of [-2.943, -1.624]) {
    box(end, 1.064, 0.053, 0.03, 0.524, 0.807, 0x1d2021);
    box(end, 1.017, 0.519, 0.052, 0.489, 0.113, dark);
  }
  const [u0, v0] = point(-2.28, 0.596);
  b.box(
    u0,
    0.932,
    v0,
    1.323,
    0.283,
    0.014,
    0xa8ced3,
    -PI / 2,
    0,
    0,
    t.insideGlass,
  );
  b.box(
    u0 + 0.058,
    1.201,
    v0,
    1.319,
    0.276,
    0.015,
    0xa8ced3,
    -PI / 2,
    -0.395,
    0,
    t.insideGlass,
  );
  for (let i = 0; i < 10; i++) {
    const u = -2.809 + i * 0.116;
    pole(
      u,
      0.569,
      0.379,
      0.093,
      0.205,
      i < 3 ? 0x46616c : i < 6 ? 0x8ba54b : 0x442d26,
    );
    pole(u, 0.688, 0.379, 0.049, 0.057, 0x384751);
    pole(u, 0.572, 0.379, 0.099, 0.097, i < 6 ? 0xd2d1b8 : 0xc26641);
    box(u, 0.288, 0.457, 0.101, 0.167, 0.17, i < 5 ? 0x848d5f : 0xc78c50);
  }
  for (const u of [-2.689, -2.292, -1.893])
    for (const y of [0.792, 1.065]) {
      box(u, y, 0.351, 0.332, 0.021, 0.269, white);
      pole(u, y + 0.035, 0.331, 0.204, 0.058, y > 1 ? 0xb87841 : 0xc79854);
      pole(
        u + 0.05,
        y + 0.087,
        0.324,
        0.183,
        0.053,
        y > 1 ? 0xe0bc89 : 0xb06b36,
      );
      box(u, y + 0.044, 0.479, 0.135, 0.07, 0.025, 0x353632);
    }
  // Register, cold cup rack, two coffee units and the pendant by the door.
  box(-0.797, 1.053, 0.166, 0.599, 0.081, 0.391, night);
  box(-0.802, 1.179, 0.103, 0.079, 0.222, 0.088, night);
  box(-0.795, 1.293, 0.119, 0.481, 0.252, 0.039, dark);
  box(-0.795, 1.296, 0.141, 0.419, 0.199, 0.011, 0x637676);
  for (let k = 0; k < 6; k++) {
    pole(0.126 + k * 0.094, 1.124, -0.167, 0.071, 0.239, milk);
    pole(0.126 + k * 0.094, 1.26, -0.167, 0.081, 0.046, white);
  }
  for (const q of [1.706, 2.397]) {
    box(q, 1.263, -0.167, 0.634, 0.506, 0.557, silver);
    box(q, 1.259, 0.119, 0.607, 0.285, 0.043, 0x43372f);
    pole(q, 1.578, -0.195, 0.314, 0.123, dark);
    box(q, 1.106, 0.159, 0.58, 0.057, 0.366, silver);
  }
  for (const [x, y0] of [
    [-2.254, 1.526],
    [-1.414, 1.471],
  ]) {
    box(x, y0, -2.208, 0.565, 0.775, 0.683, silver);
    box(x, y0, -1.855, 0.509, 0.614, 0.041, dark);
  }
  box(-0.297, 1.377, 0.227, 2.365, 0.693, 0.017, 0xc3d2db, 0, t.insideGlass);
  for (const u of [-1.479, 0.866])
    box(u, 1.376, 0.226, 0.026, 0.72, 0.031, silver);
  pole(3.024, 1.821, 0.185, 0.572, 3.546, 0xb7b3a9);
  const [px, pz] = point(-1.769, -2.01);
  b.panel(
    px,
    2.405,
    pz,
    2.451,
    0.954,
    -PI / 2,
    (ctx, W, H) => {
      ctx.fillStyle = "#282729";
      ctx.fillRect(0, 0, W, H);
      for (const [i, title] of ["ESPRESSO", "COFFEE", "BAKERY"].entries()) {
        ctx.fillStyle = "#ebd8b9";
        ctx.font = "bold 30px Arial";
        ctx.fillText(title, 23 + (W / 3) * i, 60);
        ctx.fillStyle = "#c9c3bc";
        ctx.font = "22px Arial";
        let item = store.menu[i];
        ctx.fillText(item.title, 22 + (W / 3) * i, 112, W * 0.189);
        ctx.fillText("$" + item.cost.toFixed(2), (W * (i + 0.71)) / 3, 112);
        ctx.fillRect(22 + (W / 3) * i, 79, W / 3 - 44, 1);
      }
    },
    1024,
  );
  b.contact(24.883, 83.313, 3.18, 9.588, 0.067);
  b.contact(24.598, 81.089, 2.126, 2.26, 0.069);
}
