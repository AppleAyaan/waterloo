import { maxSteer } from "./car-layout.js";
import { clamp, damp, groundY } from "./motion.js";
import { axlePlane } from "./parking-grade.js";
import { keepOutside } from "./openings.js";
import { cityExtent } from "./city-extent.js";

// Forward is local +Z, driver is on local +X. The tyre angle is in
// radians. Travel is signed and only accumulates accepted movement.
// Velocity is along the body and slide is across the rear axle.
export const topSpeed = 20;
export const reverseSpeed = 6;
export const halfWidth = 0.908;

export function carPoint(car, across, along) {
  const s = Math.sin(car.angle),
    c = Math.cos(car.angle);
  return {
    x: car.x + c * across + s * along,
    y: car.y,
    z: car.z - s * across + c * along,
  };
}

export function parkCollider(walls, car) {
  const end = car.length * 0.5 - halfWidth;
  const a = carPoint(car, 0, -end);
  const b = carPoint(car, 0, end);
  const edge = walls
    .between(car.y - 0.38, car.y + 1.76)
    .add([a.x, a.z], [b.x, b.z], halfWidth);
  edge.vehicle = true;
  return edge;
}

export function clearRoad(car, walls, skip) {
  const end = car.length * 0.5 - halfWidth;
  // Five overlapping discs leave under 8 cm between the test envelope
  // and the straight side of the body. Keep within the 1 m cell padding.
  for (let i = -2; i <= 2; i++) {
    const probe = carPoint(car, 0, (i * end) / 2);
    const [x0, z0, x1, z1] = cityExtent;
    if (
      probe.x < x0 + halfWidth ||
      probe.x > x1 - halfWidth ||
      probe.z < z0 + halfWidth ||
      probe.z > z1 - halfWidth ||
      walls.blocked(probe, halfWidth, skip)
    )
      return false;
    if (i === -2 || i === 2) {
      const { x, z } = probe;
      keepOutside(probe);
      if (probe.x !== x || probe.z !== z) return false;
    }
  }
  return true;
}

export function accessDistance(person, car, walls) {
  const dx = person.x - car.x,
    dz = person.z - car.z;
  if (
    Math.abs(dx) > 2.8 ||
    Math.abs(dz) > 2.8 ||
    Math.abs(car.y - person.y) > 0.75
  )
    return Infinity;
  const s = Math.sin(car.angle),
    c = Math.cos(car.angle);
  const across = c * dx - s * dz,
    along = s * dx + c * dz;
  const side = Math.sign(across);
  const d = Math.hypot(Math.abs(across) - halfWidth, along - 0.16);
  if (Math.abs(across) < 0.74 || d > 1.44) return Infinity;
  const door = carPoint(car, side * halfWidth, 0.16);
  for (let k = 0.2; k <= 1; k += 0.2) {
    if (
      walls.blocked(
        {
          x: person.x * (1 - k) + door.x * k,
          y: person.y,
          z: person.z * (1 - k) + door.z * k,
        },
        0.1,
        car.edge,
      )
    )
      return Infinity;
  }
  // In a tight row, prefer the doorway the character is facing over
  // one a few centimetres closer directly behind their back.
  const look =
    (door.x - person.x) * Math.sin(person.angle) +
    (door.z - person.z) * Math.cos(person.angle);
  return d - (0.42 * look) / Math.max(d, 0.1);
}

// Test the whole path out of each door. A free spot behind a fence is
// unsuitable even when it is less than a metre from the seat.
export function alight(car, walls, sample = groundY) {
  for (const along of [0.16, -0.94]) {
    for (const side of [1, -1]) {
      for (const distance of [1.47, 1.28]) {
        const spot = carPoint(car, side * distance, along);
        spot.y = sample(spot.x, spot.z, car.y);
        if (
          Math.abs(spot.y - car.y) > 0.4 ||
          walls.blocked(spot, 0.328, car.edge) ||
          walls.blocked(carPoint(car, side * 1.07, along), 0.205, car.edge)
        )
          continue;
        spot.angle = car.angle + (side * Math.PI) / 2;
        return spot;
      }
    }
  }
}

function engine(speed, throttle) {
  return throttle > 0
    ? 5.4 * (1 - (speed / 22.5) ** 2)
    : 3.8 * (1 - (speed / 7.5) ** 2);
}

// Integrate the rear axle, then recover the body centre. Turning in
// reverse swings the nose around the rear wheels.
function place(car, u, v, yaw, t, walls, sample, ground, loose) {
  const feet = ground.feet;
  const turn = yaw * t;
  const angle = car.angle + turn;
  const mid = car.angle + turn / 2;
  const h = car.wheelbase * 0.5;
  const s = Math.sin(mid),
    c = Math.cos(mid);
  const x =
    car.x + t * (u * s + v * c) + h * (Math.sin(angle) - Math.sin(car.angle));
  const z =
    car.z + t * (u * c - v * s) + h * (Math.cos(angle) - Math.cos(car.angle));
  const road = axlePlane(x, z, angle, sample, h, car.y);
  const y = road.height + car.clearance;
  // A smooth bank moves each tyre in proportion to the distance it rolls.
  // A tyre that rises or falls faster than that has met a step.
  const roll = t * (Math.hypot(u, v) + Math.abs(yaw) * 2.5);
  const step = Math.max(
    ...road.feet.map((foot, i) => Math.abs(foot - feet[i])),
  );
  if (
    (!loose &&
      (road.grade > Math.max(0.5, ground.grade + 1e-6) ||
        road.warp > Math.max(0.25, ground.warp + 1e-6))) ||
    step > 0.3 + 0.55 * roll ||
    !Number.isFinite(y) ||
    !clearRoad({ x, y, z, angle, length: car.length }, walls)
  )
    return { x, y: car.y, z, angle, length: car.length, blocked: true };
  return { x, y, z, angle, slope: road.slope };
}

// The outward push from every wall the body discs overlap, and the
// point of deepest contact on the body.
function impact(walls, pose) {
  const end = pose.length * 0.5 - halfWidth;
  let nx = 0,
    nz = 0,
    deepest = 0,
    point;
  for (let i = -2; i <= 2; i++) {
    const p = carPoint(pose, 0, (i * end) / 2);
    for (const s of walls.near(p.x, p.z)) {
      if (p.y < s.lowY || p.y > s.highY) continue;
      const t = clamp(
        ((p.x - s.x) * s.dx + (p.z - s.z) * s.dz) /
          (s.dx * s.dx + s.dz * s.dz || 1),
        0,
        1,
      );
      const dx = p.x - s.x - s.dx * t,
        dz = p.z - s.z - s.dz * t,
        d = Math.hypot(dx, dz),
        depth = halfWidth + s.r - d;
      if (depth <= 0 || d < 1e-6) continue;
      nx += (dx / d) * depth;
      nz += (dz / d) * depth;
      if (depth > deepest) {
        deepest = depth;
        point = {
          x: p.x - (dx / d) * halfWidth,
          z: p.z - (dz / d) * halfWidth,
        };
      }
    }
  }
  const n = Math.hypot(nx, nz);
  return n > 1e-9 && { nx: nx / n, nz: nz / n, point };
}

function spring(car, key, rate, target, dt) {
  car[rate] += (90 * (target - car[key]) - 10.5 * car[rate]) * dt;
  car[key] = clamp(car[key] + car[rate] * dt, -0.07, 0.07);
}

export function drive(car, input, walls, dt, sample = groundY) {
  if (car.rig !== car.mesh || car.slide === undefined)
    Object.assign(car, {
      rig: car.mesh,
      slide: 0,
      spin: 0,
      skid: 0,
      pitch: 0,
      roll: 0,
      nod: 0,
      sway: 0,
    });
  const throttle = clamp(input.y, -1, 1);
  const start = car.velocity;
  const speed = Math.abs(start);
  // At parking speed the front wheels can reach full lock. At road
  // speed the same input traces a wider arc with a slower lateral onset.
  const limit = maxSteer / (1 + 0.021 * speed * speed);
  car.steer = damp(
    car.steer,
    -clamp(input.x, -1, 1) * limit,
    input.x ? 7 : 10,
    dt,
  );
  const want = Math.sign(throttle);
  car.gear ??= start < 0 ? -1 : 1;
  if (want && want !== car.gear && (speed < 0.05 || start * want > 0)) {
    car.gear = want;
    if (speed < 0.05) car.shift = 0.2;
  }
  const reversing = want !== 0 && (want !== car.gear || start * want < 0);
  car.brake = !!input.brake || reversing || car.shift > 0;
  car.skid = damp(
    car.skid,
    input.brake ? clamp((speed - 3) / 5, 0, 1) : 0,
    input.brake ? 9 : 3,
    dt,
  );
  if (car.brake || !throttle) {
    const rate = Math.max(
      input.brake ? 10 - 4.5 * car.skid : 0,
      reversing ? 10 : 0,
      0.8 + 0.08 * speed,
    );
    car.velocity = Math.sign(start) * Math.max(0, speed - rate * dt);
  } else
    car.velocity = clamp(
      start + engine(speed, throttle) * throttle * dt,
      -reverseSpeed,
      topSpeed,
    );
  car.shift = Math.max(0, car.shift - dt);
  // Hills pull the car back or let it run on. Rolling resistance holds it
  // still on a gentle grade, and the brake holds it on any grade.
  const ground = axlePlane(
    car.x,
    car.z,
    car.angle,
    sample,
    car.wheelbase * 0.5,
    car.y,
  );
  const pull = (-6 * ground.forward) / Math.hypot(1, ground.forward);
  if (!car.brake && (throttle || speed > 0.5 || Math.abs(pull) > 1.2))
    car.velocity = clamp(
      car.velocity + pull * dt,
      -reverseSpeed * 1.5,
      topSpeed * 1.2,
    );
  const surge = (car.velocity - start) / dt;
  const turn = Math.tan(car.steer) / car.wheelbase;
  const whip = 1 + 0.8 * car.skid;
  let yaw = car.velocity * turn * whip + car.spin;
  car.spin *= Math.exp(-5 * dt);
  const a = yaw * dt,
    ca = Math.cos(a),
    sa = Math.sin(a);
  let u = car.velocity * ca + car.slide * sa;
  let v = car.slide * ca - car.velocity * sa;
  const grip = 360 / Math.max(Math.abs(u), 1.8);
  v *= Math.exp(-(grip + (2.6 - grip) * car.skid) * dt);
  if (Math.abs(v) < 1e-3) v = 0;
  if (Math.abs(car.spin) < 1e-3) car.spin = 0;
  if (u || v || yaw) {
    const loose =
      (car.stall ?? 0) > 1 && (ground.grade > 0.5 || ground.warp > 0.25);
    let pose = place(car, u, v, yaw, dt, walls, sample, ground, loose),
      stuck = null,
      moved = 1;
    if (pose.blocked) {
      let lo = 0,
        hi = 1;
      stuck = pose;
      pose = null;
      for (let i = 0; i < 5; i++) {
        const mid = (lo + hi) / 2;
        const test = place(
          car,
          u,
          v,
          yaw,
          dt * mid,
          walls,
          sample,
          ground,
          loose,
        );
        if (test.blocked) [hi, stuck] = [mid, test];
        else [lo, pose] = [mid, test];
      }
      moved = lo;
    }
    car.stall = throttle && (!pose || moved < 0.05) ? (car.stall ?? 0) + dt : 0;
    if (pose) {
      Object.assign(car, pose);
      car.travel += u * dt * moved;
    }
    if (stuck) {
      const hit = impact(walls, stuck);
      const before = u;
      const q = hit && bounce(car, [u, v, yaw], car.skid, hit);
      if (q) {
        [u, v, yaw] = q;
        car.spin = clamp(yaw - u * turn * whip, -2.5, 2.5);
      } else if (!pose) {
        u = v = car.spin = 0;
        car.brake = true;
      }
      car.nod -= (u - before) * 0.03;
    }
  }
  car.velocity = u;
  car.slide = v;
  car.reverse = car.gear < 0;
  spring(car, "pitch", "nod", clamp(-0.0045 * surge, -0.04, 0.04), dt);
  spring(car, "roll", "sway", clamp(0.0042 * u * yaw, -0.045, 0.045), dt);
}

// Resolve one contact in the car's own terms: speed along the body,
// rear axle slide and yaw about the rear axle. Gripping rear tyres
// resist a sideways shove, so a glancing nose hit turns the car
// along the wall instead of stopping it.
function bounce(car, q, skid, { nx, nz, point }) {
  const s = Math.sin(car.angle),
    c = Math.cos(car.angle),
    h = car.wheelbase * 0.5;
  const lx = point.x - car.x + h * s,
    lz = point.z - car.z + h * c;
  const mobility = [1, 0.2 + 0.8 * skid, 1 / 4.1];
  const row = (x, z) => [s * x + c * z, c * x - s * z, lz * x - lx * z];
  const push = (x, z) => {
    const r = row(x, z);
    const k = r.reduce((sum, e, i) => sum + e * e * mobility[i], 0);
    const speed = r.reduce((sum, e, i) => sum + e * q[i], 0);
    return { r, k, speed };
  };
  const normal = push(nx, nz);
  if (normal.speed >= 0) return null;
  const slip = Math.abs(push(-nz, nx).speed);
  const j =
    (-(normal.speed < -2.5 ? 1.3 : 1) * normal.speed +
      0.3 * Math.min(1, slip)) /
    normal.k;
  for (let i = 0; i < 3; i++) q[i] += j * normal.r[i] * mobility[i];
  const tangent = push(-nz, nx);
  const f = clamp(-tangent.speed / tangent.k, -0.3 * j, 0.3 * j);
  for (let i = 0; i < 3; i++) q[i] += f * tangent.r[i] * mobility[i];
  q[2] = clamp(q[2], -3, 3);
  return q;
}
