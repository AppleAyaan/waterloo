import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { campusPlan } from "../src/footprints.js";
import { footwayGraph, covered, routeLength } from "../src/footway-routes.js";
import { byId } from "../src/places.js";

const data = campusPlan(
  JSON.parse(
    fs.readFileSync(new URL("../public/campus.json", import.meta.url)),
  ),
);
const graph = footwayGraph(data.paths, data.buildings);

test("Door to door routes follow the walks around buildings", () => {
  assert.ok(graph.nodes.length > 3000);
  const door = (id) => {
    const p = byId[id];
    return graph.nearest(
      p.x + Math.sin(p.angle) * 4.6,
      p.z + Math.cos(p.angle) * 4.6,
    );
  };
  for (const [a, b] of [
    ["SLC", "QNC"],
    ["M3", "MC"],
    ["B2", "STC"],
    ["DC", "E5"],
  ]) {
    const route = graph.toRoot(graph.tree(door(b)), door(a));
    assert.ok(route, a + " to " + b);
    const straight = Math.hypot(byId[a].x - byId[b].x, byId[a].z - byId[b].z);
    assert.ok(routeLength(route) < 1.8 * straight + 50, a + " to " + b);
    for (let i = 1; i < route.length; i++) {
      const x = (route[i][0] + route[i - 1][0]) / 2,
        z = (route[i][1] + route[i - 1][1]) / 2;
      assert.ok(!covered(graph.shapes, x, z), `${a}-${b} at ${x}, ${z}`);
    }
  }
});
