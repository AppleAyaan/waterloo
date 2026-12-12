import { test } from "node:test";
import assert from "node:assert/strict";
import {
  BoxGeometry,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  Raycaster,
  Vector3,
} from "three";
import { indexRoutes } from "../scripts/route-geometry.js";

test("short walking rays hit the same translated panels, instances and gaps as Three", () => {
  const scene = new Group(),
    hall = new Group();
  scene.add(hall);
  hall.position.set(6.3, 5.2, 12.4);
  hall.rotation.y = -0.754;
  const material = new MeshBasicMaterial();
  const glass = new BoxGeometry(6, 2, 0.09, 14, 6, 1);
  const bank = new InstancedMesh(glass, material, 2);
  bank.setMatrixAt(0, new Matrix4().makeTranslation(3.674, 1.05, 0));
  bank.setMatrixAt(1, new Matrix4().makeTranslation(-3.674, 1.05, 0));
  hall.add(bank);
  const transom = new Mesh(glass, material);
  transom.position.y = 3.251;
  hall.add(transom);
  const cast = indexRoutes(scene);
  const ray = new Raycaster();
  let hits = 0,
    misses = 0;
  for (const y of [0.25, 0.79, 1.7, 2.179, 2.614, 3.958]) {
    for (let u = -8; u <= 8; u += 0.317) {
      const start = hall.localToWorld(new Vector3(u, y, -2));
      const end = hall.localToWorld(new Vector3(u + 0.432, y, 0.644));
      ray.far = start.distanceTo(end);
      ray.set(start, end.sub(start).normalize());
      const full = ray.intersectObject(hall, true)[0],
        fast = cast([hall], ray);
      assert.equal(!!fast, !!full);
      if (full) {
        hits++;
        assert.ok(full.point.distanceTo(fast.point) < 0.00001);
      } else misses++;
    }
  }
  assert.ok(hits > 0 && misses > 0);
  assert.deepEqual(glass.drawRange, { start: 0, count: Infinity });
});
