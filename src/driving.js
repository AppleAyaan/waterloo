import { maxSteer } from "./car-layout.js";
import { clamp, damp, groundY } from "./motion.js";
import { axlePlane } from "./parking-grade.js";
import { keepOutside } from "./openings.js";

// Forward is local +Z, driver is on local +X. The tyre angle is in
// radians. Travel is signed and only accumulates accepted movement.
export const topSpeed = 13.75;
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
    const east = (2 * probe.x + probe.z) / Math.sqrt(5);
    const south = (-probe.x + 2 * probe.z) / Math.sqrt(5);
    if (
      east < -676 ||
      east > 672 ||
      south < -645 ||
      south > 649 ||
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

export function drive(car, input, walls, dt, sample = groundY) {
  const throttle = clamp(input.y, -1, 1);
  const speed = Math.abs(car.velocity);
  // At parking speed the front wheels can reach full lock. At road
  // speed the same input traces a wider arc with a slower lateral onset.
  const limit = maxSteer / (1 + 0.021 * speed * speed);
  car.steer = damp(
    car.steer,
    -clamp(input.x, -1, 1) * limit,
    input.x ? 6.5 : 9.5,
    dt,
  );
  const reversing = throttle * car.velocity < 0;
  car.brake = !!input.brake || reversing;
  if (car.brake || !throttle) {
    const rate = car.brake ? 9.6 : 1.03 + 0.008 * speed * speed;
    car.velocity = Math.sign(car.velocity) * Math.max(0, speed - rate * dt);
    if (reversing) car.shift = 0.18;
  } else if (car.shift <= 0) {
    const push = throttle < 0 ? 2.82 : 4.65 - speed * 0.195;
    car.velocity = clamp(car.velocity + push * throttle * dt, -4.1, topSpeed);
  }
  car.shift = Math.max(0, car.shift - dt);
  car.reverse = car.velocity < 0;
  if (!car.velocity) return;
  const ds = car.velocity * dt;
  const turn = (ds * Math.tan(car.steer)) / car.wheelbase;
  const angle = car.angle + turn;
  const h = car.wheelbase * 0.5;
  // Integrate the rear axle, then recover the body centre. Turning in
  // reverse now swings the nose around the rear wheels.
  const x =
    car.x +
    ds * Math.sin(car.angle + turn / 2) +
    h * (Math.sin(angle) - Math.sin(car.angle));
  const z =
    car.z +
    ds * Math.cos(car.angle + turn / 2) +
    h * (Math.cos(angle) - Math.cos(car.angle));
  const road = axlePlane(x, z, angle, sample, h, car.y);
  const y = road.height + car.clearance;
  if (
    road.grade > 0.29 ||
    road.warp > 0.133 ||
    Math.abs(y - car.y) > 0.18 ||
    !Number.isFinite(y) ||
    !clearRoad({ x, y, z, angle, length: car.length }, walls)
  ) {
    car.velocity = 0;
    car.brake = true;
    return;
  }
  Object.assign(car, { x, y, z, angle, slope: road.slope });
  car.travel += ds;
}
