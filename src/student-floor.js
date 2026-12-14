import { atriumLevel, atriumSteps, atriumRamp } from "./student-foyer-floor.js";
import { studioDoors, studioName } from "./student-studio-floor.js";
import {
  loungeLevel,
  northLevel,
  northFlights,
  nestLevel,
  studyLevel,
} from "./student-north-floor.js";
import { switchback, onReturn, stairCore } from "./student-switchback.js";
import { axes, onPlan, floorWalls } from "./plan.js";
import {
  atriumStair,
  atriumVoid,
  lowerEnvelope,
  lowerExcavation,
} from "./student-atrium.js";
import { flight, stairEdges } from "./levels.js";
import { third } from "./math-link.js";
import { eastOpening } from "./pac-entry.js";

// The north end of MC 03 has a dogleg above 2075. The two runs of glazing
// there are perpendicular to one another. Only the long leg changes grade.
export const balcony = 4.496;
export const pathThree = {
  start: -18.448,
  turn: 33.742,
  end: 38.717,
  north: -149.038,
  south: -144.947,
};
export const bents = [-9.163, 1.923, 13.009, 24.095];
export function bridgeLevel(x) {
  const { start, turn } = pathThree;
  return (
    balcony +
    (third - balcony) * Math.max(0, Math.min(1, (x - start) / (turn - start)))
  );
}
export function onStudentBridge(x, z, y) {
  const { start, turn, end, north, south } = pathThree;
  return (
    y > 3.73 &&
    (y < 7.26 || x > -17.49) &&
    x >= start - 0.21 &&
    x <= end + 0.09 &&
    z >= north &&
    z <= (x < turn ? south : -140.5)
  );
}
// The four corner returns and original west wing register on the published
// 1:300 plan at 0.08030 m per pixel on a 1738px-wide copy of schedule B.
// Use two frames. The expansion turns away from the old Campus Centre grid.
export const union = axes(-71.75, -105.36, -0.754);
export const mainLevel = 0.052,
  flex = -3.468,
  flock = -0.562,
  lounge = loungeLevel,
  upperNorth = 5.534;
const side = Math.PI / 2;
const old = (u, v, a, w, y = mainLevel, inside = false) =>
  union.door("SLC", u, v, a, w, y, inside);
const plaza = axes(-41.24, -181.13, Math.atan2(-21.35, 1.25));
const path3 = axes(-55.699, -194.673, -0.754);
// SLC 2509 has two level rests at the paired piers and a short
// landing inside each end. The low sill opens onto PAC 2 at 2821.
// Ordered from PAC toward SLC, in the 1968 Campus Centre frame.
export const pacLink = {
  end: -49.078,
  start: -19.148,
  v: -33.377,
  width: 2.196,
  profile: [
    [-49.078, 0.692],
    [-48.61, 0.692],
    [-38.983, 2.19],
    [-37.012, 2.19],
    [-29.78, 3.315],
    [-27.821, 3.315],
    [-20.227, balcony],
    [-19.148, balcony],
  ],
};
export function pacLevel(u) {
  const rows = pacLink.profile;
  for (let i = 1; i < rows.length; i++) {
    const [b, high] = rows[i];
    if (u > b) continue;
    const [a, low] = rows[i - 1];
    return low + (high - low) * Math.max(0, (u - a) / (b - a));
  }
  return balcony;
}
function onPacLink(u, v, y) {
  if (
    u < pacLink.end - 0.075 ||
    u > pacLink.start + 0.11 ||
    Math.abs(v - pacLink.v) > pacLink.width / 2
  )
    return false;
  // Entrance 1809 and the pavement under 2509 stay at grade.
  const deck = pacLevel(u);
  return y > deck - 0.63 && y < deck + 1.72;
}
export const pacDoor = {
  ...old(pacLink.start, pacLink.v, -side, pacLink.width, balcony, true),
  name: "Red South",
  assist: true,
};

// Schedule B shows the two pairs on the Great Hall side closer together
// than those facing the Marketplace. The room can divide between them.
export const eventFronts = [
  { v: -24.971, d: -1, width: 1.954, left: -2.334, right: 2.081 },
  { v: -14.564, d: 1, width: 1.806, left: -1.628, right: 1.677 },
];
export const studentDoors = [
  pacDoor,
  ...studioDoors(mainLevel),
  // The paired study rooms share a folding divider. Their doors are
  // recessed between the side entrances to 2133 and 2136.
  {
    ...old(8.991, -19.444, 0, 0.988, balcony, true),
    name: "2132",
    single: true,
    hinge: -1,
    swing: 1,
  },
  {
    ...old(3.58, -23.57, side, 0.989, balcony, true),
    name: "2133",
    single: true,
    hinge: -1,
    swing: 1,
  },
  {
    ...old(3.011, -22.358, 0, 0.988, balcony, true),
    name: "2134",
    single: true,
    hinge: 1,
    swing: 1,
  },
  {
    ...old(-4.253, -22.358, 0, 0.989, balcony, true),
    name: "2135",
    single: true,
    hinge: -1,
    swing: 1,
  },
  {
    ...old(-4.822, -23.57, side, 0.989, balcony, true),
    name: "2136",
    single: true,
    hinge: 1,
    swing: -1,
  },
  {
    ...old(-12.382, -47.176, side, 1.878, balcony, true),
    name: "2139",
    swing: -1,
  },
  // The Lounge on 3 has three approaches. Two pairs face 3501 while
  // the single leaf faces the diagonal section towards 3202.
  {
    ...old(-10.135, -41.319, side, 1.927, lounge, true),
    name: "3106",
    swing: -1,
  },
  {
    ...old(-9.245, -30.29, side, 1.911, lounge, true),
    name: "3106A",
    swing: -1,
  },
  {
    ...old(-9.348, -54.137, 0.763, 0.989, lounge, true),
    name: "3106 north",
    single: true,
    hinge: 1,
    swing: -1,
  },
  {
    ...old(-5.077, -59.325, -0.805, 0.989, lounge, true),
    name: "3202",
    single: true,
    hinge: 1,
    swing: 1,
  },
  // Opposite swing hands across the dividing wall between the two large
  // study rooms. The individual rooms around the corner open inward.
  {
    ...old(-37.142, -83.229, side, 1.038, studyLevel, true),
    name: "3221",
    single: true,
    hinge: -1,
    swing: -1,
  },
  {
    ...old(-37.142, -84.398, side, 1.038, studyLevel, true),
    name: "3223",
    single: true,
    hinge: 1,
    swing: -1,
  },
  {
    ...old(-39.699, -93.038, 0, 1.042, studyLevel, true),
    name: "3229",
    single: true,
    hinge: -1,
    swing: 1,
  },
  {
    ...old(-40.85, -93.038, 0, 1.038, studyLevel, true),
    name: "3231",
    single: true,
    hinge: 1,
    swing: 1,
  },
  {
    ...old(-45.957, -93.038, 0, 1.038, studyLevel, true),
    name: "3233",
    single: true,
    hinge: -1,
    swing: 1,
  },
  // The landing doors are single leaves. 1519 opens into 1518. The
  // second and third floor doors both swing into the stair enclosure.
  {
    ...old(-18.124, -31.262, 0, 0.989, mainLevel, true),
    name: "1519",
    single: true,
    hinge: 1,
    swing: -1,
    clear: 0.889,
  },
  {
    ...old(-17.713, -31.221, 0, 0.989, balcony, true),
    name: "2508",
    single: true,
    hinge: 1,
    swing: 1,
    clear: 0.889,
  },
  {
    ...old(-15.762, -30.587, side, 0.988, lounge, true),
    name: "3505",
    single: true,
    hinge: 1,
    swing: -1,
    clear: 0.888,
  },
  {
    ...old(-20.18, pacLink.v, -side, 2.064),
    name: "1809",
    assist: true,
  },
  {
    ...old(-17.462, pacLink.v, -side, 2.026, mainLevel, true),
    name: "1518",
    assist: true,
    swing: 1,
  },
  { ...old(12.858, 25.96, 0, 3.674, flock), banks: 2, name: "1501" },
  { ...old(12.858, 21.781, 0, 3.674, flock, true), banks: 2, name: "1502" },
  // 1510 is a shallow recessed vestibule. The central pair is flanked
  // by two fixed lights, with a second pair set back from the concrete.
  { ...old(-25.648, 2.993, -side, 3.224), name: "1510", clear: 1.988 },
  { ...old(-23.522, 2.993, -side, 2.184, mainLevel, true), name: "1510 inner" },
  {
    ...old(-19.959, 21.616, -side, 2.114, flex),
    name: "Bike lane",
    swing: 1,
    assist: true,
  },
  {
    ...old(-19.959, 23.66, -side, 1.225, flex),
    single: true,
    name: "Bike Centre",
    hinge: 1,
    swing: 1,
  },
  {
    ...old(-14.938, 21.616, -side, 2.114, flex, true),
    name: "Lower vestibule",
    swing: 1,
  },
  // The third 0502 leaf has its own hinge, alongside the two-leaf set.
  // All three fold towards the atrium.
  {
    ...old(-13.77, -22.856, Math.PI, 0.973, flex, true),
    name: "0502 west",
    single: true,
    hinge: 1,
    swing: 1,
  },
  {
    ...old(-12.327, -22.856, Math.PI, 1.889, flex, true),
    name: "0502",
    swing: 1,
  },
  {
    ...old(-8.856, -44.213, 0.887, 2.041, flex, true),
    name: "0131",
    swing: 1,
  },
  {
    ...old(-2.251, -53.009, 0.829, 1.995, flex, true),
    name: "0132 south",
    swing: 1,
  },
  {
    ...old(3.307, -53.91, -0.931, 2.541, flex, true),
    name: "0132 north",
    clear: 1.942,
    swing: 1,
  },
  {
    ...old(3.92, -45.202, -side + 0.082, 1.997, flex, true),
    name: "0133",
    swing: 1,
  },
  {
    ...old(8.833, -36.23, -0.638, 1.124, flex, true),
    name: "0134",
    single: true,
    hinge: -1,
    swing: 1,
  },
  {
    ...old(2.982, -13.282, -side, 1.106, flex, true),
    name: "0108",
    single: true,
    hinge: -1,
    swing: 1,
  },
  { ...old(33.95, -14.825, side, 3.196), banks: 2, name: "Bomber patio" },
  { ...old(34.85, 20.3315, side, 1.209), single: true, name: "1124" },
  ...eventFronts.flatMap(({ v, d, width, left, right }) =>
    [left, right].map((u) =>
      old(u, v, d < 0 ? Math.PI : 0, width, mainLevel, true),
    ),
  ),
  {
    building: "SLC",
    name: "Garden",
    x: -23.67,
    z: -106.573,
    y: mainLevel,
    angle: 0,
    width: 4.049,
    banks: 2,
  },
  {
    building: "SLC",
    name: "Green",
    x: -18.458,
    z: -147.08,
    y: mainLevel,
    angle: side + 0.0175,
    width: 3.812,
    banks: 2,
  },
  {
    building: "SLC",
    name: "Path 3",
    x: -19.049,
    z: -175.824,
    y: mainLevel,
    angle: side + 0.056,
    width: 3.89,
    banks: 2,
  },
  {
    building: "SLC",
    name: "PAC",
    x: -21.97,
    z: -207.094,
    y: mainLevel,
    angle: side + 0.096,
    width: 3.766,
    banks: 2,
  },
  ...[2.105, 5.815, 9.523].map((d) => ({
    ...plaza.door("SLC", d, 0, 0, 3.223, mainLevel),
    banks: 2,
  })),
  { ...path3.door("SLC", 16.124, 0, 0, 3.35, mainLevel), banks: 2 },
].map((door) => ({
  ...door,
  clear: door.clear ?? door.width - 0.138,
  assist:
    door.assist ||
    ["1501", "1502", "Garden", "Green", "PAC", "1510", "1510 inner"].includes(
      door.name,
    ),
  ...(door.banks === 2 ? { post: 0.092 } : {}),
}));
const l = (...xz) => union.local(...xz);
const northHalf = [
  [-20.18, -34.724],
  l(-63.06, -144.96),
  l(-54.52, -156.13),
  l(-50.53, -153.39),
  l(-39.99, -159.78),
  l(-41.24, -181.13),
  l(-55.699, -194.673),
  l(-46.94, -203.98),
  l(-53.45, -210.09),
  l(-27.36, -236.45),
  l(-22.48, -236.36),
  l(-22.264, -210.16),
  l(-18.961, -175.823),
  l(-18.364, -141.737),
];
// The slab turns inward at 1502 to leave room for the short ramp beside
// Flock Stop. The old alcove at the other end lies below street level.
export const groundPlate = [
  [-20, 19.294],
  [-26.779, 19.294],
  [-26.779, 10.01],
  [-25.208, 10.01],
  [-25.208, 7.591],
  [-26.668, 7.591],
  [-26.668, 4.605],
  [-25.648, 4.605],
  [-25.648, 1.381],
  [-26.668, 1.381],
  [-26.668, -6.787],
  [-25.667, -6.787],
  [-25.667, -9.107],
  [-32.01, -9.107],
  [-32.01, -24.974],
  [-22.862, -24.974],
  [-22.862, -31.321],
  [-20.18, -31.321],
  ...northHalf,
  l(-19.686, -141.736),
  l(-19.661, -106.59),
  l(-27.079, -106.573),
  [36.56, -26.639],
  [35.054, -25.089],
  [35.054, -23.192],
  [33.95, -23.192],
  [33.95, -10.954],
  [29.847, -10.954],
  [29.847, -7.033],
  [35.476, -7.033],
  [35.476, -0.781],
  [33.94, -0.781],
  [33.94, 1.489],
  [35.476, 1.489],
  [35.476, 7.767],
  [34.648, 7.767],
  [34.648, 8.978],
  [36.482, 8.978],
  [36.482, 12.282],
  [34.849, 12.282],
  [34.849, 28.435],
  [15.434, 28.435],
  [15.434, 25.96],
  [10.926, 25.96],
  [10.926, 27.543],
  [4.04, 27.543],
  [4.04, 25.952],
  [-3.93, 25.952],
  [-3.93, 27.524],
  [-10.737, 27.524],
  [-10.737, 28.171],
  [-20, 30.961],
];
export const westApproach = lowerEnvelope;
export const eye = atriumVoid;
export const marketStairs = [
  atriumStair({
    base: flex,
    top: mainLevel,
    edge: -0.275,
    near: -34.895,
    back: -32.276,
    turn: -1.085,
    inner: -34.203,
    start: -3.273,
    finish: -4.089,
    long: -5.925,
    end: -10.278,
    shortSteps: 3,
    longSteps: 16,
  }),
  atriumStair({
    base: mainLevel,
    top: balcony,
    edge: -1.157,
    near: -34.31,
    back: -32.482,
    turn: -1.157,
    inner: -34.31,
    start: -2.919,
    finish: -4.28,
    long: -5.604,
    end: -10.278,
    shortSteps: 5,
    longSteps: 17,
  }),
];
export const tower = [
  switchback(mainLevel, balcony),
  switchback(balcony, lounge),
];
export const foyerStair = flight(
  [13.988, mainLevel, 18.182],
  [13.988, flock, 19.532],
  2.794,
  4,
);
export const foyerRamp = flight(
  [11.546, mainLevel, 12.026],
  [11.546, flock, 19.532],
  1.992,
  12,
);
export const wingSteps = flight(
  [-23.873, balcony, -158.328],
  [-23.873, upperNorth, -160.194],
  3.671,
  6,
);
export const wingRamp = flight(
  [-20.448, balcony, -158.328],
  [-20.448, upperNorth, -174.086],
  1.568,
  23,
  1.514,
);
export const fromCourt = flight(
  [-44.231, flex, 3.386],
  [-39.016, mainLevel, 3.386],
  8.535,
  20,
);
export const dock = [
  [-51.691, -0.882],
  [-39.015, -0.882],
  [-39.015, 7.653],
  [-26.668, 7.653],
  [-26.668, 19.294],
  [-19.946, 19.294],
  [-19.946, 25.688],
  [-37.654, 25.688],
  [-37.654, 38.478],
  [-51.691, 38.478],
];
export const cuts = [
  [
    ...dock.slice(0, 6),
    ...lowerExcavation.slice(1),
    [14.937, -15.786],
    [9.17, -15.786],
    [9.17, 11.771],
    [15.433, 11.771],
    [15.433, 30.196],
    [10.91, 30.196],
    [10.91, 25.688],
    ...dock.slice(7),
  ].map((p) => union.point(...p)),
];
export function driveway(v) {
  return flex * Math.max(0, Math.min(1, (38.478 - v) / 12.79));
}
export function entryY(v) {
  return flock * Math.max(0, Math.min(1, (30.196 - v) / 4.236));
}
export function studentLevel(x, z, y) {
  if (x < -141 || x > 39 || z < -236.7 || z > -59) return;
  if (onStudentBridge(x, z, y)) return bridgeLevel(x);
  if (y > 7.26 && z < -141.61 && x >= -56 && x < -17.51) {
    const high = northLevel(x, z);
    if (high !== undefined) return high;
  }
  if (x > -18.29) return;
  const [u, v] = union.local(x, z);
  if (onPacLink(u, v, y)) return pacLevel(u);
  if (u >= -33.196 && u < -20.18 && v >= -34.717 && v <= -31.619)
    return 0.024 + ((u + 33.196) / 13.016) * (mainLevel - 0.024);

  if (v >= -0.882 && v <= 38.478 && u <= -19.9 && onPlan(u, v, dock)) {
    if (v < 7.653 && u > -44.231) return fromCourt.surface(u + 44.231);
    return driveway(v);
  }
  if (u >= 10.54 && u <= 15.438 && v >= 12.026 && v <= 30.196) {
    if (v >= 25.96) return entryY(v);
    if (v >= 19.532) return flock;
    if (u < 12.568) return foyerRamp.surface(v - 12.026);
    return foyerStair.surface(v - 18.182);
  }
  if (u >= -10.28 && u <= -0.27 && v >= -34.9 && v <= -31.92) {
    for (const r of marketStairs) {
      const value = r.sample(u, v, y);
      if (value !== undefined) return value;
    }
  }
  if (y > -0.41 && onReturn(u, v)) {
    const low = tower[0].height(u, v),
      high = tower[1].height(u, v);
    return Math.abs(low - y) < Math.abs(high - y) ? low : high;
  }
  if (y < -1.73 && onPlan(u, v, westApproach)) return flex;
  if (!onPlan(u, v, groundPlate)) return;
  if (y < -1.73) return flex;
  if (y < 2.274) return atriumLevel(x, z);
  if (y > 6.96) return lounge;
  if (z <= -158.328 && x >= -26.005) {
    if (x > -21.574 && z >= -174.086) return wingRamp.surface(-z - 158.328);
    return wingSteps.surface(-z - 158.328);
  }
  if (z < -160.19) return upperNorth;
  return balcony;
}
export function studentLocation(x, z, y) {
  if (onStudentBridge(x, z, y)) return "SLC 2 / MC 3 · Bridge";
  if (y > 7.26 && z < -141.61 && x >= -56 && x < -17.51) {
    const h = northLevel(x, z);
    if (h === studyLevel)
      return z < -185 ? "SLC 3 · Study rooms" : "SLC 3 · Student services";
    if (h === nestLevel)
      return z > -152.611 ? "SLC 3 · The Nest" : "SLC 3 · East landing";
    if (h !== undefined) return "SLC 3 · East gallery";
  }
  if (x < -107 || x > -18.293 || z < -236.7 || z > -59) return "";
  const [u, v] = union.local(x, z);
  if (onPacLink(u, v, y)) return "SLC 2 · PAC Red South link";
  if (y < 1.9 && u >= -20.18 && u <= -17.462 && v > -34.71 && v < -31.348)
    return "SLC 1518 · Red South entrance";
  if (y > -0.41 && onReturn(u, v)) return "SLC · West stairs";
  if (!onPlan(u, v, groundPlate)) return "";
  if (u >= -10.28 && u <= -0.27 && v >= -34.9 && v <= -31.92)
    return "SLC · Marketplace stairs";
  if (y < -1.33) return v < -25 ? "SLC · Lower Atrium" : "SLC · Lower level";
  if (y > 7.26) {
    if (x > -34.841 && x < -26.89 && z >= -153.294 && z <= -148.514)
      return "SLC 3202 · Study room";
    if (u < -10.93 || v < -59.819) return "SLC 3 · Student services";
    return "SLC · Lounge on 3";
  }
  if (y > 3.26 && v >= -24.253 && u > -10.67 && u < 9.57)
    return "SLC 2 · Study rooms";
  if (y > 3.26 && u < -12.365 && v > -50.39 && v < -44.84)
    return "SLC 2139 · Clubs Community Centre";
  if (y > 3.26) {
    if (z < -180.23) return "SLC 2 · PAC gallery";
    if (z < -161.49 && x < -28.687 + (z + 161.592) * 0.117)
      return "SLC 2144 · Black & Gold";
    if (z < -174.1) return "SLC 2147 · Lounge";
    return "SLC · Second floor";
  }
  if (z < -158) return studioName(x, z) || "SLC · PAC expansion";
  if (v < -30) return "SLC · Brubakers";
  if (u > 15.12 && v < 6.992 && v > -24) return "SLC · The Bomber";
  if (v < -14.59 && Math.abs(u) < 10.562 && v > -24.92)
    return "SLC · Multipurpose Room";
  return "Student Life Centre · Great Hall";
}
// Split each exterior segment at its measured door position. A moving
// door can share an X/Z with a solid window on a different floor.
export function rim(walls, points, doors, closed = true) {
  for (let i = 0; i < (closed ? points.length : points.length - 1); i++) {
    const a = points[i],
      b = points[(i + 1) % points.length];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (len < 0.005) continue;
    const c = (b[0] - a[0]) / len,
      s = (b[1] - a[1]) / len;
    let start = 0;
    const at = (t) => [a[0] + c * t, a[1] + s * t];
    const clear = [];
    for (const door of doors) {
      const x = door.x - a[0],
        z = door.z - a[1],
        dist = c * x + s * z;
      if (
        Math.abs(c * z - s * x) > 0.34 ||
        Math.abs(Math.sin(door.angle) * c + Math.cos(door.angle) * s) > 0.12
      )
        continue;
      const h = door.width / 2 - 0.084;
      if (dist + h <= 0 || dist - h >= len) continue;
      clear.push([dist - h, dist + h]);
    }
    for (const [left, right] of clear.sort((a, b) => a[0] - b[0])) {
      if (left > start) walls.add(at(start), at(left));
      start = Math.max(start, right);
    }
    if (start < len) walls.add(at(start), b);
  }
}
export function perimeter(w) {
  const { v, profile } = pacLink;
  for (let i = 1; i < profile.length; i++) {
    const [l, low] = profile[i - 1],
      [r, high] = profile[i];
    const bridge = floorWalls(w.between(low - 0.433, high + 1.32), union);
    for (const edge of [v - 0.899, v + 0.899]) bridge.add([l, edge], [r, edge]);
  }
  // The solid base stops just beyond the first rest. Higher bays are
  // open, with two posts per column line clear of the path to 1809.
  const below = floorWalls(w.between(-2.817, 0.646), union);
  below.rect(-44.006, v, 10.045, 2.21);
  for (const [u] of profile.slice(2, 7))
    for (const d of [-1.214, 1.214]) below.rect(u, v + d, 0.38, 0.412);
  // The inner pair in 1518 faces the outer leaves at the foot of the
  // link. The lift and stair doors are inset into the two returns.
  for (const edge of [-34.714, -31.348]) {
    if (edge < v) below.add([-20.165, edge], [-17.462, edge]);
    below.add([-17.462, edge], [-17.462, v + Math.sign(edge - v) * 0.987]);
  }

  rim(
    w.between(-0.911, 1.86),
    groundPlate.map((p) => union.point(...p)),
    [...studentDoors.filter((d) => !d.internal && d.y > -1), eastOpening],
  );
  rim(
    w.between(-4.01, -1.824),
    westApproach.map((p) => union.point(...p)),
    studentDoors.filter((d) => !d.internal && d.y < -1),
  );
  for (const f of marketStairs) f.sides(w, union);
  stairCore(floorWalls(w.between(-0.618, 9.012), union));
  for (const f of [foyerRamp, foyerStair, fromCourt]) {
    const mapped = { ...f, at: (u, v) => union.point(...f.at(u, v)) };
    stairEdges(w, mapped);
  }
  for (const f of [atriumSteps, atriumRamp, wingSteps, wingRamp, ...northFlights]) stairEdges(w, f);
  const land = floorWalls(w.between(-4, 1.72), union);
  land.add([-19.95, 19.294], [-39.015, 19.294]);
  land.add([-37.654, 25.688], [-19.94, 25.688]);
  land.add([-19.949, 24.716], [-19.949, 25.688]);
  land.add([-37.654, 25.688], [-37.654, 38.478]);
  land.add([-51.691, 38.478], [-51.691, -0.882]);
  land.add([-51.691, -0.882], [-39.015, -0.882]);
  land.add([-39.015, 7.653], [-26.668, 7.653]);
  land.add([-26.668, 7.653], [-26.668, 19.294]);
  const g = floorWalls(w.between(-0.81, 1.649), union);
  for (const sign of [-1, 1]) {
    const v = 2.993 + sign * 1.612;
    g.add([-25.648, v], [-23.522, v]);
    g.add([-23.522, v], [-23.522, 2.993 + sign * 1.092]);
  }
  g.add([10.91, 25.96], [10.91, 30.196]);
  g.add([15.43, 25.96], [15.43, 30.196]);
  g.add([10.55, 12.025], [10.55, 25.97]);
  g.add([15.389, 17.619], [15.389, 25.97]);
  for (const u of [11.009, 14.699])
    g.add([u, 21.781], [u < 12 ? 10.55 : 15.389, 21.781]);
  const b = floorWalls(w.between(-4, -1.788), union);
  b.add([-19.95, 22.708], [-14.947, 22.708]);
  b.add([-19.95, 20.498], [-14.947, 20.498]);
  b.add([-14.947, 22.708], [-14.947, 24.716]);
  b.add([-14.947, 20.498], [-14.947, 19.31]);
}
export function spanWalls(walls) {
  for (const x of bents)
    for (const z of [-148.34, -145.647])
      walls.between(-0.25, bridgeLevel(x) - 1.07).rect(x, z, 0.782, 0.582);
  const { start, turn, end, north, south } = pathThree;
  const high = walls.between(3.642, 7.7);
  high.poly([
    [start, north + 0.155],
    [end - 0.106, north + 0.155],
    [end - 0.106, -142.9],
    [end + 0.052, -142.9],
  ]);
  high.poly([
    [start, south - 0.171],
    [turn + 0.131, south - 0.171],
    [turn + 0.131, -140.668],
    [end, -140.668],
    [end, -140.78],
  ]);
}
