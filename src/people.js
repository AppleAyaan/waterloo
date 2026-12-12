import { delta, groundY } from "./motion";
import { studentPose } from "./pose";
import * as T from "three";
import { clone } from "three/addons/utils/SkeletonUtils.js";
import { Build, PI, canvas, rand } from "./build";
import { scooters } from "./places";
function scooter() {
  const b = new Build(),
    black = 0x1d2122,
    lime = 0x84db16;
  for (const z of [-0.47, 0.47]) {
    b.pole(0, 0.154, z, 0.302, 0.083, black, 0, 0, PI / 2);
    b.pole(0, 0.154, z, 0.18, 0.095, 0xacb3af, 0, 0, PI / 2);
    b.pole(0, 0.154, z, 0.107, 0.115, black, 0, 0, PI / 2);
  }
  b.box(0, 0.135, 0, 0.2, 0.083, 0.85, lime);
  b.box(0, 0.182, 0, 0.195, 0.022, 0.81, black);
  b.tube([0, 0.15, 0.47], [0, 1.24, 0.365], 0.069, lime);
  b.tube([0, 0.14, 0.24], [0, 0.44, 0.44], 0.092, black);
  b.box(0, 0.83, 0.45, 0.098, 0.48, 0.068, 0xf2f6e9, 0, -0.097);
  b.pole(0, 1.23, 0.365, 0.047, 0.58, black, 0, 0, PI / 2);
  for (const side of [-1, 1]) {
    b.pole(side * 0.202, 1.23, 0.365, 0.056, 0.157, 0x161919, 0, 0, PI / 2);
    b.tube(
      [side * 0.133, 1.215, 0.373],
      [side * 0.252, 1.189, 0.413],
      0.013,
      0x44484c,
    );
  }
  b.box(0, 1.26, 0.366, 0.119, 0.08, 0.129, black);
  b.box(0, 1.24, 0.437, 0.08, 0.042, 0.019, 0xfaf6c1);
  b.sign(0.102, 0.134, 0, 0.32, 0.074, PI / 2, "Lime", "#88d930", "#172719");
  return b.finish();
}
function shadow() {
  const map = canvas(128, 128, (g) => {
    const r = g.createRadialGradient(64, 64, 9, 64, 64, 64);
    r.addColorStop(0, "#19140790");
    r.addColorStop(1, "#19140700");
    g.fillStyle = r;
    g.fillRect(0, 0, 128, 128);
  });
  const mesh = new T.Mesh(
    new T.PlaneGeometry(1.1, 0.85),
    new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false }),
  );
  mesh.rotation.x = -PI / 2;
  mesh.position.y = 0.043;
  return mesh;
}
export function human(scene, gltf, p, parked = scooters) {
  const body = gltf.scene,
    root = new T.Group(),
    bike = scooter();
  root.add(body, shadow(), bike);
  scene.add(root);
  for (const s of parked) {
    s.object = bike.clone();
    s.object.position.set(s.x, groundY(s.x, s.z), s.z);
    s.object.rotation.y = s.angle;
    scene.add(s.object);
  }
  body.traverse((o) => {
    if (o.isMesh) o.castShadow = o.receiveShadow = true;
  });
  const animate = studentPose(gltf, p);
  const update = (dt) => {
    root.position.set(0, 0, 0);
    root.rotation.set(0, 0, 0);
    animate(dt);
    bike.visible = !!p.board;
    if (p.board) {
      const t = p.ride;
      if (p.state === "mount") {
        const dx = p.board.x - p.x,
          dz = p.board.z - p.z;
        bike.position.set(
          dx * Math.cos(p.angle) - dz * Math.sin(p.angle),
          0,
          dx * Math.sin(p.angle) + dz * Math.cos(p.angle),
        );
        bike.rotation.y = delta(p.angle, p.board.angle) * (1 - t);
      } else {
        bike.position.set(0, 0, 0);
        bike.rotation.y = 0;
        if (p.state === "dismount") body.position.x = 0.58 * (1 - t);
      }
    }
    root.position.set(p.x, p.indoor ? 0 : (p.y ?? groundY(p.x, p.z)), p.z);
    root.rotation.set(0, p.angle, p.lean, "YXZ");
    for (const s of parked) {
      s.object.visible = s !== p.board;
      s.object.position.set(s.x, groundY(s.x, s.z), s.z);
      s.object.rotation.y = s.angle;
    }
  };
  update(0);
  update.root = root;
  update.avatar = body;
  return update;
}
// Reuse the same skin, skeleton layout and texture atlas for each coat.
// Only a small RGB stream varies. Hands, face and shoes keep their colours.
function crowdCoats(asset) {
  const mesh = asset.scene.getObjectByProperty("isSkinnedMesh", true);
  const count = mesh.geometry.attributes.position.count;
  const point = new T.Vector3();
  const coat = [];
  asset.scene.updateMatrixWorld();
  for (let i = 0; i < count; i++) {
    mesh.getVertexPosition(i, point);
    if (point.y > 0.844 && point.y < 1.485 && Math.abs(point.x) < 0.554)
      coat.push(i);
  }
  const material = mesh.material.clone();
  material.vertexColors = true;
  return [0x995746, 0xf4eee2, 0x5a839e, 0x404652, 0xd3a66d, 0x638976].map(
    (tint) => {
      const colour = new T.Color(tint);
      const colours = new T.BufferAttribute(
        new Uint8Array(count * 3).fill(255),
        3,
        true,
      );
      for (const i of coat) colours.setXYZ(i, colour.r, colour.g, colour.b);
      const geometry = new T.BufferGeometry();
      geometry.setIndex(mesh.geometry.index);
      for (const [name, attr] of Object.entries(mesh.geometry.attributes))
        geometry.setAttribute(name, attr);
      geometry.setAttribute("color", colours);
      return { geometry, material };
    },
  );
}

export function crowd(world, asset, data) {
  const paths = data.paths
    .filter(([t, p]) => t === "footway" && p.length > 1)
    .flatMap(([, p]) => p.slice(1).map((v, i) => [p[i], v]))
    .filter(([a, b]) => Math.hypot(a[0] - b[0], a[1] - b[1]) > 21)
    .filter(([a, b]) =>
      [a, b].every(([x, z]) => x < 18 || x > 131 || z < 161 || z > 263),
    );
  const people = [];
  const coats = crowdCoats(asset);
  for (const [a, b] of [
    [
      [244, -109],
      [275, -109],
    ],
    [
      [259, -115],
      [259, -76],
    ],
    [
      [254, -110],
      [239, -107],
    ],
    [
      [247, -110.6],
      [266, -113.5],
    ],
    [
      [245, -103.7],
      [269, -102.4],
    ],
    [
      [425, 63.18],
      [463, 62.43],
    ],
    [
      [437, 74.1],
      [462, 74.1],
    ],
    [
      [48, -52],
      [75, -52],
    ],
    [
      [41.741, 226.371],
      [90.637, 226.463],
    ],
    [
      [390, 19],
      [428, 19],
    ],
    [
      [-9, -109],
      [-9, -141],
    ],
    [
      [114.38, 207.231],
      [123.482, 255.13],
    ],
    [
      [103.718, 200.068],
      [87.445, 251.473],
    ],
    [
      [43.283, 214.237],
      [80.921, 214.275],
    ],
    [
      [60.517, 232.916],
      [60.517, 212.384],
    ],
    [
      [69.977, 260.321],
      [62.564, 251.576],
    ],
    ...paths.filter(() => rand() < 0.36).slice(0, 85),
  ]) {
    const o = clone(asset.scene),
      coat = coats[Math.floor(rand() * coats.length)],
      scale = 0.92 + rand() * 0.12,
      t = rand() * 2,
      speed = 1.1 + rand() * 0.52,
      stroll = speed < 1.41,
      mixer = new T.AnimationMixer(o),
      walk = mixer
        .clipAction(
          asset.animations.find((a) => a.name === (stroll ? "stroll" : "walk")),
        )
        .play();
    o.traverse((c) => {
      if (c.isSkinnedMesh) {
        c.castShadow = true;
        c.material = coat.material;
        c.geometry = coat.geometry;
      }
    });
    o.scale.multiplyScalar(scale);
    world.add(o);
    people.push({
      o,
      a,
      b,
      mixer,
      t,
      speed,
      len: Math.hypot(a[0] - b[0], a[1] - b[1]),
      heading: Math.atan2(b[0] - a[0], b[1] - a[1]),
      rate:
        (speed * walk.getClip().duration) / ((stroll ? 1.41 : 1.58) * scale),
      elapsed: t,
    });
  }
  return (dt, p) => {
    for (const n of people) {
      const { a, b, o } = n;
      n.t = (n.t + (dt * n.speed) / n.len) % 2;
      const k = 1 - Math.abs(1 - n.t);
      o.position.set(a[0] + (b[0] - a[0]) * k, 0, a[1] + (b[1] - a[1]) * k);
      const distance = Math.hypot(o.position.x - p.x, o.position.z - p.z);
      const justVisible = !o.visible;
      o.visible = distance < 93;
      n.elapsed += dt;
      if (!o.visible) continue;
      o.position.y = groundY(o.position.x, o.position.z);
      const end = Math.round(n.t);
      const u = T.MathUtils.smoothstep(
        ((n.t - end) * n.len) / n.speed,
        -0.23,
        0.23,
      );
      o.rotation.y = n.heading + (end - 1 + u) * PI;
      if (distance > 36 && n.elapsed < 1 / 12 && !justVisible) continue;
      n.mixer.update(n.elapsed * n.rate);
      n.elapsed = 0;
    }
  };
}
