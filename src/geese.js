import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { delta, damp } from "./motion";
import { rand } from "./build";

// Dimensions are in metres. Bake the feather patches into shared, vertex-coloured meshes.
function pieces(parts) {
  const shapes = parts.map(([color, x, y, z, w, h, d, tilt = 0]) => {
    const g = new T.SphereGeometry(1, 12, 9);
    g.scale(w, h, d);
    g.rotateX(tilt);
    g.translate(x, y, z);
    const tint = new T.Color(color),
      colors = new T.BufferAttribute(
        new Float32Array(3 * g.attributes.position.count),
        3,
      );
    for (let i = 0; i < colors.count; i++)
      colors.setXYZ(i, tint.r, tint.g, tint.b);
    g.setAttribute("color", colors);
    return g;
  });
  const mesh = new T.Mesh(
    mergeGeometries(shapes),
    new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.91 }),
  );
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}
function goose() {
  const bird = new T.Group(),
    black = 0x1d1c1c,
    ivory = 0xebe6d6;
  const body = pieces([
    [ivory, 0, 0, -0.02, 0.158, 0.141, 0.306],
    [0x866f56, 0, 0.042, 0.02, 0.159, 0.124, 0.296],
    [0xb29e82, 0, 0.051, 0.176, 0.126, 0.133, 0.154],
    [0x332d2a, 0, 0.045, -0.283, 0.098, 0.047, 0.16, 0.2],
    ...[-1, 1].flatMap((s) => [
      [0x544b41, s * 0.1, 0.058, -0.077, 0.078, 0.104, 0.267, -0.12],
      [0x6b5948, s * 0.116, 0.08, -0.047, 0.07, 0.09, 0.202, -0.08],
    ]),
  ]);
  body.position.y = 0.297;
  const neck = pieces([
    [black, 0, 0.123, 0.024, 0.054, 0.181, 0.051, 0.22],
    [black, 0, 0.308, 0.06, 0.045, 0.138, 0.046, 0.1],
    [black, 0, 0.418, 0.089, 0.073, 0.072, 0.093],
    [black, 0, 0.407, 0.19, 0.039, 0.022, 0.083, 0.095],
    ...[-1, 1].flatMap((s) => [
      [ivory, s * 0.059, 0.394, 0.088, 0.019, 0.033, 0.051, 0.14],
      [0x090909, s * 0.061, 0.437, 0.121, 0.011, 0.011, 0.013],
    ]),
  ]);
  neck.position.set(0, 0.12, 0.2);
  body.add(neck);
  bird.add(body);
  for (let side of [1, -1]) {
    const foot = pieces([
      [black, 0, -0.104, 0, 0.016, 0.11, 0.015],
      [black, 0, -0.2, 0.028, 0.043, 0.015, 0.078],
    ]);
    foot.position.set(side * 0.066, 0.215, 0);
    bird.add(foot);
  }
  return bird;
}
export function geese(world, sound) {
  const template = goose(),
    birds = [];
  for (const [x, z] of [
    [261, -111.7],
    [264, -113],
    [266, -112],
    [108, -185],
    [109, -184],
    [10, -99],
    [11, -98],
    [71, 228],
    [73, 229],
    [-48, 153],
    [-47, 151],
    [-51, 155],
    [300, -141],
    [302, -140],
  ]) {
    const o = template.clone();
    o.position.set(x, 0, z);
    o.rotation.y = rand() * 6.28;
    o.scale.setScalar(0.82 + rand() * 0.21);
    world.group.add(o);
    birds.push({ x, z, o, phase: rand() * 12, step: 0, wait: 0 });
  }
  return (dt, p) => {
    for (const bird of birds) {
      const { o, x, z } = bird,
        dx = o.position.x - p.x,
        dz = o.position.z - p.z,
        d = Math.hypot(dx, dz);
      o.visible = d < 58;
      if (!o.visible) continue;
      const [body, left, right] = o.children,
        neck = body.children[0];
      const alarm = d < 2.6 || (p.waving > 0 && d < 6);
      const t = (bird.phase += dt);
      bird.wait -= dt;
      if (alarm && bird.wait <= 0) {
        bird.wait = 4 + rand() * 2;
        sound(285 + rand() * 40, 0.24, 0.025, "sawtooth");
      }
      const toHome = Math.hypot(o.position.x - x, o.position.z - z);
      const facing = alarm
        ? Math.atan2(dx, dz)
        : toHome > 1.7
          ? Math.atan2(x - o.position.x, z - o.position.z)
          : t * 0.58;
      o.rotation.y += delta(o.rotation.y, facing) * (1 - Math.exp(-dt * 4));
      const v = alarm ? 1.39 : Math.sin(t * 0.83) > 0.14 ? 0.37 : 0;
      o.position.x += Math.sin(o.rotation.y) * v * dt;
      o.position.z += Math.cos(o.rotation.y) * v * dt;
      world.walls.resolve(o.position, 0.2);
      bird.step += v * dt * 13;
      left.rotation.x = Math.sin(bird.step) * Math.min(0.69, v);
      right.rotation.x = -left.rotation.x;
      body.rotation.z = left.rotation.x * 0.14;
      neck.rotation.x = damp(
        neck.rotation.x,
        alarm
          ? -0.21
          : Math.sin(t * 0.83) < -0.43
            ? 1.98
            : 0.2 + Math.cos(bird.step) * 0.08,
        6,
        dt,
      );
    }
  };
}
