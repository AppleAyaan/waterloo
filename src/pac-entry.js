import { courtPoint, pacFrame } from "./pac.js";
import { onPlan } from "./plan.js";
import { arenaHeight } from "./pac-court-floor.js";
import { flight } from "./levels.js";

// PAC East shares a threshold with the expansion. The SLC slab is 6
// risers below the service desk. Keep its gallery and lower level intact.
export const playing = 1.012;
export const eastOpening = pacFrame.door(
  "PAC",
  37.865,
  -26.435,
  Math.PI / 2,
  12.258,
  0.052,
  true,
);
export const stair = flight(
  [44.72, 0.052, -23.68],
  [42.64, playing, -23.68],
  6.58,
  6,
);
export const ramp = flight(
  [47.73, 0.052, -27.875],
  [36.18, playing, -27.875],
  1.81,
  1,
);
export const entryBounds = [-32.48, -28.78, -26.97, -20.39];
export const cabinets = [-31.6, -29.99, -28.65, -27.31, -25.97, -24.63];
export const laneU = 32.62;
export const lanes = cabinets.slice(0, -1).map((v, i) => {
  const [x, z] = courtPoint(laneU + 0.723, v + 0.03);
  const reader = {
    pac: true,
    machine: true,
    flat: true,
    x,
    z,
    y: playing + 1.04,
    nx: Math.cos(pacFrame.angle),
    nz: -Math.sin(pacFrame.angle),
    offset: 0.506,
  };
  return {
    v,
    middle: (v + cabinets[i + 1]) / 2,
    span: cabinets[i + 1] - v,
    reader,
  };
});

export function pacLevel(x, z, y) {
  if (x < -152 || x > -24 || z < -275 || z > -138 || y < -1) return;
  const floor = arenaHeight(x, z, y);
  if (floor !== undefined) return floor;
  if (y > 3.1) return;
  const [u, v] = pacFrame.local(x, z);
  if (u < 29.025) {
    if (u >= 20 && onPlan(u, v, eastWing)) return playing;
    return;
  }
  if (v < entryBounds[0] || v > entryBounds[3] || u > 47.73) return;
  if (v >= entryBounds[1] && v <= entryBounds[2])
    return ramp.surface(47.73 - u);
  return stair.surface(44.72 - u);
}

export function pacLocation(x, z, y) {
  if (pacLevel(x, z, y) === undefined) return "";
  if (arenaHeight(x, z, y) !== undefined) {
    if (y > 6.813) return "PAC · Gallery";
    if (y > playing + 0.153) return "PAC · Bleachers";
    return pacFrame.local(x, z)[1] > 20.97
      ? "PAC · Small Gym"
      : "PAC · Carl Totzke Court";
  }
  const [u, v] = pacFrame.local(x, z);
  if (u > 44.72 && (v < entryBounds[1] || v > entryBounds[2])) return "";
  return u > laneU ? "PAC East · Athletics & Recreation" : "PAC · East foyer";
}

// The card for each lane is on the right when arriving. Restrict the
// prompt to that side of the cabinet even if the next reader is closer.
export function gateReader(p) {
  if (Math.abs(p.y - playing) > 0.41 || p.air || p.down) return;
  const [u, v] = pacFrame.local(p.x, p.z);
  if (p.seated || p.board || p.car || p.action || p.tap || p.speed > 3.3)
    return;
  if (u < laneU + 0.25 || u > laneU + 2.02) return;
  for (const lane of lanes) {
    if (v >= lane.v && v < lane.v + lane.span) return lane.reader;
  }
}

// The SLC service entrance ends at the old PAC East corner. The court
// edge closes the diagonal between the same survey stations as the GLB.
export const eastWing = [
  [20, -21.44],
  [20, -31.56],
  [29.025, -31.56],
  [29.025, -18.29],
  [26.645, -17.64],
  [23.96, -17.64],
];
export const firePairs = [-28.839, -26.136];

export function pacCeiling(x, z, y) {
  if (y > 2.9 || x < -107 || x > -24 || z < -246 || z > -174) return;
  const [u, v] = pacFrame.local(x, z);
  if (u >= 19.65 && u < 44.17 && v >= -32.48 && v < -17.601)
    return u < 29.025 ? 3.688 : 3.365;
}
