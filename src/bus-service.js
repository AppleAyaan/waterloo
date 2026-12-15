import { busLine } from "./bus-line.js";
import { lfs } from "./bus-model.js";

const size = 208;
const cell = (x, z) => (x + 128) * 256 + z;
const mod = (x, n) => ((x % n) + n) % n;

function clearance(bus, objects, buses, limit) {
  const s = Math.sin(bus.angle),
    c = Math.cos(bus.angle);
  function observe(x, z, r, lead) {
    const dx = x - bus.x,
      dz = z - bus.z;
    const ahead = s * dx + c * dz;
    if (ahead <= 3 || ahead > 64 || Math.abs(dx * c - dz * s) >= 1.36 + r)
      return;
    const gap = ahead - 7.6 - r;
    limit = Math.min(limit, Math.sqrt(Math.max(0, 4.6 * gap + lead * lead)));
  }
  for (const p of objects) {
    if (Math.abs(p.x - bus.x) > 65 || Math.abs(p.z - bus.z) > 65) continue;
    if (p.y != null && Math.abs(p.y - bus.y) > 1.9) continue;
    observe(p.x, p.z, p.r, Math.max(0, (p.vx || 0) * s + (p.vz || 0) * c));
  }
  for (const other of buses) {
    if (
      other === bus ||
      !Number.isFinite(other.x) ||
      Math.abs(other.x - bus.x) > 70 ||
      Math.abs(other.z - bus.z) > 70
    )
      continue;
    const u = Math.sin(other.angle),
      v = Math.cos(other.angle);
    const lead = Math.max(0, (s * u + c * v) * other.v);
    for (let a = -4.8; a < 5; a += 2.4)
      observe(other.x + a * u, other.z + a * v, 1.3, lead);
  }
  return limit;
}

// Only the time ranges crossing the nine cells around a player are queried.
// Each active duty keeps its own identity when the destination changes.
export function busService(data, active, make, release, signal) {
  const cells = new Map();
  for (const row of data.lines) {
    const line = busLine(row, data.names);
    const cars = Array.from({ length: line.count }, (_, i) => ({
      ...lfs,
      kind: "bus",
      line,
      phase: line.offset + i * line.interval,
      delay: 0,
      v: 0,
      active: false,
    }));
    let key, span;
    for (let i = 0; i < line.samples.length; i++) {
      const p = line.samples[i];
      const next = cell(Math.floor(p.x / size), Math.floor(p.z / size));
      if (key !== next) {
        key = next;
        span = { from: p.time, cars, step: line.interval };
        if (!cells.has(key)) cells.set(key, []);
        cells.get(key).push(span);
      }
      span.to = line.samples[i + 1]?.time ?? line.lap;
    }
  }
  const available = [];
  function tick(clock, player, objects) {
    const rider = player.bus?.car;
    const focus = rider?.line ? rider : player;
    const cx = Math.floor(focus.x / size),
      cz = Math.floor(focus.z / size);
    for (let x = cx - 1; x <= cx + 1; x++) {
      for (let z = cz - 1; z <= cz + 1; z++) {
        const spans = cells.get(cell(x, z));
        if (!spans) continue;
        for (const span of spans) {
          const { cars, from, to, step } = span;
          const t = clock - cars[0].phase;
          const last = Math.floor((t - from) / step);
          for (let i = Math.floor((t - to) / step) + 1; i <= last; i++) {
            const bus = cars[mod(i, cars.length)];
            if (bus.active) continue;
            bus.line.sample(bus, clock);
            if (Math.hypot(bus.x - focus.x, bus.z - focus.z) > size) continue;
            bus.active = true;
            bus.last = clock;
            active.push(bus);
          }
        }
      }
    }
    for (const bus of active) {
      if (!bus.line) continue;
      const elapsed = clock - bus.last;
      if (elapsed < 0 || elapsed > .4) bus.delay = 0;
      bus.last = clock;
      bus.rate = 1;
      bus.step = elapsed > 0 && elapsed <= 0.4 ? elapsed : 0;
      if (bus.step && bus.nominal > 0.04) {
        const cap = clearance(bus, objects, active, signal(bus, clock));
        bus.rate = Math.min(
          (bus.v + bus.step * 1.35) / bus.nominal,
          cap / bus.nominal,
          1 + Math.min(0.095, bus.delay / bus.step),
        );
      }
    }
    for (let i = active.length - 1; i >= 0; i--) {
      const bus = active[i];
      if (!bus.line) continue;
      bus.delay = Math.max(0, bus.delay + bus.step * (1 - bus.rate));
      bus.line.sample(bus, clock);
      bus.nominal = bus.v;
      bus.brake ||= bus.rate < 0.93;
      bus.v *= bus.rate;
      if (
        bus !== rider &&
        Math.hypot(bus.x - focus.x, bus.z - focus.z) > size + 5
      ) {
        if (bus.mesh) {
          release(bus);
          available.push(bus.mesh);
          bus.mesh = null;
        }
        bus.active = false;
        bus.y = undefined;
        bus.delay = 0;
        active.splice(i, 1);
        continue;
      }
      if (!bus.mesh) bus.mesh = available.pop() ?? make();
      if (
        bus.mesh.route !== bus.route ||
        bus.mesh.destination !== bus.destination
      ) {
        bus.mesh.setRoute(bus.route, bus.destination);
        bus.mesh.route = bus.route;
        bus.mesh.destination = bus.destination;
      }
    }
  }
  return tick;
}
