import { courtPoint } from "./pac.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import * as T from "three";
import { Build, PI, rand, textures as tx } from "./build";
// Fit source meshes from their actual transformed bounds. Retain authored normals and UVs.
// Vehicle sources have separate primitives for details such as individual
// wheel rims. Bake those transforms once and submit one draw per material.
const sources = new WeakMap();
function mergeParts(root) {
  if (sources.has(root)) return sources.get(root);
  const groups = new Map();
  root.traverse((o) => {
    if (!o.isMesh) return;
    if (!groups.has(o.material)) groups.set(o.material, []);
    const part = o.geometry.clone();
    // Quantized source coordinates saturate outside [-1,1] when transformed.
    for (const key of ["position", "normal"]) {
      const a = part.attributes[key];
      if (!a || a.array instanceof Float32Array) continue;
      const values = new Float32Array(a.count * 3);
      for (let j = 0; j < a.count; j++)
        values.set([a.getX(j), a.getY(j), a.getZ(j)], j * 3);
      part.setAttribute(key, new T.BufferAttribute(values, 3));
    }
    part.applyMatrix4(o.matrixWorld);
    groups.get(o.material).push(part);
  });
  const parts = Array.from(groups, ([material, list]) => ({
    material,
    geometry: list.length === 1 ? list[0] : mergeGeometries(list),
  }));
  sources.set(root, parts);
  return parts;
}
function placeCopies(world, model, poses, length, axis = "z") {
  const root = model.scene;
  root.updateMatrixWorld(true);
  const bounds = new T.Box3().setFromObject(root, true);
  const size = bounds.getSize(new T.Vector3()),
    center = bounds.getCenter(new T.Vector3());
  const fit = length / Math.max(size.z, size.x);
  const align = (axis === "z") === size.z > size.x ? 0 : PI / 2;
  const batch = new T.Group();
  const matrices = poses.map(([x, z, angle, scale = 1, , y = 0.033]) =>
    new T.Matrix4()
      .makeRotationY(align + angle)
      .scale(new T.Vector3().setScalar(fit * scale))
      .setPosition(x, y, z)
      .multiply(
        new T.Matrix4().makeTranslation(-center.x, -bounds.min.y, -center.z),
      ),
  );
  for (const o of mergeParts(root)) {
    const painted = /^paint(_body)?$|body2/.test(o.material.name);
    const mat = o.material.clone();
    if (mat.transmission) {
      // A single tinted reflective surface avoids drawing the whole scene a
      // second time for the glass of every parked car.
      mat.transmission = 0;
      mat.transparent = false;
      mat.opacity = 1;
      mat.color.set(0x23303d);
      mat.metalness = 0.61;
      mat.roughness = 0.16;
    }
    if (painted) {
      mat.color.set(0xffffff);
      mat.roughness = 0.29;
      mat.metalness = 0.48;
    }
    if (/gap|trim|mirror|lamp|light/.test(mat.name)) {
      mat.polygonOffset = true;
      mat.polygonOffsetFactor = -1;
      mat.polygonOffsetUnits = -2;
    }
    const mesh = new T.InstancedMesh(o.geometry, mat, poses.length);
    matrices.forEach((m, i) => {
      mesh.setMatrixAt(i, m);
      if (painted) mesh.setColorAt(i, new T.Color(poses[i][4]));
    });
    mesh.castShadow = mesh.receiveShadow = true;
    batch.add(mesh);
  }
  batch.userData.center = new T.Box3()
    .setFromObject(batch)
    .getCenter(new T.Vector3());
  batch.userData.range = length > 3 ? 135 : 82;
  world.group.add(batch);
}
export function dress(world, models) {
  const colors = [
    0x294150, 0xc7cfce, 0x762526, 0x232a31, 0x697378, 0xddd9cc, 0x233b53,
  ];
  const bikes = [];
  for (let i = 0; i < 10; i++)
    bikes.push([
      243.2 + i * 1.15,
      -113.05 + rand() * 0.5,
      rand() * 0.38 - 0.22 + (i % 2 ? PI : 0),
      0.93 + rand() * 0.11,
      colors[i % 7],
    ]);
  for (let i = 0; i < 4; i++)
    bikes.push([
      244 + i * 1.34,
      -102.84,
      PI + rand() * 0.3,
      0.96,
      colors[(i + 3) % 7],
    ]);
  placeCopies(world, models[0], bikes, 1.75);
  const parking = [[], []],
    shadows = new Build();
  for (const z of [69.45, 82.6, 88.4])
    for (let j = 0; j < 11; j++) {
      const x = 424 + j * 3.64;
      if (
        (x > 449 && x < 456) ||
        (z === 82.6 && Math.abs(x - 442) < 1.65) ||
        rand() < 0.25
      )
        continue;
      const type = rand() > 0.48 ? 1 : 0;
      parking[type].push([
        x,
        z,
        (rand() < 0.5 ? PI : 0) + rand() * 0.08 - 0.04,
        0.96 + rand() * 0.06,
        colors[Math.floor(rand() * 7)],
      ]);
      world.walls.rect(x, z, 1.93, 4.55);
      shadows.contact(x, z, 3.66, 6.44);
    }
  world.group.add(shadows.finish());
  parking.forEach((p, i) =>
    placeCopies(world, models[1 + i], p, 4.62 + i * 0.14),
  );

  const corner = [
    [30, 38.4],
    [31.1, 39.28],
    [32.11, 38.53],
    [33.5, 38.67],
    [35, 38.9],
    [36, 38.33],
    [37.45, 39.2],
    [38.78, 38.72],
    [39.41, 37.2],
    [40.13, 35.87],
    [39.51, 34.14],
    [41.54, 33.48],
    [41.21, 35.38],
    [41.51, 38.54],
    [41.28, 40.14],
  ];
  placeCopies(
    world,
    models[3],
    corner.map(([u, v], i) => [
      ...courtPoint(u, v),
      i * 1.42,
      0.92 + (i % 3) * 0.091,
      null,
      2.398,
    ]),
    2.31,
  );
  for (const [x, z, n, angle] of [
    [251, -99, 6, 0.12],
    [261.2, -117.7, 3, 1.72],
    [44, -54, 8, 0],
    [71, -54, 8, 0],
    [55, 218, 8, PI],
    [73, 218, 8, 0],
    [410, 1, 10, 0.2],
    [-102, -95.2, 5, 0.741],
    [-95, -87, 7, 0.739],
    [-75.7, -68.3, 6, 0.739],
    [109, -191, 8, 0],
  ]) {
    const beds = [];
    for (let i = 0; i < n; i++)
      beds.push([
        x + i * Math.cos(angle),
        z + i * Math.sin(angle),
        rand() * 6,
        0.58 + rand() * 0.45,
      ]);
    placeCopies(world, models[3], beds, 1.67);
  }
}
export function plazaFloor(b) {
  b.floor(
    [
      [417, 61],
      [471, 59.8],
      [479, 97],
      [420, 97],
    ],
    0.017,
    tx.road,
  );
  for (let i = 0; i <= 11; i++) {
    const x = 422.18 + i * 3.64;
    for (const z of [69.45, 82.6, 88.4])
      b.box(x, 0.034, z, 0.087, 0.009, 5.63, 0xc9ad6b);
    if (i !== 8) b.box(x + 1.79, 0.115, 66.82, 1.98, 0.18, 0.23, 0x958e80);
  }
  for (let z of [67, 68, 69, 70, 71])
    b.box(452.8, 0.035, z, 2.73, 0.01, 0.39, 0xcbb576);
  for (let x of [419, 467, 464]) {
    b.pole(x, 3.71, 80, 0.15, 7.42, 0x353b3d);
    b.pole(x, 0.42, 80, 0.56, 0.84, 0xada499);
    b.box(x, 7.49, 80, 1.44, 0.15, 0.42, 0x29313a);
    b.walls.add([x, 80], [x, 80], 0.28);
  }
}
