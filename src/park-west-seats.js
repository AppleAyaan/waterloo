const tables = [
  [248.2285, 847.3923, 0.053, 2.2045],
  [251.3242, 847.2281, 0.053, 2.2045],
  [254.2732, 847.1317, 0.053, 2.2045],
  [257.1076, 846.9513, 0.053, 2.2045],
  [248.5066, 852.6349, 0.053, 2.2045],
  [251.4425, 852.4792, 0.053, 2.2045],
  [254.5492, 852.3344, 0.053, 2.2045],
  [257.4278, 852.2318, 0.053, 2.2045],
  [290.9007, 832.68, 0.46, 2.2585],
  [293.6848, 831.294, 0.46, 2.2585],
  [296.0352, 830.1138, 0.46, 2.2585],
  [293.8687, 835.1791, 0.46, 2.2585],
  [296.8669, 833.5721, 0.46, 2.2585],
  [300.6557, 827.4519, 0.46, 2.2585],
  [304.8312, 825.4099, 0.46, 2.2585],
  [310.1521, 825.1999, 2.0308, 2.2585],
  [311.8018, 828.0274, 2.0308, 2.2585],
  [313.3553, 831.0142, 2.0308, 2.2585],
  [288.8945, 836.839, 0.46, 2.2395],
  [291.4117, 842.5524, 0.46, 2.2395],
  [293.4603, 846.4958, 0.46, 2.2395],
  [291.12, 786.4, 1.149, -0.8483],
  [288.37, 792.64, 0.401, -0.6464],
  [293.37, 799.47, -0.387, -0.218],
  [290.91, 803.98, 0.298, 0.106],
  [277.11, 785.11, 0.131, -1.218],
  [343.45, 789.08, -0.12, -2.9137],
  [345.77, 789.03, -0.13, -3.0094],
  [235.52, 795.18, 0.101, -1.1332],
  [164.9436, 877.3519, -1.3968, 0.835],
  [162.4507, 879.4414, -3.4912, 0.878],
  [161.8876, 876.2377, -5.5856, 0.9169],
  [196.84, 847.12, 1.244, 0.9025],
  [207.98, 830.96, -0.736, 1.0351],
  [186.7, 748.09, -0.33, -2.6196],
  [206.76, 793.06, 0.55, -0.8434],
].map(([x, z, angle, top], id) => ({
  id,
  x,
  z,
  angle,
  top,
  cos: Math.cos(angle),
  sin: Math.sin(angle),
}));

const stands = [
  [109.56, 694.04, -0.05, -6.187, 4.6],
  [98.79, 772.13, 3.111, -5.9114, 3.98],
  [132.324, 724.9598, -1.571, -5.276, 4.86],
  [131.827, 732.5517, -1.486, -5.1838, 4.86],
  [131.0033, 739.7754, -1.422, -5.1154, 4.86],
].map(([x, z, angle, top, width], id) => ({
  id,
  x,
  z,
  angle,
  top,
  width,
  count: Math.floor(width / 0.7),
  cos: Math.cos(angle),
  sin: Math.sin(angle),
}));

export const picnicWalls = tables.map(({ x, z, top, cos, sin }) => {
  const dx = 0.751 * cos,
    dz = -0.751 * sin;
  return [
    top - 1.1625,
    top + 0.1605,
    0.799,
    0,
    [[x - dx, z - dz, x + dx, z + dz]],
  ];
});

export function westParkSeat(x, z, y) {
  if (x < 30 || x > 575 || z < 680 || z > 975) return;
  let best = 0.82,
    seat;
  for (const table of tables) {
    const dx = x - table.x,
      dz = z - table.z;
    if (
      Math.abs(dx) > 2 ||
      Math.abs(dz) > 2 ||
      Math.abs(table.top - y - 0.47) > 0.215
    )
      continue;
    const { cos, sin, angle, top, id } = table;
    const u = dx * cos - dz * sin,
      v = dx * sin + dz * cos;
    if (Math.abs(u) > 1.053 || Math.abs(v) < 0.966) continue;
    const along = u < 0 ? -0.473 : 0.473,
      side = v < 0 ? -0.712 : 0.712;
    const d = (u - along) ** 2 + (v - side) ** 2;
    if (d >= best) continue;
    best = d;
    seat = {
      id: "WP/" + id + "/" + ((u < 0 ? 0 : 2) + (v < 0 ? 0 : 1)),
      x: table.x + along * cos + side * sin,
      z: table.z - along * sin + side * cos,
      y: top,
      angle: angle + (v > 0 ? Math.PI : 0),
      approach: [x, z, y],
    };
  }
  if (seat) return seat;
  for (const {
    x: cx,
    z: cz,
    angle,
    top,
    width,
    count,
    cos,
    sin,
    id,
  } of stands) {
    const dx = x - cx,
      dz = z - cz;
    if (
      Math.abs(dx) > 3.25 ||
      Math.abs(dz) > 3.25 ||
      Math.abs(top - y - 0.443) > 0.25
    )
      continue;
    const u = dx * cos - dz * sin,
      v = dx * sin + dz * cos;
    if (Math.abs(u) > width * 0.5 || v < 0.27 || v > 1.09) continue;
    const index = Math.min(count - 1, Math.floor((u / width + 0.5) * count));
    const along = width * ((index + 0.5) / count - 0.5);
    return {
      id: "WP/stand/" + id + "/" + index,
      x: cx + along * cos,
      z: cz - along * sin,
      y: top,
      angle,
      approach: [x, z, y],
    };
  }
}
