// +Z in the local campus grid is toward the library stacks. The east and
// west entrances don't directly oppose one another. Keep their own centres.
const { PI } = Math;
export const dcDoors = [
  { x: 237.416, z: -108.95, angle: PI / 2, width: 3.26 },
  { x: 195.065, z: -108.64, angle: -PI / 2, width: 3.26 },
  { x: 198.68, z: -156.524, angle: PI, width: 2.8 },
  { x: 234.18, z: -156.524, angle: PI, width: 2.8 },
  ...[157.36, 167.46, 192.98].map((x) => ({
    x,
    z: -143.74,
    angle: 0,
    width: 2.51,
  })),
  ...[220.44, 225.92].map((x) => ({
    x,
    z: -106.05,
    angle: PI,
    width: 2.22,
    library: true,
  })),
].map((d) => ({ building: "DC", y: 0.046, ...d }));
export function inDavis(x, z) {
  if (z < -156.53 || z > -35.78) return false;
  if (z >= -101.973) return x > 183.1 && x < 249.867;
  if (z < -143.74 && x >= 144.92 && x < 195.075) return true;
  return x >= 195.075 && x <= 237.404;
}
export function davisLocation(x, z) {
  if (!inDavis(x, z)) return "";
  if (x < 195.075 && z < -143.74) return "Davis Centre · Food court";
  if ((z >= -106.045 && x >= 202.3 && x <= 230.7) || z >= -101.97)
    return "Davis Centre Library";
  if (z < -115.6)
    return x < 216.3 ? "Davis Centre · DC 1351" : "Davis Centre · DC 1350";
  return "Davis Centre · Main hall";
}
