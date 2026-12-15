import { axes } from "./plan.js";

const slope = 0.56 / 60.96;
const frame = axes(1300.581434, 2036.179476, Math.atan2(113.4, 241.5) - Math.atan(slope));
const sin = Math.sin(frame.angle),
  cos = Math.cos(frame.angle);
export const deck = 0.362;

// Chainage runs south from King and Allen. The island, including its
// fixtures, shifts 56 cm to the west across the level boarding area.
export const at = (s, r = 0) => frame.point(r, s - 77);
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
  const [r, v] = frame.local(x, z);
  for (const [i, [s, offset, side]] of benches.entries()) {
    const along = v + 77 - s,
      depth = side * (r - offset);
    if (Math.abs(along) > 0.93 || depth < 0.24 || depth > 1.06) continue;
    const seat = along < 0 ? -1 : 1;
    const [sx, sz] = at(s + seat * 0.461, offset);
    return {
      id: "Allen/" + i + "/" + seat,
      x: sx,
      y: deck + 0.462,
      z: sz,
      angle: frame.angle + (side * Math.PI) / 2,
      approach: [x, z, y],
    };
  }
}
