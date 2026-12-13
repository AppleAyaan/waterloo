import { onPlan } from "./plan.js";
import { flight, levelAt, stairEdges } from "./levels.js";
// The three shared storeys follow the window heads of the original
// Biology block. The top of the stairs is also the NH bridge level.
export const scienceFloors = [-3.645, 0.055, 4.01, 7.965];
const [basement, ground, second, third] = scienceFloors;
const { PI } = Math;
export const scienceStairs = [
  flight([-10.43, ground, 44.964], [-2.31, basement, 44.964], 2.468, 22, 1.464),
  flight([0.817, ground, 47.748], [9.064, second, 47.748], 2.28, 24, 1.365),
  flight([11.688, second, 47.748], [20.031, third, 47.748], 2.28, 24, 1.408),
];
export const basementCut = [
  [-11.87, 43.155],
  [48.614, 43.155],
  [48.614, 54.483],
  [-11.87, 54.483],
];
export const well = [
  [-10.43, 43.414],
  [18.041, 43.414],
  [18.041, 46.32],
  [-3.261, 46.32],
  [-3.261, 48.888],
  [-10.43, 48.888],
];
// These are the only upper slabs inside the atrium. The long hall
// behind them and the stairs share the same edges with the render mesh.
export const atriumDecks = [
  [9.064, 43.114, 11.688, 49.731, second],
  [30.172, 43.041, 42.413, 49.731, second],
  [20.031, 43.041, 42.413, 49.731, third],
];

function atriumSupport(x, z, h) {
  // A stair can be directly above the player. Only consider treads
  // they can step onto, and keep the basement under the stair open.
  const limit = h + 0.15;
  let support = ground;
  if (x >= -12.14 && x <= 48.855 && (h < -1.79 || onPlan(x, z, well)))
    support = basement;
  for (const [a, b, c, d, y] of atriumDecks)
    if (y <= limit && x >= a && x <= c && z >= b && z <= d) support = y;
  for (const flight of scienceStairs) {
    const y = flight.tread(x, z);
    if (y !== undefined && y <= limit && y > support) support = y;
  }
  return support;
}
export const stcOutline = [
  [-28.228, 43.045],
  [50.287, 43.045],
  [50.31, 85.414],
  [47.713, 85.414],
  [47.713, 94.468],
  [41.022, 94.468],
  [41.022, 96.126],
  [34.082, 96.126],
  [34.082, 89.597],
  [23.437, 89.597],
  [23.437, 87.011],
  [18.94, 87.011],
  [18.94, 83.96],
  [14.476, 83.96],
  [-18.17, 61.76],
  [-18.313, 54.565],
  [-20.172, 54.565],
  [-20.172, 52.303],
  [-23.408, 52.303],
  [-23.407, 50.266],
  [-28.228, 50.266],
];
export const b2Outline = [
  [-28.197, 16.794],
  [36.31, 16.794],
  [36.31, 19.71],
  [45.58, 19.71],
  [45.398, 37.29],
  [48.431, 37.29],
  [48.431, 40.94],
  [50.284, 41.207],
  [50.284, 43.05],
  [-28.197, 43.05],
];
export const nhBridge = [
  [-8.259, 68.445],
  [-5.653, 70.268],
  [-15.279, 83.747],
  [-17.836, 81.988],
];
export const quantumBridge = [
  [36.534, 8.127],
  [39.751, 8.127],
  [39.751, 19.77],
  [36.534, 19.77],
];
// Aisle geometry is shared by the floor solver and the seating mesh.
export const auditorium = {
  front: 57.033,
  back: 68.621,
  rows: 14,
  banks: [
    [-1.85, 3.19],
    [4.65, 9.69],
    [11.15, 16.19],
    [17.65, 22.69],
  ],
};
const inTheatre = (x, z, h) =>
  x > -2.189 && x < 23.119 && z > 54.295 && z < 70.256 && h >= -0.1 && h < 5.8;
export const scienceDoors = [
  [0.445, 54.295, PI, 2.31, ground, true, "STC", 1, "lecture"],
  [19.683, 54.295, PI, 2.31, ground, true, "STC", 1, "lecture"],
  [10.421, 70.256, 0, 2.33, second, true, "STC", 1, "lecture"],
  [-28.228, 46.919, -PI / 2, 4.478, ground, false, "STC", 2],
  [-23.871, 46.919, -PI / 2, 4.478, ground, true, "STC", 2],
  [21.294, 87.011, 0, 2.262, ground, false, "STC"],
  [44.571, 94.468, 0, 2.311, ground, false, "STC"],
  [44.571, 90.85, 0, 2.311, ground, true, "STC"],
  [10.367, 49.729, PI, 2.311, second, true, "STC"],
  [21.575, 49.729, PI, 2.311, third, true, "STC"],
  [-27.79, 28.362, -PI / 2, 2.298, ground, false, "B2"],
  [38.145, 19.686, PI, 2.304, ground, false, "B2"],
  [38.145, 19.686, PI, 2.304, second, true, "B2"],
  ...[ground, second, third].map((y) => [
    38.137,
    42.944,
    0,
    2.19,
    y,
    true,
    "B2",
  ]),
].map(([x, z, angle, width, y, internal, building, banks, kind]) => ({
  x,
  z,
  angle,
  width,
  y,
  internal,
  building,
  banks,
  kind,
  ...(banks === 2
    ? { clear: 4.054, post: 0.106 }
    : {
        clear: kind === "lecture" ? 1.931 : building === "B2" ? 1.844 : 1.904,
      }),
  ...(building === "B2" && z === 42.944 && y === ground
    ? { assist: true }
    : {}),
}));

export function inScienceArea(x, z) {
  return x >= -28.35 && x <= 50.42 && z >= 8.042 && z < 96.24;
}
export function scienceY(x, z, h) {
  if (z >= 43.045 && z < 49.731 && x >= -28.228 && x <= 50.287)
    return atriumSupport(x, z, h);
  if (inTheatre(x, z, h)) {
    const { front, back } = auditorium;
    return (
      ground +
      (second - ground) * Math.min(1, Math.max(0, (z - front) / (back - front)))
    );
  }
  if (h > 2.05 && z < 19.724 && onPlan(x, z, quantumBridge)) return second;
  if (
    h > 6.2 &&
    (onPlan(x, z, nhBridge) ||
      (x >= -9.05 && x <= -3.24 && z > 61.4 && z < 70.31))
  )
    return third;
  if (h > 2 && x >= -18.24 && x < 50.4 && z > 54 && z < 87.12)
    return h >= 6 ? third : second;
  if (onPlan(x, z, stcOutline) || onPlan(x, z, b2Outline))
    return levelAt(x, z, h, scienceFloors, scienceStairs);
  return 0;
}
export function scienceLocation(x, z, y) {
  if (!inScienceArea(x, z)) return "";
  if (y > 2 && onPlan(x, z, quantumBridge))
    return "Biology 2 · Quantum Nano Centre link";
  if (y > 6 && onPlan(x, z, nhBridge))
    return "Science Teaching Complex · Needles Hall link";
  const floor = y > 6 ? "third floor" : y > 2 ? "second floor" : "first floor";
  if (onPlan(x, z, b2Outline)) return "Biology 2 · " + floor;
  if (!onPlan(x, z, stcOutline)) return "";
  if (inTheatre(x, z, y)) return "STC · Lecture hall 1012";
  if (y < -1.05) return "STC · Lower atrium";
  if (y < 2 && x > 16 && x < 29 && z > 77) return "STC · Starbucks";
  if (z < 50 && x < 31) return "STC · B2 Atrium";
  if (y > 2 && y < 6 && z > 59) return "STC · Student commons";
  return "Science Teaching Complex · " + floor;
}
export function scienceWalls(walls) {
  const lower = walls.between(-4.2, -2.28),
    main = walls.between(-1.81, 1.924);
  const mid = walls.between(2.03, 5.875),
    high = walls.between(5.88, 10.85);
  lower.rect(18.361, 48.77, 60.816, 11.433);
  // Ring Road, south loading court and Dana Porter doors
  main.poly([
    [-28.24, 44.683],
    [-28.24, 43.041],
    [37.042, 43.041],
  ]);
  main.poly([
    [-28.24, 49.16],
    [-28.24, 50.2],
    [-23.399, 50.2],
    [-23.399, 52.303],
    [-20.172, 52.303],
    [-20.172, 54.565],
    [-18.313, 54.565],
    [-18.17, 61.76],
    [14.476, 83.96],
    [18.942, 83.96],
    [18.942, 87.011],
    [20.163, 87.011],
  ]);
  main.poly([
    [22.425, 87.011],
    [23.413, 87.011],
    [23.413, 89.631],
    [34.084, 89.631],
    [34.084, 96.167],
    [41.022, 96.167],
    [41.022, 94.468],
    [43.416, 94.468],
  ]);
  main.poly([
    [45.727, 94.468],
    [47.74, 94.468],
    [47.74, 85.391],
    [50.292, 85.391],
    [50.292, 43.041],
    [39.232, 43.041],
  ]);
  // Ring Road stair tower, service room and screen beside the bicycle racks.
  main.poly([
    [-23.399, 50.2],
    [-18.228, 50.2],
    [-18.228, 54.565],
  ]);
  main.add([-21.04, 53.24], [-21.04, 56.92], 0.066);
  main.add([23.413, 86.889], [34.084, 86.889]);
  main.add([-23.871, 43.041], [-23.871, 44.68]);
  main.add([-23.871, 49.16], [-23.871, 50.218]);
  main.add([41.018, 90.85], [43.416, 90.85]);
  main.add([45.727, 90.85], [47.74, 90.85]);
  main.rect(37.546, 91.019, 6.976, 9.021);
  main.rect(-5.664, 55.191, 6.947, 1.286);
  main.rect(-14.679, 55.948, 7.065, 2.93);
  const both = walls.between(-0.22, 5.79);
  both.poly([
    [-0.708, 54.295],
    [-2.189, 54.295],
    [-2.189, 70.256],
    [9.257, 70.256],
  ]);
  both.poly([
    [11.587, 70.256],
    [23.119, 70.256],
    [23.119, 54.295],
    [20.84, 54.295],
  ]);
  both.add([1.603, 54.295], [18.525, 54.295]);
  // Short plaster returns either side of the two portals at the teaching wall.
  for (const x of [0.445, 19.683])
    for (const side of [-1, 1])
      main.add([x + side * 1.093, 54.369], [x + side * 1.169, 55.128], 0.074);
  main.add([9.257, 70.256], [11.587, 70.256]);
  mid.add([-0.708, 54.295], [20.84, 54.295]);
  const { front, back, banks } = auditorium;
  for (const [start, end] of banks)
    both.rect(
      (start + end) / 2,
      (front + back) / 2,
      end - start,
      back - front,
      false,
    );
  both.rect(6.236, 55.45, 2.438, 0.794, false);
  main.rect(33.832, 66.207, 11.806, 23.488);
  main.rect(33.833, 83.502, 11.811, 6.891);
  for (const x of [-12.142, -2.417, 7.293, 16.979, 26.621, 36.029])
    main.add([x, 49.908], [x, 49.908], 0.329);
  for (const x of [-5.947, 5.341, 15.728, 26.297]) {
    lower.add([x, 49.933], [x, 49.933], 0.319);
    lower.rect(x + 3.579, 43.454, 4.81, 0.666, false);
  }
  // North rim of the well has a gap for the descending stairs. The
  // unsupported edge ends where the landing meets the mezzanine.
  main.poly([
    [-10.43, 46.198],
    [-10.43, 48.888],
    [-3.261, 48.888],
    [-3.261, 46.32],
    [18.041, 46.32],
    [18.041, 43.135],
  ]);
  main.add([-10.43, 43.068], [-10.43, 43.73]);
  main.add([0.82, 46.566], [5.107, 46.566], 0.069, false);
  main.add([0.82, 48.929], [5.107, 48.929], 0.069, false);
  main.add([5.106, 46.519], [5.106, 48.939], 0.041);
  lower.add([-6.337, 43.748], [-6.337, 46.221], 0.031);
  lower.add([-6.31, 46.244], [-2.318, 46.244], 0.045, false);
  // The glass returns guard a full-storey drop into the lower atrium.
  // Never treat a stair handrail here as a jumpable fence.
  for (const flight of scienceStairs) stairEdges(walls, flight, false);
  // Mezzanine footprints. The stair guards are registered only within
  // their own storey, so players can walk below each landing.
  mid.poly([
    [9.064, 46.577],
    [9.064, 43.146],
    [11.688, 43.146],
    [11.688, 46.577],
  ]);
  mid.poly([
    [9.064, 48.92],
    [9.064, 49.666],
    [10.367 - 1.153, 49.666],
  ]);
  mid.poly([
    [11.688, 48.92],
    [11.688, 49.666],
    [11.52, 49.666],
  ]);
  mid.poly([
    [9.213, 49.691],
    [-18.222, 49.691],
    [-18.222, 61.769],
    [18.96, 87.046],
    [41.069, 87.046],
    [41.069, 85.49],
    [49.998, 85.49],
    [49.998, 77.991],
    [43.281, 77.991],
    [43.281, 49.831],
    [42.412, 49.831],
    [42.412, 43.07],
    [39.229, 43.07],
  ]);
  mid.poly([
    [37.043, 43.07],
    [30.172, 43.07],
    [30.172, 49.669],
    [11.524, 49.669],
  ]);
  mid.poly([
    [-14.965, 53.421],
    [-2.267, 53.421],
    [-2.267, 65.963],
    [-14.965, 58.574],
    [-14.965, 53.421],
  ]);
  mid.rect(26.604, 65.267, 6.816, 23.705);
  mid.rect(38.835, 56.896, 4.21, 9.19);
  high.poly([
    [20.031, 46.582],
    [20.031, 43.074],
    [37.041, 43.074],
  ]);
  high.poly([
    [20.031, 48.917],
    [20.031, 49.72],
    [20.421, 49.72],
  ]);
  high.poly([
    [39.23, 43.074],
    [42.415, 43.074],
    [42.415, 49.739],
    [43.264, 49.739],
    [43.264, 77.991],
    [49.996, 77.991],
    [49.996, 85.486],
    [41.067, 85.486],
    [41.067, 86.859],
    [32.259, 86.859],
    [32.259, 80.022],
    [20.388, 80.022],
    [20.388, 73.202],
    [8.466, 73.202],
    [8.466, 66.606],
    [-3.376, 66.606],
    nhBridge[1],
    nhBridge[2],
  ]);
  high.poly([
    [22.728, 49.715],
    [41.035, 49.715],
    [41.035, 86.714],
  ]);
  high.poly([
    [20.42, 49.716],
    [-18.12, 49.716],
    [-18.12, 61.518],
    [-9.04, 61.518],
    nhBridge[0],
    nhBridge[3],
  ]);
  high.add(nhBridge[2], nhBridge[3]);
  high.rect(38.946, 64.434, 4.191, 25.306);
  high.poly([
    [-15.064, 54.026],
    [31.721, 54.026],
    [31.721, 62.964],
    [-5.934, 62.964],
    [-5.934, 61.04],
    [-15.064, 61.04],
    [-15.064, 54.026],
  ]);
  high.rect(20.1, 73.407, 23.031, 12.791);
  // B2's doors line up across the north-south gallery, linking the
  // narrow QNC overpass to the STC lift and to the B1 passage.
  for (const w of [main, mid, high]) {
    w.poly([
      [37.034, 43.067],
      [36.212, 43.067],
      [36.212, 30.152],
      [-28.203, 30.152],
      [-28.203, 43.058],
    ]);
    w.poly([
      [-28.207, 16.775],
      [36.29, 16.775],
      [36.29, 19.681],
      [36.174, 19.681],
      [36.174, 26.73],
      [-28.207, 26.73],
      [-28.207, 16.775],
    ]);
    w.poly([
      [39.23, 43.055],
      [39.965, 43.055],
      [39.965, 40.908],
      [48.438, 40.908],
      [48.438, 37.32],
      [39.965, 37.32],
      [39.965, 19.71],
      [45.625, 19.71],
      [45.44, 37.317],
    ]);
    w.add([36.153, 19.689], [36.993, 19.689]);
    w.add([39.283, 19.689], [40.052, 19.689]);
    if (w !== main) w.add([-28.207, 26.73], [-28.207, 30.152]);
  }
  main.add([-28.207, 26.73], [-28.207, 27.213]);
  main.add([-28.207, 29.511], [-28.207, 30.152]);
  high.add([36.182, 19.679], [39.972, 19.679]);
  mid.add(quantumBridge[3], quantumBridge[0]);
  mid.add(quantumBridge[2], quantumBridge[1]);
  mid.add(quantumBridge[0], [37.045, 8.132]);
  mid.add([39.248, 8.132], quantumBridge[1]);
}
