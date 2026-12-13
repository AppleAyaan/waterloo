import { holdOrder } from "./coffee-order.js";
import { tapPhase, tapWeight } from "./ion-fare.js";
import { Matrix4, Quaternion, Vector3 } from "three";
import { maxSteer, seatLayout, steeringRotation } from "./car-layout.js";
import { gestureTiming } from "./gesture-timing.js";

// Keys in the character's upright frame, +Z forward. Hand arcs were blocked
// against KinemIQ's cross, jab and chest reaction, then re-timed to start
// and finish in the current locomotion pose instead of a fixed guard.
// time, pelvis Y/Z, torso pitch/yaw/roll, two wrist XYZs, palm roll, closure
// prettier-ignore
const strike = [
  [0,      0,     0,     0,    0,     0, -.23, .86, .06, .22, .87, .05, 0,  0],
  [.072, -.026, -.018, .044, -.104, .028, -.28, 1.02,.19, .23, 1.1, .22, .04,.36],
  [.147, -.042, -.015, .081, -.216, .032, -.25, 1.27,.27, .17, 1.35,.32, .12,.87],
  [.204, -.037, .019,  .128,  .092,-.012, -.18, 1.34,.47, .17, 1.38,.29, .55,1],
  [gestureTiming.punch.contact, -.021,.06,.166,.545,-.076, -.041,1.375,.754, .21,1.32,.24, 1,1],
  [.302, -.026, .066,  .181, .553,-.082, -.03,1.359,.702, .22, 1.30,.22, .94,1],
  [.389, -.045, .042,  .129, .287,-.044, -.124,1.29,.443, .224,1.30,.244,.54,.94],
  [.47,  -.032, .008,  .079, .016,-.009, -.217,1.273,.287,.21, 1.27,.25, .11,.72],
  [.596, -.009,-.012,  .011,-.081, .018, -.275,1.015,.158,.231,1.01,.17, .04,.16],
  [gestureTiming.punch.duration, 0,0,0,0,0,-.23,.86,.06,.22,.87,.05,0,0],
];
// prettier-ignore
const recoil = [
  [0,     0,     0,    0,    0,     0,    -.23,.86, .04,.22,.86, .06,0,0],
  [.072, -.017,-.039,-.182,-.119, .071, -.312,.896, .06,.29,.901,.05,0,.08],
  [.127, -.05, -.078,-.245,-.201, .105, -.355,1.005,.16,.33,1.026,.12,0,.24],
  [.187, -.081,-.098,-.118,-.144, .083, -.322,1.136,.22,.34,1.116,.23,0,.34],
  [.308, -.098,-.067, .191, .062, .021, -.229,1.203,.267,.19,1.26,.31,0,.39],
  [.446, -.046,-.021, .141, .118,-.046, -.221,1.087,.21,.2,1.162,.24,0,.26],
  [.573, -.01,  .005, .012, .022,-.018, -.254,.915, .09,.23,.951,.11,0,.1],
  [gestureTiming.react.duration,0,0,0,0,0,-.23,.86,.04,.22,.86,.06,0,0],
];
// prettier-ignore
const toss = [
  [0,     0,     0,    0,    0,     0,    -.23,.86, .06,.22,.87, .05,0,0],
  [.12, -.02,  -.01, .1,  -.12,  .02,  -.25,.78,-.12,.22,.86, .04,0,.62],
  [.24, -.035,  .01, .13, -.05,  .01,  -.19,.92, .2, .21,.87, .06,0,.62],
  [gestureTiming.toss.contact, -.025,.03,.07,.1,-.01, -.12,1.18,.5,.21,.88,.08,0,.08],
  [.5,  -.012,  .02, .04,  .08, -.01,  -.14,1.2, .46,.22,.87, .07,0,0],
  [.66, -.004,  .005,.015, .02,  0,    -.2, 1.0, .2, .22,.87, .06,0,0],
  [gestureTiming.toss.duration,0,0,0,0,0,-.23,.86,.06,.22,.87,.05,0,0],
];
// prettier-ignore
const shove = [
  [0,     0,     0,    0,    0,    0,   -.23,.86, .06,.22,.87, .05,0,0],
  [.1,  -.02, -.02,  .02,   0,    0,   -.2, 1.13,.2, .2, 1.13,.2, 0,.2],
  [gestureTiming.shove.contact, -.035,.07,.15,0,0, -.17,1.22,.52,.17,1.22,.52,0,0],
  [.32, -.025, .05,  .1,    0,    0,   -.18,1.2, .43,.18,1.2, .43,0,0],
  [.45, -.01,  .01,  .03,   0,    0,   -.22,1.0, .18,.21,1.0, .17,0,0],
  [gestureTiming.shove.duration,0,0,0,0,0,-.23,.86,.06,.22,.87,.05,0,0],
];
// prettier-ignore
const barge = [
  [0,     0,     0,    0,    0,    0,   -.23,.86, .06,.22,.87, .05,0,0],
  [.08, -.02,  .01,  .1,  -.35,  .1,   -.12,1.2, .16,.17,1.06,.13,0,.8],
  [gestureTiming.barge.contact, -.035,.04,.16,-.55,.16, -.1,1.22,.2,.15,1.08,.15,0,.9],
  [.3,  -.02,  .02,  .08, -.3,   .08,  -.15,1.12,.14,.19,1.0, .1, 0,.6],
  [gestureTiming.barge.duration,0,0,0,0,0,-.23,.86,.06,.22,.87,.05,0,0],
];
// prettier-ignore
const stagger = [
  [0,     0,     0,    0,    0,    0,   -.23,.86, .06,.22,.87, .05,0,0],
  [.1,  -.04, -.08, -.25,  .1,  .05,   -.42,1.15,.1, .42,1.2, .15,0,.3],
  [.28, -.06, -.1,  -.3,  -.05, -.06,  -.45,1.3, .25,.38,1.05,.05,0,.3],
  [.5,  -.03, -.04, -.12,   0,   0,    -.35,1.05,.2, .33,1.0, .1, 0,.2],
  [.7,  -.01, -.01, -.03,   0,   0,    -.25,.9,  .08,.24,.9, .07,0,0],
  [gestureTiming.stagger.duration,0,0,0,0,0,-.23,.86,.06,.22,.87,.05,0,0],
];
const motions = { punch: strike, react: recoil, toss, shove, barge, stagger };
export const gestures = Object.keys(motions);

function curve(keys, time, out) {
  let i = 0;
  while (i + 2 < keys.length && keys[i + 1][0] < time) ++i;
  const a = keys[Math.max(0, i - 1)],
    b = keys[i],
    c = keys[i + 1],
    d = keys[Math.min(keys.length - 1, i + 2)];
  const span = c[0] - b[0],
    u = (time - b[0]) / span;
  for (let j = 1; j < b.length; ++j) {
    const left = (span * (c[j] - a[j])) / (c[0] - a[0]);
    const right = (span * (d[j] - b[j])) / (d[0] - b[0]);
    out[j] =
      b[j] +
      u *
        (left +
          u *
            (3 * (c[j] - b[j]) -
              2 * left -
              right +
              u * (2 * (b[j] - c[j]) + left + right)));
  }
}

const up = new Vector3(0, 1, 0);
const across = new Vector3(1, 0, 0);

function contactLimb(bones, side) {
  const limb = (n) => bones[n + (side > 0 ? "_L" : "_R")];
  const fingers = [];
  for (const [f, name] of ["index", "middle", "ring", "pinky"].entries()) {
    for (let i = 0; i < 3; ++i) {
      const bone = limb(name + "_0" + (i + 1));
      fingers.push({
        bone,
        base: bone.quaternion.clone(),
        bend: -[1.13 + f * 0.026, 1.44, 0.98][i],
      });
    }
  }
  // Aim the thumb around the index finger in the palm's own frame.
  let parent = new Quaternion();
  const thumbs = [
    [side * 0.52, 0.77, 0.33],
    [side * 0.19, 0.88, -0.41],
    [side * 0.03, 0.42, -0.92],
  ].map((v, i) => {
    const bone = limb("thumb_0" + (i + 1));
    const local = new Vector3(...v)
      .normalize()
      .applyQuaternion(parent.clone().invert());
    const rotation = new Quaternion()
      .setFromUnitVectors(up.clone().applyQuaternion(bone.quaternion), local)
      .multiply(bone.quaternion);
    parent.multiply(rotation);
    return { bone, rotation };
  });
  return {
    side,
    fingers,
    thumbs,
    shoulder: limb("shoulder"),
    arm: limb("upperarm"),
    elbow: limb("forearm"),
    wrist: limb("hand"),
    thigh: limb("thigh"),
    knee: limb("calf"),
    foot: limb("foot"),
    sole: new Vector3(),
    soleRotation: new Quaternion(),
  };
}

export function actorContacts(bones, { aim, reach }, rotate) {
  const limbs = [contactLimb(bones, -1), contactLimb(bones, 1)];
  const values = new Float32Array(strike[0].length);
  const target = new Vector3(),
    pole = new Vector3(),
    x = new Vector3(),
    y = new Vector3(),
    z = new Vector3();
  const basis = new Matrix4(),
    q = new Quaternion(),
    parent = new Quaternion();

  function closeHand(limb, amount) {
    for (const { bone, base, bend } of limb.fingers) {
      q.setFromAxisAngle(across, bend).premultiply(base);
      bone.quaternion.slerp(q, amount);
    }
    for (const { bone, rotation } of limb.thumbs)
      bone.quaternion.slerp(rotation, amount);
  }

  function orientHand(limb, weight) {
    // The local +Y axis points to the knuckles. +Z points to the index finger.
    y.normalize();
    x.crossVectors(y, z);
    if (x.lengthSq() < 1e-6)
      x.crossVectors(y, Math.abs(y.x) < 0.8 ? across : up);
    x.normalize();
    z.crossVectors(x, y);
    q.setFromRotationMatrix(basis.makeBasis(x, y, z));
    limb.elbow.getWorldQuaternion(parent);
    q.premultiply(parent.invert());
    limb.wrist.quaternion.slerp(q, weight);
  }

  function loadFeet(dy, dz) {
    // Preserve the plant already solved for the walk and terrain, even when
    // an overlay is started or interrupted while decelerating on a slope.
    for (const leg of limbs) {
      leg.foot.getWorldPosition(leg.sole);
      leg.foot.getWorldQuaternion(leg.soleRotation);
    }
    bones.hips.position.y += dy;
    bones.hips.position.z += dz;
    for (const leg of limbs) {
      pole.set(leg.side * 0.19, 0, 1);
      reach(leg.thigh, leg.knee, leg.foot, leg.sole, pole, 1);
      leg.knee.getWorldQuaternion(parent);
      leg.foot.quaternion.copy(parent.invert().multiply(leg.soleRotation));
    }
  }

  function serve(w) {
    const arm = limbs[0];
    rotate(bones.spine, 0.169 * w, 0.142 * w, 0);
    rotate(bones.chest, 0.071 * w, 0.066 * w, 0);
    rotate(bones.neck, 0.143 * w, -0.14 * w, 0);
    target.set(-0.174, 1.129, 0.612);
    pole.set(-0.49, -1, -0.364);
    reach(arm.arm, arm.elbow, arm.wrist, target, pole, w);
    y.set(0, -0.07, 1);
    z.set(0, 1, 0);
    orientHand(arm, w);
    closeHand(arm, 0.3 * w);
  }

  function pickup(time, item) {
    const h = holdOrder(time, item);
    if (!h.weight) return;
    const reachOut = h.weight * (1 - h.lift),
      arm = limbs[0];
    rotate(bones.spine, 0.184 * reachOut, 0.117 * h.weight, 0.036 * reachOut);
    rotate(bones.chest, 0.062 * reachOut, 0.117 * reachOut, 0);
    rotate(bones.neck, 0.105 * reachOut - 0.035 * h.sip, -0.164 * h.weight, 0);
    rotate(arm.shoulder, 0, 0.124 * h.weight, -0.076 * h.weight);
    // Right thumb sits just under the rim. Tilt the wrist with the cup.
    y.set(0.151, -Math.sin(h.pitch), Math.cos(h.pitch)).normalize();
    z.set(0, Math.cos(h.pitch), Math.sin(h.pitch));
    target.set(h.x - 0.044, h.y + 0.006, h.z).addScaledVector(y, -0.087);
    target.y += Math.sin(h.weight * Math.PI) * 0.083;
    pole.set(-0.61, -1, -0.372);
    reach(arm.arm, arm.elbow, arm.wrist, target, pole, h.weight);
    orientHand(arm, h.weight);
    closeHand(arm, h.curl * 0.436);
  }
  // Card long edge follows the fingers. At contact its broad face is
  // parallel to the metal reader or upright vending-machine display.
  function tap(p) {
    const phase = tapPhase(p.tap);
    if (p.tap.reader.collect) return pickup(phase, p.tap.reader);
    const w = tapWeight(phase);
    if (!w) return;
    const arm = limbs[0];
    const r = p.tap.reader;
    const sx = Math.cos(p.angle),
      sz = Math.sin(p.angle);
    const dx = r.x - p.x,
      dz = r.z - p.z;
    rotate(
      bones.spine,
      (r.flat ? 0.197 : r.machine ? 0.045 : 0.158) * w,
      0.17 * w,
      0,
    );
    rotate(bones.chest, 0.034 * w, 0.116 * w, 0);
    rotate(
      bones.neck,
      (r.flat ? 0.19 : r.machine ? 0.06 : 0.166) * w,
      -0.18 * w,
      0,
    );
    rotate(arm.shoulder, 0, 0.129 * w, -0.081 * w);
    if (r.flat) y.set(0, 0, 1);
    else y.set(0, r.machine ? 1 : 0.71, r.machine ? 0 : 1).normalize();
    z.set(1, 0, 0);
    x.crossVectors(y, z);
    target
      .set(sx * dx - sz * dz, r.y - p.y, sz * dx + sx * dz)
      .addScaledVector(y, -0.146)
      .addScaledVector(x, 0.052);
    // Lead with the elbow as the card comes out of the pocket, then
    // lower it by the last three centimetres onto the pad.
    target.y += Math.sin(w * Math.PI) * 0.142;
    target.x -= (1 - w) * 0.079;
    pole.set(-0.55, -1, -0.27);
    reach(arm.arm, arm.elbow, arm.wrist, target, pole, w);
    orientHand(arm, w);
    closeHand(arm, w * 0.179);
  }

  function gesture(p) {
    const hit = p.action === "react" || p.action === "stagger";
    const motion = motions[p.action];
    if (!motion) return;
    const time = p.actionTime;
    const duration = motion[motion.length - 1][0];
    if (!(time > 0 && time < duration)) return;
    const mirror = p.actionSide === -1 ? -1 : 1;
    const edge = Math.min(
      1,
      time / (hit ? 0.116 : 0.139),
      (duration - time) / 0.181,
    );
    const w = edge * edge * (3 - 2 * edge);
    curve(motion, time, values);
    const [, dy, dz, pitch, yaw, roll] = values;
    loadFeet(dy, dz);
    rotate(
      bones.spine,
      pitch * 0.53,
      mirror * yaw * 0.46,
      roll * mirror * 0.47,
    );
    rotate(
      bones.chest,
      pitch * 0.47,
      mirror * yaw * 0.54,
      roll * mirror * 0.53,
    );
    rotate(
      bones.neck,
      pitch * (hit ? -0.17 : p.action === "toss" ? -0.3 : -0.6),
      -mirror * yaw * 0.75,
      -mirror * roll * 0.48,
    );
    for (const arm of limbs) {
      const lead = arm.side === -mirror,
        j = lead ? 6 : 9;
      const rollIn = lead ? values[12] : 0;
      rotate(
        arm.shoulder,
        0,
        -arm.side * rollIn * 0.15,
        arm.side * rollIn * 0.09,
      );
      target.set(mirror * values[j], values[j + 1], values[j + 2]);
      pole.set(arm.side * (0.36 + rollIn * 0.38), -1, -0.49);
      reach(arm.arm, arm.elbow, arm.wrist, target, pole, w);
      // Follow the forearm with the knuckles through extension and return.
      arm.elbow.getWorldPosition(x);
      arm.wrist.getWorldPosition(y).sub(x);
      z.set(-arm.side * rollIn, 1 - rollIn, -0.12);
      orientHand(arm, w);
      closeHand(arm, Math.min(1, values[13]) * w * (lead ? 1 : 0.84));
    }
  }
  const axis = new Vector3(),
    radial = new Vector3(),
    wheel = new Vector3();
  const direction = new Vector3(),
    cushion = new Vector3(),
    ankle = new Vector3();
  const seatRoot = new Vector3();

  function steerHands(arm, layout, angle, blend) {
    axis.fromArray(layout.axis);
    wheel.fromArray(layout.wheel).sub(cushion);
    radial.set(arm.side, 0, 0).applyAxisAngle(axis, angle);
    // The wrist, knuckles and fingertips sit on three different sides of
    // the rim. Rotate the entire grip frame as the steering wheel moves.
    direction.set(0, 0.192, 0.9814).applyAxisAngle(axis, angle);
    target
      .copy(wheel)
      .addScaledVector(radial, layout.grip + 0.033)
      .addScaledVector(direction, -0.075);
    pole.set(arm.side * 0.41, -1, -0.515);
    reach(arm.arm, arm.elbow, arm.wrist, target, pole, blend);
    y.copy(direction);
    z.crossVectors(radial, y).multiplyScalar(-arm.side);
    orientHand(arm, blend);
    closeHand(arm, blend * 0.615);
  }

  function restHands(arm, blend) {
    target.set(arm.side * 0.143, 0.183, 0.235 + arm.side * 0.021);
    pole.set(arm.side * 0.54, -1, -0.661);
    reach(arm.arm, arm.elbow, arm.wrist, target, pole, blend);
    y.set(-arm.side * 0.214, -0.201, 1);
    z.set(-arm.side, 0.24, 0.04);
    orientHand(arm, blend);
    closeHand(arm, 0.19 * blend);
  }

  function sit(p, blend) {
    const driver = p.seated === "driver";
    const layout = driver
      ? seatLayout(p.carLayout === "suv" ? "suv" : "sedan")
      : null;
    const angle = driver ? steeringRotation((p.steer || 0) * maxSteer) : 0;
    if (layout) cushion.fromArray(layout.cushion);
    const floor = layout ? layout.floor - cushion.y : -0.445;
    const lean = Math.sin(Math.PI * blend);
    // Capture standing ankle transforms before changing the pelvis height.
    for (const leg of limbs) leg.foot.getWorldPosition(leg.sole);
    seatRoot.set(0, driver ? 0.094 : 0.109, 0);
    bones.hips.position.lerp(seatRoot, blend);
    const pitch = (driver ? -0.214 : 0.116) * blend + 0.41 * lean;
    rotate(bones.spine, pitch * 0.69, 0, 0);
    rotate(bones.spine1, pitch * 0.31, 0, 0);
    rotate(bones.neck, -pitch * 0.7, angle * 0.093 * blend, 0);
    for (const leg of limbs) {
      const side = leg.side;
      const pedal = driver && side < 0;
      if (pedal) {
        target.fromArray(layout.pedal).sub(cushion);
        target.x += 0.008;
        target.y = floor + 0.111;
        target.z -= 0.124;
      } else if (driver) {
        target.set(0.163, floor + 0.085, 0.665);
      } else target.set(side * 0.155, floor + 0.082, 0.422 + side * 0.047);
      target.lerp(leg.sole, 1 - blend);
      pole.set(side * 0.14, blend, 1);
      reach(leg.thigh, leg.knee, leg.foot, target, pole, 1);
      ankle.set(
        side * 0.064,
        pedal ? (layout.pedal[1] - layout.floor - 0.067) / 0.145 : -0.368,
        1,
      );
      aim(leg.foot, bones[side > 0 ? "toe_L" : "toe_R"], ankle, blend);
      if (driver) steerHands(leg, layout, angle, blend);
      else restHands(leg, blend);
    }
  }

  let lastAction, lastTime, lastSide, interrupted;
  // Capture only on a cancellation or rewind. The next sample would
  // otherwise drop both hands to the idle pose for a frame. The ordinary
  // start/end keys already ease into locomotion and need no extra blend.
  function beforeSample(p) {
    const action = motions[p.action] ? p.action : null;
    if (p.board || p.seated) {
      lastAction = null;
      interrupted = null;
      return;
    }
    if (
      lastAction &&
      lastTime < gestureTiming[lastAction].duration - 0.11 &&
      (action !== lastAction ||
        p.actionTime < lastTime - 0.07 ||
        (action === "punch" && lastSide !== p.actionSide))
    ) {
      interrupted = {
        time: 0,
        root: bones.hips.position.clone(),
        pose: Object.values(bones).map((bone) => [
          bone,
          bone.quaternion.clone(),
        ]),
      };
    }
    lastAction = action;
    lastTime = p.actionTime;
    lastSide = p.actionSide;
  }

  function afterSample(dt) {
    if (!interrupted) return;
    interrupted.time += dt;
    const t = interrupted.time / 0.137;
    if (t >= 1) {
      interrupted = null;
      return;
    }
    const weight = 1 - t * t * (3 - 2 * t);
    bones.hips.position.lerp(interrupted.root, weight);
    for (const [bone, rotation] of interrupted.pose) {
      bone.quaternion.slerp(rotation, weight);
    }
  }

  // Place one hand at a point in the unrotated avatar frame, for a guard,
  // a hand planted on a fence or a reach for balance.
  function hold(side, tx, ty, tz, w, closure = 0) {
    if (w < 0.001) return;
    const arm = limbs[side > 0 ? 1 : 0];
    target.set(tx, ty, tz);
    pole.set(arm.side * 0.5, -1, -0.35);
    reach(arm.arm, arm.elbow, arm.wrist, target, pole, w);
    orientHand(arm, w);
    closeHand(arm, closure * w);
  }

  return { gesture, sit, tap, serve, hold, beforeSample, afterSample };
}
