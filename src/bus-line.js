const cruise = 13.2,
  acceleration = 1.1,
  braking = 1.55;
const mod = (x, n) => x - n * Math.floor(x / n);
const ease = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));

// Bake a centripetal Catmull-Rom path into short chords once. Every stop is
// a knot so the stationary bus retains the exact door clearance at the kerb.
function path(points, stops) {
  const n = points.length / 2;
  const knot = (i) => ({
    x: points[mod(i, n) * 2] / 100,
    z: points[mod(i, n) * 2 + 1] / 100,
  });
  const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  function tangent(a, b, c, u, v) {
    return (b - a) / u - (c - a) / (u + v) + (c - b) / v;
  }
  const knots = [];
  for (let i = 0; i < n; i++) {
    const a = knot(i - 1),
      b = knot(i),
      c = knot(i + 1);
    const u = Math.sqrt(distance(a, b)),
      v = Math.sqrt(distance(b, c));
    b.tx = tangent(a.x, b.x, c.x, u, v);
    b.tz = tangent(a.z, b.z, c.z, u, v);
    b.t = v;
    knots.push(b);
  }
  const samples = [];
  let stop = 0;
  for (let i = 0; i < n; i++) {
    const a = knots[i],
      b = knots[(i + 1) % n],
      count = Math.ceil((a.t * a.t) / 3);
    for (let j = 0; j < count; j++) {
      const t = j / count,
        k = t * t * (3 - 2 * t),
        u = t * (1 - t) ** 2 * a.t,
        v = t * t * (t - 1) * a.t;
      const x = a.x + (b.x - a.x) * k + u * a.tx + v * b.tx;
      const z = a.z + (b.z - a.z) * k + u * a.tz + v * b.tz;
      const w = 6 * t * (1 - t),
        g = (1 - t) * (1 - 3 * t) * a.t,
        h = t * (3 * t - 2) * a.t;
      const angle = Math.atan2(
        (b.x - a.x) * w + g * a.tx + h * b.tx,
        (b.z - a.z) * w + g * a.tz + h * b.tz,
      );
      const here = j === 0 && i === stops[stop]?.index ? stops[stop++] : null;
      samples.push({
        x,
        z,
        angle,
        here,
        dx: Math.sin(angle),
        dz: Math.cos(angle),
      });
    }
  }
  return samples;
}

export function busLine({ points, calls, interval, offset }, names) {
  const stops = [];
  let route, destination;
  for (const [index, id, number, to] of calls) {
    if (number) {
      route = number;
      destination = to;
    }
    stops.push({
      index,
      id,
      route,
      destination,
      name: names[id],
      hold: number ? 19 : 13,
    });
  }
  const samples = path(points, stops);
  const n = samples.length;
  let length = 0;
  for (let i = 0; i < n; i++) {
    const p = samples[i],
      q = samples[(i + 1) % n];
    p.u = length;
    p.ds = Math.hypot(q.x - p.x, q.z - p.z);
    length += p.ds;
    const angle = q.angle - p.angle;
    p.turn = Math.atan2(Math.sin(angle), Math.cos(angle));
    p.k = p.turn / p.ds;
  }
  for (let i = 0; i < n; i++) {
    const p = samples[i];
    const before = samples[(i + n - 1) % n],
      after = samples[(i + 1) % n];
    p.steer = Math.atan((6.1976 * (before.k + 2 * p.k + after.k)) / 4);
    const bend = Math.max(0.001, Math.abs(p.k), Math.abs(before.k));
    p.speed = p.here
      ? 0
      : Math.min(cruise, Math.max(2.65, Math.sqrt(1.45 / bend)));
  }
  // A line begins at a terminal with zero velocity, so one pass in
  // each direction gives the braking and acceleration limits for a lap.
  for (let i = n - 1; i > 0; i--) {
    const p = samples[i];
    p.speed = Math.min(
      p.speed,
      Math.sqrt(samples[(i + 1) % n].speed ** 2 + 2 * braking * p.ds),
    );
  }
  for (let i = 1; i < n; i++) {
    const p = samples[i - 1],
      q = samples[i];
    q.speed = Math.min(
      q.speed,
      Math.sqrt(p.speed ** 2 + 2 * acceleration * p.ds),
    );
  }
  let lap = 0;
  let current = 0;
  for (let i = 0; i < n; i++) {
    const p = samples[i],
      q = samples[(i + 1) % n];
    p.time = lap;
    if (p.here) {
      p.here.arrival = lap;
      lap += p.here.hold;
      current++;
    }
    p.next = stops[current % stops.length];
    p.service = stops[current - 1];
    p.leave = lap;
    const span = (2 * p.ds) / (p.speed + q.speed);
    p.accel = (q.speed - p.speed) / span;
    lap += span;
  }
  const count = Math.max(1, Math.round(lap / interval));
  // Keep clock offsets between shared bays from drifting. Distribute the
  // rounding to whole vehicles over the trip, preserving every stop knot.
  const rate = lap / (count * interval);
  lap = count * interval;
  for (const p of samples) {
    p.time /= rate;
    p.leave /= rate;
    p.speed *= rate;
    p.accel *= rate * rate;
    if (p.here) {
      p.here.hold /= rate;
      p.here.arrival = p.time;
    }
  }

  function at(time) {
    let lo = 0,
      hi = n;
    while (hi - lo > 1) {
      const mid = (hi + lo) >> 1;
      if (samples[mid].time > time) hi = mid;
      else lo = mid;
    }
    return lo;
  }

  function sample(car, clock) {
    const time = mod(clock - car.phase - car.delay, lap);
    const i = at(time);
    const p = samples[i],
      q = samples[(i + 1) % n];
    const t = Math.max(0, time - p.leave);
    const ds = t * (p.speed + 0.5 * p.accel * t);
    const f = ds / p.ds;
    car.index = i;
    car.x = p.x + f * (q.x - p.x);
    car.z = p.z + f * (q.z - p.z);
    car.angle = p.angle + f * p.turn;
    car.steer = p.steer + f * (q.steer - p.steer);
    car.v = p.speed + p.accel * t;
    car.brake = p.accel < -0.28 || time < p.leave;
    car.travel = p.u + ds;
    car.stop = time < p.leave ? p.here : null;
    car.next = p.next;
    car.served = !car.stop;
    car.hold = car.stop?.hold ?? 0;
    car.dwell = car.stop ? time - p.time : 0;
    car.open = car.stop
      ? ease(Math.min(car.dwell - 0.35, car.hold - car.dwell - 0.45) / 1.08)
      : 0;
    car.route = p.service.route;
    car.destination = p.service.destination;
  }
  return {
    samples,
    stops,
    lap,
    length,
    interval,
    count,
    offset,
    sample,
  };
}
