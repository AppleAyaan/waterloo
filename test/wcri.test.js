import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { Box3, Raycaster, Vector3 } from "three";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { indexRoutes } from "../scripts/route-geometry.js";
import { walkBothWays } from "./walk.js";
import { campusPlan } from "../src/footprints.js";
import { groundY } from "../src/motion.js";
import { wcriGrade, wcriStations } from "../src/wcri-grade.js";
import { phillipGrade, phillipX } from "../src/phillip-grade.js";
import { gardenStairs, terrace } from "../src/wcri-podium.js";
import {
  entrances,
  wcriDoors,
  wcriLevel,
  wcriLots,
  wcriSite,
  wcriWalks,
  officeSteps,
} from "../src/wcri-floor.js";

const models = [
  "Kershaw",
  "Carver",
  "Clayfield",
  "A1",
  "A2",
  "A3",
  "A4",
  "Fenwick",
].map((name) => "WCRI-" + name);
const { world, textures } = await offlineWorld({ withBuildings: models });
const { walls, group } = world;
const map = new Map(
  group.children.filter((o) => models.includes(o.name)).map((o) => [o.name, o]),
);
const ray = indexRoutes(group);
const height = (x, z) => wcriLevel(x, z) ?? wcriGrade(x, z);
const route = (points) => walkBothWays(walls, points, height(...points[0]));
const close = (a, b, e = 0.001) =>
  assert.ok(Math.abs(a - b) < e, `${a} != ${b}`);
test("WCRI replaces the eight map extrusions and their old hardscape only", () => {
  const campus = campusPlan(
    JSON.parse(readFileSync(new URL("../public/campus.json", import.meta.url))),
  );
  const old = campus.buildings.filter(([, name, , , p]) => wcriSite(name, p));
  assert.equal(old.length, 8);
  assert.deepEqual(old.map(([, name]) => name).sort(), [
    "A1",
    "A2",
    "A3",
    "A4",
    "WCRI - Kershaw",
    "WCRI Fenwick",
    "WCRI-Carver",
    "WCRI-Clayfield",
  ]);
  assert.equal(campus.lots.filter(wcriLots).length, 5);
  assert.equal(
    campus.paths.filter(([t, p], i) => wcriWalks(t, p, i)).length,
    31,
  );
  assert.equal(
    wcriWalks("service", [
      [614, -98],
      [619, -98],
      [781, -98],
    ]),
    false,
  );
  assert.equal(wcriSite("A1", [[65, -155]]), false);
  assert.deepEqual(wcriDoors, []);
});
test("Each dorm keeps the shared casements alive when another GLB unloads", () => {
  assert.equal(map.size, 8);
  for (const [name, building] of map) {
    let panes = 0;
    building.traverse((o) => {
      if (o.userData.surface === "WCRI casements") {
        assert.equal(o.material, textures.wcriCasements);
        assert.ok(o.material.map?.image?.width);
        panes++;
      }
    });
    assert.ok(panes, name);
  }
});
test("The WCRI grade meets the back of Phillip walk through every station", () => {
  const first = wcriStations[0];
  for (const { z, points } of wcriStations) {
    assert.equal(points.length, first.points.length);
    close(points[0][0], phillipX(z));
    close(points[0][1], phillipGrade(z));
    for (let i = 0; i < points.length; i++) {
      const [x, y] = points[i];
      if (i) assert.ok(x > points[i - 1][0]);
      close(wcriGrade(x, z), y);
    }
    close(wcriGrade(832, z), 0);
  }
  for (const [x, z] of [
    [593, -195],
    [664, -269],
    [842, -159],
    [712, -4],
  ])
    assert.equal(wcriGrade(x, z), undefined);
});
test("Kershaw, Carver and Clayfield follow their actual stepped ridges", () => {
  for (const [building, x, z, y] of [
    ["Kershaw", 637.043, -111.088, 18.181],
    ["Kershaw", 664.73, -108.939, 19.173],
    ["Kershaw", 693.717, -108.846, 20.201],
    ["Carver", 633.372, -76.823, 18.196],
    ["Carver", 669.094, -78.997, 19.186],
    ["Carver", 695.951, -78.945, 20.193],
    ["Clayfield", 737.962, -121.399, 23.019],
    ["Clayfield", 738.822, -82.783, 24.025],
    ["Clayfield", 737.668, -64.354, 23.036],
  ]) {
    const query = new Raycaster(
      new Vector3(x, y + 0.42, z),
      new Vector3(0, -1, 0),
      0,
      0.72,
    );
    query.layers.enableAll();
    const hit = query.intersectObject(map.get("WCRI-" + building), true)[0];
    assert.ok(hit, building);
    close(hit.point.y, y, 0.078);
  }
});
test("The two bicycle shelter ridges turn with the parking islands", () => {
  for (const [x, z, h, yaw] of [
    [709.681, -119.34, 11.233, -0.081],
    [710.018, -68.372, 11.351, 1.267],
  ]) {
    for (const u of [-0.969, 0.953]) {
      const query = new Raycaster(
        new Vector3(x + Math.cos(yaw) * u, h + 0.35, z - Math.sin(yaw) * u),
        new Vector3(0, -1, 0),
        0,
        0.67,
      );
      query.layers.enableAll();
      const hit = query.intersectObject(map.get("WCRI-Clayfield"), true)[0];
      assert.ok(hit);
      close(hit.point.y, h, 0.053);
    }
    assert.ok(walls.blocked({ x, z, y: height(x, z) }, 0.22));
  }
  route([
    [714.82, -123.53],
    [714.82, -110.119],
    [714.82, -93.627],
    [714.82, -67.053],
  ]);
  route([
    [708.613, -93.566],
    [722.393, -93.57],
  ]);
});
test("All eighteen short stair approaches meet the private thresholds", () => {
  for (const door of entrances) {
    if (!door.stair) continue;
    const f = door.stair;
    const end = [...f.at(f.run + 0.687, 0), door.height];
    route([f.at(-0.271, 0), end]);
    assert.ok(
      walls.blocked({ x: door.x, y: door.height, z: door.z }, 0.212),
      door.row.name,
    );
  }
});
test("Both office stairs land on the same gallery beside the closed reception", () => {
  for (const f of officeSteps) {
    const z = f.at(0, 0)[1];
    route([
      f.at(-0.268, 0),
      [731.356, z, 11.561],
      [733.064, z, 11.561],
      [731.356, z, 11.561],
      [731.356, -93.545, 11.561],
    ]);
  }
});
test("The timber walk passes the trellis, changes level and reaches the upper seating edge", () => {
  route([
    [641.641, -93.968],
    [648.918, -93.968, 6.346],
    [660.81, -93.968, 6.524],
    [680.174, -93.968, 6.985],
    [680.381, -91.122],
    [686.642, -91.122, 6.985],
  ]);
});
test("The public A2 entrance and A1 South passage have their own approaches", () => {
  route([
    [613.562, -163.311],
    [618.158, -171.319],
    [623.91, -175.121],
    [633.878, -175.144],
  ]);
  route([
    [624.721, -185.039],
    [645.159, -185.017],
    [645.401, -188.941],
    [654.717, -188.876],
    [657.903, -182.332],
    [657.916, -171.111],
    [659.174, -170.773],
    [659.168, -165.276],
  ]);
});
test("Opposite risers at Fenwick lead to two independent heights", () => {
  const [up, down] = gardenStairs;
  for (const f of [up, down]) {
    const [a, z] = f.at(0, 0);
    const [x] = f.at(f.run + 0.916, 0);
    route([
      [649.711, z],
      [a - 0.039, z],
      [x, z, f === up ? terrace : 4.236],
    ]);
    close(groundY(x, z, 6), f === up ? terrace : 4.236);
  }
  assert.ok(walls.blocked({ x: 659.816, y: 4.236, z: -193.275 }, 0.181));
});
test("The garden stairs reach the sheltered door and cross the timber gazebo safely", () => {
  route([
    [652.75, -191.706],
    [660.918, -191.706, terrace],
    [669.353, -193.097],
    [690.224, -193.13],
    [704.931, -195.882],
    [709.787, -195.882],
  ]);
  route([
    [673.609, -203.687],
    [679.827, -203.687, 7.579],
    [682.704, -203.687, terrace],
  ]);
  for (const f of gardenStairs.slice(2))
    route([f.at(-0.33, 0), [...f.at(f.run + 0.55, 0), terrace]]);
});
test("Visible fixtures leave body clearance over both flights and the courtyard crossing", () => {
  const check = (x, z) => {
    const y = height(x, z),
      start = new Vector3(x, y + 0.249, z);
    const raycast = new Raycaster(start, new Vector3(0, 1, 0), 0, 1.535);
    const obstruction = ray(
      group.children.filter((o) => !o.name || map.has(o.name)),
      raycast,
    );
    assert.ok(
      !obstruction,
      `blocked above ${x}, ${z} by ${obstruction?.object.material.name} at ${obstruction?.point.y}`,
    );
  };
  for (const f of [
    ...gardenStairs,
    ...officeSteps,
    ...entrances.filter((e) => e.stair).map((e) => e.stair),
  ]) {
    for (const x of [0.17, 0.42, 0.68, 0.91])
      for (const z of [-0.147, 0, 0.147]) check(...f.at(f.run * x, z));
  }
  for (const x of [
    646.38, 652.911, 656.165, 660.776, 667.415, 679.514, 686.985, 698.653,
    705.612,
  ])
    check(x, -191.705);
  for (const x of [
    646.411, 654.118, 657.041, 667.189, 671.225, 673.65, 677.062,
  ])
    check(x, -93.957);
});

test("The roof vents, gazebo and office fittings stay within the WCRI survey", () => {
  for (const [name, west, east, north, south, base, roof] of [
    ["WCRI-Clayfield", 707, 746, -135, -53, 7.7, 24.1],
    ["WCRI-Fenwick", 662, 728, -233, -156, 4.2, 43.2],
  ]) {
    const box = new Box3().setFromObject(map.get(name), true);
    const survey = new Box3(
      new Vector3(west, base, north),
      new Vector3(east, roof, south),
    );
    assert.ok(survey.containsBox(box), name);
  }
});
