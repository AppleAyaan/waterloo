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
  f.box(0, 1.63, -1.949, 5.201, 3.26, 0.188, 0x514b49);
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
        0.269,
        0.314,
        [0x925b35, 0xa1714a, 0x82472d, 0x9f6238][i % 4],
        oak,
      );
    }
  }
  f.box(0, 3.12, -0.57, 2.814, 0.302, 0.326, 0xa26f45, oak);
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
  for (const u of [-1.665, -0.555, 0.555, 1.665])
    pendant(f, u, -0.22, 3.28, 2.47);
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
    f.box(0, 0.083 + i * 0.189, z, 1.424, 0.166, 0.27, graphite);
    f.box(0, 0.177 + i * 0.189, z, 1.421, 0.022, 0.27, 0x8d8071);
  }
  f.box(0.711, 1.529, -0.023, 0.12, 0.319, 5.844, graphite, t.painted, 0.607);
  f.box(
    0.732,
    2.082,
    -0.006,
    0.019,
    1.068,
    5.764,
    0xc3d2dc,
    t.insideGlass,
    0.607,
  );
  f.tube([0.742, 1.057, 2.36], [0.742, 4.362, -2.412], 0.043, nickel);
  f.glass(0, 1.41, 2.418, 1.44, 2.82);
  f.box(0, 1.059, 2.439, 1.469, 0.047, 0.043, nickel, t.zinc);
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
  for (const side of [-1, 1]) {
    b.box(side * 6.33, 3.375, 0, 0.12, 6.75, 11.52, 0x484849);
    b.box(side * 5.993, 3.375, 5.628, 0.554, 6.75, 0.264, plaster);
  }
  b.box(-6.255, 0.083, -0.132, 0.03, 0.166, 11.256, graphite);
  b.box(6.255, 0.083, 4.061, 0.03, 0.166, 2.87, graphite);
  const front = b.frame(0, 5.76, PI);
  glazing(front, 0, 2.2, 2.436, 2, true);
  for (const s of [-1, 1]) {
    glazing(front, 3.407 * s, 4.614, 6.75, 4);
    front.pole(0.149 * s, 1.084, 0.117, 0.032, 0.5, nickel, t.zinc);
    for (const y of [0.874, 1.294])
      front.pole(0.149 * s, y, 0.061, 0.024, 0.119, nickel, t.zinc, quarter);
    front.box(1.201 * s, 1.242, -1.089, 0.116, 2.484, 2.054, 0x6b6a65);
  }
  front.glass(0, 4.531, 0, 2.2, 4.19);
  front.box(0, 6.688, 0, 2.2, 0.124, 0.125, plaster);
  front.box(0, 2.46, -1.093, 2.29, 0.112, 2.089, 0xc9c3b7);
  front.box(0, -0.08, -1.65, 12.541, 0.16, 3.3, 0xb6b2a5, t.marble);
  b.box(0, 3.375, -5.82, 12.54, 6.75, 0.12, 0x343236);
  b.box(0, 3.397, -3.147, 12.54, 0.256, 5.226, plaster);
  b.box(0.721, 1.632, -2.996, 0.222, 3.264, 5.506, plaster);
  b.block(0.721, -2.996, 0.222, 5.506, true);
  b.box(0, 5.096, -4.587, 12.537, 3.184, 0.122, 0x635247, 0, 0, 0, oak);
  for (const x of [-3.998, 0, 3.998]) {
    const f = b.frame(x, -0.6);
    f.glass(0, 4.074, 0, 3.966, 1.103);
    f.box(0, 4.648, 0, 3.995, 0.043, 0.078, nickel, t.zinc);
  }
  for (const x of [-5.997, -1.999, 1.999, 5.997])
    b.box(x, 4.088, -0.6, 0.029, 1.131, 0.043, nickel, 0, 0, 0, t.zinc);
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
