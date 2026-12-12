import assert from "node:assert/strict";
import { Player } from "../src/motion.js";
export function walkBothWays(walls, route, initial = 0) {
  const p = new Player();
  const [a, b] = route[0];
  p.place(a, b, Math.atan2(route[1][0] - a, route[1][1] - b), initial);
  for (const [x, z, y] of [
    ...route.slice(1),
    ...route.slice(0, -1).reverse(),
  ]) {
    const distance = () => Math.hypot(p.x - x, p.z - z);
    for (let i = 0; i < 2200 && distance() > 0.062; i++) {
      const before = p.y;
      p.step(
        1 / 90,
        { x: 0, y: 1, run: true },
        Math.atan2(p.x - x, p.z - z),
        walls,
        false,
      );
      assert.ok(
        Math.abs(p.y - before) < 0.06,
        `jump at ${p.x}, ${p.z} from ${before} to ${p.y}`,
      );
    }
    assert.ok(distance() < 0.063, `stuck at ${p.x},${p.y},${p.z} to ${x},${z}`);
    if (y !== undefined)
      assert.ok(
        Math.abs(p.y - y) < 0.062,
        `wrong floor at ${x}, ${z} (${p.y}, expected ${y})`,
      );
  }
}
