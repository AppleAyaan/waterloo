import { north, shopDoors, registers } from "../src/plaza-floor.js";
import { plazaDatum } from "../src/plaza-grade.js";
const row = (...pts) =>
  pts.map((local) => [...north.point(...local), plazaDatum]);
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
    [480.116, 56.346, plazaDatum],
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
