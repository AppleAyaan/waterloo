import * as T from "three";
import { Build, textures as t } from "./build";
import { mcDoors } from "./mc-floor";
export function math(b) {
  // The outer shell in models/MC.blend has openings for the landings below.
  b.walls.rect(60, -150.03, 11.3, 5.74);
  for (const z of [-74.42, -71.38, -68.37])
    b.walls.add([28.73, z], [35.59, z], 0.076, false);
  b.floor(
    [
      [61.21, -58.84],
      [65.78, -58.84],
      [65.48, -53.52],
      [62.52, -53.62],
    ],
    0.029,
    t.path,
  );
  for (const [x, z, w, d] of [
    [63.44, -58.45, 8.2, 4.52],
    [28.84, -81.41, 13, 16],
    [31, -71.38, 11, 8],
    [89, -80.37, 9, 13],
  ])
    b.contact(x, z, w, d);
}
const enamel = 0xf1e9d6,
  hardware = 0x383935,
  trim = 0x736650;
const level = 2.52,
  head = 5.931;
// The entrance floor lives in the outdoor scene. No change of camera,
// controls, collision space or animation mixer on either side of a sill.
function hall(b) {
  function room(l, r, n, s, c = enamel, bottom = 0) {
    const w = r - l,
      d = s - n,
      x = (l + r) / 2,
      z = (n + s) / 2;
    b.box(x, (head + bottom) / 2, z, w, head - bottom, d, c);
    b.walls.rect(x, z, w, d);
    b.box(x, 2.625, z, w + 0.04, 0.21, d + 0.04, hardware);
  }
  function slab(l, r, n, s, y = level) {
    b.floor(
      [
        [l, n],
        [r, n],
        [r, s],
        [l, s],
      ],
      y + 0.04,
      t.tile,
    );
    b.box((l + r) / 2, head, (n + s) / 2, r - l, 0.135, s - n, 0xeee8d9);
  }
  function label(x, z, a, n, y = level) {
    const c = Math.cos(a),
      s = Math.sin(a);
    const box = (u, v, r, w, h, d, color) =>
      b.box(x + u * c + r * s, y + v, z - u * s + r * c, w, h, d, color, a);
    box(0, 1.16, 0.047, 1.287, 2.32, 0.122, hardware);
    box(0, 1.098, 0.102, 1.142, 2.196, 0.101, 0x995934);
    box(-0.295, 1.563, 0.17, 0.312, 0.842, 0.046, trim);
    box(-0.295, 1.565, 0.198, 0.251, 0.782, 0.022, 0x344248);
    box(0, 0.161, 0.173, 1.082, 0.232, 0.028, 0x9e9c91);
    box(0.398, 1.046, 0.213, 0.224, 0.053, 0.154, 0xdbd8ce);
    b.sign(
      x + s * 0.097,
      y + 2.517,
      z + c * 0.097,
      1.026,
      0.338,
      a,
      n,
      "#242628",
    );
  }
  function downlight(x, z, a = 0) {
    b.box(x, 5.811, z, 2.48, 0.129, 0.395, trim, a);
    b.box(x, 5.728, z, 2.34, 0.04, 0.29, 0xffffff, a, 0, 0, t.lit);
  }
  // 2085, between the two raked lecture theatres.
  slab(61.45, 65.45, -62.83, -58.56, 0);
  slab(61.45, 65.45, -74.15, -70.28);
  b.box(63.45, head, -66.555, 4, 0.135, 7.45, enamel);
  room(46.5, 61.45, -74.15, -58.88);
  room(65.45, 83.37, -74.15, -58.88);
  for (let j = 0; j < 15; j++) {
    const y = (j + 1) * 0.168,
      z = -62.83 - ((j + 0.5) * 7.45) / 15;
    b.box(63.45, y / 2, z, 4, y, 0.497, 0xc6b7a1);
    b.box(63.45, y + 0.007, z + 0.204, 3.99, 0.014, 0.077, 0x5c5143);
  }
  for (const x of [61.61, 65.29]) {
    b.tube([x, 0.95, -62.48], [x, 3.54, -70.46], 0.059, trim);
    for (let j = 0; j <= 5; j++)
      b.pole(x, 0.505 + 0.504 * j, -62.83 - j * 1.49, 0.056, 0.94, trim);
  }
  for (const [x, a, n] of [
    [61.45, Math.PI / 2, "2066"],
    [65.45, -Math.PI / 2, "2065"],
  ]) {
    label(x, -60.67, a, n, 0);
    label(x, -72.864, a, n);
  }
  b.box(63.45, 0.065, -59.827, 3.79, 0.037, 2.36, 0x414347);
  for (let z of [-61, -65, -69, -73]) downlight(63.45, z);
  // 2084 spans the full south end, with 2093 and 2095 on the stair side.
  slab(35.59, 84.98, -79.58, -74.15);
  slab(35.59, 46.5, -74.15, -68.52);
  room(35.59, 46.5, -68.52, -58.9);
  room(35.62, 38.91, -79.58, -74.15);
  room(82.11, 85.39, -79.58, -74.15);
  room(83.37, 85.39, -74.15, -58.91);
  for (let x of [38.83, 43.1]) downlight(x, -71.381);
  for (let x of [43.2, 48, 53.12, 58.03, 63.45, 68.55, 73.5, 78.5])
    downlight(x, -76.82, Math.PI / 2);
  for (let [x, n] of [
    [51.12, "2066"],
    [59.1, "2066"],
    [68.11, "2065"],
    [79.03, "2065"],
  ])
    label(x, -74.15, Math.PI, n);
  // 2072, 2098, 2076 and 2073 form the east/west and north/south circulation.
  slab(35.59, 85.39, -141.91, -79.58);
  room(35.59, 38.91, -141.91, -79.58);
  room(82.11, 85.39, -141.91, -79.58);
  room(41.46, 79.54, -141.91, -128.64);
  room(41.46, 59.23, -125.46, -106.84);
  room(61.88, 79.54, -125.46, -106.84);
  room(41.46, 59.23, -104.31, -79.58);
  room(61.88, 79.54, -104.31, -79.58);
  room(59.23, 61.88, -91.53, -79.58);
  room(59.23, 61.88, -125.46, -115.63);
  // Access across 2075 via the more compact stair at the north end.
  slab(32.71, 33.42, -146.16, -142.19, 0);
  slab(38.22, 41.46, -146.16, -141.91);
  room(32.71, 41.46, -146.54, -146.16);
  room(32.71, 38.91, -142.19, -141.91);
  room(41.46, 41.74, -146.16, -141.91);
  b.box(35.82, head, -144.175, 4.8, 0.135, 3.97, enamel);
  for (let j = 0; j < 15; j++) {
    const y = (j + 1) * 0.168,
      x = 33.58 + j * 0.32;
    b.box(x, y / 2, -144.175, 0.32, y, 3.97, 0xb4a994);
    b.box(x - 0.128, y + 0.009, -144.175, 0.056, 0.017, 3.96, hardware);
  }
  for (const z of [-145.93, -142.42])
    b.tube([33.36, 0.91, z], [38.3, 3.48, z], 0.056, trim);
  for (let z of [
    -143.76, -138.13, -132.58, -126.93, -121.41, -115.76, -110.12, -104.42,
    -98.78, -93.1, -87.14, -81.49,
  ]) {
    downlight(40.168, z, Math.PI / 2);
    if (z > -142) downlight(80.823, z, Math.PI / 2);
  }
  for (let x of [44, 49.7, 55.5, 61.1, 66.79, 72.4, 77.19]) {
    downlight(x, -127.1);
    downlight(x, -105.584);
  }
  for (const [x, n] of [
    [44.32, "2034"],
    [56.49, "2035"],
    [71.12, "2038"],
  ])
    label(x, -128.64, 0, n);
  for (const [x, n] of [
    [47.63, "2036"],
    [55.13, "2036A"],
    [64.74, "2037"],
    [76.05, "2042"],
  ])
    label(x, -125.46, Math.PI, n);
  for (const [x, n] of [
    [46.64, "2003"],
    [55.52, "2063"],
    [71.45, "2061"],
    [77.44, "2060"],
  ])
    label(x, -79.58, 0, n);
  for (const [z, n] of [
    [-123.26, "2029"],
    [-116.91, "2025"],
    [-104.51, "2018"],
    [-92.82, "2014"],
    [-83.75, "2007"],
  ])
    label(38.91, z, Math.PI / 2, n);
  for (const [z, n] of [
    [-123.51, "2041"],
    [-116.4, "2046"],
    [-104.87, "2052"],
    [-91.61, "2057"],
    [-82.56, "2059"],
  ])
    label(82.11, z, -Math.PI / 2, n);
  for (const [x, z, a, title] of [
    [63.45, -79.58, 0, "↑   MC 3   /   Math C&D"],
    [41.45, -144.24, -Math.PI / 2, "MC 2075   /   2072   →"],
    [46.49, -71.38, -Math.PI / 2, "←   2084   /   2093"],
    [63.45, -73.18, Math.PI, "EXIT"],
  ]) {
    b.box(x, 5.374, z, 3.23, 0.495, 0.148, hardware, a);
    b.sign(
      x + 0.081 * Math.sin(a),
      5.374,
      z + 0.081 * Math.cos(a),
      3.16,
      0.455,
      a,
      title,
      title === "EXIT" ? "#206348" : "#342833",
    );
  }
}
// Pair of opening leaves in a fixed aluminium frame. The middle handrail
// separates the two banks of doors at the tie stair.
export function installMath(world) {
  const b = new Build();
  b.walls = world.walls;
  hall(b);
  const frames = [];
  for (const d of mcDoors) {
    const pivot = new T.Group();
    pivot.position.set(d.x, d.y, d.z);
    pivot.rotation.y = d.angle;
    const posts = new Build();
    const count = d.name === "2095" ? 2 : 1;
    const width = d.width / count;
    const leaves = [];
    for (let bank = 0; bank < count; bank++) {
      const centre = width * (bank + 0.5 - count / 2);
      for (const side of [-1, 1]) {
        posts.box(
          centre + side * (width / 2 - 0.048),
          1.261,
          0,
          0.093,
          2.532,
          0.16,
          hardware,
        );
        const leaf = new Build(),
          w = width * 0.5 - 0.06;
        const x = -side * w * 0.5;
        for (let at of [0, -side * w])
          leaf.box(at, 1.234, 0, 0.081, 2.434, 0.09, hardware);
        for (let [y, h] of [
          [0.173, 0.294],
          [1.08, 0.088],
          [2.42, 0.101],
        ])
          leaf.box(x, y, 0, w, h, 0.094, hardware);
        for (let f of [-1, 1])
          leaf.box(x, 1.076, f * 0.104, w - 0.22, 0.057, 0.046, 0xbbbbb2);
        leaf.box(
          x,
          1.327,
          0,
          w - 0.054,
          2.143,
          0.034,
          0xb9d3de,
          0,
          0,
          0,
          t.atrium,
        );
        const group = leaf.finish();
        group.position.set(centre + side * w, 0, 0);
        pivot.add(group);
        leaves.push([group, side]);
      }
    }
    if (d.name === "2075") {
      posts.box(0, 4.248, 0, 3.84, 3.347, 0.162, hardware);
      for (let x of [-0.887, 0.887])
        posts.box(
          x,
          4.205,
          -0.032,
          1.681,
          3.058,
          0.341,
          0x8d96a4,
          0,
          0,
          0,
          t.glass,
        );
    }
    posts.box(0, 2.509, 0, d.width, 0.144, 0.185, hardware);
    posts.sign(
      0,
      2.508,
      0.103,
      1.32,
      0.128,
      0,
      "MATHEMATICS & COMPUTER",
      "#252625",
    );
    pivot.add(posts.finish());
    world.group.add(pivot);
    frames.push({ pivot, leaves, d, opening: 0 });
  }
  const group = b.finish();
  world.group.add(group);
  return (player, dt, peers) => {
    const near = Math.hypot(player.x - 60, player.z + 103) < 85;
    group.visible = near;
    if (near)
      for (const mesh of group.children)
        if (mesh.userData.range) {
          mesh.visible =
            (player.x - mesh.position.x) ** 2 +
              (player.z - mesh.position.z) ** 2 <
            24 ** 2;
        }
    for (const frame of frames) {
      const { d, leaves, pivot } = frame;
      pivot.visible = near;
      let target = 0;
      const sense = (p) => {
        const dx = p.x - d.x,
          dz = p.z - d.z;
        const depth = d.angle === 0 ? dz : -dx;
        if (
          Math.abs(depth) >= 4.9 ||
          Math.abs(d.angle === 0 ? dx : dz) >= d.width * 0.5 + 1.05
        )
          return;
        if (frame.opening < 0.003) frame.sign = depth > 0 ? -1 : 1;
        target = 1;
      };
      if (near && !player.board) sense(player);
      if (near && !target)
        for (const peer of peers.values()) {
          if (peer.zone === "world" && !peer.board) sense(peer);
          if (target) break;
        }
      frame.opening = T.MathUtils.damp(
        frame.opening,
        target,
        target ? 9 : 4,
        dt,
      );
      if (near)
        for (const [leaf, side] of leaves)
          leaf.rotation.y = side * (frame.sign || 1) * frame.opening * 1.52;
    }
  };
}
