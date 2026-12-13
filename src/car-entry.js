import { clamp, delta } from "./motion.js";

// Getting in: walk to the door, pull it open by the handle, step into the
// gap, drop into the seat and pull the door shut. Getting out runs the
// other way and ends with a push that swings the door closed.
// Every position is in the car's glTF frame, +X the driver's side.
const wide = 0.95,
  ease = (u) => {
    const x = clamp(u, 0, 1);
    return x * x * (3 - 2 * x);
  };
const lerp = (a, b, u) => a + (b - a) * u;
const turn = (a, b, u) => a + delta(a, b) * u;
const enterPhases = [0.6, 0.45, 0.75, 0.55];
const exitPhases = [0.5, 0.75, 0.55, 0.5];

export function entrySpots(door, cushion) {
  const x = door.hinge.x;
  return {
    door: { x: x + 0.4, z: door.rear - 0.25, yaw: -0.75 },
    gap: { x: x + 0.28, z: Math.max(cushion[2] + 0.08, door.rear + 0.15) },
    out: { x: x + 0.75, z: door.rear - 0.1, yaw: 0.43 },
  };
}
export function walkTime(entry, spots) {
  if (!entry.from) return 0;
  const d = Math.hypot(
    entry.from.x - spots.door.x,
    entry.from.z - spots.door.z,
  );
  return clamp(d / 1.5, 0.25, 1.3);
}
export function entryLength(entry, spots) {
  const phases = entry.mode === "in" ? enterPhases : exitPhases;
  return (
    (entry.mode === "in" ? walkTime(entry, spots) : 0) +
    phases.reduce((a, b) => a + b)
  );
}
function stage(time, phases) {
  let start = 0;
  for (let i = 0; i < phases.length; i++) {
    if (time < start + phases[i] || i === phases.length - 1)
      return [i, clamp((time - start) / phases[i], 0, 1)];
    start += phases[i];
  }
}
// The door point nearest a reaching shoulder, slightly inside or outside.
function grab(door, shoulder, y, out, from = 0.35) {
  const a = door.angle,
    dx = Math.sin(a),
    dz = -Math.cos(a);
  const s = clamp(
    (shoulder.x - door.hinge.x) * dx + (shoulder.z - door.hinge.z) * dz,
    from,
    door.length - 0.08,
  );
  return door.point(s, y, out);
}

// Fill `pose` for the entry at its current time: root position and yaw,
// seat blend, door angle, stepping speed and an optional hand target.
export function entryPose(entry, door, cushion, pose) {
  const spots = entrySpots(door, cushion);
  const [cx, cy, cz] = cushion;
  pose.reach = null;
  pose.speed = 0;
  if (entry.mode === "in") {
    const walk = walkTime(entry, spots);
    if (entry.t < walk) {
      const u = entry.t / walk,
        { from } = entry;
      const k = ease(u);
      const heading = Math.atan2(spots.door.x - from.x, spots.door.z - from.z);
      pose.x = lerp(from.x, spots.door.x, k);
      pose.z = lerp(from.z, spots.door.z, k);
      pose.y = 0;
      pose.yaw =
        u < 0.6
          ? turn(from.yaw, heading, ease(u / 0.3))
          : turn(heading, spots.door.yaw, ease((u - 0.6) / 0.4));
      pose.speed = 1.45 * Math.sin(Math.PI * u) ** 0.5;
      pose.seat = 0;
      door.set(0);
      return pose;
    }
    const [i, u] = stage(entry.t - walk, enterPhases);
    if (i === 0) {
      Object.assign(pose, spots.door, { y: 0, seat: 0 });
      door.set(
        u < 0.7
          ? 0.45 * ease((u - 0.25) / 0.45)
          : lerp(0.45, wide, ease((u - 0.7) / 0.3)),
      );
      const w = Math.min(ease(u / 0.25), 1 - ease((u - 0.7) / 0.2));
      if (w > 0)
        pose.reach = {
          side: 1,
          point: door.point(door.length - 0.25, door.belt - 0.07, 0.06),
          w,
        };
    } else if (i === 1) {
      door.set(wide);
      const k = ease(u);
      pose.x = lerp(spots.door.x, spots.gap.x, k);
      pose.z = lerp(spots.door.z, spots.gap.z, k);
      pose.y = 0;
      pose.yaw = turn(spots.door.yaw, 0, k);
      pose.speed = 1.1 * Math.sin(Math.PI * u);
      pose.seat = 0;
    } else if (i === 2) {
      door.set(wide);
      const k = ease(u);
      pose.x = lerp(spots.gap.x, cx, ease((u - 0.15) / 0.85));
      pose.z = lerp(spots.gap.z, cz, k);
      pose.y = lerp(0, cy, k);
      pose.yaw = 0;
      pose.seat = k;
    } else {
      Object.assign(pose, { x: cx, y: cy, z: cz, yaw: 0, seat: 1 });
      door.set(wide * (1 - ease((u - 0.25) / 0.65) ** 1.6));
      const w = Math.min(ease(u / 0.3), 1 - ease((u - 0.65) / 0.3));
      if (w > 0)
        pose.reach = {
          side: 1,
          point: grab(
            door,
            { x: cx + 0.2, z: cz + 0.1 },
            door.belt - 0.14,
            -0.06,
          ),
          w,
        };
    }
    return pose;
  }
  const [i, u] = stage(entry.t, exitPhases);
  if (i === 0) {
    Object.assign(pose, { x: cx, y: cy, z: cz, yaw: 0, seat: 1 });
    door.set(
      u < 0.8
        ? 0.5 * ease((u - 0.3) / 0.5)
        : lerp(0.5, wide, ease((u - 0.8) / 0.2)),
    );
    const w = Math.min(ease(u / 0.3), 1 - ease((u - 0.8) / 0.2));
    if (w > 0)
      pose.reach = {
        side: 1,
        point: grab(
          door,
          { x: cx + 0.2, z: cz + 0.1 },
          door.belt - 0.14,
          -0.06,
        ),
        w,
      };
  } else if (i === 1) {
    door.set(wide);
    const k = ease(u);
    pose.x = lerp(cx, spots.gap.x, ease(u / 0.85));
    pose.z = lerp(cz, spots.gap.z, k);
    pose.y = lerp(cy, 0, k);
    pose.yaw = 0.4 * k;
    pose.seat = 1 - k;
  } else if (i === 2) {
    door.set(wide);
    const k = ease(u);
    pose.x = lerp(spots.gap.x, spots.out.x, k);
    pose.z = lerp(spots.gap.z, spots.out.z, k);
    pose.y = 0;
    pose.yaw = turn(0.4, spots.out.yaw, k);
    pose.speed = 1.3 * Math.sin(Math.PI * u);
    pose.seat = 0;
  } else {
    Object.assign(pose, spots.out, { y: 0, seat: 0 });
    door.set(wide * (1 - ease(u / 0.85) ** 1.4));
    const w = Math.min(ease(u / 0.2), 1 - ease((u - 0.55) / 0.25));
    if (w > 0)
      pose.reach = {
        side: -1,
        point: door.point(door.length - 0.1, door.belt - 0.05, 0.04),
        w,
      };
  }
  return pose;
}
