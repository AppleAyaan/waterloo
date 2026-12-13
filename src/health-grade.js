import { columbia, exitSouth, passage } from "./health-levels.js";

// Sections across the walk under Hallman South. The inside pair are the
// pavement edges. The retaining walls sit just inside those lines until
// the brickwork ends at the glazed bridge. The final rows meet the flat
// path junction above the PAC service drive.
const under = [
  [-307.24, -26.22, -25.533, -18.955, -18.881, -18.772, 0],
  [-303.54, -26.22, -25.533, -18.955, -18.881, -18.772, -1.061],
  [-300.07, -26.22, -25.533, -18.955, -18.881, -18.772, exitSouth],
  [-299.73, -26.22, -25.533, -18.955, -18.881, -18.772, exitSouth],
  [-297.17, -26.22, -25.348, -21.07, -20.29, -19.63, exitSouth],
  [-294.65, -26.22, -25.23, -21.01, -20.29, -19.63, -1.118],
  [-288.83, -26.22, -25.126, -20.86, -20.29, -19.63, -1.673],
  [-281.04, -26.22, -24.913, -20.59, -20.09, -19.44, -2.274],
  [-275.07, -26.22, -24.784, -20.41, -19.82, -19.18, -2.764],
  [-272.17, -26.22, -24.731, -20.33, -15.17, -12.32, passage],
  [-269.49, -26.22, -24.68, -20.2, -15.25, -12.32, passage],
  [-267.23, -26.22, -24.32, -19.93, -15.21, -12.32, -2.302],
  [-264.48, -26.22, -23.672, -19.342, -15.329, -12.32, -1.228],
  [-261.19, -26.22, -23.09, -18.84, -15.361, -12.32, 0],
];
// The grass strip below rooms 1686 and 1682 slopes down toward the
// sidewalk. Leave the asphalt of Columbia Street at its current height.
const north = [
  [-370.01, -60.4, -31.99, -15.24, -10.42, -7.54, 0],
  [-365.55, -60.4, -31.97, -15.27, -10.42, -7.54, 0.623],
  [-362.69, -60.4, -31.99, -15.3, -10.46, -7.54, columbia],
  [-359.266, -60.4, -31.87, -15.312, -10.47, -7.54, columbia],
  [-358.02, -60.4, -31.83, -15.32, -10.49, -7.54, columbia],
  [-357.897, -60.4, -31.83, -15.32, -10.49, -7.54, 1.276],
  [-355.46, -60.4, -31.83, -15.32, -10.49, -7.54, 0.789],
  [-352.34, -60.4, -31.83, -15.32, -10.49, -7.54, 0.376],
  [-350.19, -60.4, -31.83, -15.32, -10.49, -7.54, 0],
  [-348.967, -60.4, -31.83, -15.32, -10.49, -7.54, 0],
  [-348.701, -60.4, -31.83, -15.32, -10.49, -7.54, 0],
];
const stations = (q) =>
  q === north
    ? q.map(([z, l, a, c, d, r, y]) => {
        // Hide the high edge under the north wall's footprint. The two
        // exposed banks continue down past the building's corners.
        // The walk along the east edge of EXP returns to the flush
        // 1816 threshold. Keep the steep crossfall under the stair wall.
        const lane =
          z <= -359
            ? y
            : z <= -358
              ? 1.236
              : z <= -357
                ? 1.231
                : z <= -355
                  ? 1.148
                  : z <= -352
                    ? 1.073
                    : z <= -348.9
                      ? 1.031
                      : 0;
        const tail =
          z <= -359
            ? y
            : z <= -358
              ? 0.71
              : z <= -357
                ? 0.63
                : z <= -355
                  ? 0.35
                  : 0;
        const below = z > -358 ? Math.max(0, y - 0.759) : y;
        return [
          [l, z, 0],
          [-57.97, z, 0.57 * y],
          [-57.71, z, 0.59 * below],
          [-54.59, z, 0.78 * below],
          [a, z, below],
          [-25.494, z, below],
          [-25.206, z, y],
          [-18.404, z, y],
          [-18.284, z, lane],
          [-16.122, z, lane],
          [c, z, tail],
          [-14.525, z, z <= -358.14 ? 0.62 * tail : 0],
          [d, z, z <= -358.14 ? 0.36 * tail : 0],
          [r, z, 0],
        ];
      })
    : q.map(([z, l, a, c, d, r, y]) => [
        [l, z, 0],
        [a, z, y],
        [c, z, y],
        [d, z, 0.46 * y],
        [r, z, 0],
      ]);
const upper = stations(north),
  lower = stations(under);

export const hallmanCut = [
  [-26.22, -307.24],
  [-18.772, -307.24],
  [-18.772, -299.73],
  [-19.63, -297.17],
  [-19.63, -288.83],
  [-19.44, -281.04],
  [-19.18, -275.07],
  [-12.32, -272.17],
  [-12.32, -261.19],
  [-26.22, -261.19],
];
export function healthPath(type, path, i) {
  if (type !== "footway") return false;
  const [[x], [u, v]] = [path[i - 1], path[i]];
  return (
    (x === -20.99 && u === -21.87 && v === -299.52) ||
    (x === -21.58 && v === -358.04) ||
    (x === -13.88 && u === -19.23)
  );
}

function onTriangle(p, q, r, x, z) {
  const a = q[0] - p[0],
    b = q[1] - p[1],
    c = r[0] - p[0],
    d = r[1] - p[1],
    det = a * d - b * c;
  const u = ((x - p[0]) * d - (z - p[1]) * c) / det,
    v = ((z - p[1]) * a - (x - p[0]) * b) / det;
  if (u >= -1e-6 && v >= -1e-6 && u + v <= 1.000001)
    return p[2] + u * (q[2] - p[2]) + v * (r[2] - p[2]);
}

export function healthGrade(x, z) {
  if (x < -60.4 || x > -7.54 || z < -370.01 || z > -261.19) return;
  const rows = z < -348.7 ? upper : lower;
  if (rows === lower && (x < -26.22 || x > -12.32 || z < -307.24)) return;
  for (let i = 1; i < rows.length; i++) {
    const n = rows[i - 1],
      s = rows[i];
    if (z < n[0][1] || z > s[0][1]) continue;
    for (let j = 1; j < n.length; j++) {
      const y =
        onTriangle(n[j - 1], s[j], n[j], x, z) ??
        onTriangle(n[j - 1], s[j - 1], s[j], x, z);
      if (y !== undefined) return y;
    }
    break;
  }
}
export function healthGrounds(b, t) {
  const up = (p, offset = 0) => [p[0], p[2] + offset, p[1]];
  for (const rows of [upper, lower]) {
    for (let i = 1; i < rows.length; i++) {
      const n = rows[i - 1],
        s = rows[i];
      for (let j = 1; j < n.length; j++) {
        const paved =
          rows === upper
            ? (j >= 5 && j <= 9 && i <= 4) || (j === 9 && i < upper.length - 1)
            : j === 2;
        const apron =
          (rows === upper && i === 4 && j >= 6) || (rows === lower && i <= 3);
        const ring = [n[j - 1], s[j - 1], s[j], n[j]];
        b.face(
          ring.map((p) => up(p, apron ? -0.024 : paved ? 0.004 : -0.014)),
          paved ? t.court : t.grass,
          ring,
        );
        if (!paved || apron) continue;
        const k =
          rows === upper
            ? j === 7
              ? 5
              : j === 6 || j === 8
                ? 1
                : j === 9
                  ? 2
                  : 5
            : 5;
        for (let m = 0; m < k; m++) {
          const p = up(n[j - 1], 0.006),
            q = up(n[j], 0.006);
          const u = (m + 0.5) / k;
          if (m === 0)
            b.line([p[0], p[2]], [q[0], q[2]], p[1], 0.019, 0.008, 0x8c8b83);
          if (rows === upper && i === 2) continue;
          const v = up(s[j - 1]),
            w = up(s[j]);
          b.tube(
            [p[0] + (q[0] - p[0]) * u, p[1], p[2]],
            [v[0] + (w[0] - v[0]) * u, v[1] + 0.006, v[2]],
            0.009,
            0x999891,
          );
        }
      }
    }
  }
  b.floor(
    [
      [-23.09, -261.2],
      [-18.84, -261.2],
      [-18.837, -260.73],
      [-23.087, -260.73],
    ],
    0.019,
    t.court,
  );
}
