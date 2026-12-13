import { meetingDoors, meetingLabel } from "./davis-seminar-floor.js";
import {
  rotundaDoors,
  rotundaLabel,
  rotundaSurface,
  rotundaWalls,
} from "./davis-rotunda-floor.js";
import {
  lectureSurface,
  lectureWalls,
  lectureDoors,
} from "./davis-lecture-floor.js";
import {
  lowerSurface,
  lowerLabel,
  lowerWalls,
  studyRoomDoor,
} from "./davis-basement-floor.js";
import { southWing, southDoors } from "./davis-south.js";
import { flight, levelAt, stairEdges } from "./levels.js";
// +Z in the local campus grid is toward the library stacks. The east and
// west entrances don't directly oppose one another. Keep their own centres.
const { PI } = Math;
export const decks = [0.046, 4.23, 8.39];
const annex = southWing(decks);
// 1842G and 1841J have independent pairs of inner and outer tracks.
// Width is the sliding opening in the 5.62 m glazed wall bay.
const windLobbies = [
  { x: 237.416, z: -108.95, angle: PI / 2 },
  { x: 195.065, z: -108.64, angle: -PI / 2 },
].map((location) => ({
  ...location,
  width: 2.68,
  kind: "slide",
  vestibule: 2.42,
}));
// 1512 has the wider bay at the passage. Each opening begins just
// inside its own return. All five leaves swing into the study rooms.
export const quietRooms = [
  ["1512", 239.64, 242.24],
  ["1513", 242.24, 244.132],
  ["1514", 244.132, 245.948],
  ["1515", 245.948, 247.79],
  ["1516", 247.79, 249.744],
].map(([name, left, right]) => ({
  name,
  left,
  right,
  x: left + 0.641,
  z: -95.081,
  angle: 0,
  width: 1.016,
  clear: 0.912,
  single: true,
  internal: true,
  hinge: -1,
  swing: 1,
  kind: "study",
}));
export const dcDoors = [
  ...quietRooms,
  ...meetingDoors,
  ...southDoors(decks),
  ...windLobbies,
  ...lectureDoors,
  ...rotundaDoors,
  studyRoomDoor,
  // The two glazed ends on Tutte Way each have one outward
  // swinging leaf in a wider glass wall.
  ...[198.68, 234.18].map((x) => ({
    x,
    z: -156.524,
    angle: PI,
    width: 2.8,
    clear: 0.966,
    kind: "north",
    single: true,
    hinge: 1,
    swing: 1,
  })),
  ...[157.36, 167.46, 192.98].map((x) => ({
    x,
    z: -143.74,
    angle: 0,
    width: 2.51,
    clear: 1.966,
    kind: "court",
    swing: 1,
  })),
  ...[218.436, 223.438].map((x) => ({
    x,
    z: -106.05,
    angle: PI,
    width: 2.046,
    clear: 1.872,
    swing: 1,
    library: true,
    assist: true,
  })),
].map((d) => ({ building: "DC", y: 0.046, ...d }));
// 2832 rises towards Chemistry 2. Only feet already above the lane can
// use this deck. The service path and the library sit immediately below it.
function onOverpass(x, z, y) {
  return (
    y > 2.526 && x >= 155.987 && x <= 183.141 && z >= -84.444 && z <= -82.067
  );
}
export function inDavis(x, z, y = 0) {
  if (onOverpass(x, z, y)) return true;
  if (z >= -35.78 && annex.surface(x, z, y) !== undefined) return true;
  if (z < -156.53 || z > -35.78) return false;
  if (z >= -101.973) return x > 183.1 && x < 249.867;
  if (z < -143.74 && x >= 144.92 && x < 195.075) return true;
  return (x >= 195.075 && x <= 237.404) || lectureSurface(x, z) !== undefined;
}
export function davisLocation(x, z, y = 0) {
  if (onOverpass(x, z, y)) return "DC 2832 · Chemistry 2 bridge";
  if (z >= -35.78) return annex.location(x, z, y);
  if (!inDavis(x, z)) return "";
  const lower = lowerLabel(x, z, y);
  if (lower) return lower;
  if (y > 0.424) {
    if (openFlights.some((f) => f.sample(x, z, y) !== undefined))
      return "Davis Centre · Gallery stair";
    if (x < 195.16 && z < -143.7)
      return y > 6.35
        ? "Davis Centre · West wing 3"
        : "Davis Centre · West wing 2";
    if (y < 6.35 && x < 195.16 && z > -85 && z < -82)
      return "Davis Centre · 2831";
    return y > 6.35
      ? "Davis Centre · Third floor"
      : "Davis Centre · Second floor";
  }
  if (x < 195.075 && z < -143.74) return "Davis Centre · Food court";
  const meeting = meetingLabel(x, z);
  if (meeting) return meeting;
  if (z > -95.08 && z < -92.236) {
    const room = quietRooms.find((d) => x >= d.left && x < d.right);
    if (room) return "Davis Centre Library · " + room.name;
  }
  if ((z >= -106.045 && x >= 202.3 && x <= 230.7) || z >= -101.97)
    return "Davis Centre Library";
  const hall = rotundaLabel(x, z);
  if (hall) return hall;
  if (lectureSurface(x, z) !== undefined)
    return x < 216.3 ? "Davis Centre · DC 1351" : "Davis Centre · DC 1350";
  return "Davis Centre · Main hall";
}
// The plan marks 2840A/B along the Ring Road glazing and 2841A/B
// towards Chemistry. At 02 the next flight starts beyond the landing.
export const gallery = [
  { x: 196.974, edge: 199.085, col: 201.135 },
  { x: 235.446, edge: 233.375, col: 231.29 },
];
export const landings = [-138.043, -113.143];
export const openFlights = gallery.flatMap(({ x }) =>
  landings.flatMap((z) => [
    flight([x, decks[0], z - 7.358], [x, decks[1], z - 0.71], 1.218, 24),
    flight([x, decks[1], z + 0.71], [x, decks[2], z + 7.358], 1.218, 24),
  ]),
);
export function davisSurface(x, z, y = 0) {
  if (onOverpass(x, z, y))
    return 5.53 - 1.3 * Math.min(1, Math.max(0, (x - 161.191) / 17.639));
  if (z >= -35.78) return annex.surface(x, z, y);
  if (!inDavis(x, z)) return;
  return (
    lectureSurface(x, z) ??
    rotundaSurface(x, z, y) ??
    lowerSurface(x, z, y) ??
    levelAt(x, z, y, decks, openFlights)
  );
}
export function davisWalls(walls) {
  annex.walls(walls);
  lowerWalls(walls);
  lectureWalls(walls);
  rotundaWalls(walls);
  const entry = walls.between(-0.83, 2.211);
  for (const { x, z, angle, vestibule } of windLobbies) {
    const s = Math.sign(angle);
    // The two long posts are next to the library on both approaches.
    for (const offset of [0.85, 3.862]) {
      const u = x + s * offset;
      entry.add([u, z + 2.123], [u, z + 2.123], 0.16);
      entry.add([u, z - 2.031], [u, z - 2.031], 0.12);
    }
    const light = [x + s * 4.779, z + 5.27];
    entry.add(light, light, 0.19);
    // Stationary glass on both sides and across the ends. The four
    // sliding panes are owned by the same controller as their visuals.
    const outer = x - s * 0.081;
    const inner = x - s * (vestibule - 0.081);
    for (const side of [-1, 1]) {
      const jamb = z + side * 1.343;
      const corner = z + side * 2.776;
      entry.add([outer, jamb], [outer, corner], 0.043);
      entry.add([outer, corner], [inner, corner], 0.049);
      entry.add([inner, corner], [inner, jamb], 0.043);
    }
  }
  const upper = walls.between(2.327, 10.051);
  const mezz = walls.between(2.631, 5.995);
  const third = walls.between(7.139, 10.112);
  for (const f of openFlights) {
    stairEdges(walls, f);
    // Stop someone coming the wrong way under the low end, leaving the
    // full-height end of the gallery open below the flight.
    if (f.low === decks[0])
      walls
        .between(-0.1, 1.89)
        .add(f.at(3.493, -0.66), f.at(3.493, 0.66), 0.06);
  }
  for (const { x, edge, col } of gallery) {
    const west = edge > x;
    const s = west ? 1 : -1;
    for (const [layer, h] of [
      [mezz, 1],
      [third, 2],
    ]) {
      let a = -146.963;
      for (const z of landings) {
        const lo = z + (h === 1 ? -0.71 : 7.358);
        const hi = lo + (h === 1 ? 1.42 : 1.49);
        const outer = x - s * 0.71;
        layer.add([edge, a], [edge, lo], 0.038, false);
        layer.add([outer, lo], [outer, hi], 0.041, false);
        layer.add([x + s * 0.61, lo], [edge, lo], 0.041, false);
        layer.add(
          [h === 1 ? x + s * 0.61 : outer, hi],
          [edge, hi],
          0.041,
          false,
        );
        a = hi;
      }
      layer.add([edge, a], [edge, -104.027], 0.038, false);
    }
    upper.add([edge, -156.439], [edge, -151.861]);
    upper.add([edge, -151.861], [x - 1.83 * s, -151.861]);
    upper.add([edge, -146.963], [x - 1.83 * s, -146.963]);
    upper.add([edge, -104.027], [x - 1.83 * s, -104.027]);
    for (const z of [
      -151.302, -140.57, -120.875, -115.275, -104.64, -99.144, -94.043, -88.79,
      -83.566, -78.274, -73.07, -67.824, -62.57, -57.31, -52.01, -46.74, -41.52,
    ]) {
      upper.rect(col, z, 0.453, 0.5);
    }
    for (const z of [-147.018, -137.481, -124.775, -119.783]) {
      upper.rect((west ? 202.22 : 230.46) - s * 0.311, z, 0.409, 1.282);
    }
    for (const z of [
      -150.144, -103.731, -93.52, -83.12, -72.62, -62.21, -51.98, -41.36,
    ]) {
      if (west && z === -83.12) continue;
      upper.rect(west ? 195.925 : 236.5, z, 0.455, 0.494);
    }
  }
  for (const [l, r, n, b] of [
    [202.109, 230.591, -156.513, -151.744],
    [202.109, 230.591, -149.611, -129.688],
    [202.109, 230.591, -127.446, -115.501],
    [202.148, 230.375, -102.473, -35.763],
  ])
    upper.rect((l + r) / 2, (n + b) / 2, r - l, b - n);
  upper.add([198.866, -156.402], [233.555, -156.402]);
  upper.add([202.121, -115.493], [202.121, -106.037], 0.055, false);
  upper.add([230.584, -115.493], [230.584, -106.037], 0.055, false);
  upper.add([202.121, -106.037], [230.584, -106.037], 0.055, false);
  for (const x of [203.27, 214.156, 229.38])
    upper.rect(x, -105.974, 0.604, 0.672);
  upper.add([195.116, -151.861], [145.207, -151.861]);
  upper.add([145.207, -151.861], [145.207, -149.596]);
  upper.add([145.207, -149.596], [195.115, -149.596]);
  upper.add([195.115, -149.596], [195.115, -146.962]);
  upper.add([237.303, -151.861], [237.303, -146.963]);
  upper.add([237.303, -104.027], [237.303, -35.913]);
  upper.add([195.142, -35.913], [230.375, -35.913]);
  upper.add([195.142, -41.671], [195.142, -35.913]);
  upper.add([195.142, -41.671], [199.085, -41.671]);
  upper.add([199.085, -41.671], [199.085, -73.078], 0.058, false);
  upper.add([195.142, -73.078], [199.085, -73.078]);
  upper.add([195.142, -73.078], [195.142, -82.067]);
  upper.add([195.142, -84.444], [195.142, -104.027]);
  third.add([195.142, -84.444], [195.142, -82.067]);
  mezz.add([195.142, -84.444], [183.221, -84.444]);
  mezz.add([195.142, -82.067], [183.221, -82.067]);
  const bridge = walls.between(2.635, 6.878);
  bridge.add([183.221, -84.444], [156, -84.444]);
  bridge.add([183.221, -82.067], [156, -82.067]);

  const supports = walls.between(-1.954, 3.376);
  for (const x of [160.036, 169.995, 179.981])
    for (const z of [-85.014, -81.492]) supports.add([x, z], [x, z], 0.443);
}
