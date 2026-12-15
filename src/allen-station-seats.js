import { allen } from "./ion-allen-route.js";

const { dx: sin, dz: cos } = allen;
export const deck = allen.deck;

// Fittings are surveyed south from King and Allen. The boarding frame
// starts on the north ramp and its midpoint is 77 m from the intersection.
const origin = 77 - allen.length / 2;
export const at = (s, r = 0) => allen.point(s - origin, r);
export const validators = [
  [46.93, -0.12, -1],
  [106.79, 0, 1],
];
export const machines = [
  [68.45, -1],
  [70.842, 1],
];
export const benches = [
  [54, 0.35, 1],
  [61.46, -0.15, -1],
  [93.45, 0.03, 1],
];

export const allenReaders = [
  ...validators.map(([s, r, dir]) => {
    const [x, z] = at(s + dir * 0.007, r);
    return { x, z, y: deck + 1.078, nx: dir * sin, nz: dir * cos, machine: false };
  }),
  ...machines.map(([s, dir]) => {
    const [x, z] = at(s, dir * 0.345);
    return { x, z, y: deck + 1.236, nx: dir * cos, nz: -dir * sin, machine: true };
  }),
];

export function allenSeatNear(x, z, y) {
  if (x < 1288 || x > 1310 || z < 2012 || z > 2054 || Math.abs(y - deck) > 0.2) return;
  const [v, r] = allen.location(x, z);
  for (const [i, [s, offset, side]] of benches.entries()) {
    const along = v + origin - s,
      depth = side * (r - offset);
    if (Math.abs(along) > 0.93 || depth < 0.24 || depth > 1.06) continue;
    const seat = along < 0 ? -1 : 1;
    const [sx, sz] = at(s + seat * 0.461, offset);
    return {
      id: "Allen/" + i + "/" + seat,
      x: sx,
      y: deck + 0.462,
      z: sz,
      angle: allen.angle + (side * Math.PI) / 2,
      approach: [x, z, y],
    };
  }
}
