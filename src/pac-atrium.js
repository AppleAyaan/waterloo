import { courtPoint } from "./pac.js";

// The PAC/SLC expansion uses a different grid from the glazed Ring Road
// frontage. All desk positions refer to the service edge, never its centre.
export const juice = { u: 46.976, v: -36.333, width: 5.72 };
export const balconyVoid = [
  [43.293, -41.365],
  [45.107, -42.689],
  [54.01, -42.689],
  [56.642, -40.378],
  [56.642, -22.837],
  [43.293, -22.837],
];
export const balconyCut = balconyVoid.map((q) => courtPoint(...q));
