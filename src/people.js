import { groundY } from "./motion";
import { contactSolver, poseSampler } from "./pose";
import * as T from "three";
import { clone } from "three/addons/utils/SkeletonUtils.js";
import { Build, PI, canvas, rand } from "./build";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { clamp, damp, delta } from "./motion";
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
function backpack(chest) {
  const bag = new T.Group();
  const weave = canvas(256, 256, (g) => {
    g.fillStyle = "#e1e1e1";
    g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 128; i++)
      for (let j = 0; j < 128; j++) {
        const level = (i + j) % 2 ? 168 : 242;
        g.fillStyle = "rgb(" + [level, level, level].join(",") + ")";
        g.fillRect(i * 2, j * 2, 1.5, 1.8);
      }
    g.strokeStyle = "#aaaaaa";
    g.lineWidth = 1;
    g.setLineDash([3, 3]);
    g.strokeRect(21, 22, 214, 212);
  });
  weave.anisotropy = 4;
  function fabric(x, y, z, w, h, d, r, c) {
    const o = new T.Mesh(
      new RoundedBoxGeometry(w, h, d, w > 0.2 ? 3 : 1, r),
      new T.MeshStandardMaterial({
        color: c,
        map: w > 0.2 ? weave : null,
        roughness: 0.83,
      }),
    );
    o.position.set(x, y, z);
    o.castShadow = true;
    bag.add(o);
    return o;
  }
  fabric(0, 0, 0, 0.36, 0.474, 0.19, 0.076, 0x222833);
  fabric(0, -0.083, -0.079, 0.302, 0.216, 0.105, 0.043, 0x363b42);
  fabric(0, -0.053, -0.135, 0.236, 0.013, 0.008, 0.003, 0x111417);
  fabric(0.093, -0.073, -0.142, 0.012, 0.042, 0.01, 0.004, 0xbba568);
  fabric(0, 0.09, -0.093, 0.126, 0.048, 0.01, 0.004, 0x14191b);
  for (let i = 0; i < 4; i++)
    fabric(
      (i - 1.5) * 0.022,
      0.09,
      -0.1,
      0.022,
      0.022,
      0.007,
      0.002,
      [0xffed84, 0xffda4b, 0xffc706, 0xeb9e00][i],
    );
  for (const s of [-1, 1]) {
    fabric(
      s * 0.147,
      0.162,
      0.152,
      0.061,
      0.105,
      0.29,
      0.034,
      0x20252b,
    ).rotation.x = 0.03;
    fabric(
      s * 0.15,
      -0.022,
      0.275,
      0.045,
      0.39,
      0.044,
      0.018,
      0x22272b,
    ).rotation.x = 0.29;
    fabric(s * 0.178, -0.117, 0, 0.04, 0.152, 0.109, 0.017, 0x313941);
  }
  fabric(0, 0.233, 0, 0.136, 0.021, 0.028, 0.009, 0x11151f);
  fabric(0.176, -0.135, 0, 0.074, 0.16, 0.151, 0.033, 0x202432);
  const flask = new T.Mesh(
    new T.CylinderGeometry(0.031, 0.032, 0.156, 16),
    new T.MeshStandardMaterial({
      color: 0x789891,
      metalness: 0.52,
      roughness: 0.32,
    }),
  );
  flask.position.set(0.181, -0.036, 0.004);
  bag.add(flask);
  fabric(0.181, 0.047, 0.004, 0.064, 0.032, 0.061, 0.014, 0x181b22);
  fabric(
    -0.133,
    0.014,
    -0.111,
    0.015,
    0.051,
    0.011,
    0.003,
    0x9c8861,
  ).rotation.z = -0.18;
  bag.position.set(0, 1.26, -0.195);
  chest.updateWorldMatrix(true, false);
  chest.attach(bag);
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
  const mixer = new T.AnimationMixer(body),
    actions = {};
  for (const clip of gltf.animations) {
    const action = mixer.clipAction(clip);
    action.setEffectiveWeight(0);
    action.play();
    actions[clip.name] = action;
  }
  const bones = {};
  body.traverse((o) => {
    if (o.isBone) bones[o.name] = o;
  });
  if (bones.chest) backpack(bones.chest);
  const q = new T.Quaternion(),
    v = new T.Vector3(),
    parent = new T.Quaternion();
  // Apply offsets in character space so left and right mirrored bone axes behave alike.
  function rotate(name, x, z = 0) {
    const bone = bones[name];
    if (!bone) return;
    bone.parent.getWorldQuaternion(parent);
    q.setFromEuler(new T.Euler(x, 0, z));
    bone.quaternion.premultiply(
      parent.clone().invert().multiply(q).multiply(parent),
    );
  }
  const sample = poseSampler(mixer, bones);
  const grip = contactSolver(bones);
  let brake = 0;
  let walk = 0,
    run = 0,
    wave = 0,
    look = 0;

  const update = (dt) => {
    root.position.set(0, 0, 0);
    root.rotation.set(0, 0, 0);
    body.position.set(0, 0, 0);
    body.rotation.set(0, 0, 0);

    const standing = p.state === "idle";
    walk = damp(walk, p.board ? 0 : clamp(p.speed / 1.3, 0, 1), 16, dt);
    run = damp(run, p.board ? 0 : clamp((p.speed - 2.1) / 2.4, 0, 1), 10, dt);
    wave = damp(wave, standing && p.waving > 0 ? 1 : 0, 10, dt);
    look = damp(
      look,
      standing && p.time > 5 && p.time % 12 < 5 && wave < 0.001 ? 1 : 0,
      4,
      dt,
    );
    p.waving = Math.max(0, (p.waving || 0) - dt);
    actions.walk.time = (p.stride % 1) * actions.walk.getClip().duration;
    actions.walk.paused = true;
    actions.walk.weight = walk;
    actions.wave.weight = wave * (1 - walk);
    actions.look_around.weight = look * (1 - walk) * (1 - wave);
    actions.idle.weight = (1 - walk) * (1 - wave) * (1 - look);
    if (wave < 0.001) {
      wave = 0;
      actions.wave.time = 0;
    }
    sample(dt);
    const cycle = p.stride * PI * 2;
    if (run > 0.001) {
      rotate("spine", run * 0.19);
      for (const s of ["L", "R"]) {
        const swing = Math.sin(cycle) * (s === "L" ? 1 : -1);
        rotate("thigh_" + s, run * (0.29 * swing - 0.13));
        rotate("calf_" + s, run * (0.28 + 0.55 * Math.max(0, -swing)));
        rotate("upperarm_" + s, run * (-0.31 * swing + 0.43));
        rotate("forearm_" + s, -run * 1.05);
      }
      body.position.y += run * 0.055 * Math.abs(Math.sin(cycle));
    }
    bike.visible = !!p.board;
    if (p.board) {
      const t = p.ride;
      brake = damp(brake, p.state === "brake" ? 1 : 0, 10, dt);
      rotate("spine", t * (0.121 - 0.163 * brake));
      body.position.y += (0.107 - 0.032 * brake) * t;
      body.position.z = (-0.087 - 0.023 * brake) * t;
      grip(t, brake);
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
  update.root = root;
  update.avatar = body;
  return update;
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
      mixer = new T.AnimationMixer(o),
      walk = mixer
        .clipAction(asset.animations.find((a) => a.name === "walk"))
        .play();
    o.traverse((c) => {
      if (c.isMesh) {
        c.castShadow = true;
        c.material = c.material.clone();
        c.material.color.set(
          [0x9b6e5a, 0xf4eee2, 0x65819f, 0x414754, 0xb9a87b][
            Math.floor(rand() * 5)
          ],
        );
      }
    });
    o.scale.multiplyScalar(0.92 + rand() * 0.12);
    world.add(o);
    people.push({
      o,
      a,
      b,
      mixer,
      walk,
      t: rand() * 2,
      len: Math.hypot(a[0] - b[0], a[1] - b[1]),
      speed: 1.1 + rand() * 0.52,
    });
  }
  return (dt, p) => {
    for (const n of people) {
      const { a, b, o } = n;
      n.t = (n.t + (dt * n.speed) / n.len) % 2;
      const k = 1 - Math.abs(1 - n.t);
      o.position.set(a[0] + (b[0] - a[0]) * k, 0, a[1] + (b[1] - a[1]) * k);
      o.position.y = groundY(o.position.x, o.position.z);
      o.visible = Math.hypot(o.position.x - p.x, o.position.z - p.z) < 93;
      if (o.visible) {
        o.rotation.y =
          Math.atan2(b[0] - a[0], b[1] - a[1]) + (n.t > 1 ? PI : 0);
        n.mixer.update((dt * n.speed) / 1.58);
      }
    }
  };
}
