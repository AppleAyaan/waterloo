import { test } from "node:test";
import assert from "node:assert/strict";
import { CanvasTexture } from "three";
import { readdirSync, existsSync } from "node:fs";
import { panelCache, materialPath, bitmapSize } from "../src/render-budget.js";

test("Every material has a separate phone texture with the same logical path", () => {
  const files = readdirSync("public", { recursive: true }).filter(
    (f) => f.endsWith(".webp") && !f.startsWith("mobile/"),
  );
  assert(files.length > 0);
  for (const file of files) {
    const name = file.slice(0, -5);
    assert.equal(materialPath(name, false), "/" + file);
    assert.equal(materialPath(name, true), "/mobile/" + file);
    assert(existsSync("public" + materialPath(name, true)), name);
  }
});
test("Small displays keep their pixel grid while tall and wide signs fit phone budgets", () => {
  assert.deepEqual(bitmapSize(128, 48, true, true), [128, 48]);
  for (const [w, h] of [
    [1024, 512],
    [512, 2000],
    [256, 1024],
    [1800, 240],
    [4096, 1024],
    [152, 122],
  ]) {
    assert.deepEqual(bitmapSize(w, h, false, true), [w, h]);
    const [x, y] = bitmapSize(w, h, true, true);
    assert(Math.max(x, y) <= 512);
    assert(x * y <= 64512);
    assert(Math.abs(x / w - y / h) < 0.006);
  }
});
test("Panel cache retains visible signs and releases 2D and WebGL stores in use order", () => {
  const cache = panelCache(250, 2);
  const a = new CanvasTexture(null),
    b = new CanvasTexture(null),
    c = new CanvasTexture(null);
  let built = 0,
    freed = 0;
  const image = () => {
    built++;
    return { width: 10, height: 10 };
  };
  b.addEventListener("dispose", () => freed++);
  cache.use(a, image);
  cache.use(a, image);
  cache.use(b, image);
  const first = b.image;
  cache.finish();
  cache.use(a, image);
  cache.use(c, image);
  cache.finish();
  assert.equal(freed, 1);
  assert.equal(b.image, null);
  assert.deepEqual(first, { width: 0, height: 0 });
  assert.equal(cache.pixels, 200);
  assert.equal(built, 3);
  cache.use(a, image);
  cache.use(b, image);
  cache.use(c, image);
  cache.finish();
  assert.equal(cache.pixels, 300);
  assert.equal(built, 4);
  assert.notEqual(b.image, first);
  c.dispose();
  assert.equal(cache.pixels, 200);
  cache.finish();
  cache.finish();
  cache.finish();
  assert.equal(freed, 2);
  assert.equal(cache.pixels, 0);
});
