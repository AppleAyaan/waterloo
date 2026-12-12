import { shopFloor } from "./furnishings";
import { fitOut } from "./retail";
import { outlets } from "./directory";
import { shawarma } from "./atria";
import { Build, PI, textures as tx } from "./build";
const plaster = 0xd9d5c8,
  blue = 0x25616d,
  metal = 0x343c40,
  wood = 0xba8051;
export function room(place, data) {
  const { id } = place;
  const b = new Build(),
    actions = [];
  const [w, d, h] =
    {
      M3: [43, 40, 3.85],
      LZ: [8.1, 17.5, 3.4],
    }[id] || (place.store ? [8.8, 13.8, 3.66] : [25, 23, 4.4]);
  const food = id === "LZ";
  const layout = [];
  const wall = (x, z, W, D, c = plaster, H = h) => {
    layout.push([x, z, W, D]);
    b.box(x, H / 2, z, W, H, D, c);
    b.walls.rect(x, z, W, D, H > 1.6);
  };
  // Directional light through high ribbon windows, with a continuous sill.
  for (let side of [-1, 1]) {
    const x = side * (w / 2 - 0.16);
    for (let z = -d / 2 + 1.6; z < d / 2; z += 3.2) {
      if (food || place.store) continue;
      b.box(x, 2.06, z, 0.062, 1.99, 3.1, 0x80a0a9, 0, 0, 0, tx.glass);
      b.box(x, 1, z, 0.29, 0.097, 3.17, 0x817971);
      b.box(x, 2.06, z - 1.52, 0.082, 2.07, 0.074, metal);
    }
  }
  const zone = (name, x, z) => actions.push({ name, x, z });
  const entrance = [0, d / 2 - 2];
  const start = [0, d / 2 - 4.4];
  b.floor(
    [
      [-w / 2, -d / 2],
      [w / 2, -d / 2],
      [w / 2, d / 2],
      [-w / 2, d / 2],
    ],
    0,
    place.store ? shopFloor(id) : tx.tile,
  );
  b.box(0, h + 0.1, 0, w, 0.2, d, 0xe9e9e3);
  for (const s of [-1, 1]) {
    wall((s * w) / 2, 0, 0.22, d);
    wall(0, (s * d) / 2, w, 0.22);
    b.box(s * (w / 2 - 0.12), 0.21, 0, 0.075, 0.42, d, metal);
    b.box(0, 0.21, s * (d / 2 - 0.12), w, 0.42, 0.075, metal);
  }
  for (let x = -w / 2 + 2; x < w / 2; x += 4)
    for (let z = -d / 2 + 2; z < d / 2; z += 5)
      b.box(x, h - 0.038, z, 2.2, 0.072, 0.35, 0xffffff, 0, 0, 0, tx.lit);
  if (h <= 4) {
    for (let x = -w / 2; x < w / 2; x += 1.2)
      b.box(x, h - 0.012, 0, 0.017, 0.02, d, 0x827d73);
    for (let z = -d / 2; z < d / 2; z += 1.2)
      b.box(0, h - 0.012, z, w, 0.02, 0.017, 0x827d73);
  }
  const [ex, ez] = entrance;
  b.box(ex, 1.34, d / 2 - 0.18, 3.4, 2.7, 0.14, blue, 0);
  b.sign(ex, 2.9, d / 2 - 0.27, 1.15, 0.4, PI, "EXIT", "#1d7045");
  const table = (...a) => studyTable(b, layout, ...a);
  function couch(x, z) {
    wall(x, z, 2.85, 1.08, 0x9e3c38, 0.46);
    b.box(x, 0.79, z - 0.39, 2.85, 0.67, 0.32, 0x8e3432);
    for (const s of [-1, 1])
      b.box(x + s * 1.3, 0.61, z, 0.29, 0.39, 1.08, 0x923e38);
  }
  function block(x, z, W, D, label, c = plaster) {
    wall(x, z, W, D, c, Math.min(3.68, h));
    b.box(x, 1.16, z + D / 2 + 0.021, 1.06, 2.32, 0.05, wood);
    b.box(x, 1.18, z + D / 2 + 0.01, 1.19, 2.41, 0.043, 0x564236);
    b.box(x, 1.64, z + D / 2 + 0.061, 0.55, 0.72, 0.048, 0x2a3d42);
    b.box(x + 0.38, 1.08, z + D / 2 + 0.085, 0.16, 0.053, 0.096, 0xb4afa3);
    b.box(x, 0.18, z + D / 2 + 0.055, 1, 0.29, 0.022, 0x706c62);
    b.box(x, 0.065, z + D / 2 + 0.03, W, 0.13, 0.06, metal);
    if (label)
      b.sign(x, 2.67, z + D / 2 + 0.055, Math.min(W, 3), 0.41, 0, label);
  }
  if (food) {
    wall(0, -2, 6.6, 1.1, 0x992728, 1.07);
    b.box(0, 1.09, -2, 6.78, 0.12, 1.27, 0xdedacf);
    shawarma(b);
    for (const z of [2, 5]) table(-2.4, z);
    zone("Order at Lazeez", 0, -0.95);
  } else if (id === "M3") {
    for (const [x, z, W, D, n] of [
      [-12, -8, 8, 15, 2134],
      [-4, -8, 7.8, 15, 2101],
      [3, -4, 6, 7, 2102],
      [3, -12, 6, 7, 2119],
      [10, -7, 7.8, 12, 2103],
    ])
      block(x, z, W, D, "M3 " + n);
    for (let i = 0; i < 9; i++)
      block(-16 + i * 4, -18.6, 3.93, 2.6, "M3 " + (2129 - i * 2));
    for (let i = 0; i < 4; i++) table(-13 + 7 * i, 8, true);
    zone("Work on a problem set", 1, 10);
  } else if (!place.store && !outlets[id]) {
    for (let z = -11; z < 12; z += 5) {
      for (let s of [-1, 1]) {
        table(4 * s, z);
        couch(10 * s, z);
      }
    }
    b.sign(0, 2.6, -d / 2 + 0.2, 9, 1, 0, place.name.toUpperCase());
    zone("Meet friends at " + place.name, 2, 9);
  }
  fitOut(b, place, actions, layout, table, couch);
  return {
    group: b.finish(),
    walls: b.walls,
    actions,
    entrance,
    start,
    layout,
    w,
    d,
  };
}
export function studyTable(b, layout, x, z, lab = false) {
  b.contact(x, z + 0.2, 3.91, 2.89, 0.012);
  b.box(x, 0.76, z, 2.4, 0.09, 1.28, wood);
  for (const s of [-1, 1]) {
    b.box(x + s, 0.37, z, 0.09, 0.74, 1.04, metal);
    b.box(x + s * 0.53, 0.47, z + 0.87, 0.51, 0.09, 0.52, blue);
    b.pole(x + s * 0.53, 0.22, z + 0.87, 0.085, 0.44, metal);
    b.box(x + s * 0.53, 0.73, z + 1.08, 0.5, 0.53, 0.074, blue);
    if (lab) {
      b.box(x + s * 0.55, 1.18, z - 0.18, 0.76, 0.47, 0.065, metal);
      b.box(x + s * 0.55, 1.18, z - 0.14, 0.68, 0.39, 0.01, 0x3772a0);
      b.box(x + s * 0.55, 0.92, z - 0.18, 0.07, 0.28, 0.07, metal);
      b.box(x + s * 0.55, 0.823, z + 0.21, 0.47, 0.025, 0.17, metal);
    }
  }
  layout.push([x, z + 0.2, 2.4, 1.7]);
  b.walls.rect(x, z + 0.2, 2.4, 1.7, false);
}
