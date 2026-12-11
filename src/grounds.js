import { vehicle, station as platform } from "./ion";
import { plazaFloor } from "./set-dressing";
import * as T from "three";
import { Build, PI, textures as tx, rand } from "./build";
import { architecture } from "./architecture";
export function width(type) {
  return (
    {
      secondary: 11,
      primary: 13,
      tertiary: 8,
      residential: 7,
      unclassified: 7,
      service: 5,
      cycleway: 3.5,
      pedestrian: 5,
      platform: 4,
    }[type] || 2.45
  );
}
function road(b, p, t) {
  const w = width(t),
    m = w >= 5 && t !== "pedestrian" ? tx.road : tx.path;
  for (let i = 1; i < p.length; i++) {
    let [x, z] = p[i - 1],
      [u, v] = p[i],
      dx = u - x,
      dz = v - z,
      len = Math.hypot(dx, dz);
    if (len < 0.08) continue;
    const a = (dx / len) * w * 0.5,
      c = (dz / len) * w * 0.5,
      h = m === tx.road ? 0.012 : 0.023;
    x -= a * 0.22;
    u += a * 0.22;
    z -= c * 0.22;
    v += c * 0.22;
    b.floor(
      [
        [x - c, z + a],
        [u - c, v + a],
        [u + c, v - a],
        [x + c, z - a],
      ],
      h,
      m,
    );
    if (w >= 7) {
      b.line([x, z], [u, v], 0.022, 0.09, 0.014, 0xdba94e);
      for (const s of [1, -1])
        b.line(
          [x + s * c, z - s * a],
          [u + s * c, v - s * a],
          0.038,
          0.18,
          0.085,
          0xa8a7a1,
        );
    }
  }
}
function bench(b, x, z) {
  b.contact(x, z, 3.2, 1.34);
  for (let i = 0; i < 6; i++)
    b.box(x, 0.48, z - 0.24 + 0.094 * i, 1.9, 0.065, 0.078, 0x925333);
  for (let i = 0; i < 4; i++)
    b.box(
      x,
      0.65 + i * 0.09,
      z - 0.26 - i * 0.012,
      1.9,
      0.074,
      0.042,
      0x935337,
    );
  for (const s of [-0.74, 0.74]) {
    b.box(x + s, 0.23, z, 0.085, 0.46, 0.44, 0x303233);
    b.box(x + s, 0.67, z - 0.27, 0.07, 0.6, 0.055, 0x303233, 0, -0.12);
  }
  b.walls.rect(x, z, 1.9, 0.58, false);
}
export function outdoors(data) {
  const b = new Build(75);
  b.floor(
    [
      [-1400, -1400],
      [1400, -1400],
      [1400, 1400],
      [-1400, 1400],
    ],
    -0.018,
    tx.grass,
  );
  for (const p of data.water) {
    b.floor(p, 0.002, tx.water);
    b.walls.poly(p);
  }
  for (const p of data.lots) b.floor(p, 0.006, tx.road);
  for (const [t, p] of data.paths) road(b, p, t);
  plazaFloor(b);
  b.floor(
    [
      [237, -116.5],
      [244, -116.7],
      [260, -119.8],
      [269, -113.4],
      [280, -111.9],
      [280, -105.4],
      [263, -105.5],
      [258, -101.9],
      [237, -101.9],
    ],
    0.033,
    tx.pavers,
  );
  for (let x = 246; x < 280; x += 8)
    b.line([x, -111.9], [x, -105.5], 0.035, 0.094, 0.005, 0x94806c);
  for (let x of [244, 254, 266]) {
    b.box(x, 0.039, -110.7, 0.47, 0.01, 0.47, 0x505455);
    for (let i = 0; i < 8; i++)
      b.box(x - 0.185 + 0.051 * i, 0.045, -110.7, 0.024, 0.005, 0.41, 0x1e2828);
  }
  b.floor(
    [
      [437, 60],
      [470, 60],
      [470, 66],
      [437, 66],
    ],
    0.028,
    tx.path,
  );
  for (const [x, z] of [...data.benches, [262, -113.9], [255, -101.4]])
    bench(b, x, z);
  for (const [x, z] of data.lights) {
    b.pole(x, 2.52, z, 0.12, 5, 0x303535);
    b.pole(x, 5.1, z, 0.53, 0.23, 0xfdf5d4);
    b.pole(x, 5.24, z, 0.71, 0.085, 0x273033);
    b.walls.add([x, z], [x, z], 0.085);
  }
  for (let i = 0; i < 9; i++) {
    const x = 243 + i * 1.31;
    for (const s of [-1, 1])
      b.pole(x, 0.43, -113.5 + s * 0.39, 0.053, 0.86, 0x757e7d);
    b.box(x, 0.84, -113.5, 0.055, 0.059, 0.81, 0x757e7d);
  }
  for (let x = 244; x < 255; x += 1.5) b.contact(x, -113.41, 2.9, 2.66);
  for (let x = 244; x < 249; x += 1.5) b.contact(x, -102.86, 2.2, 2.7);
  for (let x = 254; x < 257; x++) b.contact(x, -99, 2.8, 2.44);
  for (let [x, z] of [
    [38, -48],
    [78, -49],
    [80, -42],
    [50, 230],
    [85, 225],
    [251, -95],
    [257, -97],
    [270, -115],
    [423, 90],
    [418, 72],
    [-9, -135],
  ]) {
    data.trees.push([x, z]);
    b.contact(x, z, 5.8, 5.35);
  }
  architecture(b, data);
  const track = train(b, data);
  const group = b.finish();
  // Static geometry is batched in campus coordinates. Keep distant silhouettes
  // while omitting small trim, furniture and sign text as they recede into fog.
  const cells = group.children.filter((o) => o.isMesh);
  function visibility(position, mobile) {
    for (const mesh of cells) {
      if (mesh.isInstancedMesh) {
        const r =
          mesh.geometry.type === "CylinderGeometry" ? 96 : mobile ? 121 : 173;
        mesh.visible = mesh.boundingBox.distanceToPoint(position) < r;
      } else if (mesh.geometry.type === "PlaneGeometry") {
        mesh.visible = mesh.position.distanceToSquared(position) < 95 ** 2;
      } else {
        mesh.visible =
          mesh.geometry.boundingBox.distanceToPoint(position) <
          (mobile ? 245 : 340);
      }
    }
  }
  return { group, walls: b.walls, track, visibility };
}
function train(b, data) {
  const points = data.rail
    .flat()
    .filter(([x, z]) => z > -800 && z < 800)
    .sort((a, c) => a[1] - c[1]);
  const curve = new T.CatmullRomCurve3(
    points.map(([x, z]) => new T.Vector3(x, 0, z)),
  );
  const length = curve.getLength(),
    sample = (d) => curve.getPointAt(Math.max(0, Math.min(1, d / length)));
  const shift = (a, u, r) => [a.x + u.z * r, a.z - u.x * r];
  let station = 0;
  for (let i = 0; i < length - 3; i += 3) {
    const a = sample(i),
      c = sample(i + 3),
      u = c.clone().sub(a).normalize();
    if (a.z < -125) station = i;
    for (let k of [0, -6.5]) {
      const seg = (r, y, w, h, col) =>
        b.line(shift(a, u, r), shift(c, u, r), y, w, h, col);
      seg(k, 0.01, 3.2, 0.05, 0x776e65);
      for (let j of [-0.72, 0.72]) seg(k + j, 0.074, 0.09, 0.096, 0xa4a7a4);
      if (Math.abs(a.z + 125) < 85)
        for (let j = 0; j < 5; j++) {
          b.box(
            a.x + u.z * k + u.x * j * 0.6,
            0.046,
            a.z - u.x * k + u.z * j * 0.6,
            2.48,
            0.064,
            0.19,
            0x514d44,
            Math.atan2(u.x, u.z),
          );
        }
      seg(k, 5.7, 0.027, 0.027, 0x25272a);
    }
    if (i % 24 === 0) {
      b.pole(a.x + 3.6, 3.35, a.z, 0.17, 6.7, 0x5c676b);
      b.box(a.x - 1.6, 6, a.z, 10.6, 0.11, 0.12, 0x687477);
    }
    if (a.z > -162 && a.z < -88) {
      for (let k of [-9.43, 3.35]) {
        b.line(shift(a, u, k), shift(c, u, k), 0.1, 2.95, 0.18, 0xc2bfb4);
        b.line(
          shift(a, u, k - Math.sign(k) * 1.32),
          shift(c, u, k - Math.sign(k) * 1.32),
          0.197,
          0.26,
          0.015,
          0xf9c432,
        );
        if (k > 0) {
          if (i % 9 === 0)
            b.pole(
              ...[a.x + u.z * k, 1.7, a.z - u.x * k],
              0.14,
              3.46,
              0x51565a,
            );
          segRoof(b, shift(a, u, k), shift(c, u, k));
        }
      }
    }
  }
  platform(b);
  const cars = Array.from({ length: 5 }, (_, i) => vehicle(i));
  b.group.add(...cars);
  let elapsed = 0;
  return (dt, player, sound) => {
    if (
      elapsed < 12.6 &&
      elapsed + dt >= 12.6 &&
      player &&
      Math.hypot(player.x - 314, player.z + 125) < 88
    ) {
      sound(810, 0.84, 0.072);
      sound(1215, 0.69, 0.025);
    }
    elapsed = ((elapsed + dt + 38) % 76) - 38;
    const time = elapsed - 9;
    const seconds = Math.max(0, Math.abs(time) - 4);
    const progress =
      Math.sign(time) *
      (seconds < 6 ? seconds * seconds * 1.04 : 37.44 + 12.48 * (seconds - 6));
    const d = station + 12 + progress;
    cars.forEach((g, i) => {
      const at = d - i * 6.04;
      const start = sample(at),
        end = sample(at + 0.5);
      const tangent = end.clone().sub(start).normalize();
      g.position.set(start.x - 6.5 * tangent.z, 0, start.z + 6.5 * tangent.x);
      g.lookAt(g.position.clone().add(tangent));
      g.visible =
        player && Math.hypot(player.x - start.x, player.z - start.z) < 175;
    });
  };
}
function segRoof(b, a, c) {
  b.line(a, c, 3.48, 3.12, 0.16, 0x497ca0);
}
export function forest(world, data, models) {
  const groups = new Map();
  const trees = [
    ...data.trees,
    [255, -95],
    [263, -117],
    [270, -101],
    [250, -122],
    [261, -83],
    [277, -126],
  ];
  for (const [x, z] of trees) {
    const k =
      Math.floor(x / 70) +
      "," +
      Math.floor(z / 70) +
      "," +
      Math.floor(rand() * 3);
    if (!groups.has(k)) groups.set(k, []);
    const m = new T.Matrix4()
      .makeRotationY(rand() * PI * 2)
      .scale(new T.Vector3().setScalar(0.59 + rand() * 0.42))
      .setPosition(x, 0, z);
    groups.get(k).push(m);
    world.walls.add([x, z], [x, z], 0.18);
  }
  for (const [k, list] of groups) {
    const model = models[+k.split(",")[2]].scene;
    model.updateMatrixWorld(true);
    model.traverse((o) => {
      if (!o.isMesh || o.material.name.includes("autumn")) return;
      // Thin only foliage obstructing the camera. Keep distant trees and their shadows intact.
      if (
        o.material.isMeshStandardMaterial &&
        /leaves|needles|twig/.test(o.material.name)
      ) {
        o.material.onBeforeCompile = (shader) => {
          shader.fragmentShader = shader.fragmentShader.replace(
            "#include <alphatest_fragment>",
            `
            #include <alphatest_fragment>
            float foreground=1.0-smoothstep(5.45,7.4,vViewPosition.z);
            float middle=1.0-smoothstep(1.0,2.6,length(vViewPosition.xy));
            float threshold=fract(52.982 * fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
            if (threshold < foreground*middle) discard;
          `,
          );
        };
      }
      const mesh = new T.InstancedMesh(o.geometry, o.material, list.length);
      list.forEach((m, i) =>
        mesh.setMatrixAt(i, m.clone().multiply(o.matrixWorld)),
      );
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.computeBoundingSphere();
      mesh.userData.tree = true;
      world.group.add(mesh);
    });
  }
}
