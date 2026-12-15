import { axes } from "./plan.js";
import { boardwalkY } from "./park-grade.js";

const benches = [];
function bench(x, z, angle, base, back = true) {
  const { point, local } = axes(x, z, angle);
  benches.push({ point, local, angle, base, back });
}

for (const [x, z, slope, side] of [
  [865.85, 1087.02, 0.302, 1],
  [915.53, 1098.86, 0.349, -1],
  [978.16, 1154.65, 0.88, 1],
]) {
  const { point } = axes(x, z, -slope);
  bench(...point(-0.869 * side, -0.08), Math.PI - slope, boardwalkY, false);
  bench(...point(1.734 * side, -0.08), Math.PI - slope, boardwalkY);
}

export function lakeSeatNear(x, z, y) {
  if (x < 860 || x > 982 || z < 1084 || z > 1160) return;
  for (let i = 0; i < benches.length; i++) {
    const { local, point, angle, base, back } = benches[i];
    if (Math.abs(y - base) > 0.24) continue;
    const [u, v] = local(x, z);
    if (Math.abs(u) > 0.91 || Math.abs(v) > 1.12 || (back && v < 0)) continue;
    const side = u < 0 ? -1 : 1;
    const [sx, sz] = point(0.439 * side, v < 0 ? -0.042 : 0.042);
    return {
      id: "SilverLake/" + i + "/" + side,
      x: sx,
      y: base + 0.455,
      z: sz,
      angle: v < 0 ? angle + Math.PI : angle,
      approach: [x, z, y],
    };
  }
}
