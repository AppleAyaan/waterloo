import { axes, onPlan } from "./plan.js";

// Street grid in metres. +u runs towards Regina and +v along King to William.
export const king = axes(1230, 1530, -Math.PI / 12);
export const parkadeDoor = {
  ...king.door("KPK", 17.46, -21.14, -Math.PI / 2, 2.26, 0.16),
  kind: "shop",
  head: 2.3,
  finish: 0x203f65,
};

// Back of curb on King and the return at Willis Way. The same boundary
// excludes the generated city trees where the surveyed tree pits take over.
// prettier-ignore
const square = [
  [5.8913,-77.5025],[5.8943,-65.3007],[6.3366,-62.3079],
  [7.8785,-58.7743],[8.381,-56.3427],[8.2556,-53.21],
  [7.5909,-50.038],[7.2516,-45.4113],[7.0338,-8.6119],
  [7.1799,-6.5442],[7.8306,-5.3653],[9.6874,-4.4176],
  [13.2037,-3.5189],[43.1,-3.47],[82.63,-3.47],
  [90.04,-3.62],[92.89,-4.34],[95.32,-5.46],
  [95.32,-77.49],[13.97,-77.49],
];
// prettier-ignore
const willis = [
  ...square.slice(12,18), [95.32,8.21],[92.83,7.02],
  [90.48,6.31],[82.52,6.11],[46.85,6.19],[13.3733,6.1997],
];
// prettier-ignore
const parkade = [
  [17.63,-49.42],[17.63,-24.53],[17.29,-24.53],[17.29,-17.75],
  [54.13,-17.75],[54.13,-5.26],[87.62,-5.26],[87.62,-49.42],
  [81.12,-49.42],[81.12,-53.28],[22.76,-53.28],[22.76,-49.42],
];
export const kingDecks = [0.16, 3.49, 6.5, 9.51, 12.52, 15.53];

function deck(u, v, y) {
  // Each ramp finishes at the next flat deck on the Regina side.
  const ramp = u > 35.1 && u < 67.1 && v > -39.42 && v < -32.8;
  const ratio = ramp ? (u - 35.1) / 32 : 0;
  let floor = -Infinity;
  const roofs = u >= 22.76 && (u <= 81.12 || v >= -11.93);
  const n = kingDecks.length - (roofs && !ramp ? 0 : 1);
  for (let i = 0; i < n; i++) {
    let h = kingDecks[i];
    if (ramp) h += (kingDecks[i + 1] - h) * ratio;
    if (Math.abs(h - y) < Math.abs(floor - y)) floor = h;
  }
  return floor;
}

export function kingGrade(x, z, y = 0) {
  if (x < 1234 || x > 1344 || z < 1455 || z > 1565) return;
  const [u, v] = king.local(x, z);
  if (onPlan(u, v, willis)) return 0.025;
  if (!onPlan(u, v, square)) return;
  if (onPlan(u, v, parkade)) return deck(u, v, y);
  // Nine treads on Regina, plus the long accessible route from the alley.
  if (u >= 87.08 && u <= 91.28 && Math.abs(v + 68.575) < 0.92)
    return 0.16 + (1.57 / 9) * Math.min(9, Math.ceil((91.28 - u) / 0.287));
  if (u >= 60.7 && u <= 81.8 && v >= -57.42 && v <= -56.263)
    return 0.16 + 1.57 * Math.min(1, (u - 60.7) / 18.92);
  return 0.16;
}

export function kingName(x, z, y) {
  if (x < 1234 || x > 1344 || z < 1455 || z > 1565) return;
  const [u, v] = king.local(x, z);
  if (onPlan(u, v, parkade)) {
    if (u > 35.1 && u < 67.1 && v > -39.42 && v < -32.8)
      return "Uptown Parkade · Ramp";
    const level = kingDecks.indexOf(deck(u, v, y)) + 1;
    return "Uptown Parkade · P" + level;
  }
  if (onPlan(u, v, willis)) return "Willis Way";
  if (!onPlan(u, v, square)) return;
  if (v < -54 && u > 51) return "Button Factory Arts";
  if (u > 87) return "Regina Street South";
  if (v > -6) return "Willis Way";
  return "King Street South";
}
