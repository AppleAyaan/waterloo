import { unionContacts } from "./allen-wire.js";
import { hospital, hospitalHeight } from "./hospital-platform.js";
import { hospitalRails } from "./ion-hospital-route.js";
import { wireBuilder } from "./king-wire.js";

const { point, angle } = hospital;

// Mast stations and twin lamp heights from the 2018 CanElevation returns.
// The close pairs north of Mount Hope anchor adjacent tension lengths.
const supports = [
  [-206.77, 2.19],
  [-163.67, 2.1],
  [-159.73, 2.05],
  [-110.15, 2.03],
  [-105.7, 2.04],
  [-82.58, 1.59],
  [-48.65, 0.56, 11.7],
  [-44.72, 0.47],
  [-14.56, 0.04],
  [13.38, 0],
  [76.54, 0],
  [85.66, 0, 11.38],
  [113.21, -0.05, 11.36],
  [132.25, 0.06],
  [148.16, 0.21, 11.54],
  [178.56, 0.56, 11.68],
  [187.84, 0.58],
  [202.38, 0.62, 11.64],
  [228.45, 0.76, 11.81],
  [275.64, 0.72, 10.3],
  [319.4, 0.72, 10.26],
  [368.42, 0.72, 10.3],
  [392.36, 0.72, 11.74],
];

// Each row locates a King signal and the cross-street signal on that
// corner, followed by their arm lengths. Only Pine has a fourth approach.
const mountHope = [
  [-10.38, -71.25, 0, 0, 3.08, 0],
  [12.76, -74.48, 12.91, -69.96, 2.88, 5.63],
  [-10.4, -56.24, 0, 0, 3.36, 0],
  [12.88, -54.91, 12.77, -58.44, 6.06, 5.15],
];
const pine = [
  [-11.46, 85.43, -12.21, 89.16, 3.65, 6.8],
  [11.47, 85.33, 12.26, 89.84, 5.08, 6.25],
  [-11.37, 109.12, -12.12, 103.91, 3.84, 7.32],
  [13.46, 112.08, 16.81, 102.34, 6.34, 5.36],
];
const entrance = [
  [-10.65, 148.07, 0, 0, 3.93, 0],
  [12.94, 147.56, 12.97, 152.78, 3.15, 4.84],
  [-10.58, 171.69, 0, 0, 3.79, 0],
  [13.08, 175.43, 13.24, 163.68, 6.23, 6.06],
];
const garage = [
  [-11.39, 233.65, 0, 0, 3.39, 0],
  [13.13, 233.88, 13.14, 237.31, 3.41, 7.81],
  [-11.52, 255.17, 0, 0, 6.82, 0],
  [13.02, 255.65, 13.1, 251.28, 6.65, 5.22],
];

export function hospitalWire(group, edges, map) {
  const kit = wireBuilder(group, edges, map);
  const last = unionContacts();
  let index = 1, diverging;
  for (const [s, r, height] of supports) {
    while (index < hospitalRails.length - 1 && hospitalRails[index][0] < s) index++;
    const a = hospitalRails[index - 1], b = hospitalRails[index];
    const t = (s - a[0]) / (b[0] - a[0]);
    const rail = (i) => a[i] + (b[i] - a[i]) * t - r;
    const p = point(s, r), base = hospitalHeight(...p);
    kit.carry(last, p, angle, rail(1), rail(2), height, base, base ? 0.105 : 0.15);
    if (s === 275.64) diverging = last[1];
    if (s === 319.4) kit.conductor(diverging, last[0]);
  }
  const post = point(258.09, 0.72);
  kit.mast(post, 7.1, 0.12, 0.024);
  function junction(name, s, corners, north, south) {
    const arms = corners.map(([u, a, v, b, w, e]) => [u, a - s, v, b - s, w, e]);
    kit.junction(name, point(s), angle, arms, north, south);
  }
  junction("kingMountHope", -64.32, mountHope, point(-82.58, 1.59), point(-48.65, 0.56));
  junction("kingPine", 96.06, pine, point(85.66), point(113.21, -0.05));
  junction("kingHospital", 157.61, entrance, point(148.16, 0.21), point(178.56, 0.56));
  junction("kingGarage", 245.22, garage, point(228.45, 0.76), post);
  kit.finish("King West overhead and signals");
}
