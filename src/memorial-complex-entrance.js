const ink = 0x353d43;
const steel = 0xaeb3b1;
const wall = [
  [70.92, 31.8],
  [72.02, 31.8],
  [73.1, 34.6],
  [73.75, 37.5],
  [74.12, 40.15],
  [74.29, 42.3],
  [74.32, 45.95],
  [74.1, 48.12],
];
const wing = [
  [74.1, 48.12],
  [75.95, 52.68],
  [78.41, 57.22],
  [82, 61.15],
  [86.52, 64.34],
  [86.52, 67.09],
];

function facade(g) {
  for (let i = 1; i < wall.length; i++) {
    const a = wall[i],
      b = wall[i - 1];

    const skin = i === 6 ? "entry" : "smoke";
    g.wall(a, b, -1.35, 0.27, "cement");
    g.wall(a, b, 0.27, 3.5, skin);
    g.stop(a, b);
    g.wall(a, b, 3.5, 7.17, "blue");
    g.wall(a, b, 7.17, 7.53, ink);
  }
  for (let i = 1; i < wing.length; i++) {
    const a = wing[i],
      b = wing[i - 1];
    g.wall(a, b, -1.48, 0.73, "cement");
    g.wall(a, b, 0.73, 7.17, "court");
    g.wall(a, b, 7.17, 7.45, ink);
    g.stop(a, b);
  }
  g.cap(
    [
      [57.84, 31.8],
      [57.84, 36],
      [55.45, 36],
      [55.45, 54],
      [64.24, 54],
      [64.24, 67.09],
      ...wing.slice(1).reverse(),
      ...wall.slice().reverse(),
    ],
    7.45,
  );

  g.wall([64.24, 67.09], [76.22, 67.09], 5.89, 7.45, "base");
  g.wall([64.24, 54], [55.45, 54], 7.45, 8.15, "stone");
  const ring = [];
  for (let i = 0; i <= 10; i++) {
    const a = (Math.PI * i) / 10;
    ring.push([57.84 + 4.85 * Math.sin(a), 31 + 4.96 * Math.cos(a)]);
    if (i) {
      g.wall(ring[i - 1], ring[i], 7.45, 9.91, "metal");
      g.wall(ring[i - 1], ring[i], 9.91, 10.11, ink);
    }
  }
  g.cap(ring, 10.11, 0x73878b);
}

function poles(g) {
  for (let [v, skin, drift] of [
    [35, "ontario", 0.31],
    [42.3, "canada", 0.78],
    [49.62, "city", 1.42],
  ]) {
    const x = 77.62;
    g.block(x - 0.065, v - 0.065, x + 0.065, v + 0.065, 0.28, 10.83, steel, steel);
    g.block(x - 0.16, v - 0.16, x + 0.16, v + 0.16, 0.26, 0.51, 0x696f72, 0x808480);
    g.stop([x, v], [x, v], 10.83, 0.148);
    const a = [x, v + 0.065],
      b = [x + drift, v + 2.46 - drift * 0.26];
    g.wall(a, b, [9.24, 8.93], [10.35, 10.66], skin);
    g.wall(b, a, [8.93, 9.24], [10.66, 10.35], skin);
  }
}

function stairs(g) {
  for (let i = 0; i < 3; i++) {
    const x = 78.1 + 0.45 * i,
      height = (3 - i) * 0.1;
    const a = [x, 50.15],
      b = [x, 32.2],
      c = [x + 0.45, 32.2],
      d = [x + 0.45, 50.15];
    g.quad(a, d, c, b, height, height, "tread");
    g.wall(d, c, height - 0.118, height, "cement");
    g.wall(a, d, [height - 0.018, height - 0.118], height, "cement");
    g.wall(c, b, [height - 0.118, height - 0.018], height, "cement");
  }
  for (const z of [32.4, 39.88, 44.62, 50]) {
    const f = g.face([78, z], [80, z]);
    for (const [x, y] of [
      [0.02, 0.26],
      [1.54, -0.03],
    ]) {
      f.box(x - 0.019, x + 0.019, y, 0.905 + y, -0.019, 0.019, 0x5d6060, steel, true);
    }
    for (const d of [-0.027, 0.027]) {
      const l = f.point(0.018, d),
        r = f.point(1.54, d);
      if (d > 0) g.wall(l, r, [1.16, 0.87], [0.94, 1.23], steel);
      else g.wall(r, l, [0.87, 1.16], [1.23, 0.94], steel);
    }
    g.quad(
      f.point(0.018, -0.027),
      f.point(0.018, 0.027),
      f.point(1.54, 0.027),
      f.point(1.54, -0.027),
      1.23,
      0.94,
      steel,
    );
    g.stop(f.point(0.018), f.point(1.54), 1.23, 0.045);
  }
}

export function mainEntrance(g) {
  facade(g);
  const inner = [...wall.slice(1), [75.362, 51.23]];
  const outer = inner.map(([x, z], i) => [x + (i === inner.length - 1 ? 1.87 : 2.92), z]);
  for (let i = 1; i < inner.length; i++) {
    g.quad(inner[i - 1], inner[i], outer[i], outer[i - 1], 3.78, 3.78, "roof");
    g.quad(outer[i - 1], outer[i], inner[i], inner[i - 1], 3.46, 3.46, 0xc9c9c4);
    g.wall(outer[i], outer[i - 1], 3.46, 3.78, "metal");
  }
  g.wall(outer[0], inner[0], 3.46, 3.78, "metal");
  g.wall(inner.at(-1), outer.at(-1), 3.46, 3.78, "metal");
  poles(g);
  stairs(g);
}
