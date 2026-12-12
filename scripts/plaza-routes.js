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
