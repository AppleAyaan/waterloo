import { north, shopDoors, registers } from "../src/plaza-floor.js";
const row = (...pts) =>
  pts.map((local) => {
    const p = north.point(...local);
    return [...p, eastGrade(...p)];
  });
export const shopRoutes = shopDoors.slice(0, 5).map(({ building, u, v }) => {
  const [x, z, dir] = registers[building];
  return [
    "Plaza " + building,
    row(
      [u, 11.212],
      [u, 1.552],
      [u, v],
      [u, -3.217],
      [x + Math.sin(dir) * 1.32, z + Math.cos(dir) * 1.32],
    ),
  ];
});
shopRoutes.push([
  "Plaza patio from the Williams entrance",
  row(
    [33.615, 1.576],
    [33.615, -4.616],
    [33.615, -7.219],
    [34.246, -9.716],
    [35.926, -9.991],
    [37.195, -10.324],
    [42.655, -10.339],
    [45.73, -10.339],
    [45.73, -14.615],
  ),
]);
shopRoutes.push([
  "Plaza Lazeez dining room",
  row(
    [21.457, 0.873],
    [21.457, -2.076],
    [23.567, -2.076],
    [27.117, -2.076],
    [27.117, -11.463],
  ),
]);
shopRoutes.push([
  "Plaza south walk from the E6 alley",
  [
    [480.116, 56.346, eastGrade(480.116, 56.346)],
    [477.02, 60.689],
    [472.462, 61.001],
    ...row(
      [49.554, 1.404],
      [45.192, 1.381],
      [31.835, 1.462],
      [25.587, 1.357],
      [21.457, 1.341],
      [21.457, -5.646],
    ),
  ],
]);

import { pho, phoDoors, phoSurface, phoRegisters } from "../src/pho-floor.js";
import { eastGrade } from "../src/east-grade.js";
import { arrival, byId } from "../src/places.js";
const diagonal = (...pts) =>
  pts.map((p) => {
    const [x, z] = pho.point(...p);
    return [x, z, phoSurface(x, z) ?? eastGrade(x, z)];
  });
export const patioRoutes = phoDoors.map(({ building, u, v }) => {
  const { x, z } = arrival(byId[building]),
    start = pho.local(x, z);
  const [desk, y] = phoRegisters[building];
  const approach = (s) => [u + ((s - v) * (start[0] - u)) / (start[1] - v), s];
  return [
    "Plaza " + building + " from lot",
    diagonal(start, approach(7.19), approach(4.14), [u, v], approach(-2.34), [
      desk,
      y + 1.36,
    ]),
  ];
});
patioRoutes.push(
  [
    "Plaza across the patio",
    diagonal(
      [10.23, 3.426],
      [12.346, 3.61],
      [14.133, 3.62],
      [15.834, 2.292],
      [17.04, 0.427],
    ),
  ],
  [
    "Plaza pavilion dining room",
    diagonal(
      [12.47, 1.027],
      [12.463, -1.834],
      [11.62, -3.397],
      [8.46, -3.342],
      [1.045, -3.344],
      [-1.159, -4.066],
      [-1.155, -7.769],
      [-0.413, -8.925],
      [8.106, -8.943],
    ),
  ],
);
shopRoutes.push(...patioRoutes);

import {
  strip,
  westDoors,
  westRegisters,
  westSurface,
  cash,
} from "../src/west-plaza-floor.js";
const stripRoute = (...points) =>
  points.map((p) => {
    const pt = strip.point(...p);
    return [...pt, westSurface(...pt) ?? eastGrade(...pt)];
  });
for (const { u, building } of westDoors) {
  const [a, v, dir] = westRegisters[building];
  const target = [a + 1.32 * Math.sin(dir), v + 1.32 * Math.cos(dir)];
  shopRoutes.push([
    "Plaza west " + building + " from parking aisle",
    stripRoute(
      [u, 11.763],
      [u, 3.749],
      [u, 2.426],
      [u, 0],
      [u, -1.477],
      target,
    ),
  ]);
}
shopRoutes.push(
  [
    "Plaza west full public walk",
    stripRoute(
      [3.474, 2.424],
      [12.993, 2.425],
      [47.11, 2.413],
      [49.891, 2.484],
      [57.173, 2.496],
      [87.421, 2.435],
      [87.421, -2.611],
    ),
  ],
  [
    "Plaza west covered bank shortcut",
    stripRoute([-2.991, 1.272], [1.647, 2.36], [4.36, 2.362], [4.351, -3.472]),
  ],
  [
    "Plaza west ATM",
    stripRoute(cash.point(-2.279, 0.885), cash.point(-2.279, -1.39)),
  ],
  [
    "Plaza west along Farah shelving",
    stripRoute(
      [31.728, 0.881],
      [31.728, -4.461],
      [31.727, -6.44],
      [32.323, -6.87],
      [32.323, -12.651],
      [28.06, -12.65],
      [27.92, -3.124],
    ),
  ],
  [
    "Plaza west behind the teashop",
    stripRoute(
      [87.421, -0.941],
      [87.432, -8.812],
      [89.662, -9.347],
      [88.014, -8.261],
      [87.859, -2.681],
    ),
  ],
);
