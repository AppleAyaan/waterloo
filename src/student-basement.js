import { PI, textures as t } from "./build";
import { axes } from "./plan";
import { westApproach } from "./student-floor";
import {
  partition,
  spot,
  taskLight,
  closedBay,
  card,
  desk,
  frame,
  chalk,
  white,
} from "./student-room";
import { rectangle } from "./student-market";
import { service } from "./student-stalls";

const east = PI / 2;
const navy = 0x394452;
function vestibule(b) {
  const concrete = 0xc7c8bd;
  for (const [v, c] of [
    [20.494, concrete],
    [22.716, navy],
  ]) {
    b.box(-17.46, 1.511, v, 4.99, 3.023, 0.156, c);
    b.box(-17.46, 0.116, v, 4.99, 0.231, 0.199, 0x71706c);
  }
  b.box(-17.458, 2.713, 21.611, 5.008, 0.143, 2.178, chalk);
  b.box(
    -17.469,
    0.014,
    21.617,
    3.655,
    0.018,
    1.868,
    0x514941,
    0,
    0,
    0,
    t.broadloom,
  );
  for (const u of [-19.842, -14.944]) {
    b.box(u, 2.872, 21.609, 0.237, 0.654, 2.274, concrete);
    b.box(u, 2.87, 23.662, 0.235, 0.647, 2.146, concrete);
  }
  b.box(-14.936, 1.527, 23.65, 0.179, 3.054, 2.089, concrete);
  b.box(-14.936, 1.52, 19.946, 0.17, 3.044, 1.199, concrete);
  b.box(-17.466, 1.52, 19.482, 5.017, 3.044, 0.307, concrete);
  for (const u of [-18.627, -15.596]) {
    spot(b, u, 2.633, 21.611);
    spot(b, u, 2.779, 23.663);
  }
  // The service door immediately to the right leads to its own workshop.
  b.box(-15.668, 1.109, 23.682, 0.707, 0.125, 1.815, 0xae8860);
  b.box(-15.659, 0.494, 23.682, 0.59, 0.966, 1.744, frame);
  b.walls.rect(-15.668, 23.682, 0.702, 1.827);
  b.sign(
    -15.059,
    2.041,
    23.67,
    1.381,
    0.233,
    -east,
    "BIKE CENTRE",
    "#163430",
    "#f4d655",
  );
  for (const z of [23.097, 23.347, 23.597, 23.847, 24.097]) {
    b.pole(-15.553, 1.283, z, 0.131, 0.245, 0x303436);
    b.pole(-15.553, 1.424, z, 0.107, 0.061, 0xc5a541);
  }
  // Two banks of short lockers, alternating orange and slate, are the
  // first landmark after the second set of doors from the service lane.
  for (const z of [19.341, 21.801]) {
    b.box(-11.594, 1.042, z, 0.492, 2.084, 2.439, 0x293242);
    for (let j = 0; j < 5; j++)
      for (let k = 0; k < 3; k++) {
        const v = z + 0.473 * (j - 2),
          y = 0.407 + 0.627 * k;
        b.box(
          -11.865,
          y,
          v,
          0.075,
          0.597,
          0.445,
          (j + k + (z > 20 ? 1 : 0)) % 2 ? 0xde581c : 0x445574,
        );
        b.box(-11.916, y, v + 0.156, 0.04, 0.167, 0.061, 0x272631);
        b.box(-11.943, y + 0.021, v + 0.157, 0.035, 0.063, 0.052, 0xbfb9ad);
        for (const h of [0.198, 0.229])
          b.box(-11.906, y + h, v, 0.013, 0.015, 0.231, frame);
      }
    b.walls.rect(-11.663, z, 0.541, 2.449);
  }
  closedBay(b, -13.452, 23.279, 1.162, PI, "", 0x7b756d);
}
function thrift(b) {
  partition(b, [-15.083, -7.97], [-15.083, 16.605], 2.972, 0xbbb8ae);
  for (const [a, d] of [
    [16.605, 7.235],
    [3.201, -7.97],
  ]) {
    partition(b, [-13.775, a], [-13.775, d], 2.967, chalk);
    for (let y = 0.192; y < 2.855; y += 0.196)
      b.line([-13.695, a], [-13.695, d], y, 0.016, 0.008, 0xb7b4ad);
  }
  partition(b, [-13.766, 3.201], [-15.083, 3.201], 2.978, frame);
  partition(b, [-13.766, 7.235], [-15.083, 7.235], 2.978, frame);
  b.box(-14.289, 0.49, 5.205, 0.772, 0.942, 3.916, 0xb7976e);
  b.box(-14.282, 0.984, 5.205, 0.86, 0.06, 3.984, 0xf1c853);
  b.box(-14.943, 1.891, 5.204, 0.178, 2.043, 3.914, 0xb3ad17);
  b.walls.rect(-14.285, 5.206, 0.819, 3.951);
  b.sign(
    -13.731,
    2.481,
    5.21,
    3.524,
    0.351,
    east,
    "WUSA THRIFT",
    "#e8bd25",
    "#342f48",
  );
  for (const [v, c] of [
    [3.71, 0x9379bf],
    [4.147, 0x48767b],
    [4.586, 0xd7855b],
    [5.779, 0xeccc79],
    [6.245, 0x567389],
    [6.699, 0xb36a60],
  ]) {
    b.box(-14.806, 1.656, v, 0.117, 0.641, 0.332, c);
    for (const i of [-1, 1])
      b.box(
        -14.795,
        1.883,
        v + 0.169 * i,
        0.109,
        0.202,
        0.168,
        c,
        0,
        -i * 0.314,
      );
  }
  card(
    b,
    -13.621,
    1.604,
    9.56,
    0.876,
    1.267,
    east,
    "WUSA",
    "Thrift",
    "REWEAR  /  REUSE",
    "#d8cf23",
    "#2b2531",
  );
  // Cash machine recessed in a red alcove opposite the poster wall.
  partition(b, [-10.784, -10.541], [-10.784, -5.681], 2.931, navy);
  partition(b, [-10.784, -2.93], [-10.784, 6.842], 2.931, navy);
  partition(b, [-10.784, 6.842], [-7.023, 6.842], 2.916, 0xf1e5d6);
  partition(b, [-7.023, 6.842], [-7.023, 14.845], 2.916, 0x8e112e);
  partition(b, [-7.023, 14.845], [-10.784, 14.845], 2.916, 0xf1e5d6);
  partition(b, [-10.784, 14.845], [-10.784, 18.192], 2.928, navy);
  b.floor(rectangle(-10.813, 6.893, -7.06, 14.741), 0.014, t.quartz);
  for (const v of [9.887, 11.871]) {
    b.box(-7.261, 1.026, v, 0.432, 2.053, 1.133, 0x490f21);
    b.box(-7.539, 1.105, v, 0.382, 1.386, 0.922, frame);
    b.box(-7.757, 1.446, v, 0.131, 0.441, 0.67, 0x8c9293);
    b.box(-7.841, 1.447, v, 0.067, 0.347, 0.523, 0xb33251);
    b.box(-7.835, 0.931, v, 0.343, 0.146, 0.797, 0xb0aead);
    b.box(-7.964, 0.997, v + 0.169, 0.113, 0.067, 0.179, 0x35363b);
    b.sign(-7.879, 1.436, v, 0.464, 0.208, -east, "CIBC", "#a92949");
    b.walls.rect(-7.58, v, 0.88, 1.047);
  }
  b.sign(-7.141, 2.286, 10.884, 2.761, 0.3, -east, "CIBC", "#922043");
  b.box(-12.313, 2.769, 6.216, 3.122, 0.123, 24.249, chalk);
  for (const v of [-4.398, -1.191, 2.016, 5.223, 8.43, 11.637, 14.844, 18.051])
    spot(b, -12.311, 2.699, v);
  b.box(-13.612, 1.565, -3.432, 0.077, 1.072, 2.4, 0xdcb520);
  for (let row = 0; row < 2; row++)
    for (let i = 0; i < 5; i++) {
      b.box(
        -13.559,
        1.319 + row * 0.419,
        -4.361 + 0.464 * i,
        0.049,
        0.379,
        0.381,
        white,
      );
      b.box(
        -13.529,
        1.342 + row * 0.419,
        -4.361 + 0.464 * i,
        0.018,
        0.162,
        0.268,
        i % 2 ? 0xa87542 : navy,
      );
    }
}
function clinic(b, x, z, w, a, title, color) {
  const u = Math.cos(a),
    v = Math.sin(a);
  const at = (l, d = 0) => [x + u * l + v * d, z - v * l + u * d];
  const panel = (l, y, d, width, height, thick, finish, mat) => {
    const [p, q] = at(l, d);
    b.box(p, y, q, width, height, thick, finish, a, 0, 0, mat);
  };
  panel(0, 1.517, -0.805, w, 3.056, 0.155, 0x9f9583);
  panel(0, 2.699, 0, w, 0.872, 0.184, color);
  panel(0, 0.446, 0, w, 0.899, 0.182, 0x716759);
  panel(0, 0.942, 0, w, 0.104, 0.48, chalk);
  b.walls.add(at(-w * 0.5), at(w * 0.5), 0.137);
  for (const i of [-1, 1]) {
    panel(i * (w * 0.5 - 0.089), 1.579, 0, 0.177, 3.158, 0.226, frame);
    b.walls.add(at(w * 0.5 * i, -0.766), at(w * 0.5 * i), 0.057);
    panel(
      i * (w * 0.5 - 0.531),
      1.599,
      0,
      0.754,
      1.271,
      0.104,
      0xb7c9ca,
      t.insideGlass,
    );
    panel(i * (w * 0.5 - 0.986), 1.586, 0, 0.056, 1.395, 0.113, frame);
  }
  const [p, q] = at(0, 0.112);
  b.sign(
    p,
    2.514,
    q,
    w - 0.299,
    0.382,
    a,
    title,
    color === 0x24534e ? "#24534e" : "#315363",
  );
  panel(0, 2.19, 0, w - 0.19, 0.04, 0.163, white, t.lit);
  for (let i = -1; i <= 1; i++) {
    panel(
      i * 0.259,
      1.167,
      -0.078,
      0.161,
      0.345,
      0.169,
      i ? 0x467670 : 0xb4b2a9,
    );
    panel(i * 0.259, 1.358, -0.078, 0.136, 0.04, 0.128, 0x383a41);
  }
}
function atriumFronts(b) {
  // The photo from 1520 shows the dark WUSA window, a recessed illuminated
  // pharmacy, and the return toward the dentist. Close the spaces between
  // them all the way to the stair wall.
  const { point } = axes(-3.516, -49.637, 0.276);
  const panel = (u, y, v, w, h, d, finish, material) => {
    const [x, z] = point(u, v);
    b.box(x, y, z, w, h, d, finish, 0.276, 0, 0, material);
  };
  const lettering = (u, y, v, w, h, label, bg, fg) => {
    const [x, z] = point(u, v);
    b.sign(x, y, z, w, h, 0.276, label, bg, fg);
  };
  partition(b, [-13.332, -36.805], point(-5.433, 0), 3.173, 0xe3e0d9);
  partition(b, point(-5.433, 0), point(-1.973, 0), 3.171, 0x2a2a2d);
  for (const x of [-4.93, -3.788, -2.646]) {
    panel(x, 1.385, 0.119, 1.088, 2.595, 0.064, 0x171b20);
    panel(x, 1.996, 0.162, 0.997, 1.196, 0.032, 0x44474c, t.insideGlass);
  }
  lettering(-3.077, 1.449, 0.211, 1.243, 0.386, "WUSA", "#1a191b", "#edeadf");
  for (const [l, r] of [
    [-1.973, 1.14],
    [2.919, 4.339],
  ]) {
    panel(
      (l + r) / 2,
      1.358,
      -0.071,
      r - l,
      2.683,
      0.057,
      0xc3d9d8,
      t.insideGlass,
    );
    panel((l + r) / 2, 0.138, 0, r - l, 0.271, 0.112, frame);
    b.walls.add(point(l, 0.027), point(r, 0.027), 0.053);
  }
  for (const x of [-2.017, -0.931, 0.107, 1.14, 2.919, 4.339])
    panel(x, 1.344, 0.013, 0.081, 2.665, 0.184, 0x23272a);
  panel(1.145, 2.876, -0.006, 6.496, 0.603, 0.247, 0xb9b7ae);
  panel(0.408, 2.482, 0.019, 4.892, 0.501, 0.297, frame);
  lettering(
    0.408,
    2.481,
    0.179,
    4.792,
    0.447,
    "STUDENT HEALTH PHARMACY",
    "#1f252a",
    "#f4f2db",
  );
  // Visible shelves and a recessed cash desk, accessible through the gap.
  b.walls.add(point(-1.96, -0.04), point(-1.96, -2.85), 0.064);
  b.walls.add(point(-1.96, -2.85), point(4.347, -2.85), 0.092);
  b.walls.add(point(4.347, -2.85), point(4.347, 0.046), 0.079);
  partition(b, point(4.347, 0.046), [6.866, -46.545], 3.149, chalk);
  panel(1.191, 1.58, -2.86, 6.301, 3.157, 0.16, 0xd3c9b9);
  panel(-1.96, 1.579, -1.441, 0.164, 3.154, 2.846, chalk);
  panel(4.347, 1.579, -1.441, 0.164, 3.154, 2.846, chalk);
  for (const u of [-1.172, -0.129, 0.914, 2.198, 3.447]) {
    for (let j = 0; j < 5; j++) {
      const y = 0.581 + j * 0.338;
      panel(u, y, -2.502, 1.011, 0.047, 0.461, 0xd9d9d6);
      for (let n = 0; n < 6; n++) {
        const k = u - 0.409 + n * 0.166;
        panel(k, y + 0.125, -2.409, 0.129, 0.204, 0.119, 0xe3e4da);
        panel(
          k,
          y + 0.156,
          -2.34,
          0.123,
          0.057,
          0.021,
          [0x63a09b, 0xbd9054, 0x245463, 0xb68a9d, 0xac432f][
            (j + Math.round(u + 1.4) + Math.floor(n / 3)) % 5
          ],
        );
      }
    }
  }
  for (const u of [-0.524, 2.563]) {
    const [x, z] = point(u, -1.309);
    taskLight(b, x, 2.96, z, 2.152, 0.276);
  }
  panel(-0.106, 0.514, -1.307, 3.394, 1.026, 0.57, 0xe2decd);
  panel(-0.107, 1.059, -1.307, 3.462, 0.072, 0.662, 0x333837);
  panel(0.933, 1.279, -1.229, 0.423, 0.416, 0.181, 0x323435);
  b.walls.add(point(-1.871, -1.289), point(1.603, -1.289), 0.324);
  const [px, pz] = point(-1.496, 0.193);
  card(
    b,
    px,
    1.231,
    pz,
    0.799,
    1.876,
    0.276,
    "STUDENT",
    "Health",
    "PHARMACY",
    "#daa8a8",
    "#353338",
  );
  const { point: at } = axes(5.965, -39.131, -0.823);
  const plane = (s, y, v, w, h, d, c) => {
    const [x, z] = at(s, v);
    b.box(x, y, z, w, h, d, c, -0.823);
  };
  partition(b, [6.866, -46.545], at(-3.206, 0), 3.143, 0xddd8ce);
  partition(b, at(3.206, 0), [10.977, -34.123], 3.172, 0xdad5cc);
  for (const s of [-1, 1]) {
    partition(b, at(s * 3.206, 0), at(s * 1.295, 0), 3.166, 0xe3e2da);
    partition(b, at(s * 1.295, 0), at(s * 1.295, -2.579), 3.158, chalk);
    plane(s * 1.322, 1.244, 0.025, 0.112, 2.491, 0.178, frame);
  }
  partition(b, at(-1.342, -2.579), at(1.342, -2.579), 3.159, chalk);
  plane(0, 2.802, 0, 2.706, 0.734, 0.167, 0x46443f);
  const [x, z] = at(0, 0.112);
  b.sign(
    x,
    2.773,
    z,
    2.449,
    0.367,
    -0.823,
    "Cᴰ   |   CAMPUS DENTIST",
    "#37373a",
  );
  plane(0.3, 0.599, -1.892, 1.773, 1.183, 0.558, 0xe8e3dd);
  plane(0.3, 1.206, -1.892, 1.874, 0.053, 0.623, 0x56534e);
  plane(0.63, 1.38, -1.823, 0.364, 0.345, 0.179, 0x282828);
  plane(-0.327, 0.704, -1.303, 1.368, 0.063, 0.408, frame);
  for (const s of [-0.912, 0.258])
    plane(s, 0.359, -1.303, 0.036, 0.705, 0.37, frame);
  b.walls.add(at(-1.251, -1.347), at(1.291, -1.347), 0.16);
  const [mx, mz] = at(-0.332, -0.817);
  taskLight(b, mx, 2.627, mz, 0.889, -0.823);
  const [dx, dz] = at(0.282, -2.48);
  b.sign(dx, 1.773, dz, 0.641, 0.476, -0.823, "Cᴰ", "#f1efea", "#292929");
  const [a, d] = at(-2.219, 0.108);
  b.sign(a, 1.711, d, 0.66, 0.726, -0.823, "DENTIST", "#23282d");
  // A-frame placards have weighted feet to either side of the route.
  for (const [x, z, a, c, text] of [
    [-2.101, -41.345, 0.396, "#efbd22", "WUSA"],
    [1.892, -36.944, -0.741, "#353431", "Cᴰ"],
  ]) {
    b.box(x, 0.951, z, 0.831, 1.693, 0.086, frame, a);
    b.box(x, 0.083, z, 1.015, 0.082, 0.427, frame, a);
    b.walls.add([x, z], [x, z], 0.417, false);
    for (const direction of [a, a + PI])
      card(
        b,
        x + 0.08 * Math.sin(direction),
        0.958,
        z + 0.08 * Math.cos(direction),
        0.746,
        1.531,
        direction,
        "SLC",
        text,
        "LOWER ATRIUM",
        c,
        c === "#efbd22" ? "#251c1a" : "#f1e6d7",
      );
  }
}
export function lowerLane(b, world) {
  // Edges under the campus lawn are solid, with an opening around both
  // lower vestibules. The exposed concrete is part of the exterior model.
  for (let i = 0; i < westApproach.length; i++) {
    const p = westApproach[i],
      q = westApproach[(i + 1) % westApproach.length];
    if (p[0] < -19 && q[0] < -19) continue;
    b.line(p, q, 1.596, 0.16, 3.192, 0xb5b6ae);
    b.line(p, q, 0.092, 0.182, 0.184, 0x6f6b62);
  }
  vestibule(b);
  thrift(b);
  // Keep the long bike-lane corridor open on the side of the
  // newspaper office all the way to the Lower Atrium.
  partition(b, [-13.294, -9.222], [-13.294, -26.511], 3.136, 0x939790);
  partition(b, [-10.433, -10.498], [-10.433, -24.969], 3.141, 0xbdc2bc);
  partition(b, [-10.454, -24.969], [7.431, -24.969], 3.127, 0xb8b6ac);
  partition(b, [7.431, -24.969], [7.431, -13.873], 3.129, 0xa9a69b);
  partition(b, [-10.437, -10.498], [-6.174, -10.498], 3.154, 0xc1bcad);
  partition(b, [-6.174, -10.498], [-6.174, -13.873], 3.153, 0xb1b0a4);
  partition(b, [-6.174, -13.873], [7.431, -13.873], 3.153, 0xc7bfb4);
  partition(b, [-10.77, -0.099], [8.763, -0.099], 3.126, 0xbebdaf);
  for (const v of [-11.723, -15.056, -18.389, -21.722, -25.055]) {
    taskLight(b, -11.906, 2.961, v, 1.587, east);
  }
  for (const [u, v, a, tag] of [
    [-10.447, -19.87, -east, ""],
    [-13.275, -21.48, east, ""],
    [-4.789, -24.969, PI, ""],
    [4.719, -24.969, PI, ""],
  ])
    closedBay(b, u, v, 1.132, a, tag, 0x70918e);
  b.sign(-1.733, 2.135, -25.088, 2.916, 0.29, PI, "STUDENT PUBLICATIONS");
  b.sign(
    -11.839,
    2.457,
    -24.894,
    2.299,
    0.258,
    0,
    "LOWER ATRIUM    ↑",
    "#273c39",
  );
  clinic(b, -1.134, -0.304, 6.089, PI, "PHYSIOTHERAPY", 0x3c5a68);
  atriumFronts(b);
  partition(b, [-10.673, -5.681], [-9.692, -5.681], 2.927, chalk);
  b.box(-8.129, 2.542, -5.681, 3.122, 1.052, 0.174, chalk);
  for (const u of [-6.644, -9.692])
    b.box(u, 1.05, -5.681, 0.084, 2.096, 0.174, frame);
  // Guide the corridor into a left turn at the clinic reception.
  // Between the sign wall and the CIBC alcove the inner hall stays open.
  for (const v of [-31.144, -35.626, -41.408, -45.911]) {
    taskLight(b, -11.747, 3.025, v, 1.71, east);
  }
  for (const u of [-6.934, -2.222, 2.491, 7.125])
    taskLight(b, u, 3.029, -28.897);
  desk(b, 7.953, -32.009, 2.639, 0, 3);

  for (const x of [-3.038, -2.148, -1.258]) {
    b.box(x, 0.479, -36.178, 0.855, 0.958, 0.536, 0x333b3c);
    b.box(
      x,
      0.999,
      -36.178,
      0.864,
      0.083,
      0.563,
      x < -2.4 ? 0x3b8068 : x < -1.6 ? 0x3570a1 : frame,
    );
  }
  b.walls.rect(-2.141, -36.178, 2.596, 0.542, false);
  const add = service(b, world, "SLCB");
  // Leave the arriving customer beyond the reach of the entrance closer.
  add(0, -16.021, 23.706, -east, 0, 0.85);
  add(1, -13.899, 5.206, east);
  add(2, -7.964, 9.887, -east);
  add(3, -1.134, -0.304, PI);
  add(4, 5.965, -39.131, -0.823);
  add(5, -3.516, -49.637, 0.276, 0, 1.068);
}
