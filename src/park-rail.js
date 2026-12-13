// The east running rail bends around the end of Silver Lake before
// meeting Caroline. These points continue the campus survey south from
// the last campus tile. West is offset by the same gauge-centre distance.
export const lakeApproach = [
  [701.9, 931.4],
  [708.51, 960.11],
  [712.68, 978.28],
  [717.61, 997.55],
  [723.08, 1014.02],
  [729.26, 1029.85],
  [736.06, 1045.06],
  [743.76, 1059.85],
  [751.24, 1072.79],
  [760.8, 1087.23],
  [770.67, 1101.12],
  [782.31, 1114.15],
  [796.74, 1129.42],
  [810.83, 1143.24],
  [836.76, 1167.18],
  [862.84, 1191.34],
  [892.64, 1218.99],
  [921.98, 1246.29],
  [953.68, 1275.43],
  [980.86, 1300.74],
];

// The island and both of its crossings stay on the original datum.
// A shallow vertical curve meets the level decks over Laurel Creek.
export function lakeRailY(z) {
  if (z < 642) return;
  const t = Math.min(1, (z - 642) / 334, Math.max(0, (1300.74 - z) / 212));
  const ramp = Math.min(t, 1 - t, 0.17);
  const d =
    ((ramp * ramp) / 0.34 + Math.max(0, Math.min(t - 0.17, 0.66))) / 0.83;
  return -7.79 * (t > 0.83 ? 1 - (ramp * ramp) / 0.2822 : d);
}

// Clear openings on both sides of the two crossings at the lake inlet.
export const lakeCrossings = [
  [709.33, 979.01, 0.262, 4.11, 16.75],
  [743.23, 1065.45, 0.506, 4.41, 16.75],
];
export function parkTable(x, z) {
  for (const [a, b, t, w, l] of lakeCrossings) {
    const dx = x - a,
      dz = z - b,
      c = Math.cos(t),
      s = Math.sin(t);
    const reach = Math.min(
      l / 2 - Math.abs(dx * c - dz * s),
      w / 2 - Math.abs(dx * s + dz * c),
    );
    if (reach > 0) return lakeRailY(b) + 0.132 * Math.min(1, reach / 0.444);
  }
}
