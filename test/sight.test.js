import { test } from "node:test";
import assert from "node:assert/strict";
import { BoxGeometry, Group, Mesh, PerspectiveCamera } from "three";
import { trackOcclusion } from "../src/occlusion.js";

function campus(count) {
  const camera = new PerspectiveCamera(60, 1.6, 0.16, 420);
  const hidden = Array(count).fill(false);
  const groups = hidden.map((_, i) => {
    const group = new Group();
    group.position.z = -35;
    group.add(new Mesh(new BoxGeometry(7, 7, 7)));
    group.userData.detail = (_position, _phone, blocked) =>
      (hidden[i] = blocked);
    return group;
  });
  const domElement = new EventTarget();
  let available = false,
    samples = false,
    read = 0,
    started = 0;
  const gl = {
    QUERY_RESULT_AVAILABLE: 1,
    QUERY_RESULT: 2,
    createQuery: () => ({}),
    beginQuery() {
      started++;
    },
    endQuery() {},
    getQueryParameter(_query, method) {
      read++;
      return method === 1 ? available : samples;
    },
  };
  const sight = trackOcclusion(
    { getContext: () => gl, domElement },
    camera,
    groups,
  );
  function step(result) {
    available = result !== undefined;
    samples = result;
    started = read = 0;
    sight(true);
    for (const g of groups) {
      const probe = g.getObjectByName("Sightline");
      if (probe.visible) {
        probe.onBeforeRender();
        probe.onAfterRender();
      }
    }
    return { read, started };
  }
  return { step, camera, hidden, domElement };
}
test("One negative result cannot hide a visible row, two can, a positive restores it immediately", () => {
  const { step, hidden } = campus(1);
  assert.equal(step().started, 1);
  step(false);
  assert.ok(!hidden[0]);
  step();
  assert.equal(step().started, 1);
  step(true);
  assert.ok(!hidden[0]);
  for (let i = 0; i < 14; i++) step(false);
  assert.ok(hidden[0]);
  for (let i = 0; i < 3; i++) step(true);
  assert.ok(!hidden[0]);
});
test("A rapid camera turn never reads queries or hides geometry based on the previous direction", () => {
  const { step, hidden, camera, domElement } = campus(40);
  for (let i = 0; i < 12; i++) assert.ok(step(false).started <= 2);
  for (let i = 0; i < 12; i++) {
    camera.rotation.y += 0.021;
    assert.deepEqual(step(false), { read: 0, started: 0 });
    assert.ok(!hidden.some(Boolean));
  }
  step(false);
  assert.ok(!hidden.some(Boolean));
  domElement.dispatchEvent(new Event("webglcontextrestored"));
  assert.equal(step().read, 0);
});

test("Distance levels follow the player while the camera orbits", () => {
  const camera = new PerspectiveCamera(50, 1.33, 0.16, 420),
    group = new Group();
  group.position.set(0, 0, -29);
  group.add(new Mesh(new BoxGeometry(4, 4, 4)));
  const player = camera.position.clone().set(0, 1.36, 0);
  let count = 0;
  group.userData.detail = (p) => {
    assert.equal(p, player);
    count++;
  };
  const renderer = {
    getContext: () => ({
      createQuery() {
        return null;
      },
    }),
    domElement: new EventTarget(),
  };
  const sight = trackOcclusion(renderer, camera, [group]);
  for (let i = 0; i < 19; i++) {
    camera.position.set(8 * Math.sin(i), 2, 8 * Math.cos(i));
    camera.lookAt(player);
    sight(true, player);
  }
  assert.equal(count, 19);
});
