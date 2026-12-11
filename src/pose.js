import { Vector3, Quaternion } from "three";

// The mixer only writes tracks that changed since its previous sample. Restore
// its last output before sampling, never the bind pose. Only the additive
// layer (running, braking, gripping the bar) needs to be taken off each frame.
export function poseSampler(mixer, bones) {
  const saved = Object.values(bones).map((bone) => [
    bone,
    bone.quaternion.clone(),
  ]);
  return (dt) => {
    for (const [bone, rotation] of saved) bone.quaternion.copy(rotation);
    mixer.update(dt);
    for (const [bone, rotation] of saved) rotation.copy(bone.quaternion);
  };
}

// Solve in character space while the player's root is unrotated. The bend
// vector fixes which side of the arm/leg the elbow or knee is allowed to use.
export function contactSolver(bones) {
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
