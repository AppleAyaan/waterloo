// MC 02, aligned to the door centres in the exterior mesh. +Z points to the
// Rock Garden. A continuous walking surface follows the stair nosings.
export const mcDoors = [
  { name: "2085", x: 63.45, z: -58.54, angle: 0, width: 3.83, y: 0 },
  {
    name: "2095",
    x: 35.59,
    z: -71.38,
    angle: -Math.PI / 2,
    width: 4.92,
    y: 2.52,
  },
  {
    name: "2075",
    x: 32.71,
    z: -144.24,
    angle: -Math.PI / 2,
    width: 3.58,
    y: 0,
  },
];
export const mcLanding = { x: 63.45, z: -76.52 };
export function inMath(x, z) {
  return (
    (x >= 35.59 && x <= 85.39 && z >= -141.91 && z <= -58.54) ||
    (x >= 32.71 && x <= 41.35 && z >= -146.5 && z < -141.91)
  );
}
export function mathHeight(x, z) {
  if (x >= 28.74 && x < 35.59 && z >= -74.45 && z <= -68.32)
    return Math.min(1, (x - 28.74) / 5.505) * 2.52;
  if (!inMath(x, z)) return 0;
  if (z < -141.91) return 2.52 * Math.min(1, Math.max(0, (x - 33.42) / 4.8));
  if (z > -74.15 && x > 60.8 && x < 66.1)
    return 2.52 * Math.min(1, Math.max(0, (-z - 62.83) / 7.45));
  return 2.52;
}
// Cut just the three door spans out of the original irregular perimeter.
// Keep the rest, including the columns, stair cheeks and service court.
export function mathPerimeter(walls, points) {
  for (let i = 1; i < points.length; i++) {
    const [x, z] = points[i - 1],
      [u, v] = points[i];
    const door = mcDoors.find((d) =>
      d.angle === 0
        ? Math.abs(z - d.z) < 0.05 && Math.abs(v - d.z) < 0.05
        : Math.abs(x - d.x) < 0.06 && Math.abs(u - d.x) < 0.06,
    );
    if (!door) {
      walls.add([x, z], [u, v]);
      continue;
    }
    const a = door.angle === 0 ? x : z,
      b = door.angle === 0 ? u : v,
      mid = door.angle === 0 ? door.x : door.z;
    const at = (t) => (door.angle === 0 ? [t, door.z] : [door.x, t]);
    const lo = Math.min(a, b),
      hi = Math.max(a, b);
    const radius = door.width / 2 - 0.09;
    if (lo < mid - radius) walls.add(at(lo), at(Math.min(hi, mid - radius)));
    if (hi > mid + radius) walls.add(at(Math.max(lo, mid + radius)), at(hi));
  }
}
