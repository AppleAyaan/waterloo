// Run against the local dev server. Use the final, packed world, including
// stair landings and furnishings that are not part of the Blender export.
import { chromium } from "playwright";
import { writeFileSync, mkdtempSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import { volumes } from "../../src/light-zones.js";
const name = process.argv[2],
  volume = volumes[name];
if (!volume) throw Error("Specify a light volume from src/light-zones.js");
const tmp = mkdtempSync(join(tmpdir(), "campus-"));
const browser = await chromium.launch({
  channel: process.env.CHROME_CHANNEL || "chrome",
  args: ["--enable-webgl", "--ignore-gpu-blocklist"],
});
try {
  const page = await browser.newPage();
  await page.goto("http://127.0.0.1:5173/");
  await page.waitForFunction(() => window.debugGame);
  const encoded = await page.evaluate(({ lo, hi }) => {
    const group = debugGame.world.group;
    group.updateMatrixWorld(true);
    const verts = [];
    const v = group.position.clone(),
      mat = group.matrix.clone();
    // Multiple instances in a draw call can be many metres apart.
    function include(g, matrix) {
      const a = g.getAttribute("position");
      const index = g.index;
      if (!g.boundingBox) g.computeBoundingBox();
      const { min, max } = g.boundingBox.clone().applyMatrix4(matrix);
      if (
        min.x > hi[0] + 3 ||
        max.x < lo[0] - 3 ||
        min.y > hi[1] + 19 ||
        max.y < lo[1] - 0.5 ||
        min.z > hi[2] + 3 ||
        max.z < lo[2] - 3
      )
        return;
      const tri = [];
      for (let i = 0; i < (index?.count ?? a.count); i += 3) {
        for (let j = 0; j < 3; j++)
          v.fromBufferAttribute(a, index ? index.getX(i + j) : i + j)
            .applyMatrix4(matrix)
            .toArray(tri, j * 3);
        if (
          Math.max(tri[0], tri[3], tri[6]) < lo[0] - 3 ||
          Math.min(tri[0], tri[3], tri[6]) > hi[0] + 3 ||
          Math.max(tri[2], tri[5], tri[8]) < lo[2] - 3 ||
          Math.min(tri[2], tri[5], tri[8]) > hi[2] + 3
        )
          continue;
        verts.push(...tri);
      }
    }
    group.traverse((o) => {
      if (
        !o.isMesh ||
        o.isSkinnedMesh ||
        o.userData.tree ||
        o.userData.drawOnly ||
        o.material.transparent ||
        (!o.castShadow && !o.userData.bakeMatrices) ||
        o.material.emissiveIntensity > 1.1
      )
        return;
      if (o.isInstancedMesh) {
        // The display lists are compacted around the current camera.
        // Baking needs the complete original set even off screen.
        const matrices = o.userData.bakeMatrices ?? o.instanceMatrix.array;
        for (let i = 0; i < matrices.length; i += 16) {
          mat.fromArray(matrices, i);
          include(o.geometry, mat.premultiply(o.matrixWorld));
        }
      } else include(o.geometry, o.matrixWorld);
    });
    const bytes = new Uint8Array(new Float32Array(verts).buffer);
    let data = "";
    for (let i = 0; i < bytes.length; i += 16384)
      data += String.fromCharCode(...bytes.subarray(i, i + 16384));
    return btoa(data);
  }, volume);
  await browser.close();
  const mesh = join(tmp, "mesh");
  writeFileSync(mesh, Buffer.from(encoded, "base64"));
  execFileSync(
    "uv",
    ["run", "scripts/lighting/bake.py", mesh, name, JSON.stringify(volume)],
    { stdio: "inherit" },
  );
} finally {
  await browser.close();
  rmSync(tmp, { recursive: true, force: true });
}
