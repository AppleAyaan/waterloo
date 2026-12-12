import { flight, stairEdges } from "./levels.js";
import { first } from "./mc-floor.js";
import { axes } from "./plan.js";

// MC 03 is drawn with the Rock Garden to the right. 3084B and the turn
// into the link are tied to the stair-core corner at (35.71, -75.28).
export const mcGrid = axes(60.38, -101.58, -Math.PI / 2);
export const second = 2.52,
  third = 6.34,
  turn = (second + third) / 2;
export const lowerTurn = (first + second) / 2;
export const westFlight = [
  flight([35.71, first, -76.627], [32.99, lowerTurn, -76.627], 2.16, 11),
  flight([32.99, lowerTurn, -79.081], [35.71, second, -79.081], 2.16, 11),
  flight([35.71, second, -76.627], [32.99, turn, -76.627], 2.16, 11),
  flight([32.99, turn, -79.081], [35.71, third, -79.081], 2.16, 11),
];
// Sloped portions on MC 03 run between level rest areas. The final
// incline lies beyond the QNC column line, inside corridor 2844.
export const linkProfile = [
  [-75.28, third],
  [-69.108, third],
  [-62.086, 5.405],
  [-58.574, 5.405],
  [-53.306, 4.708],
  [-49.791, 4.708],
  [-44.523, 4.01],
  [-44.193, 4.01],
];
export function linkLevel(z) {
  for (let i = 1; i < linkProfile.length; i++) {
    const [a, u] = linkProfile[i - 1],
      [b, v] = linkProfile[i];
    if (z <= b) return u + ((v - u) * (z - a)) / (b - a);
  }
  return 4.01;
}
// The outward sets are in the recessed south wall. The parapet at
// the edge of the slab is open all the way along the Rock Garden.
export const porchDoors = [
  {
    building: "MC",
    name: "3002 porch",
    x: 71.367,
    z: -59.911,
    y: third,
    angle: 0,
    width: 1.952,
    clear: 1.835,
    swing: 1,
    internal: true,
  },
  {
    building: "MC",
    name: "3001 porch",
    x: 52.817,
    z: -59.911,
    y: third,
    angle: 0,
    width: 1.952,
    clear: 1.835,
    swing: 1,
    internal: true,
  },
];
function onPorch(x, z) {
  return (
    (z >= -59.912 && z <= -57 && x >= 42.242 && x <= 81.561) ||
    (z >= -65.635 && z < -59.912 && x >= 42.24 && x <= 46.213)
  );
}
// 3084 has four pairs, each with a narrow inactive leaf. The narrow
// side is reversed at the second opening to each room. Distances below
// follow the printed column grid, with the stair at 3096 as the datum.
export const commonDoors = [
  ["3002 east", -15.811, 1],
  ["3002 west", -8.173, -1],
  ["3001 east", 3.949, 1],
  ["3001 west", 11.435, -1],
].map(([name, v, side]) => {
  const [x, z] = mcGrid.point(26.03, v);
  return {
    building: "MC",
    name,
    x,
    z,
    y: third,
    angle: Math.PI,
    width: 1.486,
    clear: 1.369,
    swing: 1,
    meeting: -0.245 * side,
    internal: true,
  };
});
export const linkDoors = [
  ...commonDoors,
  ...porchDoors,
  {
    building: "MC",
    name: "3012A",
    x: 38.796,
    z: -141.84,
    angle: -Math.PI / 2,
    y: third,
    width: 2.12,
    internal: true,
  },
  {
    building: "MC",
    name: "2068",
    parallel: true,
    banks: 2,
    hinge: 1,
    swing: 1,
    clear: 1.912,
    post: 0.06,
    x: 37.69,
    z: -75.289,
    angle: 0,
    width: 2.016,
    y: second,
    internal: true,
  },
  {
    building: "MC",
    name: "3080",
    x: 38.144,
    z: -75.284,
    angle: 0,
    width: 1.351,
    y: third,
    internal: true,
    banks: 1,
    single: true,
  },
  {
    building: "MC",
    name: "3084B",
    x: 42.31,
    z: -73.963,
    angle: -Math.PI / 2,
    width: 2.141,
    y: third,
    internal: true,
  },
  {
    building: "QNC",
    name: "2844",
    clear: 1.929,
    assist: true,
    x: 34.436,
    z: -44.193,
    angle: 0,
    width: 2.241,
    y: 4.01,
    internal: true,
  },
];
export function inWestStair(x, z) {
  return x >= 30.345 && x <= 39.305 && z >= -80.432 && z <= -75.28;
}
function inLink(x, z) {
  return x >= 33.113 && x <= 35.731 && z >= -75.28 && z <= -44.193;
}
export function mathUpperHeight(x, z, y) {
  if (z > -44.19 || x < 23 || x > 86 || z < -147.5) return;
  if (y > 5.81 && onPorch(x, z)) return third;
  if (y > 3.48 && inLink(x, z)) return linkLevel(z);
  if (inWestStair(x, z)) {
    for (const step of westFlight) {
      const h = step.sample(x, z, y);
      if (h !== undefined) return h;
    }
    if (x <= 32.994 && Math.abs(y - turn) < 0.21) return turn;
    if (x <= 32.994 && Math.abs(y - lowerTurn) < 0.21) return lowerTurn;
    if (y < lowerTurn) return first;
    return y < turn ? second : third;
  }
  if (y >= 5.81 && x >= 26.08 && z <= -58.56) return third;
}
export function upperLabel(x, z, y) {
  if (inWestStair(x, z)) return "MC · West stair";
  if (y < 1.91) return "";
  if (y > 5.81 && onPorch(x, z)) return "MC · Comfy Lounge balcony";
  if (y > 3.48 && inLink(x, z)) return "Math link · MC 3 / QNC 2";

  if (y > 5.81 && x >= 26.08 && x <= 86 && z >= -147.5 && z <= -58.56)
    return "MC third floor";
  return "";
}
export function linkWalls(walls) {
  const bridge = walls.between(3.495, 7.44);
  bridge.poly([
    [37.378, -44.193],
    [35.697, -44.193],
    [35.697, -53.306],
    [35.697, -72.05],
    [42.31, -72.05],
    [42.31, -72.893],
  ]);
  bridge.poly([
    [33.157, -44.193],
    [33.157, -75.28],
    [37.473, -75.28],
  ]);
  bridge.poly([
    [38.819, -75.28],
    [42.31, -75.28],
    [42.31, -75.034],
  ]);
  const core = walls.between(-2.661, 7.24);
  core.poly([
    [35.709, -75.287],
    [30.517, -75.287],
    [30.517, -80.321],
    [35.709, -80.321],
  ]);
  core.add([32.965, -77.853], [35.71, -77.853], 0.068);
  for (const f of westFlight) stairEdges(walls, f, false);
  const low = walls.between(1.942, 4.136);
  low.poly([
    [36.681, -75.28],
    [35.592, -75.28],
    [35.592, -75.275],
  ]);
  low.poly([
    [38.699, -75.28],
    [39.304, -75.28],
    [39.304, -80.317],
    [38.729, -80.317],
  ]);
  low.add([37.338, -80.317], [35.709, -80.317]);
  low.poly([
    [38.907, -82.453],
    [35.646, -82.453],
    [35.646, -80.34],
  ]);
  const base = walls.between(-2.0, 0.45);
  base.poly([
    [38.697, -80.328],
    [39.301, -80.328],
    [39.301, -75.39],
    [35.709, -75.39],
  ]);
  base.add([37.403, -80.328], [35.709, -80.328]);
  base.add([35.713, -77.858], [35.713, -80.303]);
  const top = walls.between(4.757, 7.9);
  top.add([35.713, -75.306], [35.713, -77.857]);
  top.poly([
    [38.819, -75.28],
    [39.304, -75.28],
    [39.304, -80.318],
    [38.729, -80.318],
  ]);
  top.add([37.338, -80.318], [35.685, -80.318]);
  top.poly([
    [35.65, -82.029],
    [30.031, -82.029],
    [30.031, -84.945],
    [27.171, -84.945],
    [27.171, -80.314],
    [35.681, -80.314],
  ]);
}
