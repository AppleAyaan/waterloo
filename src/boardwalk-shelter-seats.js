import { axes } from "./plan.js";
import { atBoardwalk, boardwalkAngle } from "./boardwalk-plan.js";

function stop(id, u, v, depth, side = 1) {
  const frame = axes(...atBoardwalk(u, v), boardwalkAngle + side * Math.PI / 2);
  return { id, depth, ...frame };
}

export const thorndale = [
  stop(3904, 121.8, -732.9, -0.292),
  stop(3903, 150.03, -730.51, -0.292, -1),
];
export const medical = stop(1034, -8.64, -551.94, 0);
export const boardwalk330 = stop(3901, -8.304, -191.64, -0.356);

export function boardwalkShelterSeatNear(x, z, y) {
  if (x < -3106 || x > -2977 || z < 2065 || z > 2636 || Math.abs(y - 0.019) > 0.13) return;
  const bench = z < 2200 ? thorndale[x < -2996 ? 0 : 1] : z < 2400 ? medical : boardwalk330;
  const [u, d] = bench.local(x, z);
  if (Math.abs(u) > 0.913 || d < bench.depth + 0.495 || d > bench.depth + 1.153) return;
  const j = Math.round(u / 0.61);
  const [sx, sz] = bench.point(j * 0.61, bench.depth);
  return {
    id: "GRT/" + bench.id + "/" + (j + 1),
    x: sx, y: 0.474, z: sz, angle: bench.angle, approach: [x, z, y],
  };
}
