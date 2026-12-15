import { readFileSync } from "node:fs";
import { Matrix4, Quaternion, Vector3, MathUtils } from "three";
import { mid, unit, point, rotation, yaw } from "./rig.mjs";

const { clamp, degToRad, smoothstep } = MathUtils;
function basis(left, rise) {
  const z = left.clone().cross(rise).normalize();
  const x = rise.clone().cross(z).normalize();
  return new Quaternion().setFromRotationMatrix(
    new Matrix4().makeBasis(x, rise, z),
  );
}

function poseFromVideo(body, p, move) {
  const { bones, bind } = body;

  const shoulders = mid(p[11], p[12]);
  const turn = (a, b) => Math.atan2(b.z - a.z, a.x - b.x);
  const pelvis = yaw(clamp(turn(p[23], p[24]), -1.08, 1.08));
  const line = unit(shoulders, mid(p[23], p[24]));
  const chest = basis(unit(p[11], p[12]), line);
  const set = (name, Q) => {
    const b = bones[name];
    b.quaternion
      .copy(rotation(b.parent))
      .invert()
      .multiply(Q)
      .multiply(bind.get(b));
  };
  const aim = (name, child, dir) => {
    const b = bones[name];
    const current = unit(point(bones[child]), point(b));
    const q = new Quaternion()
      .setFromUnitVectors(current, dir)
      .multiply(rotation(b));
    b.quaternion.copy(rotation(b.parent)).invert().multiply(q);
  };
  const hips = pelvis.clone().slerp(chest, 0.32);
  set("hips", hips);
  set("spine", hips.clone().slerp(chest, 0.49));
  set("spine1", hips.clone().slerp(chest, 0.83));
  set("chest", chest);
  const gaze = unit(p[0], mid(p[7], p[8]));
  const look = yaw(clamp(turn(p[7], p[8]), -1.1, 1.1));
  const nod = clamp(Math.asin(gaze.y), -0.33, 0.53);
  look.multiply(new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), -nod));
  look.slerp(chest, 0.2);
  set("neck", chest.clone().slerp(look, 0.65));
  set("head", look);
  for (const [s, k, sign] of [
    ["_L", 0, 1],
    ["_R", 1, -1],
  ]) {
    const arm = p[13 + k],
      wrist = p[15 + k],
      leg = p[25 + k],
      foot = p[27 + k];
    const elbow = unit(arm, p[11 + k]),
      lower = unit(wrist, arm);
    const rise = clamp(elbow.y, 0, 1);
    if (rise > 0)
      aim(
        "shoulder" + s,
        "upperarm" + s,
        new Vector3(sign, 0.4 * rise, 0.08).normalize().applyQuaternion(chest),
      );
    aim("upperarm" + s, "forearm" + s, elbow);
    aim("forearm" + s, "hand" + s, lower);
    const fingers = unit(mid(p[17 + k], p[19 + k]), wrist);
    aim(
      "hand" + s,
      "middle_01" + s,
      lower.clone().lerp(fingers, 0.58).normalize(),
    );
    const thigh = unit(leg, p[23 + k]);
    const calf = unit(foot, leg);
    aim("thigh" + s, "calf" + s, thigh);
    aim("calf" + s, "foot" + s, calf);
    const toe = unit(p[31 + k], p[29 + k]);
    const toeHeading = clamp(Math.atan2(toe.x, toe.z), -1.12, 1.12);
    const ankle = yaw(toeHeading);
    if (!move.loop)
      ankle.multiply(
        new Quaternion().setFromAxisAngle(
          new Vector3(1, 0, 0),
          clamp(-Math.asin(toe.y) - 0.34, -0.22, 0.79),
        ),
      );
    set("foot" + s, ankle);
  }
}

export function floor(b) {
  return Math.min(
    ...["foot_L", "foot_R", "toe_L", "toe_R"].map(
      (n) => point(b.bones[n]).y - b.place.get(b.bones[n]).y,
    ),
  );
}

export function videoTakes(body, moves, passStep) {
  const sources = JSON.parse(
    readFileSync(new URL("../../.refs/film/joints.json", import.meta.url)),
  );
  return moves.map((move) => {
    const {
      id,
      title,
      first,
      last,
      release,
      receive,
      flight,
      pass,
      contacts,
      heading,
      travel,
    } = move;
    const source = sources[move.source ?? id];
    const toLocal = yaw(-degToRad(heading || 0)),
      poses = [];
    const clock = (f) => {
      const stretch = id === "dunk" ? 1.26 : 1;
      const air = flight ? clamp(f - flight[0], 0, flight[1] - flight[0]) : 0;
      return (f - first + air * (stretch - 1)) / fps;
    };
    let zero = null;
    const fps = source.fps;
    for (let f = first; f <= last; f++) {
      if (!source.valid[f - source.start])
        throw Error(id + " missing pose " + f);
      const p = source.pose[f - source.start].map((v) =>
        new Vector3(...v).applyQuaternion(toLocal),
      );
      body.reset();
      body.bones.hips.position.set(0, 0, 0);
      if (pass) {
        // In profile the near arm masks the far one. The two-hand passes
        // are symmetric about the ball, so reflect the more visible arm.
        for (const j of [13, 15, 17, 19, 21]) {
          const central = mid(p[j], p[j + 1]);
          if (id === "bounce" || id === "catch") central.lerp(p[j], 0.87);
          const width = clamp((p[j].x - p[j + 1].x) / 2, 0.12, 0.33);
          const span = j === 13 ? width : 0.15;
          p[j] = central.clone().setX(span);
          p[j + 1] = central.clone().setX(-span);
        }
      }
      poseFromVideo(body, p, move);
      const hip = body.bones.hips.position;
      hip.y = -floor(body);
      const feet = mid(point(body.bones.foot_L), point(body.bones.foot_R));
      if (!zero) zero = feet;
      if (travel) {
        const end = id === "dunk" ? flight[0] + 3 : flight[1];
        const stride = clamp((f - first) / (end - first), 0, 1);
        hip.z = travel * (id === "dunk" ? 1 - (1 - stride) ** 1.65 : stride);
        hip.x = clamp((zero.x - feet.x) * 0.18, -0.1, 0.1);
      } else {
        hip.x = zero.x - feet.x;
        hip.z = zero.z - feet.z;
      }
      if (flight) {
        const t = clamp((f - flight[0]) / (flight[1] - flight[0]), 0, 1);
        const apex = 1.22625 * (clock(flight[1]) - clock(flight[0])) ** 2;
        hip.y += 4 * t * (1 - t) * apex;
      }
      const pose = body.read();
      if (pass) {
        // The far leg is occluded in the side view. Use the stance and
        // forward plant from the start of subject 102’s drive.
        const t = receive ? 1 : smoothstep(f, release - 10, release + 2);
        const step = passStep[Math.round(t * 30)];
        const absolute = pose.joints[0].clone().multiply(pose.joints[1]);
        pose.root.copy(step.root);
        body.parts.forEach((bone, i) => {
          if (/^(hips|thigh|calf|foot|toe)/.test(bone.name))
            pose.joints[i].copy(step.joints[i]);
        });
        pose.joints[1].copy(pose.joints[0]).invert().multiply(absolute);
      }
      if (id === "idle") {
        // Only the dribbling side of the two-ball drill is used.
        const guard =
          passStep[
            Math.round(
              6 + 5 * Math.sin(((f - first) / (last - first)) * Math.PI * 2),
            )
          ];
        body.parts.forEach((bone, i) => {
          if (/^(shoulder|upperarm|forearm|hand)_L/.test(bone.name))
            pose.joints[i].copy(guard.joints[i]);
        });
      }
      poses.push(pose);
    }
    const meta = {
      id,
      title,
      fps,
      group: pass ? "Passing" : release ? "Finishing" : "Handles",
      loop: move.loop,
    };
    if (release) meta.release = clock(release);
    if (receive) meta.receive = clock(receive);
    const resampled = [];
    const length = Math.round(clock(last) * 60);
    meta.fps = length / clock(last);
    for (let i = 0, j = 0; i <= length; i++) {
      const t = i / meta.fps;
      while (j < poses.length - 2 && clock(first + j + 1) < t) j++;
      const blend = clamp(
        (t - clock(first + j)) / (clock(first + j + 1) - clock(first + j)),
        0,
        1,
      );
      const a = poses[j],
        b = poses[j + 1];
      resampled.push({
        root: a.root.clone().lerp(b.root, blend),
        joints: a.joints.map((q, k) => q.clone().slerp(b.joints[k], blend)),
      });
    }
    return {
      meta,
      poses: resampled,
      contacts: contacts?.map((t) => [clock(Math.abs(t)), t > 0 ? "R" : "L"]),
    };
  });
}
