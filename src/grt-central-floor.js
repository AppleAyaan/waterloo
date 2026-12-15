import { axes, onPlan } from "./plan.js";

// Along Victoria towards King, measured from the Route 6 layover.
export const central = axes(2398.44, 3482.93, 0.74777405);
export const seat = [-0.24, 10.76];
export const deck = 0.11;
export const drop = 0.034;
export const kerb = (u) =>
  u < -1.27 ? 1.58593 - 0.010031 * u : 1.58642 - 0.009642 * u;

// Station, building-side edge, elevation. The shelter sits in the recess at 1 Victoria.
export const sidewalk = [
  [-32.62, 11.97, drop], [-30.68, 11.32, deck], [-25.3, 9.46, deck],
  [-25.21, 8.67, deck], [-14.9, 9.2, deck], [-14.8, 12.2, deck],
  [-11.29, 12.36, deck], [-11.16, 9.36, deck], [-3.84, 9.78, deck], [-3.73, 14.29, deck],
  [-1.27, 13.94, deck], [2.12, 13.32, deck], [5.54, 13.76, deck],
  [9.41, 17.8, deck], [11.1, 18.4, drop], [14.61, 18.4, drop],
];
export const corner = [
  [14.61, kerb(14.61)], [16.16, kerb(16.16)], [17.67, 1.63],
  [18.99, 2.27], [20.07, 3.46], [20.6, 4.87], [20.84, 6.72],
  [20.66, 13.31], [20.54, 18.4], [14.61, 18.4],
];

export function centralLevel(x, z) {
  if (x < 2375 || x > 2427 || z < 3470 || z > 3515) return;
  const [u, d] = central.local(x, z);
  if (u >= corner[0][0]) return onPlan(u, d, corner) ? drop : undefined;
  if (u < sidewalk[0][0] || d < kerb(u)) return;
  for (let i = 1; i < sidewalk.length; i++) {
    const [b, right, top] = sidewalk[i];
    if (u > b) continue;
    const [a, left, y] = sidewalk[i - 1];
    const t = (u - a) / (b - a);
    if (d <= left + t * (right - left)) return y + t * (top - y);
    return;
  }
}

export function centralSeatNear(x, z, y) {
  if (x < 2403 || x > 2408 || z < 3488 || z > 3493 || Math.abs(y - deck) > 0.1) return;
  const [u, d] = central.local(x, z);
  if (Math.abs(u - seat[0]) > 0.91 || d > seat[1] || d < seat[1] - 1.15) return;
  const side = u < seat[0] ? -1 : 1;
  const [sx, sz] = central.point(seat[0] + side * 0.43, seat[1]);
  return {
    id: "Central/" + side,
    x: sx, z: sz, y: deck + 0.455,
    angle: central.angle + Math.PI, approach: [x, z, y],
  };
}
