import { Matrix4, Quaternion, Vector3 } from "three";
import { clamp, groundY } from "./motion.js";

// A limp person is seventeen joints held together by rods. The rods keep
// bone lengths, the ranges keep joints inside what a body can do, and every
// joint is a small ball that rests on floors, walls, vehicles and people.
const joints = [
  ["waist", "spine1", 11, 0.11],
  ["neck", "neck", 8, 0.09],
  ["crown", "head", 5, 0.1],
  ["shoulderL", "upperarm_L", 6, 0.09],
  ["shoulderR", "upperarm_R", 6, 0.09],
  ["elbowL", "forearm_L", 2, 0.05],
  ["elbowR", "forearm_R", 2, 0.05],
  ["handL", "hand_L", 1.2, 0.045],
  ["handR", "hand_R", 1.2, 0.045],
  ["hipL", "thigh_L", 9, 0.115],
  ["hipR", "thigh_R", 9, 0.115],
  ["kneeL", "calf_L", 4, 0.065],
  ["kneeR", "calf_R", 4, 0.065],
  ["footL", "foot_L", 1.8, 0.06],
  ["footR", "foot_R", 1.8, 0.06],
  ["toeL", "toe_L", 0.8, 0.035],
  ["toeR", "toe_R", 0.8, 0.035],
];
const count = joints.length;
const at = Object.fromEntries(joints.map(([name], i) => [name, i]));
const rods = [
  ["hipL", "hipR"],
  ["hipL", "waist"],
  ["hipR", "waist"],
  ["waist", "neck"],
  ["waist", "shoulderL"],
  ["waist", "shoulderR"],
  ["neck", "shoulderL"],
  ["neck", "shoulderR"],
  ["shoulderL", "shoulderR"],
  ["neck", "crown"],
  ["shoulderL", "elbowL"],
  ["shoulderR", "elbowR"],
  ["elbowL", "handL"],
  ["elbowR", "handR"],
  ["hipL", "kneeL"],
  ["hipR", "kneeR"],
  ["kneeL", "footL"],
  ["kneeR", "footR"],
  ["footL", "toeL"],
  ["footR", "toeR"],
];
// Allowed spans as shares of the standing distance between two joints.
const ranges = [
  ["shoulderL", "hipL", 0.72, 1.03],
  ["shoulderR", "hipR", 0.72, 1.03],
  ["shoulderL", "hipR", 0.76, 1.04],
  ["shoulderR", "hipL", 0.76, 1.04],
  ["crown", "waist", 0.84, 1.01],
  ["crown", "shoulderL", 0.72, 1.28],
  ["crown", "shoulderR", 0.72, 1.28],
  ["shoulderL", "handL", 0.34, 1.01],
  ["shoulderR", "handR", 0.34, 1.01],
  ["hipL", "footL", 0.36, 1],
  ["hipR", "footR", 0.36, 1],
  ["kneeL", "toeL", 0.86, 1.1],
  ["kneeR", "toeR", 0.86, 1.1],
  ["shoulderL", "kneeL", 0.34, 1.03],
  ["shoulderR", "kneeR", 0.34, 1.03],
];
// The same limits in metres, for joints that meet when standing.
const gaps = [
  ["kneeL", "kneeR", 0.14, 0.78],
  ["footL", "footR", 0.13, 1.2],
  ["elbowL", "waist", 0.18, 2],
  ["elbowR", "waist", 0.18, 2],
  ["handL", "waist", 0.16, 2],
  ["handR", "waist", 0.16, 2],
  ["handL", "handR", 0.1, 3],
  ["handL", "crown", 0.16, 3],
  ["handR", "crown", 0.16, 3],
];
const step = 1 / 120;
const solid = [at.waist, at.neck, at.crown, at.hipL, at.hipR, at.kneeL, at.kneeR];

const a = new Vector3(),
  b = new Vector3(),
  c = new Vector3(),
  d = new Vector3(),
  t1 = new Vector3(),
  t2 = new Vector3(),
  t3 = new Vector3(),
  t4 = new Vector3(),
  t5 = new Vector3();
const basis = new Matrix4(),
  inverse = new Matrix4(),
  parent = new Quaternion(),
  swing = new Quaternion();

function frameOf(left, up, target) {
  a.copy(left).normalize();
  b.copy(up).addScaledVector(a, -up.dot(a)).normalize();
  c.crossVectors(a, b);
  return target.setFromRotationMatrix(basis.makeBasis(a, b, c));
}

// The bind pose supplies lengths and the resting turn of every bone.
// Call once while the skeleton stands unposed at the origin.
export function ragdollRig(bones) {
  if (joints.some(([, bone]) => !bones[bone]) || !bones.hips) return null;
  const rest = joints.map(([name, bone]) => {
    const v = bones[bone].getWorldPosition(new Vector3());
    if (name === "crown") v.y += 0.1;
    return v;
  });
  const turn = {};
  for (const name in bones)
    turn[name] = bones[name].getWorldQuaternion(new Quaternion());
  const mid = new Vector3().addVectors(rest[at.hipL], rest[at.hipR]).multiplyScalar(0.5);
  const pelvis = frameOf(
    new Vector3().subVectors(rest[at.hipL], rest[at.hipR]),
    new Vector3().subVectors(rest[at.waist], mid),
    new Quaternion(),
  ).invert();
  const torso = frameOf(
    new Vector3().subVectors(rest[at.shoulderL], rest[at.shoulderR]),
    new Vector3().subVectors(rest[at.neck], rest[at.waist]),
    new Quaternion(),
  ).invert();
  const between = (i, j) => rest[i].distanceTo(rest[j]);
  const links = [
    ...rods.map(([p, q]) => [at[p], at[q], between(at[p], at[q]), between(at[p], at[q])]),
    ...ranges.map(([p, q, lo, hi]) => [
      at[p],
      at[q],
      lo * between(at[p], at[q]),
      hi * between(at[p], at[q]),
    ]),
    ...gaps.map(([p, q, lo, hi]) => [at[p], at[q], lo, hi]),
  ];
  const hips = bones.hips.getWorldPosition(new Vector3()).sub(mid);
  return { bones, rest, turn, pelvis, torso, links, hips };
}

const bodies = new Set();
export const limpBodies = bodies;

export class Ragdoll {
  x = new Float64Array(count * 3);
  was = new Float64Array(count * 3);
  floor = new Float64Array(count);
  age = 0;
  quiet = 0;
  still = false;
  pinned = false;
  spare = 0;
  shown = 0;
  constructor(rig, owner) {
    this.rig = rig;
    this.owner = owner;
    this.size = owner.stature ?? 1;
    this.indoor = !!owner.indoor;
    owner.lean = 0;
    this.from = Object.fromEntries(
      Object.entries(rig.bones).map(([name, bone]) => [name, bone.quaternion.clone()]),
    );
    const s = Math.sin(owner.angle),
      k = Math.cos(owner.angle);
    const vx = (owner.pushX ?? 0) * 1.5,
      vz = (owner.pushZ ?? 0) * 1.5;
    joints.forEach(([name, bone], i) => {
      rig.bones[bone].getWorldPosition(a);
      if (name === "crown") {
        rig.bones.head.getWorldQuaternion(swing);
        d.set(0, 0.1, 0).applyQuaternion(parent.copy(rig.turn.head).invert());
        a.add(d.applyQuaternion(swing));
      }
      a.multiplyScalar(this.size);
      const j = i * 3;
      this.x[j] = owner.x + a.x * k + a.z * s;
      this.x[j + 1] = owner.y + a.y;
      this.x[j + 2] = owner.z - a.x * s + a.z * k;
      this.floor[i] = owner.y;
    });
    for (let i = 0; i < 12; i++) this.join();
    const height = 1.5 * this.size;
    for (let i = 0; i < count; i++) {
      const j = i * 3,
        share = clamp((this.x[j + 1] - owner.y) / height, 0, 1);
      this.was[j] = this.x[j] - vx * share * step;
      this.was[j + 1] = this.x[j + 1] - (owner.air ? (owner.vy ?? 0) : 0) * step;
      this.was[j + 2] = this.x[j + 2] - vz * share * step;
    }
    bodies.add(this);
  }
  wake() {
    this.still = false;
    this.quiet = 0;
  }
  join() {
    const { x, size } = this;
    for (const [i, j, lo, hi] of this.rig.links) {
      const p = i * 3,
        q = j * 3;
      const dx = x[q] - x[p],
        dy = x[q + 1] - x[p + 1],
        dz = x[q + 2] - x[p + 2];
      const length = Math.hypot(dx, dy, dz) || 1e-6;
      const want = clamp(length, lo * size, hi * size);
      if (want === length) continue;
      const wi = 1 / joints[i][2],
        wj = 1 / joints[j][2];
      const k = (length - want) / length / (wi + wj);
      x[p] += dx * k * wi;
      x[p + 1] += dy * k * wi;
      x[p + 2] += dz * k * wi;
      x[q] -= dx * k * wj;
      x[q + 1] -= dy * k * wj;
      x[q + 2] -= dz * k * wj;
    }
    this.hinge();
  }
  // Knees fold backward only, thighs stop behind the pelvis and the belly
  // folds further than the back.
  hinge() {
    const { x, size } = this;
    const v = (i, t) => t.fromArray(x, i * 3);
    const left = v(at.hipL, t1).sub(v(at.hipR, a)).normalize();
    const mid = v(at.hipL, t2).add(v(at.hipR, a)).multiplyScalar(0.5);
    const ahead = t3
      .crossVectors(left, v(at.waist, b).sub(mid))
      .normalize();
    const shove = (i, dir, amount) => {
      x[i * 3] += dir.x * amount;
      x[i * 3 + 1] += dir.y * amount;
      x[i * 3 + 2] += dir.z * amount;
    };
    for (const side of ["L", "R"]) {
      const hip = at["hip" + side],
        knee = at["knee" + side],
        foot = at["foot" + side];
      const reach = v(knee, c).sub(v(hip, a)).dot(ahead);
      const least = -0.2 * size;
      if (reach < least) {
        shove(knee, ahead, (least - reach) * 0.7);
        shove(hip, ahead, (reach - least) * 0.3);
      }
      const line = v(foot, t4).sub(v(hip, a));
      const front = t5.crossVectors(line, left);
      if (front.lengthSq() < 1e-6) continue;
      front.normalize();
      const bend = v(knee, c).sub(v(hip, a)).dot(front);
      if (bend < 0.005) {
        const fix = 0.005 - bend;
        shove(knee, front, fix * 0.4);
        shove(foot, front, -fix * 0.4);
        shove(hip, front, -fix * 0.2);
      }
    }
    const spine = v(at.neck, t4).sub(mid).normalize();
    const belly = v(at.waist, c).sub(mid);
    belly.addScaledVector(spine, -belly.dot(spine));
    const arch = belly.dot(ahead);
    if (arch > 0.035 * size) {
      const fix = arch - 0.035 * size;
      shove(at.waist, ahead, -fix * 0.5);
      shove(at.neck, ahead, fix * 0.25);
      shove(at.hipL, ahead, fix * 0.125);
      shove(at.hipR, ahead, fix * 0.125);
    }
  }
  // Push one joint out along a normal, take away its speed into the surface
  // and drag it along with a surface that moves by (sx, sy, sz) this step.
  press(i, nx, ny, nz, depth, grip, sx = 0, sy = 0, sz = 0) {
    const { x, was } = this,
      j = i * 3;
    x[j] += nx * depth;
    x[j + 1] += ny * depth;
    x[j + 2] += nz * depth;
    let dx = x[j] - was[j] - sx,
      dy = x[j + 1] - was[j + 1] - sy,
      dz = x[j + 2] - was[j + 2] - sz;
    const into = dx * nx + dy * ny + dz * nz;
    const tx = dx - into * nx,
      ty = dy - into * ny,
      tz = dz - into * nz;
    const slide = Math.hypot(tx, ty, tz);
    const hold = slide > 1e-9 ? Math.min(1, (grip * depth) / slide) : 0;
    const out = Math.max(0, into - depth);
    was[j] = x[j] - sx - tx * (1 - hold) - nx * out;
    was[j + 1] = x[j + 1] - sy - ty * (1 - hold) - ny * out;
    was[j + 2] = x[j + 2] - sz - tz * (1 - hold) - nz * out;
    return Math.max(0, depth - into);
  }
  ground() {
    for (let i = 0; i < count; i++) {
      const depth = this.floor[i] + joints[i][3] * this.size - this.x[i * 3 + 1];
      if (depth > 0) this.press(i, 0, 1, 0, depth, 0.75);
    }
  }
  walls(edges) {
    const { x, was } = this;
    for (let i = 0; i < count; i++) {
      const j = i * 3,
        r = joints[i][3] * this.size;
      for (const s of edges[i]) {
        const above = x[j + 1] - this.floor[i];
        if (!s.high && above > (s.top ?? 1)) continue;
        const len = s.dx * s.dx + s.dz * s.dz || 1;
        const px = x[j] - s.x,
          pz = x[j + 2] - s.z;
        const t = clamp((px * s.dx + pz * s.dz) / len, 0, 1);
        let nx = px - s.dx * t,
          nz = pz - s.dz * t;
        const gap = Math.hypot(nx, nz);
        const side = px * s.dz - pz * s.dx,
          before = (was[j] - s.x) * s.dz - (was[j + 2] - s.z) * s.dx;
        const through = side * before < 0 && t > 0 && t < 1;
        if (!through && gap >= r + s.r) continue;
        if (gap < 1e-6) {
          const n = Math.sqrt(len);
          nx = (s.dz / n) * Math.sign(before || 1);
          nz = (-s.dx / n) * Math.sign(before || 1);
        } else {
          nx /= gap;
          nz /= gap;
        }
        if (through) this.press(i, -nx, 0, -nz, gap + r + s.r, 0.4);
        else this.press(i, nx, 0, nz, r + s.r - gap, 0.4);
      }
    }
  }
  vehicles(list, back) {
    const { x } = this;
    for (const v of list) {
      const turned = v.angle - v.spin * back;
      const s = Math.sin(turned),
        k = Math.cos(turned);
      const cx = v.x - v.dx * back,
        cz = v.z - v.dz * back,
        cy = v.y - v.dy * back;
      for (let i = 0; i < count; i++) {
        const j = i * 3;
        const px = x[j] - cx,
          pz = x[j + 2] - cz;
        const across = px * k - pz * s,
          along = px * s + pz * k,
          up = x[j + 1] - cy;
        const r = joints[i][3] * this.size;
        if (
          Math.abs(across) > v.half + r ||
          Math.abs(along) > v.length / 2 + r ||
          up > v.top + r
        )
          continue;
        for (const part of v.shape) {
          let best = v.half + r - Math.abs(across),
            nx = Math.sign(across) || 1,
            ny = 0,
            nz = 0;
          for (const [ez, ey, reach] of part) {
            const depth = reach + r - (along * ez + up * ey);
            if (depth < best) {
              best = depth;
              nx = 0;
              ny = ey;
              nz = ez;
            }
          }
          if (best <= 0) continue;
          // Bonnets and roofs are crowned, so a body slides off one side.
          if (ny > 0.3) {
            nx = Math.sign(across || 1) * 0.1 + (0.3 * across) / v.half;
            const n = Math.hypot(nx, ny, nz);
            nx /= n;
            ny /= n;
            nz /= n;
          }
          const sx = v.dx * v.tick + v.spin * v.tick * pz,
            sz = v.dz * v.tick - v.spin * v.tick * px;
          const wx = nx * k + nz * s,
            wz = -nx * s + nz * k;
          const shock = this.press(i, wx, ny, wz, best, 0.12, sx, v.dy * v.tick, sz);
          this.wake();
          if (v.car) {
            v.car.load.push += nz * shock * joints[i][2];
          }
          break;
        }
        const pace = Math.abs(v.speed);
        if (up > 0.3 || pace < 0.05) continue;
        const way = Math.sign(v.speed);
        for (const wheel of v.wheels) {
          const ahead = (along - wheel) * way;
          if (
            Math.abs(ahead) > 0.3 + r ||
            Math.abs(Math.abs(across) - 0.76) > 0.12 + r
          )
            continue;
          // A crawling tyre shoves a body along. A fast one climbs over it.
          const share = clamp(1.6 - pace / 3, 0.22, 1);
          const reach = Math.min(0.3 + r - ahead, pace * step * share);
          if (ahead > 0) {
            this.wake();
            const shock = this.press(i, s * way, 0, k * way, reach, 0);
            if (v.car) v.car.load.push += shock * joints[i][2];
          }
          if (v.car && solid.includes(i)) {
            v.car.load.bump = wheel > 0 ? -1 : 1;
            v.car.load.lean = across > 0 ? 1 : -1;
          }
        }
      }
    }
  }
  people(list) {
    const { x } = this;
    for (const p of list) {
      if (p.limp === this) continue;
      for (const i of solid) {
        const j = i * 3;
        const up = x[j + 1] - p.y;
        if (up < -0.1 || up > 1.6) continue;
        const dx = x[j] - p.x,
          dz = x[j + 2] - p.z,
          gap = Math.hypot(dx, dz) || 1e-6,
          depth = 0.24 + joints[i][3] * this.size - gap;
        if (depth <= 0) continue;
        this.wake();
        p.x -= (dx / gap) * depth * 0.7;
        p.z -= (dz / gap) * depth * 0.7;
        this.press(i, dx / gap, 0, dz / gap, depth * 0.3, 0.2);
      }
    }
  }
  meet(other) {
    const p = this.x,
      q = other.x;
    if (Math.abs(p[0] - q[0]) > 2.4 || Math.abs(p[2] - q[2]) > 2.4) return;
    for (const i of solid)
      for (const k of solid) {
        const u = i * 3,
          v = k * 3;
        const dx = p[u] - q[v],
          dy = p[u + 1] - q[v + 1],
          dz = p[u + 2] - q[v + 2];
        const gap = Math.hypot(dx, dy, dz) || 1e-6,
          depth = joints[i][3] + joints[k][3] + 0.03 - gap;
        if (depth <= 0) continue;
        if (depth > 0.01) {
          this.wake();
          other.wake();
        }
        this.press(i, dx / gap, dy / gap, dz / gap, depth / 2, 0.4);
        other.press(k, -dx / gap, -dy / gap, -dz / gap, depth / 2, 0.4);
      }
  }
  survey(walls) {
    const { x, floor } = this;
    const edges = (this.edges ??= joints.map(() => []));
    for (let i = 0; i < count; i++) {
      const j = i * 3;
      if (!this.indoor) {
        const y = groundY(x[j], x[j + 2], floor[i]);
        if (y - floor[i] < 0.45 || x[j + 1] > y) floor[i] = y;
      }
      edges[i].length = 0;
      for (const s of walls.near(x[j], x[j + 2]))
        if (!s.vehicle && floor[i] + 0.1 >= s.lowY && floor[i] <= s.highY)
          edges[i].push(s);
    }
  }
  move(h) {
    const { x, was } = this;
    const most = 20 * h;
    for (let j = 0; j < count * 3; j += 3) {
      let dx = x[j] - was[j],
        dy = x[j + 1] - was[j + 1],
        dz = x[j + 2] - was[j + 2];
      const keep = 1 - Math.min(0.2, 0.3 * h + 0.009 * Math.hypot(dx, dy, dz));
      dx *= keep;
      dy *= keep;
      dz *= keep;
      const far = Math.hypot(dx, dy, dz);
      if (far > most) {
        dx *= most / far;
        dy *= most / far;
        dz *= most / far;
      }
      was[j] = x[j];
      was[j + 1] = x[j + 1];
      was[j + 2] = x[j + 2];
      x[j] += dx;
      x[j + 1] += dy - 9.81 * h * h;
      x[j + 2] += dz;
    }
  }
  middle(target) {
    const { x } = this,
      p = at.hipL * 3,
      q = at.hipR * 3;
    return target.set(
      (x[p] + x[q]) / 2,
      (x[p + 1] + x[q + 1]) / 2,
      (x[p + 2] + x[q + 2]) / 2,
    );
  }
  // Follow the place another player's game reports for this body.
  pull(x, z, dt) {
    this.middle(d);
    const dx = x - d.x,
      dz = z - d.z,
      far = Math.hypot(dx, dz);
    if (far < 0.35) return;
    if (far > 5) return this.end();
    this.wake();
    const k = Math.min(1, 2.5 * dt);
    for (let i = 0; i < count; i++) {
      this.x[i * 3] += dx * k;
      this.was[i * 3] += dx * k;
      this.x[i * 3 + 2] += dz * k;
      this.was[i * 3 + 2] += dz * k;
    }
  }
  end() {
    bodies.delete(this);
    if (this.owner.limp === this) this.owner.limp = null;
  }
  // Write the joints onto the skeleton, whose root stands at the owner.
  pose(dt) {
    const { rig, owner, size, x } = this;
    const { bones, turn } = rig;
    this.shown += dt;
    const s = Math.sin(owner.angle),
      k = Math.cos(owner.angle);
    const p = (this.points ??= joints.map(() => new Vector3()));
    for (let i = 0; i < count; i++) {
      const j = i * 3,
        dx = x[j] - owner.x,
        dz = x[j + 2] - owner.z;
      p[i]
        .set(dx * k - dz * s, x[j + 1] - owner.y, dx * s + dz * k)
        .divideScalar(size);
    }
    const mid = new Vector3().addVectors(p[at.hipL], p[at.hipR]).multiplyScalar(0.5);
    const pelvis = frameOf(
      new Vector3().subVectors(p[at.hipL], p[at.hipR]),
      new Vector3().subVectors(p[at.waist], mid),
      new Quaternion(),
    ).multiply(rig.pelvis);
    const torso = frameOf(
      new Vector3().subVectors(p[at.shoulderL], p[at.shoulderR]),
      new Vector3().subVectors(p[at.neck], p[at.waist]),
      new Quaternion(),
    ).multiply(rig.torso);
    const blend = clamp(this.shown / 0.12, 0, 1);
    const put = (name, change) => {
      const bone = bones[name];
      if (!bone) return;
      bone.parent.getWorldQuaternion(parent).invert();
      bone.quaternion.copy(parent.multiply(change).multiply(turn[name]));
      if (blend < 1) {
        swing.copy(bone.quaternion);
        bone.quaternion.copy(this.from[name]).slerp(swing, blend);
      }
    };
    const along = (i, j, base) => {
      const was = new Vector3()
        .subVectors(rig.rest[j], rig.rest[i])
        .normalize()
        .applyQuaternion(base);
      const now = new Vector3().subVectors(p[j], p[i]).normalize();
      return new Quaternion().setFromUnitVectors(was, now).multiply(base);
    };
    const { hips } = bones;
    hips.parent.updateWorldMatrix(true, false);
    inverse.copy(hips.parent.matrixWorld).invert();
    hips.position.copy(
      d.copy(rig.hips).applyQuaternion(pelvis).add(mid).applyMatrix4(inverse),
    );
    put("hips", pelvis);
    put("spine", new Quaternion().slerpQuaternions(pelvis, torso, 0.35));
    put("spine1", new Quaternion().slerpQuaternions(pelvis, torso, 0.75));
    put("chest", torso);
    const head = along(at.neck, at.crown, torso);
    put("neck", new Quaternion().slerpQuaternions(torso, head, 0.5));
    put("head", head);
    for (const side of ["L", "R"]) {
      put("shoulder_" + side, torso);
      const upper = along(at["shoulder" + side], at["elbow" + side], torso);
      put("upperarm_" + side, upper);
      const lower = along(at["elbow" + side], at["hand" + side], upper);
      put("forearm_" + side, lower);
      put("hand_" + side, lower);
      const thigh = along(at["hip" + side], at["knee" + side], pelvis);
      put("thigh_" + side, thigh);
      const calf = along(at["knee" + side], at["foot" + side], thigh);
      put("calf_" + side, calf);
      put("foot_" + side, along(at["foot" + side], at["toe" + side], calf));
    }
  }
  // Stand the owner's root where the first frame of the get-up clip puts
  // its hips on this body, then hand over the limp pose to blend from.
  rise() {
    const { rig, owner, size } = this;
    const { bones } = rig;
    const clipHips = bones.hips.getWorldPosition(new Vector3());
    const clipAxis = bones.neck.getWorldPosition(new Vector3()).sub(clipHips);
    this.middle(d);
    const hips = d.clone();
    const n = at.neck * 3;
    // Another player's root already stands where their own game put it.
    if (!owner.remote) {
      const heading = Math.atan2(this.x[n] - hips.x, this.x[n + 2] - hips.z);
      const s0 = Math.atan2(clipAxis.x, clipAxis.z);
      owner.angle = heading - s0;
      const s = Math.sin(owner.angle),
        k = Math.cos(owner.angle);
      owner.x = hips.x - (clipHips.x * k + clipHips.z * s) * size;
      owner.z = hips.z - (clipHips.z * k - clipHips.x * s) * size;
      if (!this.indoor) owner.y = groundY(owner.x, owner.z, owner.y);
    }
    bodies.delete(this);
    const kept = Object.entries(bones).map(([name, bone]) => [
      bone,
      bone.quaternion.clone(),
    ]);
    const root = bones.hips.position.clone();
    this.shown = 1;
    this.pose(0);
    const limp = kept.map(([bone]) => bone.quaternion.clone()),
      low = bones.hips.position.clone();
    kept.forEach(([bone, q]) => bone.quaternion.copy(q));
    bones.hips.position.copy(root);
    return { bones: kept.map(([bone]) => bone), limp, low, hips: bones.hips };
  }
}

export function handover(saved, time, length = 0.55) {
  const w = 1 - clamp(time / length, 0, 1);
  if (w <= 0) return false;
  const k = w * w * (3 - 2 * w);
  saved.bones.forEach((bone, i) => bone.quaternion.slerp(saved.limp[i], k));
  saved.hips.position.lerp(saved.low, k);
  return true;
}

// Side profiles as half-planes [z, y, distance] around two convex parts,
// in metres about the middle of a 4.6 m car at road height.
function part(points) {
  let cz = 0,
    cy = 0;
  for (const [z, y] of points) {
    cz += z / points.length;
    cy += y / points.length;
  }
  return points.map(([z, y], i) => {
    const [u, v] = points[(i + 1) % points.length];
    const n = Math.hypot(v - y, u - z) || 1;
    let ez = (v - y) / n,
      ey = -(u - z) / n;
    if ((cz - z) * ez + (cy - y) * ey > 0) [ez, ey] = [-ez, -ey];
    return [ez, ey, z * ez + y * ey];
  });
}
const profiles = new Map();
export function vehicleShape(kind, length, height) {
  const key = kind + length.toFixed(2);
  if (profiles.has(key)) return profiles.get(key);
  const e = length / 2;
  let shape, top;
  if (kind === "bus") {
    top = height ?? 3.1;
    shape = [part([[-e, 0.2], [e, 0.2], [e, top], [-e, top]])];
  } else if (kind === "SUV") {
    top = 1.68;
    shape = [
      part([[-e, 0.25], [e, 0.25], [e, 0.92], [e - 0.25, 1.02], [0.95, 1.17], [-e, 1.17]]),
      part([[1.05, 1.1], [0.2, 1.64], [-1.5, 1.68], [-e + 0.2, 1.5], [-e + 0.05, 1.1]]),
    ];
  } else {
    top = 1.42;
    shape = [
      part([[-e, 0.24], [e, 0.24], [e, 0.76], [e - 0.2, 0.86], [1.05, 1], [-1.8, 1.07], [-e, 1.04]]),
      part([[1.05, 0.96], [0.3, 1.39], [-0.9, 1.41], [-1.85, 1.04], [-1.85, 0.9]]),
    ];
  }
  const made = { shape, top };
  profiles.set(key, made);
  return made;
}

const poses = new WeakMap();
const moving = [];
// Advance every limp body in the active zone. `vehicles` yields anything
// with a pose and a length, and `people` are solid to the bodies.
export function stepBodies(dt, { walls, indoor, vehicles, people, mine }) {
  if (!bodies.size || !dt) return;
  const awake = [];
  for (const body of bodies) {
    if (body.owner.limp !== body) bodies.delete(body);
    else if (body.indoor === !!indoor) awake.push(body);
  }
  if (!awake.length) return;
  moving.length = 0;
  for (const car of vehicles) {
    let close = false;
    for (const body of awake)
      close ||=
        Math.abs(car.x - body.x[0]) < car.length / 2 + 3 &&
        Math.abs(car.z - body.x[2]) < car.length / 2 + 3;
    const old = poses.get(car);
    if (!close) {
      if (old) poses.delete(car);
      continue;
    }
    const v = car.velocity ?? car.v ?? 0;
    const fresh = old && Math.hypot(car.x - old.x, car.z - old.z) < 3;
    const dx = fresh ? car.x - old.x : Math.sin(car.angle) * v * dt,
      dz = fresh ? car.z - old.z : Math.cos(car.angle) * v * dt;
    const { shape, top } = vehicleShape(
      car.kind === "bus" ? "bus" : car.label,
      car.length,
      car.height,
    );
    moving.push({
      x: car.x,
      y: car.y ?? 0,
      z: car.z,
      angle: car.angle,
      dx,
      dy: 0,
      dz,
      spin: fresh
        ? Math.atan2(Math.sin(car.angle - old.angle), Math.cos(car.angle - old.angle))
        : 0,
      length: car.length,
      half: car.kind === "bus" ? (car.width ?? 2.55) / 2 : 0.91,
      wheels: [1.35, -1.35],
      speed: v,
      shape,
      top,
      car: car === mine ? car : null,
      moved: Math.hypot(dx, dz) > 1e-4,
    });
    poses.set(car, { x: car.x, z: car.z, angle: car.angle });
  }
  for (const body of awake) {
    body.age += dt;
    body.middle(d);
    body.pinned =
      body.age < 40 &&
      moving.some((v) => {
        const px = d.x - v.x,
          pz = d.z - v.z,
          s = Math.sin(v.angle),
          k = Math.cos(v.angle);
        return (
          Math.abs(px * k - pz * s) < v.half + 0.35 &&
          Math.abs(px * s + pz * k) < v.length / 2 + 0.35
        );
      });
    if (!body.still) continue;
    const near = (x, z, r) =>
      Math.abs(x - body.x[0]) < r && Math.abs(z - body.x[2]) < r;
    if (
      moving.some((v) => v.moved && near(v.x, v.z, v.length / 2 + 1.2)) ||
      people.some((p) => p.limp !== body && near(p.x, p.z, 1.5) && p.speed > 0.05)
    )
      body.wake();
  }
  const live = awake.filter((body) => !body.still);
  if (!live.length) return;
  const steps = clamp(Math.round(dt / step), 1, 8),
    h = dt / steps;
  for (const v of moving) {
    v.tick = 1 / steps;
    if (v.car) v.car.load = { push: 0, bump: 0, lean: 0 };
  }
  for (const body of live) {
    // Displacements are stored per step, so rescale them when it changes.
    const ratio = h / (body.h ?? step);
    for (let j = 0; j < count * 3; j++)
      body.was[j] = body.x[j] - (body.x[j] - body.was[j]) * ratio;
    body.h = h;
    body.survey(walls);
  }
  for (let n = 1; n <= steps; n++) {
    const back = 1 - n / steps;
    for (const body of live) {
      body.move(h);
      for (let i = 0; i < 5; i++) body.join();
      body.vehicles(moving, back);
      body.walls(body.edges);
      body.ground();
      for (let i = 0; i < 2; i++) body.join();
      body.people(people);
      body.walls(body.edges);
      body.ground();
    }
    for (let i = 0; i < awake.length; i++)
      for (let k = i + 1; k < awake.length; k++)
        if (!awake[i].still || !awake[k].still) awake[i].meet(awake[k]);
  }
  for (const body of live) {
    let quick = 0;
    for (let j = 0; j < count * 3; j++)
      quick = Math.max(quick, Math.abs(body.x[j] - body.was[j]) / h);
    body.quiet = quick < 0.16 ? body.quiet + dt : 0;
    if (body.quiet > 0.35) {
      body.still = true;
      body.was.set(body.x);
    }
    const { owner } = body;
    if (owner.remote) continue;
    body.middle(d);
    owner.x = d.x;
    owner.z = d.z;
    owner.y = body.indoor ? 0 : groundY(d.x, d.z, owner.y);
    owner.air = false;
    owner.vy = owner.pushX = owner.pushZ = 0;
  }
  for (const { car } of moving) {
    const load = car?.load;
    if (!load) continue;
    car.load = null;
    const loss = clamp(
      Math.abs(load.push) / h / 1450 + (load.bump ? 4 * dt : 0),
      0,
      3,
    );
    const v = car.velocity;
    car.velocity = Math.sign(v) * Math.max(0, Math.abs(v) - loss);
    if (car.nod !== undefined) {
      car.nod += Math.min(0.25, loss * 0.12) + load.bump * 8 * dt;
      car.sway += load.lean * 5 * dt;
    }
  }
}
