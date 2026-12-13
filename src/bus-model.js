import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

// A 12 m low-floor city bus in Grand River Transit colours. Forward is
// local +Z and the driver's side is +X, as in the car models. The doors
// are on the kerb side.
const length = 12.2,
  width = 2.55,
  radius = 0.5,
  axles = [3.65, -2.95];

const paint = (color, roughness = 0.45, metalness = 0.12, extra = {}) =>
  new T.MeshStandardMaterial({ color, roughness, metalness, ...extra });

let shared;
function parts() {
  if (shared) return shared;
  const sets = new Map();
  const box = (name, x, y, z, w, h, d) => {
    const g = new T.BoxGeometry(w, h, d);
    g.translate(x, y, z);
    if (!sets.has(name)) sets.set(name, []);
    sets.get(name).push(g);
  };
  const L = length / 2,
    W = width / 2,
    floor = 1.02;
  box("white", 0, (floor + 3) / 2, 0, width, 3 - floor, length);
  const gaps = axles.map((z) => [z - 0.66, z + 0.66]);
  const runs = [
    [-L, gaps[1][0]],
    [gaps[1][1], gaps[0][0]],
    [gaps[0][1], L],
  ];
  for (const [a, b] of runs)
    box("blue", 0, (0.3 + floor) / 2, (a + b) / 2, width, floor - 0.3, b - a);
  for (const z of axles) {
    box("dark", 0, 0.68, z, width - 0.5, 0.68, 1.32);
    box("blue", 0, floor - 0.04, z, width, 0.08, 1.32);
  }
  box("red", 0, floor + 0.07, 0, width + 0.02, 0.09, length + 0.02);
  box("glass", W + 0.005, 1.95, -0.35, 0.02, 1.05, 10.3);
  box("glass", -W - 0.005, 1.95, -2.55, 0.02, 1.05, 5.9);
  box("glass", -W - 0.005, 1.95, 2.05, 0.02, 1.05, 2.1);
  for (const z of [0, 5.05]) box("glass", -W - 0.005, 1.6, z, 0.02, 2.3, 1.15);
  box("glass", -W - 0.005, 1.95, 5.85, 0.02, 1.05, 0.4);
  box("glass", 0, 1.95, L + 0.005, width - 0.2, 1.55, 0.02);
  box("glass", 0, 2.3, -L - 0.005, width - 0.4, 0.55, 0.02);
  box("dark", 0, 2.84, L + 0.01, width - 0.3, 0.26, 0.03);
  box("dark", 0, 0.42, L + 0.06, width - 0.04, 0.24, 0.14);
  box("dark", 0, 0.42, -L - 0.06, width - 0.04, 0.24, 0.14);
  box("dark", 0, 0.98, L + 0.12, 1.5, 0.06, 0.2);
  for (const s of [1, -1]) {
    box("dark", s * (W + 0.14), 2.55, L - 0.15, 0.05, 0.05, 0.3);
    box("dark", s * (W + 0.2), 2.3, L - 0.02, 0.07, 0.42, 0.12);
  }
  box("roof", 0, 3.11, -1.4, 2, 0.22, 3.4);
  box("roof", 0, 3.06, 2.9, 1.5, 0.12, 1.4);
  box("lamp", 0.93, 0.78, L + 0.005, 0.34, 0.14, 0.02);
  box("lamp", -0.93, 0.78, L + 0.005, 0.34, 0.14, 0.02);
  box("sign", 0, 2.84, L + 0.03, width - 0.55, 0.13, 0.01);
  for (const s of [1, -1])
    box("tail", s * 1.06, 1.05, -L - 0.005, 0.22, 0.48, 0.02);
  const materials = {
    white: paint(0xe9ebea),
    blue: paint(0x1d3f78),
    red: paint(0xc0262d),
    glass: paint(0x1c252b, 0.16, 0.55),
    dark: paint(0x222426, 0.7, 0.05),
    roof: paint(0xc4c8ca, 0.6, 0.1),
    lamp: paint(0xf2f0e6, 0.3, 0, {
      emissive: 0xfff6df,
      emissiveIntensity: 0.35,
    }),
    sign: paint(0x3a2a00, 0.4, 0, {
      emissive: 0xffa21a,
      emissiveIntensity: 0.9,
    }),
    tail: paint(0x8f1116, 0.35, 0.1, {
      emissive: 0xff2110,
      emissiveIntensity: 0.06,
    }),
  };
  const meshes = [...sets].map(([name, list]) => ({
    name,
    geometry: mergeGeometries(list),
    material: materials[name],
  }));
  const tyre = new T.CylinderGeometry(radius, radius, 0.3, 28).rotateZ(
    Math.PI / 2,
  );
  const hub = new T.CylinderGeometry(0.27, 0.27, 0.32, 18).rotateZ(Math.PI / 2);
  shared = {
    meshes,
    tyre,
    hub,
    rubber: paint(0x17181a, 0.85, 0),
    rim: paint(0xa7abae, 0.4, 0.6),
  };
  return shared;
}

export function createBus() {
  const { meshes, tyre, hub, rubber, rim } = parts();
  const root = new T.Group();
  root.name = "Bus";
  const body = new T.Group();
  root.add(body);
  let tail;
  for (const { name, geometry, material } of meshes) {
    const own = name === "tail" ? material.clone() : material;
    if (name === "tail") tail = own;
    const mesh = new T.Mesh(geometry, own);
    mesh.castShadow = name !== "glass" && name !== "sign" && name !== "lamp";
    mesh.receiveShadow = true;
    body.add(mesh);
  }
  const wheels = [];
  for (const z of axles)
    for (const s of [1, -1]) {
      const pivot = new T.Group();
      pivot.position.set(s * (width / 2 - 0.3), radius, z);
      const spin = new T.Group();
      spin.add(new T.Mesh(tyre, rubber), new T.Mesh(hub, rim));
      spin.children[0].castShadow = true;
      pivot.add(spin);
      root.add(pivot);
      wheels.push({ pivot, spin, front: z > 0 });
    }
  const orientation = new T.Matrix4();
  function update({
    x,
    y,
    z,
    angle,
    slope,
    steer = 0,
    travel = 0,
    brake = false,
  }) {
    root.position.set(x, y, z);
    orientation.makeRotationY(angle);
    if (slope) orientation.premultiply(slope);
    root.quaternion.setFromRotationMatrix(orientation);
    for (const w of wheels) {
      w.pivot.rotation.y = w.front ? Math.max(-0.6, Math.min(0.6, steer)) : 0;
      w.spin.rotation.x = (travel / radius) % (2 * Math.PI);
    }
    tail.emissiveIntensity = brake ? 2.2 : 0.06;
  }
  function dispose() {
    root.removeFromParent();
    tail.dispose();
  }
  return { root, update, dispose, length, width };
}
