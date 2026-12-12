// Poses and mesh contacts are expressed in the glTF source frame. +X is
// the driver's side. Each vehicle applies its own world scale once.
export const maxSteer = 0.58;
const layouts = {};
for (const [name, y, z, floor] of [
  ["sedan", 0, 0, 0.3],
  ["suv", 0.15, 0.18, 0.36],
]) {
  layouts[name] = {
    offset: [0, y, z],
    cushion: [0.37, 0.425 + y, -0.44 + z],
    wheel: [0.37, 0.92 + y, -0.015 + z],
    axis: [0, 0.3420201433, -0.9396926208],
    grip: 0.175,
    pedal: [0.27, 0.387 + y, 0.356 + z],
    floor,
  };
}
export function seatLayout(layout) {
  return layouts[layout];
}
// Limit the visible wheel turn to the arc two planted hands can follow.
export function steeringRotation(steer) {
  return Math.max(-1, Math.min(1, steer / maxSteer)) * 1.0123;
}
