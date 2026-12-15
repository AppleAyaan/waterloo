import { MeshStandardMaterial, TorusGeometry } from "three";
import { PI, textures as t, canvas } from "./build.js";
import { finish, graphite, nickel, plaster, quarter } from "./icon-interior.js";

const black = 0x191c23;
const ring = new TorusGeometry(0.228, 0.012, 7, 36);
let basketball;

function surface() {
  if (basketball) return basketball;
  const map = canvas(1536, 1314, (g, w, h) => {
    g.scale(w / 12.82, h / 10.998);
    g.fillStyle = "#38383b";
    g.fillRect(0, 0, 12.82, 10.998);
    g.fillStyle = "#d3cfc3";
    g.fillRect(0.613, 0.53, 11.594, 9.876);
    g.lineWidth = 0.052;
    g.strokeStyle = "#202126";
    g.strokeRect(0.613, 0.53, 11.594, 9.876);
    g.strokeRect(4.045, 0.53, 4.73, 5.2);
    g.translate(6.41, 0);
    function arc(z, r, l = 0, u = 2 * PI) {
      g.beginPath();
      g.arc(0, z, r, l, u);
      g.stroke();
    }
    arc(1.716, 5.336, 0, PI);
    arc(5.73, 1.67, 0, PI);
    g.setLineDash([0.22, 0.18]);
    arc(5.73, 1.67, PI, 2 * PI);
    g.setLineDash([]);
    arc(1.716, 1.104, 0, PI);
    arc(10.406, 1.18);
    g.fillStyle = "#d3cfc3";
    g.fillRect(-1.147, 10.363, 2.294, 0.099);
    g.fillStyle = "#78b2b7";
    g.textAlign = "center";
    g.font = "500 0.51px Jost";
    g.fillText("I C O N", 0, 10.293, 1.842);
  });
  basketball = new MeshStandardMaterial({
    map,
    roughness: 0.43,
    normalMap: t.slateTile.normalMap,
  });
  basketball.normalScale.setScalar(0.032);
  return basketball;
}

export function court(b) {
  b.face(
    [
      [-6.41, 0, -8.818],
      [-6.41, 0, 2.18],
      [6.41, 0, 2.18],
      [6.41, 0, -8.818],
    ],
    surface(),
    [
      [0, 1],
      [0, 0],
      [1, 0],
      [1, 1],
    ],
  );
  const f = b.frame(0, -8.818);
  for (const s of [-1, 1]) {
    for (const h of [0.21, 3.479])
      f.tube(
        [-s * 6.401, h, 0.052],
        [s * 6.401, h + 3.088, 0.052],
        0.055,
        graphite,
      );
    f.box(0, 3.31, 0.193 + s * 0.091, 12.81, 0.243, 0.182, graphite, t.painted);
    f.tube([s * 0.57, 3.31, 0.36], [s * 0.57, 3.1, 1.344], 0.072, graphite);
    f.tube([s * 0.57, 3.31, 0.36], [s * 0.57, 3.926, 1.344], 0.073, graphite);
    f.box(s * 0.883, 3.428, 1.35, 0.044, 1.048, 0.066, graphite);
    f.box(s * 0.303, 3.289, 1.391, 0.037, 0.464, 0.011, 0x292b2c);
    for (const v of [2.033, 8.179]) {
      f.box(s * 3.313, 6.479, v, 0.625, 0.142, 0.486, black);
      f.box(s * 3.313, 6.4005, v, 0.509, 0.015, 0.363, plaster, t.daylight);
    }
  }
  f.glass(0, 3.428, 1.35, 1.723, 1.048, t.atrium);
  for (const s of [-1, 1]) {
    f.box(0, 3.428 + s * 0.55, 1.35, 1.814, 0.052, 0.07, graphite);
    f.box(0, 3.289 + s * 0.25, 1.391, 0.64, 0.036, 0.011, 0x292b2c);
  }
  f.box(0, 3.033, 1.455, 0.166, 0.07, 0.167, 0xa43d23);
  f.shape(ring, 0, 3.05, 1.741, 1, 1, 1, 0xc6421e, t.painted, quarter);
  const knot = (i, r) => [
    Math.sin((i * PI) / 12) * (0.223 - r * 0.016),
    3.048 - r * 0.079,
    1.741 + Math.cos((i * PI) / 12) * (0.223 - r * 0.016),
  ];
  for (let i = 0; i < 24; i += 2)
    for (let j = 0; j < 5; j++)
      for (const s of [-1, 1])
        f.tube(
          knot(i + (j % 2), j),
          knot(i + (j % 2) + s, j + 1),
          0.005,
          plaster,
        );
}

function treadmill(f) {
  f.block(0, 0, 0.896, 2.011);
  f.contact(0, 0, 1.554, 2.86);
  f.box(0, 0.118, 0.022, 0.846, 0.172, 1.914, graphite);
  f.box(0, 0.211, 0.127, 0.632, 0.014, 1.651, 0x1a1b1d, finish().fabric);
  f.pad(0, 0.248, -0.838, 0.843, 0.185, 0.387, 0x514d4d, t.painted);
  for (const s of [-1, 1]) {
    const u = s * 0.386;
    f.box(u, 0.223, 0.161, 0.083, 0.037, 1.606, nickel, t.zinc);
    f.tube([u, 0.215, -0.779], [u, 1.134, -0.398], 0.079, 0x8b8888);
    f.tube([u, 1.134, -0.398], [u, 1.135, -0.012], 0.052, black);
  }
  f.pad(0, 1.125, -0.427, 0.928, 0.123, 0.207, graphite, t.painted);
  f.pole(0, 1.21, -0.42, 0.088, 0.174, nickel, t.zinc);
  f.pad(0, 1.432, -0.432, 0.523, 0.393, 0.079, black, t.painted, -0.249);
  f.box(0, 1.447, -0.39, 0.425, 0.256, 0.017, 0x34414b, t.glass, -0.249);
  f.box(0, 1.137, -0.315, 0.071, 0.043, 0.023, 0xc7432a);
}

function cycle(f) {
  f.block(0, 0, 0.57, 1.196);
  f.contact(0, 0, 1.003, 1.866);
  for (const s of [-1, 1]) {
    f.pole(0, 0.049, s * 0.524, 0.073, 0.574, graphite, t.painted, 0, quarter);
    f.tube([0, 0.078, s * 0.524], [0, 0.283, -0.011], 0.052, nickel);
    f.tube([0, 0.283, 0], [0, 0.912, s * 0.417], 0.055, 0x922429);
  }
  f.tube([0, 0.834, -0.367], [0, 0.825, 0.356], 0.045, graphite);
  f.pole(0, 0.369, 0.378, 0.574, 0.064, black, t.painted, 0, quarter);
  f.pole(0, 0.369, 0.378, 0.467, 0.075, nickel, t.zinc, 0, quarter);
  f.pole(0, 0.369, 0.378, 0.402, 0.083, 0xab2824, t.painted, 0, quarter);
  f.pole(0, 0.369, 0.378, 0.312, 0.088, graphite, t.painted, 0, quarter);
  f.pad(0, 0.954, -0.375, 0.194, 0.092, 0.257, black, finish().leather);
  f.pole(0, 1.018, 0.411, 0.044, 0.263, nickel, t.zinc);
  f.pole(0, 1.142, 0.411, 0.043, 0.426, black, t.painted, 0, quarter);
  for (const s of [-1, 1]) {
    f.tube([s * 0.203, 1.138, 0.411], [s * 0.156, 1.263, 0.533], 0.043, black);
    f.tube(
      [s * 0.106, 0.283, 0],
      [s * 0.117, 0.283 + s * 0.145, 0],
      0.026,
      nickel,
    );
    f.box(s * 0.164, 0.283 + s * 0.145, 0, 0.115, 0.024, 0.065, graphite);
  }
}

function bench(f) {
  f.block(0, 0, 1.782, 1.506);
  f.contact(0, 0, 2.25, 2.23);
  for (const s of [-1, 1]) {
    f.pole(s * 0.547, 0.049, 0, 0.094, 1.445, nickel, t.zinc, quarter);
    f.pole(s * 0.547, 0.641, 0.441, 0.087, 1.195, nickel, t.zinc);
    f.pole(0, 0.248, s * 0.486, 0.081, 0.482, nickel, t.zinc);
    for (const u of [0.645, 0.737])
      f.pole(u * s, 1.144, 0.375, 0.417, 0.076, black, t.painted, 0, quarter);
  }
  f.pole(0, 1.144, 0.375, 0.043, 1.79, nickel, t.zinc, 0, quarter);
  f.pad(0, 0.479, -0.039, 0.429, 0.112, 1.378, graphite, finish().leather);
}

export function gym(b) {
  for (const x of [-15.911, -14.176, -12.441, -10.706, -8.971])
    treadmill(b.frame(x, -7.128));
  for (const x of [-15.141, -12.48]) bench(b.frame(x, -3.604));
  for (const x of [-15.753, -14.353, -12.953, -11.553])
    cycle(b.frame(x, 0.453, PI));
  const west = b.frame(-17.69, -3.399, quarter);
  west.box(0, 3.325, 0.036, 10.748, 6.65, 0.072, 0x855034, finish().oak);
  for (const u of [-3.479, 0, 3.479])
    west.glass(u, 1.504, 0.078, 3.461, 2.635, t.glass, 0x9d9a96);
  for (const z of [-4.262, -0.031])
    b.box(-12.13, 6.286, z, 10.84, 0.28, 0.209, graphite);
}
