import { shopFloor } from "./furnishings";
import { fitOut } from "./retail";
import { outlets } from "./directory";
import { library, engineering, shawarma } from "./atria";
import { Build, PI, textures as tx, rand, bounds } from "./build";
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
      DC: [78, 121, 13],
      MC: [75, 51, 3.85],
      M3: [43, 40, 3.85],
      PSE: [22, 48, 22],
      SLC: [62, 38, 8.05],
      SLCB: [46, 22, 3.78],
      LIB: [48, 49, 4],
      LZ: [8.1, 17.5, 3.4],
    }[id] || (place.store ? [8.8, 13.8, 3.66] : [25, 23, 4.4]);
  const dc = id === "DC",
    food = id === "LZ";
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
      if (food || place.store || (dc && Math.abs(z) < 3)) continue;
      b.box(x, 2.06, z, 0.062, 1.99, 3.1, 0x80a0a9, 0, 0, 0, tx.glass);
      b.box(x, 1, z, 0.29, 0.097, 3.17, 0x817971);
      b.box(x, 2.06, z - 1.52, 0.082, 2.07, 0.074, metal);
    }
  }
  const zone = (name, x, z) => actions.push({ name, x, z });
  const entrance = dc ? [37, 0] : [0, d / 2 - 2];
  const start = dc ? [34.5, 0] : [0, d / 2 - 4.4];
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
  b.box(
    dc ? w / 2 - 0.18 : ex,
    1.34,
    dc ? ez : d / 2 - 0.18,
    3.4,
    2.7,
    0.14,
    blue,
    dc ? PI / 2 : 0,
  );
  b.sign(
    dc ? w / 2 - 0.27 : ex,
    2.9,
    dc ? ez : d / 2 - 0.27,
    1.15,
    0.4,
    dc ? -PI / 2 : PI,
    id === "SLCB" ? "LIFT" : "EXIT",
    "#1d7045",
  );
  function table(x, z, lab = false) {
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
  function stacks(x, z, length, across = false) {
    const W = across ? length : 0.61,
      D = across ? 0.61 : length;
    wall(x, z, W, D, 0x453d35, 1.84);
    const n = Math.floor(length / 0.235);
    for (let j = 0; j < 5; j++) {
      b.box(x, 0.12 + j * 0.35, z, W + 0.11, 0.039, D + 0.11, wood);
      for (let i = 0; i < n; i++) {
        const a = length * ((i + 0.5) / n - 0.5);
        const H = 0.24 + rand() * 0.077;
        b.box(
          x + (across ? a : 0),
          0.14 + j * 0.35 + H / 2,
          z + (across ? 0 : a),
          across ? 0.213 : 0.67,
          H,
          across ? 0.67 : 0.213,
          [0x6a4534, 0x294a58, 0x95674d, 0x4e5346, 0xc2aa86][
            Math.floor(rand() * 5)
          ],
        );
      }
    }
  }
  function counter(x, z, W, title) {
    wall(x, z, W, 1.25, 0x885539, 1.07);
    b.box(x, 1.1, z, W + 0.16, 0.08, 1.42, 0xddd3bc);
    b.sign(x, 2.7, z, W * 0.84, 0.48, 0, title, "#273537");
    for (let i = -1; i <= 1; i += 2) {
      b.box(x + i * W * 0.28, 1.44, z, 0.62, 0.39, 0.076, metal);
      b.pole(x + i * W * 0.28, 1.2, z, 0.072, 0.24, metal);
    }
  }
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
  } else if (dc) {
    // DC ground floor. Local origin corresponds to the main cross-corridor.
    for (const [name, p] of data.rooms) {
      if (
        ![
          "Fishbowl",
          "Theatre",
          "Colloquium",
          "1350",
          "1351",
          "Silent Study",
          "Circulation Services",
        ].includes(name) &&
        !name.startsWith("Quiet Study Room")
      )
        continue;
      const [x, u, z, v] = bounds(p);
      const X = (x + u) / 2 - 216,
        Z = (z + v) / 2 + 106;
      if (name === "Silent Study") {
        b.sign(X, 2.8, Z + 2, 4, 0.58, 0, "SILENT STUDY", "#18535e");
        continue;
      }
      if (name === "Fishbowl" || name === "Colloquium" || name === "Theatre") {
        for (let i = 1; i < p.length; i++) {
          const a = [p[i - 1][0] - 216, p[i - 1][1] + 106],
            c = [p[i][0] - 216, p[i][1] + 106];
          b.line(a, c, 1.87, 0.12, 3.74, blue);
          b.walls.add(a, c, 0.06);
        }
        b.sign(X, 2.3, v + 106 + 0.15, 3, 0.5, 0, name);
      } else block(X, Z, u - x, v - z, name, 0x9dadaf);
    }
    library(b, d);
    b.sign(0, 3.35, 9, 8, 0.86, PI, "DAVIS CENTRE LIBRARY", "#164958");
    // The public DC plan is rotated with respect to the atrium. Stacks run across the spine.
    for (let z = 27; z < 57; z += 2.38) {
      stacks(-11, z, 7.8, true);
      stacks(-1, z, 7.8, true);
    }
    for (let z = 32; z < 56; z += 2.6) stacks(20, z, 6.5, true);
    for (let z = 15; z < 55; z += 4.2) {
      table(-21, z);
      table(9, z, z < 25);
      table(13, z, z < 25);
    }
    for (let x = -11; x <= 0; x += 4.5) table(x, 17, true);
    counter(3, 20, 6, "Course reserves");
    zone("Study at DC", -2, 15);
    zone("Study at DC", 9, 15);
  } else if (id === "MC" || id === "M3") {
    // Room blocks and corridors traced in the orientation of the MFCF diagrams.
    const mc = id === "MC";
    if (mc) {
      for (const [x, label] of [
        [-21, "3018"],
        [-10, "3022"],
        [1, "3027"],
        [12, "3003"],
      ]) {
        block(x, -3, 10.85, 15, "MC " + label);
        block(
          x,
          12,
          10.85,
          7,
          "MC " +
            { 3018: "3010", 3022: "3008", 3027: "3006", 3003: "3004" }[label],
        );
      }
      block(-4, -18.8, 44, 8.5, "MC 3017  ·  Help Centre");
      block(-33, -1, 6, 34, "MC 3015");
      block(31, -1, 10, 7, "MC 3002A");
      {
        const z = 11;
        b.sign(30, 2.7, z + 5, 6, 0.65, 0, "MC 3001   Comfy Lounge", "#9b3164");
        for (let i = 0; i < 3; i++) couch(25 + i * 4, z);
        table(29, z + 3);
      }
      for (const x of [-17.5, -6.5, 4.5, 15.5]) {
        b.box(x, 1.67, 15.58, 3.36, 1.43, 0.11, 0x62412c);
        b.box(x, 1.67, 15.649, 3.22, 1.32, 0.042, 0xb38662);
        const clubs = [
          "MathSoc",
          "Math C&D",
          "Hackathon",
          "Chess Club",
          "WICS",
          "Orientation",
          "Math News",
        ];
        for (let j = 0; j < 7; j++) {
          const u = x - 1.316 + j * 0.438,
            v = 1.4 + rand() * 0.48;
          b.box(
            u,
            v,
            15.689,
            0.396,
            0.56,
            0.012,
            [0xf6eee0, 0xf6afc9, 0xf6cb58, 0xc0deec][j % 4],
            0,
            0,
            rand() * 0.1 - 0.05,
          );
          b.sign(
            u,
            v + 0.146,
            15.699,
            0.38,
            0.13,
            0,
            clubs[j],
            j % 3 === 0 ? "#a9295c" : "#263446",
          );
          for (let k = 0; k < 5; k++)
            b.box(
              u,
              v - 0.056 * k,
              15.697,
              0.304 * rand() + 0.03,
              0.013,
              0.003,
              0x534840,
            );
        }
      }
      b.box(0, 3.06, 17.6, 5, 0.48, 0.12, metal);
      b.sign(
        0,
        3.06,
        17.67,
        4.95,
        0.44,
        0,
        "←  Help Centre     |     Comfy Lounge    →",
        "#412336",
      );
      for (let x of [-2, 2]) b.pole(x, 3.58, 17.6, 0.022, 0.56, metal);
      zone("Take a break in Comfy", 25, 12);
    } else {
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
    }
  } else if (id === "PSE") {
    engineering(b, d);
    for (let z = -18; z < 16; z += 5) table(-6, z);
    zone("Study in the atrium", -4, 12);
  } else if (id === "LIB") {
    // Dana Porter main floor. South vestibule, central lounge, east reference stacks.
    block(-12, -19, 23, 10, "Library offices");
    block(-19, -4, 9, 19, "Staff area");
    block(-10, 0, 6, 9, "Elevators");
    block(10, 0, 6, 9, "Stairs");
    block(-8, -8, 10, 4, "Librarians by subject");
    for (const x of [11, 13, 15, 17, 19, 21]) stacks(x, -18, 8);
    for (const x of [15, 17, 19, 21]) stacks(x, 0, 8);
    for (const z of [-9, -6]) for (const x of [9, 14, 19]) table(x, z, true);
    for (const x of [-2, 2]) for (const z of [-9, -5]) table(x, z);
    counter(-13, 9, 9, "Circulation  /  Help");

    counter(16, 16, 7, "IST Service Desk");
    for (const z of [13, 17, 21])
      for (const x of [-20, -16, -12]) table(x, z, true);
    for (const x of [7, 11, 15, 19]) couch(x, 21);
    for (const x of [-5, 5]) wall(x, 20, 0.25, 8, metal, 2.8);
    for (const x of [-3, 3]) wall(x, 17, 0.14, 1.3, 0x827c6c, 1.3);
    b.sign(0, 2.86, 16, 7, 0.64, 0, "DANA PORTER LIBRARY", "#2c4147");
    zone("Read at Dana Porter", 0, -3);
    zone("Read at Dana Porter", 9, 19);
  } else if (!place.store && !outlets[id]) {
    for (let z = -11; z < 12; z += 5) {
      for (let s of [-1, 1]) {
        table(4 * s, z);
        couch(10 * s, z);
      }
    }
    b.sign(0, 2.6, -d / 2 + 0.2, 9, 1, 0, place.name.toUpperCase());
    zone(
      id === "LIB" ? "Read at Dana Porter" : "Meet friends at the SLC",
      2,
      9,
    );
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
