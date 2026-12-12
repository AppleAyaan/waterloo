import { davisCourt } from "./davis-court";
import { textures as t, Build, PI } from "./build";
import { fitOut } from "./retail";
import { byId } from "./places";
import { readingRoom } from "./davis-library";

const enamel = 0xe4ded2,
  steel = 0x282e33,
  teal = 0x007773,
  blue = 0x184978,
  wood = 0xb66c38;
export function davis(b, data) {
  const w = b.walls;
  // Bridges over the service lane, the C2 approach and the EIT passage
  // leave the ground free except where their support piers actually sit.
  for (const i of [0, 2, 5, 6, 7]) w.poly(data.dc[i][2]);
  w.poly([
    [215.79, -10.22],
    [249.31, -10.2],
    [249.39, 21.29],
    [215.87, 21.27],
    [215.79, -10.22],
  ]);
  for (const x of [229.97, 232.81])
    for (const z of [-31.634, -15.26]) w.rect(x, z, 0.52, 0.47);
  for (const x of [162.04, 180.98])
    for (const z of [-85.09, -81.63]) w.add([x, z], [x, z], 0.157);
  for (const z of [-155.94, -128.46, -97.31, -76.38, -55.52, -36.64]) {
    for (const x of [194.428, 238.051]) w.add([x, z], [x, z], 0.616);
  }
  for (const [x, z, s] of [
    [237.416, -108.95, 1],
    [195.065, -108.64, -1],
  ]) {
    for (const u of [x + s * 5.084, x + s * 0.494])
      for (const dir of [-1, 1]) {
        const v = z + dir * 3.185;
        w.add([u, v], [u, v], 0.13);
      }
    const v = z + s * 5.27,
      u = x + s * 4.779;
    w.add([u, v], [u, v], 0.19);
  }
  w.rect(181.77, -70.01, 2.46, 11.88, false);
  for (const [x, z] of [
    [242.732, -128.665],
    [247.525, -128.665],
    [253.034, -128.665],
    [189.961, -128.665],
    [185.138, -128.665],
    [179.633, -128.665],
  ]) {
    const dz = 12.964 - 0.21 * Math.abs(x - (x > 216 ? 240.668 : 191.98));
    for (const d of [-dz, dz]) w.add([x, z + d], [x, z + d], 0.21);
  }
  // Both gallery ends on Tutte Way. Only the central bays are clear.
  w.poly([
    [144.91, -156.53],
    [197.35, -156.53],
  ]);
  w.poly([
    [200.01, -156.53],
    [232.85, -156.53],
  ]);
  w.poly([
    [235.51, -156.53],
    [237.4, -156.53],
    [237.4, -110.49],
  ]);
  w.poly([
    [237.4, -107.41],
    [237.4, -101.97],
    [249.87, -101.97],
    [249.87, -35.78],
    [183.1, -35.78],
    [183.1, -101.97],
    [195.075, -101.97],
    [195.075, -107.1],
  ]);
  w.poly([
    [195.075, -110.18],
    [195.075, -149.1],
  ]);
  w.poly([
    [195.075, -151.73],
    [195.075, -156.53],
  ]);
  for (const [l, r] of [
    [144.94, 156.18],
    [158.54, 166.28],
    [168.64, 191.8],
    [194.16, 195.1],
  ])
    w.add([l, -143.74], [r, -143.74]);
  for (const [l, r] of [
    [145.01, 155.82],
    [158.94, 165.92],
    [169.04, 191.41],
  ])
    w.add([l, -147.986], [r, -147.986]);
  w.add([145.01, -153.645], [195.03, -153.645]);
  for (const x of [
    151.11, 156.11, 161.11, 165.42, 171.11, 176.11, 181.11, 186.11, 191.11,
  ])
    w.add([x, -147.96], [x, -144.42]);
  for (const x of [
    150.27, 155.17, 160.43, 164.19, 170.81, 174.91, 181.76, 188.611,
  ])
    w.rect(x, -142.375, 2.37, 0.51, false);
  for (const x of [
    148.3, 149.1, 152.9, 153.7, 158.8, 159.6, 162.2, 163.1, 165.24, 169.32,
    170.11, 174.07, 174.87,
  ])
    w.rect(x, -144.93, 0.71, 0.61, false);
  for (const x of [195.925, 236.5])
    for (const z of [
      -150.144, -139.68, -129.21, -118.842, -113.602, -103.731, -93.52, -83.12,
      -72.62, -62.21, -51.98, -41.36,
    ])
      w.rect(x, z, 0.44, 0.47);
  for (const x of [200.97, 231.49])
    for (const z of [-150.697, -140.57, -120.875, -115.275, -104.64])
      w.rect(x, z, 0.44, 0.51);
  for (const x of [203.27, 214.156, 229.38]) w.rect(x, -105.974, 0.604, 0.672);
  for (const x of [203.849, 228.707])
    for (const u of [x - 0.609, x + 0.609])
      w.add([u, -114.324], [u, -114.324], 0.55);
  w.rect(216.336, -115.073, 0.554, 0.594);
  w.add([216.359, -119.327], [216.359, -119.327], 1.487);

  b.floor(
    [
      [172.26, -119.92],
      [195.06, -117.99],
      [195.08, -101.95],
      [183.03, -101.96],
      [174.91, -101.41],
      [167.19, -105.97],
    ],
    0.035,
    t.court,
  );
  b.floor(
    [
      [129.03, -144.12],
      [195.1, -144.15],
      [195.11, -139.76],
      [174.11, -137.46],
      [171.88, -136.06],
      [132.15, -136.46],
    ],
    0.03,
    t.court,
  );
  for (const x of [198.68, 234.18])
    b.floor(
      [
        [x - 2.23, -162],
        [x + 2.23, -162],
        [x + 2.23, -156.46],
        [x - 2.23, -156.46],
      ],
      0.032,
      t.path,
    );
  b.floor(
    [
      [144.92, -156.52],
      [237.406, -156.52],
      [237.406, -101.97],
      [249.867, -101.97],
      [249.867, -35.78],
      [183.1, -35.78],
      [183.1, -101.97],
      [195.075, -101.97],
      [195.075, -143.74],
      [144.92, -143.74],
    ],
    0.046,
    t.broadloom,
  );
  davisCourt(b, data);
  const hall = new Build(300);
  hall.walls = w;
  lectureCorridors(hall, data);
  fitOut(hall, byId.DC, b.actions, b.layout);
  readingRoom(hall, b.actions);
  b.group.add(...hall.finish().children.slice());
}

function lectureCorridors(b, data) {
  const w = b.walls;
  // DC 1301, 1302 and 1304 follow three different arcs. Keep the recesses
  // and green fins around the glass, including the cut-in at 1301C.
  for (const [name, p] of data.rooms) {
    if (!["Fishbowl", "Colloquium", "Theatre", "1303", "1305"].includes(name))
      continue;
    w.poly(p);
    const glazed = name === "Fishbowl";
    for (let j = 1; j < p.length; j++) {
      const a = p[j - 1],
        q = p[j];
      const inside = glazed && (j > 30 || (j >= 7 && j <= 17));
      if (inside) continue;
      b.line(
        a,
        q,
        2.02,
        0.094,
        4.04,
        glazed ? 0xb8dada : 0x285176,
        glazed ? t.atrium : undefined,
      );
      b.line(a, q, 0.228, 0.151, 0.39, steel);
      b.line(a, q, 3.566, 0.173, 0.938, glazed ? teal : blue);
      if (glazed) b.line(a, q, 1.438, 0.099, 0.189, 0x91abaa);
      b.box(a[0], 2.009, a[1], 0.133, 3.985, 0.13, glazed ? teal : steel);
    }
  }
  // The classroom nameplates sit beside the two pairs of doors in the
  // lecture hall recesses. The lecture theatres remain closed.
  for (const [x, s, id] of [
    [195.19, 1, 1351],
    [237.22, -1, 1350],
  ]) {
    b.box(x, 2.11, -128.66, 0.262, 4.222, 21.32, blue);
    for (const z of [-132.29, -124.95]) {
      b.box(x + s * 0.18, 1.407, z, 0.16, 2.729, 2.156, steel);
      for (let side of [-1, 1]) {
        b.box(
          x + s * 0.269,
          1.345,
          z + side * 0.501,
          0.079,
          2.562,
          0.969,
          wood,
        );
        b.box(
          x + s * 0.319,
          1.731,
          z + side * 0.272,
          0.051,
          0.78,
          0.227,
          steel,
        );
        b.box(
          x + s * 0.363,
          1.112,
          z + side * 0.452,
          0.082,
          0.067,
          0.773,
          enamel,
        );
      }
      b.sign(
        x + s * 0.158,
        1.847,
        z + 1.492,
        0.698,
        0.314,
        (s * PI) / 2,
        "DC " + id,
        "#213452",
      );
    }
    for (const v of [-137.433, -121.71]) {
      b.box(x + s * 0.162, 1.648, v, 0.098, 1.433, 2.739, steel);
      b.box(x + s * 0.216, 1.662, v, 0.042, 1.301, 2.641, 0xab8455);
    }
  }
  // North cross-corridor. Do not join the rooms to the rotunda.
  for (const [l, r, n, s] of [
    [202.37, 231.11, -156.299, -151.107],
    [202.14, 227.27, -149.488, -145.538],
  ]) {
    b.box((l + r) / 2, 1.992, (n + s) / 2, r - l, 3.974, s - n, enamel);
    w.rect((l + r) / 2, (n + s) / 2, r - l, s - n);
    b.box((l + r) / 2, 0.162, s, r - l, 0.207, 0.092, steel);
    for (let [name, p] of data.rooms) {
      if (!name) continue;
      const xs = p.map((q) => q[0]),
        zs = p.map((q) => q[1]);
      const x = (Math.min(...xs) + Math.max(...xs)) / 2,
        z = Math.max(...zs);
      if (Math.abs(z - s) > 0.152 || x < l || x > r) continue;
      b.box(x, 1.293, s + 0.053, 1.201, 2.471, 0.071, steel);
      b.box(x, 1.279, s + 0.108, 1.08, 2.393, 0.055, teal);
      b.box(x - 0.423, 1.126, s + 0.176, 0.201, 0.038, 0.066, 0xbab4a6);
      b.sign(
        x + 0.371,
        1.821,
        s + 0.142,
        0.27,
        0.157,
        0,
        name.startsWith("ICR") ? "1316" : name,
      );
    }
  }
  for (const x of [188.37, 192.34, 171.63, 161.97, 152.44]) {
    b.box(x, 3.983, -150.62, 2.01, 0.039, 0.327, 0xffefd6, 0, 0, 0, t.lit);
  }
  for (const x of [163.16, 173.27, 179.19, 183.637, 188.543]) {
    b.box(x, 0.798, -145.843, 1.506, 0.084, 1.09, 0xc39b70);
    b.pole(x, 0.418, -145.843, 0.126, 0.763, steel);
    w.rect(x, -145.843, 1.51, 1.09, false);
  }
}
