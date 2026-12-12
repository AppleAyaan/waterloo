// The library uses the lower-floor numbering on the public floor maps.
// Levels 4 and 5 have landings on the two stairs, but no public exits.
import { flight } from "./levels.js";
export const ground = 1.227;
export const levels = [
  null,
  -2.615,
  ground,
  5.675,
  10.694,
  14.104,
  17.514,
  20.924,
  24.334,
  27.744,
  31.154,
];
export const publicFloors = [1, 2, 3, 6, 7, 8, 9, 10];
export const directory = [
  "",
  "Lower floor",
  "Main floor",
  "Journals and maps",
  "Staff",
  "Staff",
  "AC1 – DS549",
  "DS550 – HE9999",
  "HF1 – NK3999",
  "NK4000 – PR6067",
  "PR6068 – ZZ",
];
export const portico = [36.06, 163.52, 88.26, 215.72];
export const libraryCut = [
  [36.37, 163.803],
  [87.95, 163.803],
  [87.95, 215.414],
  [36.37, 215.414],
];
export const dockCut = [
  [21.75, 174.05],
  [36.321, 174.05],
  [36.321, 180.81],
  [21.75, 180.81],
];
export const gates = [60.529, 63.791].flatMap((x) =>
  [210.84, 208.117].map((z) => ({
    building: "LIB",
    x,
    z,
    y: ground,
    width: 2.17,
    angle: 0,
    internal: z < 210,
  })),
);
export const entryStair = flight(
  [62.16, 0.037, 219.83],
  [62.16, ground, 215.72],
  8.386,
  8,
);
export const access = [
  flight([76.52, 0.039, 225.647], [76.52, 0.592, 217.937], 2.062, 12),
  flight([75.489, 0.592, 216.862], [68.445, ground, 216.862], 2.15, 12),
];
export const west = flight(
  [26.32, 0.016, 187.797],
  [30.78, ground, 187.797],
  10.514,
  9,
);
export const east = flight(
  [92.897, 0.027, 188.824],
  [90.634, ground, 188.824],
  8.7,
  8,
);
export const eastReturn = flight(
  [89.447, 0.019, 177.28],
  [89.447, ground, 184.474],
  2.374,
  12,
  2.588,
);
export const dock = flight(
  [21.75, 0, 177.43],
  [32.43, -2.568, 177.43],
  6.76,
  13,
);
export const approaches = [entryStair, west, east, eastReturn, ...access, dock];
export const wells = [
  {
    x: 51.724,
    front: 186.791,
    start: 188.566,
    turn: 191.885,
    end: 193.782,
    top: 10,
  },
  {
    x: 72.596,
    front: 186.791,
    start: 188.566,
    turn: 191.885,
    end: 193.782,
    top: 10,
  },
  {
    x: 68.473,
    front: 202.278,
    start: 203.899,
    turn: 207.049,
    end: 208.806,
    top: 3,
  },
];
export const stairRuns = wells.map((w) => {
  const turns = [];
  for (let n = 1; n < w.top; n++) {
    const y = levels[n],
      h = levels[n + 1],
      mid = (y + h) / 2;
    const count = h - y > 4.9 ? 14 : h - y > 4 ? 12 : h - y > 3.7 ? 11 : 10;
    const up = flight(
      [w.x - 1.015, y, w.start],
      [w.x - 1.015, mid, w.turn],
      2.006,
      count,
    );
    const back = flight(
      [w.x + 1.015, mid, w.turn],
      [w.x + 1.015, h, w.start],
      2.006,
      count,
    );
    turns.push({ up, back, mid, n });
  }
  return turns;
});
export const liftX = 56.285;
export const liftSlots = [189.359, 192.314];
export function closestFloor(y) {
  let floor = 1;
  for (let i = 2; i <= 10; i++)
    if (Math.abs(levels[i] - y) < Math.abs(levels[floor] - y)) floor = i;
  return floor;
}
export function inWell(x, z) {
  return wells.findIndex(
    (w) =>
      Math.abs(x - w.x) < 2.095 && z >= w.front - 0.08 && z < w.end + 0.093,
  );
}
export function levelAtLibrary(x, z, y = 0) {
  if (x < 21.74 || x > 92.92 || z < 163.52 || z > 225.68) return;
  // Exterior surfaces are single-level. Allow a spawn directly on a ramp.
  for (const f of approaches) {
    const [a, b] = f.at(0, 0);
    const c = Math.cos(f.angle),
      s = Math.sin(f.angle);
    const u = c * (x - a) - s * (z - b);
    if (
      u >= 0 &&
      u <= f.run &&
      Math.abs(s * (x - a) + c * (z - b)) <= f.width * 0.5 + 0.002
    )
      return f.surface(u);
  }
  if (x >= 32.43 && x < 36.15 && z >= 174.05 && z <= 180.81) return -2.568;
  if (x >= 30.78 && x <= 36.06 && z >= 181.296 && z <= 193.054) return ground;
  if (x >= 88.26 && x <= 90.634 && z >= 184.474 && z <= 193.174) return ground;
  if (z > 215.72) {
    if (x >= 75.489 && x <= 77.551 && z <= 217.937) return 0.592;
    if (x >= 66.353 && x < 68.445 && z <= 217.937) return ground;
    if (x >= 57.967 && x <= 66.387 && z < 216.113) return ground;
    return;
  }
  if (x < 36.06 || x > 88.26) return;
  const index = inWell(x, z);
  if (index >= 0) {
    const w = wells[index];
    if (z > w.start && y < levels[w.top] + 0.63) {
      const turns = stairRuns[index];
      let best = Infinity;
      for (const turn of turns) {
        const value =
          z >= w.turn
            ? turn.mid
            : x < w.x
              ? turn.up.surface(z - w.start)
              : turn.back.surface(w.turn - z);
        if (Math.abs(value - y) < Math.abs(best - y)) best = value;
      }
      return best;
    }
  }
  return levels[closestFloor(y)];
}
export function libraryLocation(x, z, y) {
  if (x < 36.06 || x > 88.26 || z < 163.52 || z > 215.72) return;
  const n = closestFloor(y);
  if (n === 2 && (x < 40.94 || x > 83.38 || z < 168.4 || z > 210.84)) return;
  const k = inWell(x, z);
  if (k >= 0 && (k !== 2 || n <= 3)) return "DP · Stairs · " + n;
  if (n === 1) {
    if (x > 68.139 && z < 186.42) return "DP · Microforms";
    if (z > 205.331) return "DP · Special Collections & Archives";
  }
  if (n === 2) {
    if (x > 67.175 && z > 194.11 && z < 201.78) return "DP · Browsers Café";
    if (x > 70.64 && z > 201.89) return "DP · IST Service Desk";
    if (z < 177.24 && x > 60.98 && x < 70.18)
      return "DP · Library Accessibility Services";
  }
  if (n === 3) {
    if (x > 67.259 && x < 74.817 && z < 177.182) return "DP · Learning Lab";
    if (x > 76.28 && z > 182.902 && z < 194.21) return "DP · Computer Lab";
    if (x > 76.28 && z >= 194.21 && z < 200.528)
      return "DP · Sims Reading Room";
    if (x > 74.811 && z < 182.06) return "DP · Geospatial Centre";
    if (x < 42.163 && z > 177.596 && z < 194.31) return "DP · Group study";
    if (x < 49.38 && z < 195.612) return "DP · Government Publications";
  }
  if (n === 7 && x > 67.51 && x < 70.433 && z > 188 && z < 193.865)
    return "DP · Reflection Space";
  return "DP · " + n + " · " + directory[n];
}
