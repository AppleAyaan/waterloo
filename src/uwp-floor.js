import { axes, onPlan } from "./plan.js";
import { entries } from "./uwp-towers-walls.js";

export const towerFrame = axes(591, 346, 0.20965);

export const towerDoors = entries.map(
  ([name, x, y, z, angle, width, head, internal]) => ({
    name,
    x,
    y,
    z,
    angle,
    width,
    head,
    internal,
    building: "UWPTowers",
    finish: 0x514d4a,
    kind: "shop",
  }),
);

// A stepped lobby footprint. Beck reverses Eby's floor towards the
// parking court and the gallery reaches its west return near the stair.
// prettier-ignore
const lobby = [
  [-10,-13],[10,-13],[10,-6.85],[13.92,-6.85],[13.92,6.85],
  [11.89,6.85],[11.89,11.53],[10,11.53],[10,13],[-10,13],
  [-10,6.85],[-13.92,6.85],[-13.92,-6.85],[-10,-6.85],
];
// prettier-ignore
const gallery = [
  [13.826,-1.137],[25.42,-1.137],[25.42,-3.39],[39.83,-3.39],
  [39.83,2.46],[47.17,2.46],[47.17,8.06],[53.88,8.06],
  [53.88,16.486],[52.34,16.486],[52.34,21.166],[22.58,21.166],
  [22.58,15.46],[13.826,15.46],
];
function towerRoom(x, z) {
  if (x < 573 || x > 677 || z < 329 || z > 376) return;
  const [u, v] = towerFrame.local(x, z);
  if (onPlan(u + 0.094, v - 0.423, lobby)) return "Eby Hall";
  if (onPlan(64.23 - u, 28.016 - v, lobby)) return "Beck Hall";
  if (onPlan(u, v, gallery)) return "Grand Commons";
}
export function towerLevel(x, z) {
  if (towerRoom(x, z)) return 0.055;
}
export function towerLocation(x, z, y) {
  if (y > 2.98) return;
  const room = towerRoom(x, z);
  if (room) return "UW Place · " + room;
}
