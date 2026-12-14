import { eastGrade } from "./east-grade.js";
import { axes } from "./plan.js";

const store = "Petro-Canada";
const cafe = "Tim Hortons";
const shell = "Shell";
const garage = "Mr. Mechanic";

// Each pivot sits at half the depth of its jamb inside a cut in the
// outside skin. The apron and the walking surface start at that skin.
const north = Math.PI;
const east = north / 2;
export const columbiaEntries = [
  [store, 630.12, -418.1, north, 4.426, 1.916, 1.821, 2.42],
  [cafe, 622.7, -413.166, -east, 4.426, 1.198, 1.53, 3.16],
  [shell, 617.4, -468.022, east, 4.457, 1.292, 1.335, 1.843],
  [garage, 669.703, -423.65, north, 5.091, 1.23, 1.427, 1.655],
].map(([name, x, z, angle, y, width, r, length]) => {
  const frame = axes(x, z, angle);
  const door = {
    ...frame.door(name, 0, -0.116, 0, width, y),
    kind: "shop",
    head: 2.18,
    finish: 0x828789,
    single: width < 1.5,
  };
  return { door, apron: axes(x, z, angle + Math.PI), r, length };
});

export function columbiaInterior(x, z, level = false) {
  if (x < 611 || x > 671 || z < -476 || z > -408) return;
  if (
    x >= 622.7 &&
    x <= 642.2 &&
    z <= -408.55 &&
    (z >= -418.1 || (x >= 637.7 && z >= -421.45))
  )
    return level ? 4.426 : x > 635.915 ? cafe : store;
  if (x >= 611.956 && x <= 617.4 && z >= -475.28 && z <= -463.33)
    return level ? 4.457 : shell;
  if (x >= 662.847 && x <= 670.891 && z >= -423.65 && z <= -418.655)
    return level ? 5.091 : garage;
  if (!level) return;
  for (const { door, apron, r, length } of columbiaEntries) {
    const [u, v] = apron.local(x, z);
    if (Math.abs(u) > r || v > 0 || v < -length) continue;
    const toe = eastGrade(...apron.point(u, -length)) + 0.053;
    return door.y + ((door.y - toe) * v) / length;
  }
}
