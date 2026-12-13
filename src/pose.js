import { AnimationMixer, Euler, Vector3, Quaternion } from "three";
import { actorContacts } from "./actor-contacts.js";
import { Player, clamp, damp, delta, groundY } from "./motion.js";

// The mixer only writes tracks that changed since its previous sample. Restore
// its last output before sampling, never the bind pose. Only the additive
// layer (lean, planted feet, hands on the bar) needs to be taken off each frame.
export function poseSampler(mixer, bones) {
  const root = bones.hips?.position.clone();
  const saved = Object.values(bones).map((bone) => [
    bone,
    bone.quaternion.clone(),
  ]);
  return (dt) => {
    for (const [bone, rotation] of saved) bone.quaternion.copy(rotation);
    if (root) bones.hips.position.copy(root);
    mixer.update(dt);
    if (root) root.copy(bones.hips.position);
    for (const [bone, rotation] of saved) rotation.copy(bone.quaternion);
  };
}

// Solve in character space while the player's root is unrotated. The bend
// vector fixes which side of the arm/leg the elbow or knee is allowed to use.
function limbSolver() {
  const origin = new Vector3(),
    axis = new Vector3(),
    bend = new Vector3(),
    joint = new Vector3(),
    dir = new Vector3(),
    local = new Vector3();
  const parent = new Quaternion(),
    change = new Quaternion();
  function aim(bone, tip, direction, weight) {
    bone.parent.getWorldQuaternion(parent).invert();
    local.copy(tip.position).normalize().applyQuaternion(bone.quaternion);
    dir.copy(direction).normalize().applyQuaternion(parent);
    change.setFromUnitVectors(local, dir).multiply(bone.quaternion);
    bone.quaternion.slerp(change, weight);
  }
  function reach(a, b, c, target, pole, t) {
    a.getWorldPosition(origin);
    const l1 = origin.distanceTo(b.getWorldPosition(joint)),
      l2 = joint.distanceTo(c.getWorldPosition(dir));
    axis.subVectors(target, origin);
    const length = Math.max(
      Math.abs(l1 - l2) + 0.0001,
      Math.min(l1 + l2 - 0.0001, axis.length()),
    );
    axis.normalize();
    bend.copy(pole).addScaledVector(axis, -pole.dot(axis)).normalize();
    const along = (l1 * l1 + length * length - l2 * l2) / (2 * length);
    joint
      .copy(axis)
      .multiplyScalar(along)
      .addScaledVector(bend, Math.sqrt(Math.max(0, l1 * l1 - along * along)));
    aim(a, b, joint, t);
    aim(b, c, axis.multiplyScalar(length).sub(joint), t);
  }
  return { aim, reach };
}

export function contactSolver(bones) {
  const { aim, reach } = limbSolver();
  const target = new Vector3(),
    pole = new Vector3();
  return (t, brake) => {
    for (const side of [-1, 1]) {
      const get = (name) => bones[name + (side > 0 ? "_L" : "_R")];
      reach(
        get("upperarm"),
        get("forearm"),
        get("hand"),
        target.set(0.204 * side, 1.259, 0.289),
        pole.set(side * 0.32, -1, -0.2),
        t,
      );
      aim(get("hand"), get("middle_01"), target.set(0, 0.015, 1), t);
      for (const finger of ["index", "middle", "ring", "pinky"]) {
        aim(
          get(finger + "_01"),
          get(finger + "_02"),
          target.set(0, -1, 0.16),
          t,
        );
        aim(
          get(finger + "_02"),
          get(finger + "_03"),
          target.set(0, -0.32, -1),
          t,
        );
      }
      const z = side > 0 ? 0.052 : -0.288;
      reach(
        get("thigh"),
        get("calf"),
        get("foot"),
        target.set(0.047 * side, 0.273, z),
        pole.set(side * 0.12 + brake * 0.04, 0, 1),
        t,
      );
      aim(get("foot"), get("toe"), target.set(-side * 0.045, -0.45, 1), t);
    }
  };
}

const cycles = ["stroll", "walk", "jog", "sprint"];
const contactEnd = [0.604, 0.565, 0.307, 0.253];

// All targets are in the unrotated avatar frame. The baked clips already
// transfer heel to toe at their measured stride lengths. Constrain the ball
// of the shoe while the character changes heading, blends gaits or climbs.
function footPlacement(bones, p, floor) {
  const { reach } = limbSolver();
  const legs = ["L", "R"].map((side, i) => ({
    hip: bones["thigh_" + side],
    knee: bones["calf_" + side],
    ankle: bones["foot_" + side],
    toe: bones["toe_" + side],
    pole: new Vector3(i ? -0.095 : 0.095, 0, 1),
    anchor: null,
    elevation: 0,
  }));
  // Store the two ends of each sole relative to their actual bind joints.
  for (const leg of legs) {
    const { ankle, toe } = leg;
    const heel = ankle.getWorldPosition(new Vector3());
    const tip = toe.getWorldPosition(new Vector3());
    heel.y = 0;
    heel.z -= 0.073;
    tip.y = 0.004;
    tip.z += 0.071;
    leg.heel = ankle.worldToLocal(heel);
    leg.tip = toe.worldToLocal(tip);
  }
  const ball = new Vector3(),
    target = new Vector3(),
    probe = new Vector3(),
    orientation = new Quaternion(),
    parent = new Quaternion();
  let turnPhase = 0;
  return (dt, phase, stance, walk, yaw, pivot) => {
    const sin = Math.sin(p.angle),
      cos = Math.cos(p.angle);
    turnPhase = (turnPhase + (Math.abs(yaw) * dt) / 2.5) % 1;
    for (let i = 0; i < 2; ++i) {
      const leg = legs[i],
        { hip, knee, ankle, toe, pole } = leg;
      ankle.getWorldPosition(target);
      toe.getWorldPosition(ball);
      const wx = p.x + ball.x * cos + ball.z * sin,
        wz = p.z - ball.x * sin + ball.z * cos;
      const height = p.indoor ? 0 : floor(wx, wz, p.y) - p.y;
      // A different storey across a wall, parapet or bridge is not a step.
      leg.elevation = damp(
        leg.elevation,
        Math.abs(height) < 0.19 ? height : 0,
        21,
        dt,
      );
      const t = (phase + i * 0.5) % 1;
      if (t > 0.045 && t < stance && walk > 0.37 && pivot < 0.4) {
        if (!leg.anchor) leg.anchor = { x: wx, z: wz };
        const dx = leg.anchor.x - wx,
          dz = leg.anchor.z - wz;
        const envelope = clamp(
          Math.min((t - 0.045) * 19, (stance - t) * 11),
          0,
          1,
        );
        const lock = envelope * Math.min(1, 0.09 / (Math.hypot(dx, dz) || 1));
        target.x += (dx * cos - dz * sin) * lock;
        target.z += (dx * sin + dz * cos) * lock;
      } else leg.anchor = null;

      // During a pivot, lift and replace alternate shoes. The loaded foot
      // stays down as the other leg steps around the turning centre.
      const step = (turnPhase + i * 0.5) % 1;
      const lift = pivot * Math.max(0, Math.sin(step * 2 * Math.PI));
      let rise = leg.elevation + 0.071 * lift;
      rise += Math.max(
        0,
        -probe.copy(leg.heel).applyMatrix4(ankle.matrixWorld).y,
        -probe.copy(leg.tip).applyMatrix4(toe.matrixWorld).y,
        0.021 - ball.y,
      );
      if (Math.abs(rise) < 0.0005 && !leg.anchor && pivot < 0.001) continue;
      target.y += rise;
      target.z +=
        pivot *
        (i ? 1 : -1) *
        Math.sign(yaw) *
        Math.cos(step * 2 * Math.PI) *
        0.054;
      ankle.getWorldQuaternion(orientation);
      reach(hip, knee, ankle, target, pole, 1);
      knee.getWorldQuaternion(parent);
      ankle.quaternion.copy(parent.invert().multiply(orientation));
    }
  };
}

// Every clip drives the same joints and stays active, including at the
// loop boundary. All four locomotion clips share a *distance* phase, while
// the upper body responds independently to changes in speed and heading.
export function studentPose({ scene: body, animations }, p, floor = groundY) {
  const mixer = new AnimationMixer(body),
    actions = {},
    bones = {};
  body.traverse((o) => {
    if (o.isBone) bones[o.name] = o;
  });
  for (const clip of animations) {
    const action = mixer.clipAction(clip).play();
    action.paused = cycles.includes(clip.name);
    action.weight = 0;
    actions[clip.name] = action;
  }
  const sample = poseSampler(mixer, bones),
    grip = contactSolver(bones),
    plant = footPlacement(bones, p, floor);
  const rotation = new Quaternion(),
    parent = new Quaternion(),
    local = new Quaternion(),
    euler = new Euler();
  function rotate(bone, x, y, z) {
    bone.parent.getWorldQuaternion(parent);
    rotation.setFromEuler(euler.set(x, y, z, "YXZ"));
    local.copy(parent).invert().multiply(rotation).multiply(parent);
    bone.quaternion.premultiply(local);
  }

  const contacts = actorContacts(bones, limbSolver(), rotate);
  let previousSpeed = p.speed,
    previousAngle = p.angle,
    walk = 0,
    gait = 0,
    wave = 0,
    look = 0,
    brake = 0,
    turn = 0,
    pitch = 0,
    pivot = 0,
    settle = 0,
    leap = 0,
    prevY = p.y,
    fall = 0,
    airSpeed = 0,
    wasAir = false,
    wasHop = false,
    landTime = 9,
    landDepth = 0,
    guardTime = 0,
    guard = 0,
    shin = 0;
  const knee = new Vector3();
  function leg(side, thigh, calf, spread = 0) {
    const s = side > 0 ? "_L" : "_R";
    rotate(bones["thigh" + s], -thigh, 0, spread * side);
    rotate(bones["calf" + s], calf, 0, 0);
    rotate(bones["foot" + s], -Math.max(0, calf - thigh) * 0.4, 0, 0);
  }
  function arm(side, swing, raise) {
    rotate(
      bones["upperarm" + (side > 0 ? "_L" : "_R")],
      -swing,
      0,
      raise * side,
    );
  }
  // Bend both knees by the same angle the thighs lift, so the feet stay
  // under the hips and the pelvis drops by the shortened leg.
  function crouch(a) {
    if (a < 0.001) return;
    if (!shin) {
      bones.thigh_L.getWorldPosition(knee);
      shin = knee.distanceTo(bones.calf_L.getWorldPosition(new Vector3()));
    }
    for (const side of [-1, 1]) {
      const s = side > 0 ? "_L" : "_R";
      rotate(bones["thigh" + s], -a, 0, 0);
      rotate(bones["calf" + s], 2 * a, 0, 0);
      rotate(bones["foot" + s], -a, 0, 0);
    }
    rotate(bones.spine, a * 0.45, 0, 0);
    rotate(bones.neck, -a * 0.3, 0, 0);
    body.position.y -= 2 * shin * (1 - Math.cos(a));
  }
  function airborne(t, w) {
    const run = clamp(airSpeed / 4.2, 0, 1),
      drop = clamp(-fall / 4, 0, 1),
      push = (t < 0.12 ? 1 - t / 0.12 : 0) * w,
      tuck = w - push;
    const lead = [0.95 - 0.4 * drop, 0.45 - 0.15 * drop],
      trail = [-0.45 + 0.35 * drop, 1.25 - 0.55 * drop],
      both = [0.8 - 0.45 * drop, 1.25 - 0.75 * drop];
    for (const side of [-1, 1]) {
      const stride = side > 0 ? lead : trail;
      leg(
        side,
        tuck * (stride[0] * run + both[0] * (1 - run)) + push * 0.1,
        tuck * (stride[1] * run + both[1] * (1 - run)) + push * 0.12,
      );
      arm(
        side,
        tuck * (run * (side > 0 ? -0.55 : 0.75) + (1 - run) * 0.5) +
          push * 0.9,
        (0.08 + 0.3 * drop) * w,
      );
    }
    rotate(
      bones.spine,
      0.12 * tuck * (1 - run) - 0.08 * push + 0.1 * run,
      0,
      0,
    );
  }
  // Plant the near hand on the rail, tuck both legs and swing them past the
  // other side. A climb uses both hands and lifts one knee first.
  function vault(u, hop) {
    const climb = hop?.climb;
    const along = hop
      ? hop.fence - hop.length * (hop.time / hop.duration)
      : 0.3;
    const top = hop ? hop.y0 + hop.top - p.y : 0.95;
    const reachIn = clamp(u / 0.22, 0, 1),
      release = clamp((0.74 - u) / 0.14, 0, 1),
      plant = reachIn * release;
    const over = Math.sin(Math.PI * clamp((u - 0.18) / 0.62, 0, 1));
    const land = clamp((u - 0.7) / 0.3, 0, 1);
    if (climb) {
      for (const side of [-1, 1]) {
        leg(
          side,
          (side > 0 ? 1.35 : 0.9) * over + 0.3 * land,
          1.5 * over + 0.2 * land,
          0,
        );
        contacts.hold(
          side,
          side * 0.2,
          top,
          clamp(along, 0.12, 0.5),
          plant,
          0.85,
        );
      }
      rotate(bones.spine, 0.45 * over, 0, 0);
      return;
    }
    for (const side of [-1, 1])
      leg(
        side,
        1.15 * over + 0.25 * land,
        1.35 * over + 0.2 * land,
        -0.55 * over,
      );
    body.rotation.z = 0.32 * over;
    rotate(
      bones.spine,
      0.32 * over + 0.12 * reachIn * (1 - over),
      0,
      -0.1 * over,
    );
    contacts.hold(1, 0.16, top, clamp(along, 0.1, 0.55), plant, 0.7);
    arm(-1, 0.3 * over, 1.1 * over);
  }
  function limbs(thigh, calf, arm, spine) {
    for (const side of ["_L", "_R"]) {
      const s = side === "_L" ? 1 : -1;
      rotate(bones["thigh" + side], -thigh, 0, 0);
      rotate(bones["calf" + side], calf, 0, 0);
      rotate(bones["upperarm" + side], 0, 0, arm * s);
    }
    rotate(bones.spine, spine, 0, 0);
  }
  function fallen(t) {
    const rise = Player.downTime - 1.1;
    if (t < 0.5) return [(t / 0.5) ** 2, 0];
    if (t < rise) return [1, 0];
    const u = Math.min(1, (t - rise) / 1.1);
    return [1 - u * u * (3 - 2 * u), Math.sin(Math.PI * u)];
  }
  return (dt) => {
    body.position.set(0, 0, 0);
    body.rotation.set(0, 0, 0);
    const sit = p.seated ? clamp(p.seatBlend ?? 1, 0, 1) : 0;
    const knocked = p.state === "down",
      air = p.state === "jump",
      hopping = p.state === "vault";
    const rise = dt ? (p.y - prevY) / dt : 0;
    prevY = p.y;
    if (air) {
      fall = damp(fall, rise, 18, dt);
      airSpeed = damp(airSpeed, p.speed, 6, dt);
    } else if (!hopping) airSpeed = p.speed;
    if ((wasAir && !air) || (wasHop && !hopping)) {
      if (!knocked) {
        landTime = 0;
        landDepth = wasAir ? clamp(-fall / 7, 0.5, 1) : 0.5;
      }
      fall = 0;
    }
    wasAir = air;
    wasHop = hopping;
    landTime += dt;
    if (p.action === "punch") guardTime = 2.2;
    if (p.action === "react" || p.action === "stagger") guardTime = 0;
    guardTime = Math.max(p.fighting ? 0.3 : 0, guardTime - dt);
    const speed = p.board || sit || knocked || air || hopping ? 0 : p.speed;
    const standing = p.state === "idle";
    walk = damp(walk, clamp(speed / 1.1, 0, 1), 17, dt);
    gait = damp(gait, Player.gait(speed), 14, dt);
    wave = damp(
      wave,
      standing && !p.action && !p.tap && !sit && p.waving > 0 ? 1 : 0,
      10,
      dt,
    );
    look = damp(
      look,
      standing &&
        !p.tap &&
        !p.action &&
        !sit &&
        p.time > 5 &&
        p.time % 12 < 5 &&
        wave < 0.001
        ? 1
        : 0,
      4,
      dt,
    );
    p.waving = Math.max(0, (p.waving || 0) - dt);
    if (wave < 0.001) {
      wave = 0;
      actions.wave.time = 0;
    }
    // Complete the last swing as the body settles over the supporting leg.
    settle = damp(settle, speed < 0.09 ? 0.115 : 0, 12, dt);
    const phase = (p.stride + settle) % 1;
    let stance = 0;
    for (let i = 0; i < cycles.length; ++i) {
      const action = actions[cycles[i]];
      const weight = Math.max(0, 1 - Math.abs(gait - i));
      action.time = phase * action.getClip().duration;
      action.weight = weight * walk;
      stance += weight * contactEnd[i];
    }
    actions.wave.weight = wave * (1 - walk);
    actions.look_around.weight = look * (1 - walk) * (1 - wave);
    actions.idle.weight = (1 - walk) * (1 - wave) * (1 - look);
    contacts.beforeSample(p);
    sample(dt);

    const yaw = dt ? delta(previousAngle, p.angle) / dt : 0;
    const accel = dt ? (speed - previousSpeed) / dt : 0;
    previousAngle = p.angle;
    previousSpeed = speed;
    turn = damp(turn, p.board || sit ? 0 : clamp(yaw, -9, 9), 13, dt);
    pitch = damp(
      pitch,
      p.board || sit ? 0 : clamp(accel * 0.011, -0.135, 0.132),
      11,
      dt,
    );
    pivot = damp(
      pivot,
      clamp((Math.abs(turn) - 1.5) / 5, 0, 1) * clamp(1 - speed / 2, 0, 1),
      17,
      dt,
    );
    const bank = clamp(-0.006 * turn * speed, -0.176, 0.176);
    rotate(bones.spine, pitch, turn * 0.014, bank);
    rotate(bones.neck, -pitch * 0.58, turn * 0.024, -bank * 0.51);
    if (sit) {
      contacts.sit(p, sit);
    } else if (p.board) {
      const t = p.ride;
      brake = damp(brake, p.state === "brake" ? 1 : 0, 10, dt);
      rotate(bones.spine, t * (0.121 - 0.163 * brake), 0, 0);
      body.position.y = (0.107 - 0.032 * brake) * t;
      body.position.z = (-0.087 - 0.023 * brake) * t;
      grip(t, brake);
    } else if (knocked) {
      const [lie, sitUp] = fallen(p.time);
      limbs(1.25 * sitUp, 1.9 * sitUp, 0.35 + 0.6 * lie, 0.95 * sitUp);
      body.rotation.x = -lie * Math.PI * 0.5;
      body.position.y = 0.13 * lie;
      body.position.z = -0.25 * lie;
    } else if (hopping) {
      vault(
        p.hop ? p.hop.time / p.hop.duration : clamp(p.time / 0.62, 0, 1),
        p.hop,
      );
      contacts.afterSample(dt);
    } else {
      leap = damp(leap, air ? 1 : 0, 22, dt);
      if (leap < 0.5) plant(dt, phase, stance, walk, turn, pivot);
      if (leap > 0.001) airborne(p.time, leap);
      const lt = landTime / (0.2 + 0.32 * landDepth);
      if (lt < 1 && !air)
        crouch(
          0.85 *
            landDepth *
            (lt < 0.25 ? lt / 0.25 : 1 - ((lt - 0.25) / 0.75) ** 2) *
            (1 - 0.45 * walk),
        );
      guard = damp(guard, guardTime > 0 && !air && speed < 3.6 ? 1 : 0, 9, dt);
      if (guard > 0.001) {
        contacts.hold(-1, -0.14, 1.36, 0.27, guard, 1);
        contacts.hold(1, 0.17, 1.3, 0.2, guard, 1);
      }
      if (p.action === "stagger" && p.actionTime < 0.55) {
        const k = Math.sin((Math.PI * Math.max(0, p.actionTime)) / 0.55);
        leg(p.actionSide === -1 ? 1 : -1, -0.4 * k, 0.55 * k);
        leg(p.actionSide === -1 ? -1 : 1, 0.12 * k, 0.25 * k);
      }
      if (p.action) contacts.gesture(p);
      if (p.tap) contacts.tap(p);
      if (p.serve) contacts.serve(p.serve);
      contacts.afterSample(dt);
    }
  };
}
