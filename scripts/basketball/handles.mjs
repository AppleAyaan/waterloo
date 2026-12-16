import { MathUtils, Quaternion, Vector3 } from "three";
import { point, rotation, front, right } from "./rig.mjs";
import { orient, reach } from "./plant.mjs";

const { lerp, clamp, smoothstep } = MathUtils;

function sample(poses, frame) {
  const t = clamp(frame, 0, poses.length - 1);
  const a = poses[Math.floor(t)],
    b = poses[Math.ceil(t)];
  return {
    root: a.root.clone().lerp(b.root, t % 1),
    joints: a.joints.map((q, j) => q.clone().slerp(b.joints[j], t % 1)),
  };
}

// Align the right wrist in the low two-ball drill with a dribble from
// subject 102. Keep the free hand up with the approach to the catch.
export function handles(body, take, mocap, ready) {
  const { meta, contacts, poses } = take;
  const get = (id) =>
    mocap.find((m) => m.meta.id === "102_" + String(id).padStart(2, "0"));
  const pivot = get(29).poses;
  const legs = body.parts.map((b) => /^(thigh|calf|foot|toe)/.test(b.name));
  const guard = body.parts.map((b) =>
    /^(shoulder|upperarm|forearm|hand)_L$/.test(b.name),
  );

  function beat(low, id, index, mix) {
    const source = get(id);
    const time = source.contacts[index][0];
    const at = contacts[low][0];
    const duration = (list, i) =>
      list[i + 1] ? list[i + 1][0] - list[i][0] : list[i][0] - list[i - 1][0];
    const pace = lerp(
      duration(contacts, low),
      duration(source.contacts, index),
      mix,
    );
    const pose = (phase) => {
      const p = sample(
        poses,
        (at + phase * duration(contacts, low)) * meta.fps,
      );
      const high = sample(
        source.poses,
        (time + phase * duration(source.contacts, index)) * source.meta.fps,
      );
      p.root.y = lerp(p.root.y, high.root.y, mix);
      const protect = sample(ready, 9 + phase * 7);
      const cover = sample(pivot, 39 + phase * 8);
      p.joints.forEach((q, i) => {
        if (legs[i]) return;
        if (guard[i])
          q.copy(protect.joints[i])
            .slerp(cover.joints[i], 0.43)
            .slerp(high.joints[i], 0.1);
        else q.slerp(high.joints[i], i === 0 ? mix * 0.38 : mix);
      });
      return p;
    };
    body.write(pose(0));
    const height = point(body.bones.hand_R).y;
    return { pose, pace, height };
  }
  const home = beat(5, 6, 0, 0.47);
  const phrases = [
    [beat(6, 6, 1, 0.78), beat(7, 1, 0, 0.82), beat(4, 32, 0, 0.67)],
    [
      beat(4, 31, 1, 0.64),
      beat(2, 17, 1, 0.22),
      beat(3, 17, 2, 0.19),
      beat(4, 31, 2, 0.62),
    ],
    [beat(4, 1, 1, 0.54), beat(5, 33, 0, 0.89)],
    [
      beat(6, 2, 1, 0.53),
      beat(7, 2, 2, 0.72),
      beat(4, 32, 1, 0.66),
      beat(3, 13, 0, 0.27),
    ],
  ];
  const frames = [],
    marks = [[0, "R"]];
  meta.sections = [0];
  for (const [n, phrase] of phrases.entries()) {
    const beats = [home, ...phrase, home];
    const start = frames.length;
    for (const [i, a] of beats.slice(0, -1).entries()) {
      const b = beats[i + 1];
      const drop = Math.max(0, (a.height + b.height) / 2 - 0.255);
      const duration = 0.48 * a.pace + 0.52 * 0.78 * Math.sqrt(drop);
      const length = Math.round(meta.fps * duration);
      for (let k = 0; k < length; k++) {
        const u = k / length;
        const from = a.pose(u),
          to = b.pose(u - 1);
        const w = smoothstep(u, 0.18, 0.82);
        from.root.lerp(to.root, w);
        from.joints.forEach((q, j) => q.slerp(to.joints[j], w));
        frames.push(from);
      }
      marks.push([frames.length / meta.fps, "R"]);
    }
    const end = frames.length;
    const offset = n * 87;
    for (let i = start; i < end; i++) {
      const u = (i - start) / (end - start);
      const weight = sample(pivot, offset + u * 100).root;
      const drift = pivot[offset].root
        .clone()
        .lerp(pivot[offset + 100].root, u);
      frames[i].root.addScaledVector(
        weight.sub(drift).setY(0).multiply({ x: 1, y: 0, z: 0.45 }),
        0.26 * smoothstep(Math.min(u, 1 - u), 0, 0.17),
      );
    }
    meta.sections.push(end / meta.fps);
  }
  frames.push(home.pose(0));
  // Retain the height and width of the open hand from the catch even
  // when the low dribble brings the shoulders forward over the knees.
  const wrist = body.bones.hand_L;
  body.write(ready[0]);
  const guardPoint = point(wrist).sub(ready[0].root);
  const pole = new Vector3(0.78, -1, -0.5);
  for (const p of frames) {
    body.write(p);
    const palm = rotation(wrist);
    reach(wrist, p.root.clone().add(guardPoint), pole, 0.52, 0.72);
    orient(wrist, palm, 0.65);
    const eye = front.clone().applyQuaternion(rotation(body.bones.head));
    const lift = Math.max(0, -Math.asin(eye.y)) * 0.8;
    const axis = right
      .clone()
      .applyQuaternion(rotation(body.bones.neck.parent).invert());
    body.bones.neck.quaternion.premultiply(
      new Quaternion().setFromAxisAngle(axis, -lift),
    );
    p.joints = body.read().joints;
  }
  take.poses = frames;
  take.contacts = marks;
}
