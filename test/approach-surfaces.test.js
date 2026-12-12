import test from "node:test";
import assert from "node:assert/strict";
import { DoubleSide, Matrix4, Raycaster, Vector3 } from "three";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { span, towerY } from "../src/skywalk-floor.js";
import { openings } from "../src/openings.js";

const { world, doors } = await offlineWorld({ withBuildings: ["E3"] });
world.group.updateMatrixWorld(true);
const bridge = world.group.getObjectByName("E3");
const shopDoors = openings.filter((d) => d.kind === "shop");
const storefront = (d) => world.group.getObjectByName("Doors · " + d.building);

function trace(objects, eye, dir, reach) {
  const ray = new Raycaster(eye, dir, 0.001, reach);
  ray.layers.enableAll();
  return ray.intersectObjects(objects, true);
}

test("Each glazed bay on the E3 bend and straight has one outward sheet", () => {
  function check(a, b, sign) {
    const eye = new Vector3(
      0.57 * a[0] + 0.43 * b[0],
      towerY[2] + 1.65,
      0.57 * a[1] + 0.43 * b[1],
    );
    const normal = new Vector3(a[1] - b[1], 0, b[0] - a[0])
      .normalize()
      .multiplyScalar(sign);
    const hits = trace(
      [bridge],
      eye.addScaledVector(normal, -0.2),
      normal,
      0.4,
    ).filter(({ object }) => object.userData.surface === "E3 bridge glass");
    assert.equal(hits.length, 1, "Glazing at " + a);
    const [{ face, object }] = hits;
    assert.equal(object.material.side, DoubleSide);
    assert.ok(object.material.transparent && !object.material.depthWrite);
    assert.ok(
      face.normal.clone().transformDirection(object.matrixWorld).dot(normal) >
        0.99,
    );
  }
  check(span[0][0], span[0][1], 1);
  for (let i = 1; i < span.length; i++) {
    check(span[i - 1][0], span[i][0], -1);
    // The two open south bays at the tower lead onto the bridge.
    if (i > 2) check(span[i - 1][1], span[i][1], 1);
  }
});

test("Bridge caps stay clear of zinc returns and the E5 door head", () => {
  for (const [x, y, z, a, b] of [
    [343.5729, 12.0847, 25.8995, 0.977, -0.212],
    [366.3428, 12.7909, 14.9409, 0.662, -0.749],
    [372.0853, 12.792, 6.7664, 0.012, 1],
    [371.7426, 13.3102, 3.842, 0.023, 1],
  ]) {
    const n = new Vector3(a, 0, b).normalize();
    const p = new Vector3(x, y, z).addScaledVector(n, 0.014);
    const hits = trace(
      [bridge, world.group.getObjectByName("Doors · E5")],
      p,
      n.negate(),
      0.028,
    );
    assert.equal(hits.length, 1, "Trim at " + [x, z]);
    assert.notEqual(hits[0].object.userData.surface, "Insulated zinc panels");
  }
});

function point(d, u, y, v) {
  return new Vector3(
    d.x + d.nz * u + d.nx * v,
    d.y + y,
    d.z - d.nx * u + d.nz * v,
  );
}
function through(d, u, y) {
  return trace(
    [storefront(d)],
    point(d, u, y, 0.22),
    new Vector3(-d.nx, 0, -d.nz),
    0.44,
  );
}

test("Shop leaves each carry one pane and Lazeez has a single printed face", () => {
  for (const d of shopDoors) {
    for (const u of d.single ? [0] : [-0.33, 0.33]) {
      const hits = through(d, u, 1.852);
      assert.equal(hits.length, 1, d.building);
      const [{ object }] = hits;
      assert.ok(object.material.transparent && !object.material.depthWrite);
      assert.equal(object.material.side, DoubleSide);
    }
  }
  const d = shopDoors.find((d) => d.building === "LZ");
  for (const y of [0.551, 0.74, 0.95]) {
    const hits = through(d, 0.031, y);
    assert.equal(hits.length, 2);
    assert.ok(hits[0].object.material.map?.isCanvasTexture);
    assert.ok(hits[1].object.material.transparent);
  }
});

test("Stiles, pulls and push bars clear both jambs during the full swing", () => {
  for (const d of shopDoors) {
    const p = point(d, 0, 0, 0.97);
    const { panels, frame } = doors.nearby(p);
    assert.equal(frame.d, d);
    const fixed = frame.pivot.children.filter((g) =>
      panels.every(({ leaf }) => g !== leaf),
    );
    const jambs = [-1, 1].map((side) => {
      const [inner] = trace(
        fixed,
        point(d, 0, 1.83, 0),
        new Vector3(side * d.nz, 0, -side * d.nx),
        d.width,
      );
      const [front] = trace(
        fixed,
        point(d, (side * d.width) / 2, 1.83, 0.25),
        new Vector3(-d.nx, 0, -d.nz),
        0.5,
      );
      return { side, limit: inner.distance, depth: 0.25 - front.distance };
    });
    for (const { leaf, rest } of panels) {
      const matrix = new Matrix4(),
        v = new Vector3();
      leaf.traverse((o) => {
        if (!o.isInstancedMesh) return;
        const pos = o.geometry.attributes.position;
        for (let i = 0; i < o.count; i++) {
          o.getMatrixAt(i, matrix);
          for (let j = 0; j < pos.count; j++) {
            v.fromBufferAttribute(pos, j).applyMatrix4(matrix);
            for (let k = -18; k <= 18; k++) {
              const angle = (k * Math.PI) / 36;
              const x = rest + Math.cos(angle) * v.x + Math.sin(angle) * v.z;
              const z = -Math.sin(angle) * v.x + Math.cos(angle) * v.z;
              const { limit, depth } = jambs[x < 0 ? 0 : 1];
              if (Math.abs(z) < depth)
                assert.ok(
                  Math.abs(x) < limit,
                  d.building + " at " + 5 * k + " degrees",
                );
            }
          }
        }
      });
    }
    assert.ok(doors.use(p));
    for (let i = 0; i < 60; i++) doors.step(null, 1 / 60);
    doors.flush(p);
    assert.equal(through(d, 0.09, 1.852).length, 0, d.building);
  }
});
