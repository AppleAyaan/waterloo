import { shopDatum } from "./east-grade.js";
import { onPlan } from "./plan.js";
import { flight, levelAt, stairEdges } from "./levels.js";
import { levels, station, rotation } from "./engineering-floor.js";
import { decks } from "./davis-floor.js";

// E3 service court, machine shop passage, E5 link. The lift labels the
// overpass 3. These are the same physical heights used at both ends.
// E3 floor 3 is eleven risers above the DC second-floor landing.
export const towerY = [shopDatum + 0.054, decks[1] + 11 * 0.165, levels[2]];
const [court, shop, deck] = towerY;
const east = Math.PI / 2;
export const skyDoors = [
  {
    name: "Service court",
    x: 304.524,
    y: court,
    z: 39.368,
    angle: east,
    width: 2.172,
  },
  ...[court, shop].map((y) => ({
    name: "Tower landing",
    x: 301.484,
    y,
    z: 39.86,
    angle: east,
    width: 1.456,
    single: true,
    kind: "link",
    internal: true,
  })),
  {
    name: "Bridge",
    x: 300.228,
    y: deck,
    z: 35.137,
    angle: Math.PI,
    width: 1.594,
    single: true,
    kind: "link",
    internal: true,
  },
  ...[76, 101].map((u) => {
    const [x, z] = station(u, 1097);
    return {
      building: "E5",
      name: "South passage",
      swing: 1,
      x,
      y: deck,
      z,
      angle: rotation,
      width: 24 * 0.0755468,
      internal: true,
    };
  }),
].map((d) => ({ building: "E3", ...d }));

// Glazed cheeks on the east landing. Starting at each lobby, take
// the north side up to the half landing and return on the south.
export const towerSteps = [0, 1].map((n) => {
  const low = towerY[n],
    high = towerY[n + 1],
    mid = (low + high) / 2;
  return {
    low,
    high,
    mid,
    up: flight([298.858, low, 36.135], [295.136, mid, 36.135], 1.53, 14),
    back: flight([295.136, mid, 37.851], [298.858, high, 37.851], 1.53, 14),
  };
});
const climbs = towerSteps.flatMap((f) => [f.up, f.back]);

// Stations along the straight truss, the widening at the tower, the
// bend over the Laurel Trail steps and the short tangent at E5. Extrude
// each pair on these axes to keep the glass and railing on the same line.
const square = [
  [
    [298.059, 31.407],
    [298.059, 35.137],
  ],
  [
    [299.512, 31.087],
    [299.512, 35.137],
  ],
  [
    [301.085, 30.741],
    [301.085, 35.137],
  ],
  [
    [302.518, 30.424],
    [302.518, 34.827],
  ],
];
const straight = [
  [303.827, 32.295],
  [361.272, 20.128],
];
const curve = [
  [362.823, 19.698],
  [364.313, 19.126],
  [365.671, 18.349],
  [366.859, 17.348],
  [367.914, 16.147],
  [368.784, 14.771],
  [369.443, 13.247],
  [369.898, 11.616],
  [370.106, 9.948],
  [370.132, 8.254],
  [370.103, 6.776],
  [370.07, 5.285],
  station(89, 1097),
];
const line = Array.from({ length: 39 }, (_, i) =>
  straight[0].map((a, k) => a + (i * (straight[1][k] - a)) / 38),
);
const route = [...line, ...curve];
export const span = [
  ...square,
  ...route.map(([x, z], i) => {
    if (i === route.length - 1) return [station(62, 1097), station(116, 1097)];
    const [x0, z0] = route[Math.max(0, i - 1)],
      [x1, z1] = route[i + 1],
      s = 2.035 / Math.hypot(x1 - x0, z1 - z0);
    const dx = (z1 - z0) * s,
      dz = (x0 - x1) * s;
    return [
      [x + dx, z + dz],
      [x - dx, z - dz],
    ];
  }),
];
const outline = [...span.map(([n]) => n), ...span.map(([, s]) => s).reverse()];
export const columns = [
  [311.53, 30.65],
  [327.938, 27.189],
  [358.961, 20.592],
  [368.706, 14.906],
];

export function skyWalls(walls) {
  const low = walls.between(-1.7, 3.724);
  for (const [x, z] of columns) low.add([x, z], [x, z], 0.642);
  low.add([305.011, 35.977], [305.011, 37.685], 0.383, false);
  low.add([306.47, 35.46], [307.948, 35.46], 0.32, false);
  low.add([304.517, 41.003], [304.625, 43.706], 0.043);
  const line = (layer, list, high = true, r = 0.052) => {
    for (let i = 2; i < list.length; i += 2)
      layer.add([list[i - 2], list[i - 1]], [list[i], list[i + 1]], r, high);
  };
  const upper = walls.between(deck - 1.037, deck + 1.873);
  for (let i = 1; i < span.length; i++) {
    upper.add(span[i - 1][0], span[i][0], 0.065);
    if (i > 2) upper.add(span[i - 1][1], span[i][1], 0.065);
  }
  upper.add(span[0][0], span[0][1], 0.054);
  upper.add(span[0][1], [299.431, 35.137], 0.035);
  upper.add([301.025, 35.137], span[2][1], 0.036);
  for (const [a, b] of [
    [62, 64],
    [88, 89],
    [113, 116],
  ])
    upper.add(station(a, 1097), station(b, 1097), 0.042);
  line(low, [304.524, 38.282, 304.524, 35.142, 302.6, 35.142]);
  line(low, [304.524, 40.454, 304.524, 40.996, 302.814, 40.996]);
  for (const y of towerY) {
    const layer = walls.between(y - 1.053, y + 1.126);
    line(layer, [293.313, 35.137, 299.431, 35.137]);
    if (y !== deck)
      line(layer, [299.431, 35.137, 301.484, 35.137, 301.484, 39.132]);
    else line(layer, [301.025, 35.137, 301.484, 35.137, 301.484, 40.996]);
    line(layer, [301.484, 40.588, 301.484, 40.996]);
    if (y === deck)
      line(layer, [301.484, 40.996, 293.313, 40.996, 293.313, 35.137]);
    if (y === court) {
      line(layer, [301.484, 40.996, 293.313, 40.996, 293.313, 40.641]);
      line(layer, [293.313, 38.895, 293.313, 35.137]);
    }
    if (y === shop) {
      line(layer, [304.524, 40.996, 289.71, 40.996]);
      line(layer, [289.71, 38.571, 293.313, 38.571, 293.313, 39.08]);
      line(layer, [293.313, 40.476, 293.313, 40.996]);
      line(layer, [301.484, 35.137, 304.524, 35.137, 304.524, 40.996]);
    }
    if (y !== deck)
      line(layer, [301.484, 38.107, 304.524, 38.107, 304.524, 35.137]);
    line(layer, [293.323, 38.665, 298.858, 38.665], false);
    line(layer, [293.323, 38.665, 293.323, 35.137]);
    line(layer, [295.126, 36.992, 298.858, 36.992], false);
    if (y === court) line(layer, [298.858, 36.992, 298.858, 38.665], false);
    if (y === deck) line(layer, [298.858, 35.137, 298.858, 36.992], false);
  }
  for (const stair of climbs) stairEdges(walls, stair);
  for (const { mid } of towerSteps)
    line(
      walls.between(mid - 0.642, mid + 0.761),
      [295.136, 35.291, 293.318, 35.291, 293.318, 38.684, 295.136, 38.684],
      false,
    );
}
export function skyY(x, z, h) {
  if (x < 289.71 || x > 373 || z < 3.38 || z > 40.997) return;
  if (z >= 35.137 && x < 304.53) {
    if (x <= 293.313 && Math.abs(h - shop) > 1.56) return;
    if (x < 295.14 && x >= 293.3 && z < 38.718)
      for (const { mid } of towerSteps)
        if (Math.abs(h - mid) < 0.156) return mid;
    return levelAt(x, z, h, towerY, climbs);
  }
  // Only the actual glass perimeter supports a player at bridge height.
  // The hillside, tracks and paths below keep their separate surfaces.
  if (Math.abs(h - deck) < 1.25 && onPlan(x, z, outline)) return deck;
}
export function skyLocation(x, z, h) {
  if (skyY(x, z, h) === undefined) return "";
  if (z < 35.137) return "Engineering 5 · Bridge";
  if (Math.abs(h - court) < 0.07) return "E3 · Ring Road lobby";
  if (Math.abs(h - shop) < 0.07) return "E3 · Machine shop landing";
  if (Math.abs(h - deck) < 0.07) return "Engineering 3 · Bridge landing";
  return "Engineering 3 · Tower stair";
}
