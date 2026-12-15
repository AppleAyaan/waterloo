import { axes, onPlan } from "./plan.js";

const site = axes(1154.93, 1309.89, 0.071);
const deck = 2.918;
const rise = deck - 0.16;

// The garage roof continues under all three wings to the Erb terrace.
// prettier-ignore
const outline = [
  [-34.58,-59.35],[33.01,-62.01],[33.01,-46.132],[47.241,-46.132],
  [47.241,-29.21],[49.098,-29.21],[49.098,-26],[47.241,-26],
  [47.241,2.385],[33.41,2.385],[33.41,4.79],[-10.848,4.79],
  [-10.848,-24.64],[-30.967,-25.649],[-31.14,-30.53],[-36.65,-30.35],
  [-37.18,-54.36],[-34.19,-54.48],
];

export function marslandLevel(x, z) {
  if (x < 1113 || x > 1205 || z < 1244 || z > 1321) return;
  const [u, v] = site.local(x, z);
  if (u >= 33.01 && u <= 42.21 && v >= -62.01 && v <= -46.132)
    return deck + (rise * (v + 46.132)) / 15.878;
  if (u >= 47.241 && u <= 49.098 && v >= -26 && v <= 1.355)
    return deck - (rise * (v + 26)) / 27.355;
  if (v >= 4.79 && v <= 9.53) {
    const run = (v - 4.79) / 4.74;
    if (Math.abs(u + 7.582 + 2.731 * run) < 1.134)
      return deck - rise * run;
  }
  if (onPlan(u, v, outline)) return deck;
}

export function marslandName(x, z) {
  if (x < 1110 || x > 1205 || z < 1244 || z > 1322) return;
  const [u, v] = site.local(x, z);
  if (u > -41 && u < -11.1 && v > -20 && v < 8.3)
    return "Waterloo Memorial Park";
  if (onPlan(u, v, outline)) return "Marsland Centre";
}
