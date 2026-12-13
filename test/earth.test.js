import { test } from "node:test";
import assert from "node:assert/strict";
import { DoubleSide, Raycaster, Vector3 } from "three";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { earthRoutes } from "../scripts/earth-routes.js";
import {
  earthLocation,
  fossilSteps,
  mineralStairs,
  yardStairs,
  frontStair,
} from "../src/earth-floor.js";
import {
  earthX,
  earthRows,
  earthGrade,
  scienceGrade,
} from "../src/earth-grade.js";
import { sections, serviceGrade } from "../src/service-grade.js";
import {
  dockStair,
  shopStair,
  shopLanding,
  dockLanding,
  loadingGrade,
  laneStations,
  museumLaneGrade,
  laneRacks,
} from "../src/museum-lane-grade.js";
import { groundY, Player } from "../src/motion.js";
import { takeSeat, advanceSeat } from "../src/campus-seat.js";
import { scienceSeats } from "../src/science-seats.js";
import { ramp2817, stepFront } from "../src/earth-underpass.js";
import { walkBothWays } from "./walk.js";
import { outlets } from "../src/directory.js";
import { stairs3 } from "../src/workshop-floor.js";

const sites = ["C2", "ESC", "EIT", "DC", "E3"];
const { world, doors } = await offlineWorld({ withBuildings: sites });
world.group.updateMatrixWorld(true);
const models = [];
for (const group of world.group.children) {
  if (!sites.includes(group.name)) continue;
  group.traverse((o) => {
    if (o.isMesh) models.push(o);
  });
}

test("The packed EIT exhibits and shell retain nonzero triangle area", () => {
  const a = new Vector3(),
    b = new Vector3(),
    c = new Vector3();
  const shell = world.group.children.find((group) => group.name === "EIT");
  let checked = 0;
  shell.traverse((part) => {
    if (!part.isMesh) return;
    const {
      index,
      attributes: { position },
    } = part.geometry;
    const read = (v, i) =>
      v.fromBufferAttribute(position, index ? index.getX(i) : i);
    for (let i = 0; i < (index?.count ?? position.count); i += 3) {
      read(a, i);
      read(b, i + 1).sub(a);
      read(c, i + 2).sub(a);
      if (!(b.cross(c).lengthSq() > 0))
        assert.fail(`Collapsed triangle ${i / 3} in ${part.name}`);
      checked++;
    }
  });
  assert.ok(checked > 0);
});

for (const [name, route] of earthRoutes)
  test(name, () => {
    for (let i = 0; i < 9 * 90; i++) doors.step(null, 1 / 90);
    walkBothWays(world.walls, route, route[0][2], doors);
  });

function castRay(x, y, z, u, w, v = y) {
  const origin = new Vector3(x, y, z);
  const path = new Vector3(u, v, w).sub(origin);
  const distance = path.length();
  const ray = new Raycaster(origin, path.normalize(), 0.001, distance);
  ray.layers.enableAll();
  return ray.intersectObjects(models, false);
}

test("The casing clears all three openings on the Davis–E3 stair and the ground entrance", () => {
  for (const [x, y, z, u, w] of [
    [247.2, 5.742, 14.704, 250.83, 14.704],
    [256.61, 7.62, 14.954, 258.75, 14.954],
    [256.61, 2.71, 14.524, 258.75, 14.524],
    [237.919, 1.623, -13.55, 237.919, -11.419],
  ]) {
    const hits = castRay(x, y, z, u, w);
    assert.deepEqual(
      hits.map((h) => [h.object.userData.surface, h.point.toArray()]),
      [],
    );
  }
});

test("The Davis door faces the long flight, with the short flight to its left", () => {
  const [up, down] = stairs3;
  assert.ok(up.at(0, 0)[1] < down.at(0, 0)[1]);
  assert.ok(Math.abs(down.at(0, 0)[1] - 14.704) < 0.15);
  for (const f of stairs3)
    for (let i = 0; i < f.steps; i++) {
      const step = f.run / f.steps;
      const [x, z] = f.at((i + 0.5) * step, 0.119);
      const h = f.surface((i + (f === up ? 1 : 0)) * step);
      const hit = castRay(x, h + 0.065, z, x, z, h - 0.08)[0];
      assert.ok(
        hit && Math.abs(hit.point.y - h) < 0.008,
        [x, z, h, hit?.point.y].join(", "),
      );
      assert.equal(castRay(x, h + 0.1, z, x, z, h + 2.06).length, 0);
    }
});
function view(x, y, z, u, w, finish = "Science vision") {
  const hits = castRay(x, y, z, u, w);
  const where = [x, y, z].join(", ");
  assert.deepEqual(
    hits.map(({ object }) => object.userData.surface),
    [finish],
    where,
  );
  const [{ object, face }] = hits;
  assert.equal(object.material.side, DoubleSide, where);
  assert.ok(
    object.material.transparent && object.material.opacity < 0.25,
    where,
  );
  assert.ok(!object.material.depthWrite && !object.castShadow, where);
  if (finish === "Science vision") {
    const normal = face.normal.clone().transformDirection(object.matrixWorld);
    assert.ok(
      normal.dot(new Vector3(u - x, 0, w - z).normalize()) > 0.9,
      where,
    );
  }
}

test("ESC stair recess and the Biology arcade look outside on the open sides", () => {
  view(97.1, -1.019, -12.836, 94.798, -12.836);
  for (const y of [3.101, 7.011]) {
    view(97.1, y, -13.311, 94.798, -13.311);
    view(97.1, y, -11.722, 94.798, -11.722);
  }
  view(96.1, -1.017, 38.644, 94.7, 38.644);
});

test("CEIT Café map arrival faces the walk-in counter on the museum's second floor", () => {
  const counters = world.actions.filter((a) => a.building === "EIT" && a.store);
  assert.deepEqual(
    counters.map((a) => a.store),
    outlets.EIT,
  );
  const { x, y, z, face } = counters[0];
  const p = { x: x + Math.sin(face) * 1.32, z: z + Math.cos(face) * 1.32, y };
  assert.equal(groundY(p.x, p.z, y), y);
  assert.equal(earthLocation(p.x, p.z, y), "EIT · CEIT Café");
  assert.ok(!world.walls.blocked(p, 0.31));
  assert.ok(!doors.nearby(p));
});

test("EIT north doors, café, south walk, courtyard and lantern have single outer panes", () => {
  view(167.425, -0.316, -10.088, 167.425, -16.881);
  view(166.341, 2.699, -10.266, 166.341, -16.551);
  view(171.765, -0.296, -12.898, 174.548, -12.898);
  view(170.784, -0.396, -12.571, 168.124, -12.571);
  view(155.376, 3.033, 10.992, 155.376, 14.917);
  view(159.671, 3.095, 11.142, 159.671, 14.971);
  // 2817 sits behind the front wall of 3003. Both sidelights and the
  // west window look outside. The adjoining court has no glass across it.
  view(145.084, 3.025, 49.444, 145.084, 55.217);
  view(147.72, 3.135, 49.844, 147.72, 55.317);
  view(145.882, 3.12, 44.123, 141.739, 44.123);
  assert.equal(castRay(138.952, 3.12, 40.619, 138.952, 36.993).length, 0);
  view(125.391, 7.032, 40.252, 125.391, 36.677);
  view(132.187, 7.011, 40.336, 132.187, 36.721);
  view(140.797, 7.087, 40.455, 140.797, 36.663);
  view(165.264, 13.931, 16.461, 157.61, 16.461);
});

test("Views into the fossil pit and assay office go through open wall apertures", () => {
  view(158.044, -1.146, 16.289, 158.044, 12.242, "Clear interior glazing");
  view(153.276, -1.017, 36.781, 153.276, 38.577, "Clear interior glazing");
});

test("EIT to DC return and its two window groups admit light from both sides", () => {
  view(196.298, 7.052, 17.493, 199.824, 17.493);
  for (const [x, y] of [
    [198.113, 6.897],
    [200.833, 6.606],
    [211.088, 5.991],
    [214.22, 5.828],
  ]) {
    view(x, y, 11.791, x, 8.471);
    view(x, y, 11.791, x, 15.255);
  }
});

test("Both C2 landing returns and the floors at DC 2836D remain physically open", () => {
  for (const y of [3.051, 7.071])
    assert.equal(castRay(108.52, y, -40.298, 108.52, -35.738).length, 0);
  assert.equal(castRay(213.213, 5.963, 11.87, 221.424, 11.87, 5.728).length, 0);
  assert.equal(castRay(191.997, 7.174, 20.353, 195.656, 20.353).length, 0);
  const h = groundY(202, 11.843, 5.1);
  assert.ok(h > 4.23 && h < 5.53);
  assert.match(earthLocation(202, 11.843, h), /Bridge/);
  assert.equal(groundY(202, 11.843), earthGrade(202, 11.843));
  assert.equal(earthLocation(202, 11.843, 0), "");
});

test("Each museum stair and west step has a tread below the walking surface", () => {
  for (const f of [
    fossilSteps,
    frontStair,
    ...mineralStairs,
    yardStairs,
    ramp2817,
  ]) {
    for (const t of [0.056, 0.356, 0.572, 0.89]) {
      const d = f.run * t;
      const [x, z] = f.at(d, 0),
        y = f.surface(d);
      assert.ok(
        castRay(x, y + 0.183, z, x, z, y - 0.212).length > 0,
        [x, y, z].join(", "),
      );
      assert.ok(Math.abs(groundY(x, z, y) - y) < 0.01, [x, y, z].join(", "));
    }
  }
});

test("The underpass is clear on both sides of the arcade below EIT 3007", () => {
  for (const x of [137.111, 139.381, 140.752]) {
    for (const y of [2.017, 2.936, 3.355]) {
      assert.equal(castRay(x, y, 38.412, x, 59.217).length, 0);
      assert.equal(castRay(x, y, 59.217, x, 38.412).length, 0);
    }
    assert.ok(castRay(x, 3.486, 51.823, x, 51.823, 5.413).length > 0);
  }
});

test("The EIT dock and E3 west stair have a solid tread at every step and level landings", () => {
  function supported(x, y, z) {
    const top = castRay(x, y + 0.145, z, x, z, y - 0.15)[0];
    assert.ok(
      top && Math.abs(top.point.y - y) < 0.008,
      [x, y, z, top?.point.y].join(", "),
    );
    assert.ok(Math.abs(groundY(x, z, y) - y) < 0.002);
    assert.ok(!world.walls.blocked({ x, y, z }, 0.31));
  }
  for (const [flight, landing] of [
    [dockStair, dockLanding],
    [shopStair, shopLanding],
  ]) {
    for (let i = 0; i < flight.steps; i++) {
      const d = (flight.run * (i + 0.5)) / flight.steps;
      for (const side of [-0.177, 0.177]) {
        const [x, z] = flight.at(d, side);
        supported(x, flight.surface(d), z);
      }
    }
    const [x] = flight.at(flight.run, 0);
    supported(x, landing.top, landing.s - 0.47);
    supported(x, landing.top, landing.n + 0.52);
  }
  assert.equal(loadingGrade(202.1, 42), undefined);
});

test("One asphalt surface supports the route from Davis past both loading docks", () => {
  const paving = world.group.children.filter(
    (o) => o.isMesh && o.material.name === "EIT service asphalt",
  );
  assert.ok(paving.length);
  const ray = new Raycaster(new Vector3(), new Vector3(0, -1, 0), 0, 0.146);
  ray.layers.enableAll();
  const check = (x, z, y) => {
    ray.ray.origin.set(x, y + 0.098, z);
    const hits = ray.intersectObjects(paving, false);
    assert.equal(hits.length, 1, [x, z].join(", "));
    assert.ok(Math.abs(hits[0].point.y - y - 0.013) < 0.001);
    assert.ok(Math.abs(groundY(x, z, y) - y) < 0.001);
    assert.ok(!world.walls.blocked({ x, y, z }, 0.31));
  };
  for (const z of [-16.113, -13.511, -10.232])
    check(201.819, z, serviceGrade(201.819, z));
  for (const { z } of laneStations.slice(0, -1))
    for (const x of [200.416, 202.975])
      check(x, z + 0.003, museumLaneGrade(x, z + 0.003));
});

test("The loading island, bridge columns, stacks and bike racks stop a player at street level", () => {
  for (const [x, z] of [
    [204.756, -5.431],
    [204.787, 3.195],
    [204.83, 11.819],
    [212.414, 11.835],
    [205.345, 43.512],
    [205.251, 48.819],
    [205.47, 57.533],
    [184.363, -12.553],
    ...laneRacks,
  ]) {
    const y = serviceGrade(x, z) ?? museumLaneGrade(x, z);
    assert.ok(world.walls.blocked({ x, y, z }, 0.31), [x, y, z].join(", "));
  }
});

test("Both legs of the 2817 stair meet the lobby without a lip or a gap", () => {
  const paving = world.group.children.filter(
    (o) => o.isMesh && o.material.name === "Physics Walk interlock",
  );
  assert.ok(paving.length);
  const down = new Vector3(0, -1, 0);
  const ray = new Raycaster(new Vector3(), down, 0, 0.361);
  ray.layers.enableAll();
  for (const x of [143.809, 146.512, 148.354, 148.385, 150.746]) {
    const z = stepFront(x);
    for (let i = 0; i <= 28; i++) {
      const at = z - 0.09 + i * 0.039;
      const h = groundY(x, at, 1.514);
      ray.ray.origin.set(x, h + 0.181, at);
      const supports = ray.intersectObjects([...models, ...paving], false);
      assert.ok(supports.length, [x, h, at].join(", "));
      if (i === 28) assert.ok(paving.includes(supports[0].object));
      if (i === 0)
        assert.equal(supports[0].object.userData.surface, "Stair landing");
    }
  }
});

test("Davis service lane and the low museum court share both survey edges", () => {
  const first = sections[0];
  for (const [z, y] of first.row) {
    assert.ok(
      Math.abs(scienceGrade(first.x, z) - y) < 0.001,
      [first.x, z, y].join(", "),
    );
  }
  for (const { x, row } of sections) {
    if (x > earthX.at(-1)) break;
    const [z, y] = row.at(-1);
    assert.ok(Math.abs(earthGrade(x, z) - y) < 0.001, [x, z, y].join(", "));
    assert.ok(Math.abs(serviceGrade(x, z) - y) < 0.001, [x, z, y].join(", "));
  }
  for (const row of earthRows) {
    assert.equal(row.length, earthX.length + 1);
    for (const [i, x] of earthX.entries()) {
      const y = earthGrade(x, row[0]);
      if (y !== undefined)
        assert.ok(Math.abs(y - row[i + 1]) < 0.001, [x, row[0], y].join(", "));
    }
  }
});

test("The Physics Walk seat pads line up with the timber and return clear of the stone ends", () => {
  const positions = scienceSeats.filter((seat) =>
    seat.id.startsWith("EIT/Physics Walk/"),
  );
  assert.equal(positions.length, 3);
  const p = new Player();
  for (const seat of positions) {
    const [x, z, y] = seat.approach;
    p.place(x, z, seat.angle + Math.PI, y);
    assert.equal(world.walls.blocked(p, 0.31), false, seat.id);
    assert.ok(Math.abs(groundY(x, z, y) - y) < 0.003);
    assert.ok(takeSeat(p));
    assert.equal(p.seated.target.id, seat.id);
    for (let i = 0; i < 60; i++) advanceSeat(p, 1 / 60, { x: 0, y: 0 });
    const hit = castRay(p.x, p.y + 0.07, p.z, p.x, p.z, p.y - 0.09)[0];
    assert.equal(hit?.object.userData.surface, "Stained ash battens");
    assert.ok(Math.abs(hit.point.y + 0.015 - seat.y) < 0.006);
    for (let i = 0; i < 60 && p.seated; i++)
      advanceSeat(p, 1 / 60, { x: 0, y: 1 });
    assert.equal(p.seated, null);
    assert.deepEqual([p.x, p.z, p.y], seat.approach);
  }
});
