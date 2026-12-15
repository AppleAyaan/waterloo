import { axes } from "./plan.js";
import { atBoardwalk, boardwalkAngle } from "./boardwalk-plan.js";

const short = { bays: 3, half: 1.676 };
const long = { bays: 4, half: 2.527 };
const wide = { bays: 5, half: 2.025, wide: true };
const east = boardwalkAngle + Math.PI / 2;
const west = boardwalkAngle - Math.PI / 2;

function stop(id, x, z, angle, roof, seat = roof ? [0, -0.292] : [0, 0], bin) {
  const frame = axes(x, z, angle);
  const bench = seat && axes(...frame.point(...seat), angle);
  return { id, x, z, ...frame, roof, bench, bin };
}

// Local positive depth points out of the shelter. The bench at 3905
// stands beyond the south end of the canopy, on the same pad as the bin.
export const shelterGroups = {
  "-8_5": [
    ["Thorndale bus shelters", [
      stop(3904, ...atBoardwalk(121.8, -732.9), east, short, undefined, [-4.14, 0.31]),
      stop(3903, ...atBoardwalk(150.03, -730.51), west, { bays: 4, half: 2.327 }, undefined, [5.66, -0.58]),
    ]],
    ["Medical Centre bench", [stop(1034, ...atBoardwalk(-8.64, -551.94), east)]],
  ],
  "-8_6": [
    ["330 The Boardwalk bus shelter", [
      stop(3901, ...atBoardwalk(-8.304, -191.64), east, wide, [0, -0.356]),
    ]],
  ],
  "-8_3": [
    ["Ira Needles at Erb", [
      stop(3906, ...atBoardwalk(37.019, -1248.199), east - 0.026, long),
      stop(3905, ...atBoardwalk(63.559, -1250.835), west - 0.026, long, [4.429, -0.301], [3.09, -0.153]),
    ]],
    ["Westside Marketplace east bench", [stop(3689, -3197.68, 1346.075, -1.47)]],
  ],
  "-8_2": [
    ["Brandenburg and Royal Beech shelters", [
      stop(4237, -3064.304, 978.808, 2.3395, { bays: 3, half: 1.53, wide: true }, null),
      stop(3690, -2996.452, 947.295, -2.3089, short),
    ]],
  ],
  "-7_3": [
    ["Erb at Erbsville Court", [
      stop(1983, -2748.5, 1492.55, Math.PI - 0.02, long, undefined, [7.62, 0.918]),
      stop(3687, -2662.97, 1469.293, -0.04, long, undefined, [9.073, -0.827]),
    ]],
  ],
  "-9_-5": [
    ["Laurelwood at Erbsville", [
      stop(1107, -3488.149, -1791.981, Math.PI + 0.206,
        { bays: 3, half: 1.553, dark: true }, null, [2.02, 0.23]),
    ]],
  ],
  "-7_6": [["Baker bench", [stop(3662, ...atBoardwalk(277.1, 23.88), boardwalkAngle + 0.289)]]],
  "-7_7": [["Countrystone bench", [stop(3663, ...atBoardwalk(275.85, 43.35), boardwalkAngle + 0.235 + Math.PI)]]],
  "-9_3": [["Westside Marketplace west bench", [stop(3685, -3225.062, 1261.821, 1.464)]]],
  "-8_1": [["Erbsville Court path bench", [stop(3691, -2896.554, 757.402, -1.809)]]],
};

export function boardwalkShelterSeatNear(x, z, y) {
  if (x < -3230 || x > -2650 || z < 752 || z > 2810 || Math.abs(y - 0.019) > 0.13) return;
  const groups = shelterGroups[Math.floor(x / 400) + "_" + Math.floor(z / 400)];
  if (!groups) return;
  for (const [, stops] of groups) {
    for (const stop of stops) {
      if (!stop.bench || Math.abs(x - stop.x) > 6 || Math.abs(z - stop.z) > 6) continue;
      const [u, d] = stop.bench.local(x, z);
      if (Math.abs(u) > 0.913 || d < 0.495 || d > 1.153) continue;
      const j = Math.round(u / 0.61);
      const [sx, sz] = stop.bench.point(j * 0.61, 0);
      return {
        id: "GRT/" + stop.id + "/" + (j + 1),
        x: sx, y: 0.474, z: sz, angle: stop.angle, approach: [x, z, y],
      };
    }
  }
}
