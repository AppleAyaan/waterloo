import { PI, textures as t } from "./build.js";
import {
  Interior,
  finish,
  graphite,
  nickel,
  quarter,
  plaster,
  glazing,
} from "./icon-interior.js";
import {
  lobbySeat,
  table,
  elevator,
  callPanel,
  pendant,
  magazine,
} from "./icon-furniture.js";

function reception(b) {
  const f = b.frame(-2.06, -1.88);
  const { stone, oak } = finish();
  f.block(0, -1.95, 5.22, 4.13, true);
  f.box(0, 1.63, -1.949, 5.201, 3.26, 0.188, 0x373637);
  f.box(0, 0.499, 0, 4.477, 0.998, 0.358, 0x17191d, t.painted);
  f.box(0, 1.04, 0, 4.477, 0.084, 0.582, 0x55535a, stone);
  f.box(0, 0.9855, 0.197, 4.477, 0.025, 0.036, graphite);
  f.glass(0, 0.534, 0.185, 4.472, 0.888, t.glass, 0x242527);
  for (let k = 0; k < 7; k++) {
    const x = 0.64 * (k - 3);
    f.box(x - 0.307, 0.527, 0.198, 0.026, 0.891, 0.017, 0x3c4146, t.zinc);
    f.box(x + 0.062, 0.521, 0.2, 0.021, 0.836, 0.019, 0x33373a, t.zinc);
    for (const y of [0.239, 0.791]) {
      f.box(x + 0.194, y, 0.209, 0.019, 0.252, 0.018, 0x43454c, t.zinc);
      f.box(x + 0.098, y, 0.211, 0.534, 0.022, 0.017, 0x404448, t.zinc);
    }
  }
  for (const y of [0.13, 0.458, 0.569, 0.926])
    f.box(0, y, 0.225, 4.435, 0.023, 0.019, 0x3e4145, t.zinc);
  for (const side of [-1, 1]) {
    f.box(side * 2.423, 0.572, 0.057, 0.369, 1.144, 0.56, 0x464551, stone);
    f.box(
      side * 2.336,
      1.634,
      -1.2975,
      0.512,
      3.268,
      1.115,
      graphite,
      t.painted,
    );
    for (let i = 0; i < 12; i++) {
      const w = 0.407 + Math.max(i - 7, 0) * 0.209;
      f.box(
        side * (2.65 - w * 0.5),
        0.137 + i * 0.273,
        -0.583,
        w,
        i === 11 ? 0.256 : 0.269,
        0.314,
        [0x925b35, 0xa1714a, 0x82472d, 0x9f6238][i % 4],
        oak,
      );
    }
  }
  f.box(0, 3.118, -0.57, 2.814, 0.302, 0.326, 0xa26f45, oak);
  f.decal(
    0,
    2.083,
    -1.84,
    2.84,
    0.853,
    (g, w, h) => {
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.font = "500 " + h * 1.18 + "px Jost";
      for (const [c, d] of [
        ["#332e2b", 8],
        ["#fff9ef", 0],
      ]) {
        g.fillStyle = c;
        g.fillText("I C O N", w / 2 + d, h * 0.53 + d, w * 0.961);
      }
    },
    744,
  );
  for (const u of [-1.497, 0, 1.497]) {
    pendant(f, u, -0.22, 3.269, 2.47);
    f.oval(u, 2.367, -0.22, 0.176, 0.245, 0.176, 0xffffff, t.insideGlass);
  }
  for (const u of [-1.311, 1.042]) {
    f.box(u, 1.094, -0.127, 0.259, 0.024, 0.166, graphite);
    f.box(u, 1.166, -0.132, 0.048, 0.12, 0.045, nickel, t.zinc);
    f.box(u, 1.363, -0.127, 0.521, 0.302, 0.038, 0x232326, t.painted, -0.096);
    f.box(u, 1.361, -0.095, 0.108, 0.094, 0.023, 0x272627);
  }
  f.contact(0, 0, 6.726, 1.136);
  magazine(f, 1.77, 1.082, 0.01, 0x615143);
  b.actions.push({
    kind: "desk",
    name: "Front desk",
    x: -2.06,
    z: -1.31,
    reach: 2.23,
  });
}

function stair(b) {
  const f = b.frame(-5.496, -0.723);
  f.block(0, -0.172, 1.49, 5.132, true);
  for (let i = 0; i < 18; i++) {
    const z = 2.273 - i * 0.272;
    const y = ((i + 1) * 3.525) / 18;
    f.box(0, y - 0.108875, z, 1.424, 0.17375, 0.27, graphite);
    f.box(0, y - 0.011, z, 1.421, 0.022, 0.27, 0x8d8071);
  }
  f.box(0.711, 1.718, -0.023, 0.12, 0.259, 5.858, graphite, t.painted, 0.624);
  f.box(
    0.732,
    2.272,
    -0.006,
    0.019,
    1.068,
    5.764,
    0xc3d2dc,
    t.insideGlass,
    0.624,
  );
  f.tube([0.742, 1.021, 2.36], [0.742, 4.456, -2.412], 0.043, nickel);
  f.glass(0, 1.41, 2.418, 1.44, 2.82);
  f.box(0, 1.059, 2.439, 1.469, 0.047, 0.043, nickel, t.zinc);
}

function lobbyGlass(b) {
  const { oak } = finish();
  for (const side of [-1, 1]) {
    b.box(side * 6.33, 3.375, -1.567, 0.12, 6.75, 8.386, 0x484849);
    b.box(side * 6.053, 3.375, 5.628, 0.674, 6.75, 0.264, plaster);
    const bay = b.frame(side * 6.332, 4.061, -side * quarter);
    glazing(bay, 0, 2.87, 6.75, 2);
    for (const y of [2.436, 4.565])
      bay.box(0, y, 0.056, 2.87, 0.049, 0.013, graphite);
    bay.box(0, 0.421, 0.274, 2.839, 0.098, 0.398, 0x995f3b, oak);
    for (const u of [-1.197, 1.197])
      bay.box(u, 0.186, 0.249, 0.094, 0.372, 0.32, graphite);
    bay.block(0, 0.256, 2.852, 0.439);
    bay.box(0, -0.086, -1.871, 2.87, 0.172, 3.598, 0xa9a598);
    for (let i = 0; i < 24; i++)
      bay.box(
        (i - 11.5) * 0.126,
        0.958,
        -2.603,
        0.117,
        1.916,
        0.057,
        i % 3 === 1 ? 0x876849 : 0x976e4b,
        oak,
      );
    bay.box(-side * 1.552, 3.334, -1.581, 0.066, 6.668, 3.02, 0xa5a4a1);
  }
  b.box(-6.255, 0.083, -1.567, 0.03, 0.166, 8.386, graphite);
  const front = b.frame(0, 5.76, PI);
  glazing(front, 0, 2.2, 2.436, 2, true);
  glazing(b.frame(0, 7.91, PI), 0, 2.2, 2.436, 2, true);
  for (const s of [-1, 1]) {
    glazing(front, 3.407 * s, 4.614, 6.75, 4);
    for (const y of [2.436, 4.565])
      front.box(s * 3.407, y, 0.057, 4.614, 0.049, 0.013, graphite);
    front.pole(0.149 * s, 1.084, 0.117, 0.032, 0.5, nickel, t.zinc);
    for (const y of [0.874, 1.294])
      front.pole(0.149 * s, y, 0.061, 0.024, 0.119, nickel, t.zinc, quarter);
    const wing = b.frame(1.153 * s, 6.835, -s * quarter);
    wing.glass(0, 1.202, 0, 2.033, 2.404);
    for (const u of [-0.978, 0, 0.978])
      wing.box(u, 1.202, 0, 0.063, 2.404, 0.098, nickel, t.zinc);
  }
  front.glass(0, 4.531, 0, 2.2, 4.19);
  front.box(0, 6.688, 0, 2.2, 0.124, 0.125, plaster);
  front.box(0, 2.46, -1.075, 2.412, 0.112, 2.026, 0xc9c3b7);
  front.box(0, -0.08, -1.65, 12.54, 0.16, 3.3, 0xb6b2a5, t.marble);
  front.box(0, 0.006, 0.797, 2.195, 0.012, 1.461, 0x49464b, finish().fabric);
}

function mail(b) {
  const f = b.frame(6.25, 0.18, -quarter);
  f.box(0, 1.11, 0.14, 4.892, 2.22, 0.277, graphite, t.painted);
  f.block(0, 0.151, 4.892, 0.327, true);
  for (let i = 0; i < 12; i++) {
    const u = -2.178 + i * 0.396;
    for (let j = 0; j < 7; j++) {
      const y = 0.365 + j * 0.259;
      f.box(
        u,
        y,
        0.296,
        0.387,
        0.247,
        0.031,
        j === 6 ? 0x74706e : 0x96928d,
        t.zinc,
      );
      f.pole(
        u - 0.124,
        y + 0.021,
        0.317,
        0.029,
        0.015,
        graphite,
        t.zinc,
        quarter,
      );
      f.box(u + 0.018, y + 0.039, 0.314, 0.091, 0.026, 0.005, plaster);
    }
  }
}

export function lobby() {
  const b = new Interior(12.54, 11.52, 6.75);
  b.outlook("street", PI);
  const { stone, oak } = finish();
  const X = [-6.27, -1.272, -0.718, 1.918, 2.48, 6.27];
  const Z = [-5.76, -1.15, -0.59, 2.298, 2.86, 5.76];
  for (let i = 1; i < X.length; i++)
    for (let j = 1; j < Z.length; j++) {
      if (i % 2 && j % 2) b.tile(X[i - 1], Z[j - 1], X[i], Z[j], t.marble);
      else
        b.box(
          (X[i - 1] + X[i]) / 2,
          -0.032,
          (Z[j - 1] + Z[j]) / 2,
          X[i] - X[i - 1],
          0.064,
          Z[j] - Z[j - 1],
          0x36343c,
          0,
          0,
          0,
          stone,
        );
    }
  lobbyGlass(b);
  b.box(0, 3.375, -5.82, 12.54, 6.75, 0.12, 0x343236);
  b.box(0.78, 3.397, -3.147, 10.98, 0.256, 5.226, plaster);
  b.box(-5.49, 3.397, -4.4845, 1.56, 0.256, 2.551, plaster);
  b.box(0.721, 1.632, -2.996, 0.222, 3.264, 5.506, plaster);
  b.block(0.721, -2.996, 0.222, 5.506, true);
  b.box(0, 5.096, -4.587, 12.537, 3.184, 0.122, 0x635247, 0, 0, 0, oak);
  for (const x of [-2.88, 0.78, 4.44]) {
    const f = b.frame(x, -0.6);
    f.glass(0, 5.1375, 0, 3.66, 3.225);
    f.box(0, 5.1375, 0, 0.039, 3.225, 0.064, nickel, t.zinc);
  }
  for (const x of [-4.683, -1.05, 2.61, 6.243])
    b.box(x, 5.1375, -0.6, 0.054, 3.225, 0.092, nickel, 0, 0, 0, t.zinc);
  for (const x of [-4.41, -2.84, -1.27, 0.3, 1.87, 3.44, 5.01]) {
    b.downlight(x, -1.55, 3.269);
    b.downlight(x, 1.31);
    b.downlight(x, 4.558);
  }
  reception(b);
  stair(b);
  mail(b);
  for (const side of [-1, 1]) {
    const end = side > 0 ? -2.266 : -0.623;
    const f = b.frame(
      side > 0 ? 6.27 : 0.832,
      (end - 5.76) / 2,
      -side * quarter,
    );
    f.box(0, 1.63, 0.046, end + 5.76, 3.26, 0.092, 0x9c765a, oak);
    elevator(b, 3.54 + side * 1.033, -5.76, 0, "G");
    b.downlight(3.54 + side * 1.032, -4.302, 3.269);
  }
  callPanel(b, 3.54, -5.753, 0);
  b.actions.push({
    kind: "lift",
    name: "Use elevator",
    x: 3.54,
    z: -5.019,
    reach: 2.04,
  });
  lobbySeat(b, -5.309, 3.445, quarter);
  lobbySeat(b, -2.147, 3.445, -quarter);
  table(b, -3.728, 3.445, quarter, 1.111, 0.741);
  lobbySeat(b, 4.024, 4.908, PI);
  table(b, 4.024, 3.437, 0, 1.076, 0.682);
  return b.room([0, 3.13], [0, 5.25], [3.54, -4.06]);
}
