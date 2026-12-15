import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

export const sawSpot = { x: 680, z: -250.3, angle: -1.55, reach: 2 };
export const sawTime = 2.3;

let parts;
function model() {
  if (parts) return parts;
  const box = (w, h, d, x, y, z, rx = 0) =>
    new T.BoxGeometry(w, h, d).rotateX(rx).translate(x, y, z);
  const tube = (r, l, x, y, z, axis) => {
    const g = new T.CylinderGeometry(r, r, l, 8);
    if (axis === "x") g.rotateZ(Math.PI / 2);
    if (axis === "z") g.rotateX(Math.PI / 2);
    return g.translate(x, y, z);
  };
  const strut = (side) =>
    new T.BoxGeometry(0.02, 0.16, 0.02)
      .rotateZ(-side * 1.05)
      .translate(side * 0.13, -0.035, 0);
  const paint = (color, list) =>
    list.map((g) => {
      const c = new T.Color(color),
        n = g.attributes.position.count;
      const rgb = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) c.toArray(rgb, i * 3);
      g.setAttribute("color", new T.BufferAttribute(rgb, 3));
      return g;
    });
  const plastic = mergeGeometries([
    ...paint(0xd8531b, [
      box(0.15, 0.17, 0.29, 0, -0.13, -0.02),
      box(0.13, 0.05, 0.2, 0, -0.035, -0.05),
      tube(0.019, 0.16, 0, -0.01, -0.19, "z"),
      box(0.03, 0.09, 0.03, 0, -0.06, -0.25),
    ]),
    ...paint(0x222325, [
      tube(0.016, 0.42, 0, 0, 0, "x"),
      strut(-1),
      strut(1),
      box(0.16, 0.06, 0.05, 0, -0.18, 0.155),
      box(0.06, 0.05, 0.06, 0.09, -0.12, -0.07),
      tube(0.024, 0.02, -0.083, -0.13, 0.04, "x"),
    ]),
  ]);
  const steel = mergeGeometries([
    ...paint(0xa7abaf, [box(0.018, 0.075, 0.47, 0, -0.17, 0.39)]),
    ...paint(0x3b3c3e, [box(0.013, 0.088, 0.49, 0, -0.17, 0.392)]),
  ]);
  parts = [
    [
      plastic,
      new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.6 }),
      "Chainsaw body",
    ],
    [
      steel,
      new T.MeshStandardMaterial({
        vertexColors: true,
        metalness: 0.65,
        roughness: 0.42,
      }),
      "Chainsaw bar",
    ],
  ];
  return parts;
}

// Origin is between the two grips, +z along the bar, +y up.
export function chainsaw() {
  const saw = new T.Group();
  saw.name = "Chainsaw";
  for (const [geometry, material, name] of model()) {
    const mesh = new T.Mesh(geometry, material);
    mesh.name = name;
    mesh.castShadow = true;
    saw.add(mesh);
  }
  return saw;
}

// The saw rests on its body and bar on the WCRI side of the steel fence,
// tipped to the slope under it.
export function restingSaw(ground) {
  const saw = chainsaw(),
    { x, z, angle } = sawSpot;
  const fx = Math.sin(angle),
    fz = Math.cos(angle);
  const at = (along, across) =>
    ground(x + fx * along + fz * across, z + fz * along - fx * across);
  const pitch = Math.atan2(at(-0.3, 0) - at(0.45, 0), 0.75),
    roll = Math.atan2(at(0, 0.15) - at(0, -0.15), 0.3);
  saw.position.set(x, at(0, 0) + 0.215, z);
  saw.rotation.set(pitch, angle, roll, "YXZ");
  saw.traverse((o) => {
    if (o.isMesh) o.receiveShadow = true;
  });
  return saw;
}

const left = new T.Vector3(),
  right = new T.Vector3();
// Grips sit between the hands in body space, the bar along the body's
// forward axis, dipped into the cut while sawing.
export function holdSaw(saw, body, hands, p, time) {
  hands[0].updateWorldMatrix(true, false);
  hands[1].updateWorldMatrix(true, false);
  body.worldToLocal(left.setFromMatrixPosition(hands[0].matrixWorld));
  body.worldToLocal(right.setFromMatrixPosition(hands[1].matrixWorld));
  saw.position.addVectors(left, right).multiplyScalar(0.5);
  const shake = p.sawing ? 0.006 : 0;
  saw.position.x += Math.sin(time * 91) * shake;
  saw.position.y += Math.sin(time * 77) * shake;
  saw.rotation.set(p.sawing ? 0.32 : 0.12, 0, 0);
}

// A two-stroke idle under the cut. Gain stays low until the bar bites.
export function sawSound(audio) {
  const engine = audio.createOscillator(),
    beat = audio.createOscillator(),
    depth = audio.createGain(),
    pulse = audio.createGain(),
    level = audio.createGain(),
    tone = audio.createBiquadFilter();
  engine.type = "sawtooth";
  engine.frequency.value = 58;
  beat.frequency.value = 29;
  depth.gain.value = 0.4;
  pulse.gain.value = 0.6;
  tone.type = "lowpass";
  tone.frequency.value = 900;
  level.gain.value = 0;
  beat.connect(depth).connect(pulse.gain);
  engine.connect(tone).connect(pulse).connect(level).connect(audio.destination);
  engine.start();
  beat.start();
  return {
    set(on, cutting) {
      const t = audio.currentTime;
      level.gain.setTargetAtTime(on ? (cutting ? 0.05 : 0.012) : 0, t, 0.08);
      engine.frequency.setTargetAtTime(cutting ? 148 : 58, t, 0.15);
      tone.frequency.setTargetAtTime(cutting ? 2600 : 900, t, 0.15);
    },
  };
}
