const metal = 0xd4d7d6;
const dark = 0x444b50;
const top = 11.87;

function south(g) {
  const { wall, run, stop, block } = g;
  const face = (z) => g.face([0, z], [1, z]);
  const f = face(56.26);
  f.panel(-59.28, -49.9, -1.48, 0.63, "cement");
  f.panel(-44.62, -42.1, -1.48, 0.63, "cement");
  f.panel(-59.28, -49.9, 0.63, 3.08, "smoke");
  f.panel(-49.9, -44.62, -0.04, 3.08, "entryC");
  f.panel(-44.62, -42.1, 0.63, 3.08, "smoke");
  f.bays(-59.28, -42.1, 3.08, 6.36, 2, 1, "stone");
  f.panel(-59.28, -53.39, 6.36, 9.5, "stone");
  f.panel(-53.39, -42.1, 6.36, 9.5, "smoke");
  f.panel(-59.28, -49.45, 9.5, top, "pavilion");
  f.panel(-49.45, -42.1, 9.5, top, "stone");
  stop([-59.28, 56.26], [-42.1, 56.26]);
  g.side([-42.1, 56.26], [-42.1, 59.63], top, "smoke");
  const gold = face(59.63);
  gold.panel(-42.1, -36.18, -1.48, 0.54, "cement");
  gold.bays(-42.1, -36.18, 0.54, top, 1, 2, "gold");
  stop([-42.1, 59.63], [-36.18, 59.63]);
  g.side([-36.18, 59.63], [-36.18, 58.38], 3.86, "gold");
  wall([-36.18, 59.63], [-36.18, 59.38], 3.86, top, "gold");
  const corner = face(58.38);
  corner.panel(-36.18, -23.52, -1.48, 0.71, "cement");
  corner.bays(-36.18, -23.52, 0.71, 3.86, 2, 1, "smoke");
  stop([-36.18, 58.38], [-23.52, 58.38]);
  corner.deck(-36.18, -23.52, 1, 0, 3.86, dark);
  corner.bays(-36.18, -23.52, 3.86, 6.54, 2, 1, "metal", 1);
  corner.panel(-36.18, -35.19, 6.54, 9.64, "metal", 1);
  corner.panel(-35.19, -24.24, 6.54, 9.64, "smoke", 1);
  corner.panel(-24.24, -23.52, 6.54, 9.64, "metal", 1);
  corner.bays(-36.18, -23.52, 9.64, top, 2, 1, "metal", 1);
  wall([-23.52, 59.38], [-23.52, 58.38], 3.86, top, "metal");
  for (let x of [-53.37, -48.28, -43.04]) {
    block(x - 0.21, 61.93, x + 0.21, 62.35, -0.12, 4.26, "metal", metal);
    stop([x, 62.14], [x, 62.14], 4.26, 0.25);
  }
  f.panel(-54.51, -42.6, 4.26, 5.04, "metal", 7);
  f.deck(-54.51, -42.6, 7, 0, 4.26, "wood");
  f.deck(-54.51, -42.6, 0, 7, 5.04, "roof");
  wall([-54.51, 56.26], [-54.51, 63.26], 4.26, 5.04, "metal");
  wall([-42.6, 63.26], [-42.6, 56.26], 4.26, 5.04, "metal");
}

function across(g) {
  const { wall, deck } = g;
  const a = -23.52,
    b = 1.11;
  for (let f of [g.face([a, 51.24], [0.64, 51.24]), g.face([b, 47.2], [a, 47.2])]) {
    for (let i = 0; i < 7; i++) {
      const x = (i * f.length) / 7,
        s = ((i + 1) * f.length) / 7,
        m = (x + s) / 2;
      f.panel(x, s, 4.63, 5.22, "metal");
      f.panel(x, m - 0.47, 5.22, 8.14, "metal");
      f.panel(m - 0.47, m + 0.47, 5.22, 8.14, "smoke");
      f.panel(m + 0.47, s, 5.22, 8.14, "metal");
      f.panel(x, s, 8.14, 8.53, "metal");
      f.panel(x, s, 8.53, 8.67, dark);
    }
  }
  deck(a, 47.2, 0.64, 51.24, 8.67, "roof", 4);
  deck(a, 51.24, 0.64, 47.2, 4.63, "metal", 4);
  deck(0.64, 47.2, b, 49.2, 8.67, "roof");
  deck(0.64, 49.2, b, 47.2, 4.63, "metal");
}

function envelope(g) {
  const { run, wall, side, stop, deck, block } = g;
  const east = -23.52,
    west = -59.28;
  run([east, 23.65], [west, 23.65], -1.48, top, "red", 6, 3);
  stop([east, 23.65], [west, 23.65]);
  for (const [l, r] of [
    [23.65, 42.6],
    [46.85, 56.26],
  ]) {
    wall([west, l], [west, r], -1.48, 1.36, "cement");
    run([west, l], [west, r], 1.36, 3.24, "smoke", 2);
    run([west, l], [west, r], 3.24, top, "stone", 3, 2);
    stop([west, l], [west, r]);
  }
  side([west, 42.6], [-63.56, 42.6], 4.12, "metal");
  side([-63.56, 42.6], [-63.56, 46.85], 4.12, "service");
  side([-63.56, 46.85], [west, 46.85], 4.12, "metal");
  wall([west, 42.6], [west, 46.85], 4.12, top, "stone");
  deck(-63.56, 42.6, west, 46.85, 4.12);
  for (let [a, b] of [
    [58.38, 51.24],
    [47.2, 23.65],
  ]) {
    const n = Math.ceil((a - b) / 7.4);
    run([east, a], [east, b], -1.48, 3.89, "red", n);
    run([east, a], [east, b], 3.89, top, "red", n, 2);
    stop([east, a], [east, b]);
  }
  side([east, 51.24], [east, 47.2], 4.63, "red");
  wall([east, 51.24], [east, 47.2], 8.67, top, "red");
  deck(west, 23.65, east, 56.26, top, "roof", 4, 4);
  deck(-42.1, 56.26, -36.18, 59.63, top);
  deck(-36.18, 56.26, east, 59.38, top);
  block(-53.83, 34.2, -29.12, 45.7, top, 14.72, "metal", "roof");
  block(-47.37, 45.7, -36.12, 45.85, 13.12, 14.08, "vent", dark);
  for (const x of [-34.95, -31.34]) block(x, 36.26, x + 1.85, 37.97, 14.72, 15.47, "vent", metal);
  for (const [l, t, r, b] of [
    [-53.65, 47.66, -30.2, 52.64],
    [-28.77, 31.46, -24.55, 52.64],
  ]) {
    const corners = [
      [l, t],
      [l, b],
      [r, b],
      [r, t],
    ];
    for (let i = 0; i < 4; i++) wall(corners[i], corners[(i + 1) % 4], top, top + 0.11, dark);
    deck(l, t, r, b, top + 0.11, "pv", r - l > 10 ? 2 : 1, b - t > 10 ? 2 : 1);
  }
}

export function pavilion(g) {
  envelope(g);
  south(g);
  across(g);
}
