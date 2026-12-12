import { flight, stairEdges, levelAt } from "./levels.js";

// W.G. Davis Computer Research Centre, UW 037. The two published
// drawings have different origins. Keep the placement of 1812 and
// 2812 registered to the outside of the barrel vault, at the south end.
export const southBounds = [215.865, 249.344, -10.202, 21.292];
const [west, east, north, south] = southBounds;
export const southPoint = (u, v) => [
  west + ((east - west) * (u - 43)) / 732,
  north + ((south - north) * (v - 43)) / 682,
];
export const groundPoint = (u, v) => [
  west + ((east - west) * (u - 107)) / 736,
  north + ((south - north) * (v - 129)) / 685,
];
export const serviceLink = [230.505, 233.207, -35.928, north];
const [l, r, near, far] = serviceLink;
export const redBents = [-31.403, -14.939];
// Circular study tables in 2820, split at stair 2828.
export const galleryTables = [
  -98.84, -93.988, -88.97, -83.706, -69.066, -64.131, -59.114, -54.179,
];
export const southPiers = [
  [370, 58],
  [500, 58],
  [370, 167],
  [500, 167],
  [370, 275],
  [500, 275],
  [370, 384],
  [500, 384],
  [370, 492],
  [500, 492],
  [370, 600],
  [500, 600],
  [370, 708],
  [500, 708],
  [413, 207],
  [413, 560],
];
export const rooms2837 = [
  [2702, 78],
  [2704, 198],
  [2708, 254],
  [2710, 301],
  [2712, 354],
  [2714, 460],
  [2716, 517],
  [2718, 571],
  [2720, 592],
  [2724, 696],
  [2703, 150],
  [2705, 207],
  [2707, 265],
  [2709, 321],
  [2711, 368],
  [2713, 421],
  [2715, 488],
  [2717, 559],
];
export const rooms2836 = [
  [2727, 147],
  [2731, 248],
  [2733, 339],
  [2737, 477],
  [2728, 151],
  [2730, 209],
  [2732, 288],
  [2734, 463],
];
// Separate walls at the two T junctions. 2837 is a loop around
// offices 2703–2717. The diagonal arrival from EIT meets 2836D.
export const southBlocks = [
  [43, 361, 43, 166],
  [43, 160, 166, 541],
  [196, 361, 219, 541],
  [361, 421, 280, 487],
  [196, 362, 589, 725],
  [511, 620, 141, 614],
  [658, 775, 43, 600],
  [658, 775, 654, 725],
];
export const firstBlocks = [
  [107, 520, 129, 681],
  [577, 843, 194, 681],
  [701, 795, 682, 814],
  [520, 579, 749, 814],
  [107, 396, 682, 814],
];
const hall = [231.069, 233.418];
// The two concrete cores sit on opposite sides of the annex. Walk
// north along the turn at 1812, then south at 2812 or vice versa.
export function annexStairs(decks) {
  return [false, true].map((n) => {
    const z = n ? -9.386 : 20.449,
      sign = n ? 1 : -1;
    const [low, high] = decks,
      mid = (low + high) / 2;
    return {
      z,
      low,
      high,
      mid,
      sign,
      up: flight([238.422, low, z], [241.473, mid, z], 1.117, 12),
      back: flight(
        [241.473, mid, z + sign * 1.333],
        [238.422, high, z + sign * 1.333],
        1.117,
        12,
      ),
    };
  });
}
export function southDoors([base, second, third]) {
  const d = (x, z, angle, width, y, name, internal = true) => ({
    building: "DC",
    name,
    x,
    z,
    y,
    angle,
    width,
    internal,
  });
  return [
    d(groundPoint(451, 814)[0], south, 0, 2.089, base, "South Wing", false),
    ...[second, third].map((y) =>
      d(
        (hall[0] + hall[1]) / 2,
        -103.035,
        0,
        hall[1] - hall[0],
        y,
        "Library gallery",
      ),
    ),
    ...[second, third].flatMap((y) => [
      d((l + r) / 2, -35.786, 0, 2.445, y, "Service bridge"),
      d((l + r) / 2, far, Math.PI, 2.437, y, "South gallery"),
    ]),
    // Keep the short landing inside 1811 clear of the first riser.
    {
      ...d(237.919, north, Math.PI, 1.14, base, "1811", false),
      single: true,
      swing: 1,
    },
    {
      ...d(237.919, 18.307, 0, 1.14, base, "1812"),
      single: true,
      kind: "link",
    },
    {
      ...d(237.275, -8.021, -Math.PI / 2, 1.324, second, "2811"),
      single: true,
      kind: "link",
    },
    {
      ...d(237.275, 19.118, -Math.PI / 2, 1.324, second, "2812"),
      single: true,
      kind: "link",
    },
  ];
}
export function southWing(decks) {
  const [base, second, third] = decks;
  const pairs = annexStairs(decks),
    rises = pairs.flatMap(({ up, back }) => [up, back]);
  function surface(x, z, y) {
    if (z < near || z > south || x < west || x > east) return;
    if (z < far) {
      if (y > second - 1.12 && x >= l && x <= r)
        return y > (second + third) / 2 ? third : second;
      return;
    }
    if (x > 241.47 && x < 242.881) {
      for (const pair of pairs)
        if (Math.abs(y - pair.mid) < 0.175 && Math.abs(z - pair.z) < 2.006)
          return pair.mid;
    }
    return levelAt(x, z, y, decks, rises);
  }
  function location(x, z, y) {
    if (surface(x, z, y) === undefined) return "";
    if (z < far)
      return y > 6.31 ? "DC · South bridge 3" : "DC 2835 · South bridge";
    if (y > 6.31) return "Davis Centre · South gallery 3";
    if (Math.abs(y - base) > 0.09 && Math.abs(y - second) > 0.09)
      return "DC · South stair";
    if (y < 1) return z > 15 ? "DC · 1701" : "DC · 1830";
    if (x < 223.211) return "DC · 2836D";
    if (x < 231.644 && z > 11.2) return "DC · EIT passage";
    if (x > 237.193) return z > 15 ? "DC · 2836B" : "DC · 2837";
    return "Davis Centre · 2836";
  }
  function walls(walls) {
    const ground = walls.between(-2.18, 1.25),
      mezz = walls.between(3.193, 5.817),
      high = walls.between(7.14, 9.62);
    const rail = walls.between(second - 0.717, third + 1.193);
    const add = (layer, a, b, c, d, thick = 0.059, tall = true) =>
      layer.add([a, b], [c, d], thick, tall);
    const batch = (layer, at, list) => {
      for (const [u, v, a, b] of list) {
        const [x, z] = at(u, a),
          [X, Z] = at(v, b);
        layer.rect((x + X) / 2, (z + Z) / 2, X - x, Z - z);
      }
    };
    for (const y of [second, third]) {
      const wall = walls.between(y - 1, y + 1.013);
      for (const x of [l, r]) add(wall, x, near, x, far, 0.094);
      for (const x of [l, r])
        add(wall, x, -35.781, x < 232 ? 230.351 : 237.307, -35.781);
      for (const x of [west, east]) {
        add(wall, x, north, x === west ? l : r, north);
        if (x === east && y === second) {
          add(wall, x, north, x, 16.147);
          add(wall, x, 17.381, x, south);
        } else add(wall, x, north, x, south);
      }
      add(wall, west, south, east, south);
      for (const z of galleryTables) {
        if (y === second) wall.add([235.533, z], [235.533, z], 1.197, false);
      }
      add(wall, 230.375, -103.035, hall[0], -103.035);
      add(wall, hall[1], -103.035, 237.311, -103.035);
    }
    for (const x of [l - 0.388, r + 0.388])
      for (const z of redBents) ground.add([x, z], [x, z], 0.431);
    const center = groundPoint(451, 814)[0];
    ground.poly([
      [center - 1.045, south],
      [west, south],
      [west, north],
      [237.349, north],
    ]);
    ground.poly([
      [238.489, north],
      [east, north],
      [east, south],
      [center + 1.045, south],
    ]);
    batch(ground, groundPoint, firstBlocks);
    batch(mezz, southPoint, southBlocks);
    add(mezz, ...southPoint(43, 541), ...southPoint(43, 589));
    for (const [u, v] of southPiers) {
      const [x, z] = southPoint(u, v);
      if (
        v === 58 ||
        v === 708 ||
        u === 413 ||
        u === 500 ||
        (u === 370 && v !== 275 && v !== 492)
      )
        rail.rect(x, z, u === 413 ? 0.987 : 0.522, u === 413 ? 0.987 : 0.522);
    }

    add(high, 230.213, north, 230.213, south);
    add(high, 237.044, north, 237.044, south);
    for (const { z, sign, mid } of pairs) {
      const k = z + sign * 1.333,
        center = z + sign * 0.667;
      const a = z - sign * 0.627,
        b = k + sign * 0.627;
      ground.add([242.881, a], [242.881, b], 0.064);
      mezz.add([242.881, a], [242.881, b], 0.064);
      add(ground, sign > 0 ? 238.489 : 237.968, a, 242.881, a);
      add(ground, 238.443, b, 242.881, b);
      add(mezz, 237.278, a, 242.881, a);
      add(mezz, 237.278, b, 242.881, b);
      add(ground, 237.311, a, 237.311, b);
      if (sign < 0) add(ground, 237.311, a, 237.968, a);
      add(mezz, 237.274, a, 237.274, center);

      add(mezz, 237.274, center, 238.426, center);
      add(ground, 238.426, center, 238.426, b);
      add(mezz, 238.426, center, 238.426, a);
      const half = walls.between(mid - 0.883, mid + 0.942);
      half.poly([
        [241.464, a],
        [242.881, a],
        [242.881, b],
        [241.464, b],
      ]);
    }
    for (const stair of rises) stairEdges(walls, stair);
  }
  return { surface, location, walls };
}
