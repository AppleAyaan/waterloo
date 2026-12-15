import { Vector3 } from "three";
import { clamp, damp, delta } from "./motion.js";
import { ionLengths } from "./ion-model.js";
import { highwayLevel } from "./king-highway.js";
import { bridgeLevel } from "./university-bridge.js";
import { skyY } from "./skywalk-floor.js";
import { weberDeck } from "./weber-bridge.js";

function ceiling(origin, sin, cos, reach) {
  const { x, y, z } = origin;
  let deck;
  if (z < -1820 && x > 965 && x < 1515) deck = weberDeck;
  else if (z < -1400 && x > 1900 && x < 2530) deck = highwayLevel;
  else if (z > -105 && z < 390 && x > 185 && x < 510)
    deck = z > 135 ? bridgeLevel : skyY;
  else return Infinity;
  let maximum = Infinity;
  for (let d = -10; d < reach + 10; d++) {
    const level = deck(x + sin * d, z + cos * d, 10);
    if (level > y + 1.6) {
      const gap = Math.max(0, -d, d - reach);
      maximum = Math.min(maximum, level - y - 1.4 + 0.055 * gap * gap);
    }
  }
  return maximum;
}

// Small posts can pass through the line of sight without pulling the
// camera forward. Keep the eye itself clear of them.
function clearReach(walls, origin, sin, cos, span, rise) {
  for (let d = 0.5; d < span + 0.5; d += 0.7) {
    const x = origin.x + sin * d,
      z = origin.z + cos * d;
    const y = origin.y + (rise * d) / span;
    for (const wall of walls.near(x, z)) {
      if (!wall.high || wall.vehicle || y < wall.lowY || y > wall.highY)
        continue;
      const length = wall.dx * wall.dx + wall.dz * wall.dz;
      if (length < 0.8 && wall.r < 0.8) continue;
      const u = x - wall.x,
        v = z - wall.z;
      const t = clamp((u * wall.dx + v * wall.dz) / (length || 1), 0, 1);
      if (
        (u - t * wall.dx) ** 2 + (v - t * wall.dz) ** 2 <
        (wall.r + 0.42) ** 2
      )
        return Math.max(0.1, d - 0.67);
    }
  }
  return span;
}

export function transitView() {
  const focus = new Vector3();
  const bounds = Array.from(
    { length: 8 * ionLengths.length },
    () => new Vector3(),
  );
  const eye = { x: 0, y: 0, z: 0, overCars: true };
  let ride, yaw, pitch, zoom, distance, lift, last, reach;

  function toggle(p) {
    const aboard = p.bus || p.ion;
    ride = ride === aboard ? null : aboard;
    yaw = distance = lift = reach = undefined;
    zoom = 1;
    last = -Infinity;
  }

  function orbit(dx, dy, now) {
    if (yaw === undefined) return false;
    yaw += dx;
    pitch = clamp(pitch + dy, 0.085, 1.12);
    last = now;
    return true;
  }

  function scroll(dy) {
    if (!ride) return false;
    zoom = clamp(zoom + dy * 0.0018, 0.84, 1.8);
    return true;
  }

  function range(n, sin, cos, up, horizontal, vertical) {
    const flat = Math.sqrt(1 - up * up);
    let fit = 0;
    for (let j = 0; j < n; j++) {
      const corner = bounds[j];
      const along = sin * corner.x + cos * corner.z;
      const across = cos * corner.x - sin * corner.z;
      const high = flat * corner.y - up * along;
      const depth = flat * along + up * corner.y;
      fit = Math.max(
        fit,
        depth +
          Math.max(Math.abs(across) / horizontal, Math.abs(high) / vertical),
      );
    }
    return fit;
  }

  function update(p, camera, walls, dt, now, dragging) {
    if (!ride) return false;
    if (ride !== (p.bus || p.ion)) {
      ride = null;
      yaw = undefined;
      return false;
    }
    const bus = p.bus?.car;
    const cars = p.ion?.trip.model.cars;
    let heading;
    if (bus) {
      focus.copy(bus.mesh.root.position);
      focus.y += 1.7;
      heading = bus.angle;
    } else {
      const a = cars[0].position,
        b = cars[4].position;
      heading = Math.atan2(a.x - b.x, a.z - b.z);
      if (p.ion.trip.direction < 0) heading += Math.PI;
      focus.set(0, 0, 0);
      for (const car of cars) focus.add(car.position);
      focus.divideScalar(cars.length);
      focus.y += 1.95;
    }

    const pan = 1.45 * dt;
    const follow = !dragging && now - last > 2400;
    const rear = heading + Math.PI;
    // Use both halves of the cab change to turn. A narrow screen needs
    // more clearance over the buildings when all five cars are broadside.
    const swing = (p.ion?.trip.cabTurn || 0) * Math.PI;
    const behind = rear + (bus ? 0.32 : 0.25) - swing;
    let elevation = bus ? 0.33 : 0.245;
    let scale = zoom;
    if (swing && follow) {
      const arc = Math.sin(Math.min(Math.abs(swing) * 1.65, Math.PI / 2));
      elevation += arc * clamp(2.6 - camera.aspect * 1.33, 0, 1.1);
      if (zoom > 1) scale -= arc * (zoom - 1);
    }
    if (yaw === undefined || (follow && p.ion?.trip.fade === 1)) {
      yaw = behind;
      pitch = elevation;
    } else if (follow) {
      let turn = delta(yaw, behind);
      // When the cabs swap, sweep across the tracks clear of the platform shelter.
      if (p.ion?.trip.stop === "conestoga" && Math.abs(turn) > Math.PI - 0.02)
        turn = -p.ion.trip.platformSide * Math.PI;
      yaw += clamp(turn * (1 - Math.exp(-6 * dt)), -pan, pan);
      pitch = damp(pitch, elevation, 4, dt);
    }

    let n = 0;
    // Project each section separately. The cabs swing out on the King bend.
    for (let i = 0; i < (bus ? 1 : cars.length); i++) {
      const body = bus ? bus.mesh.root : cars[i];
      const end = (bus ? bus.length : ionLengths[i]) / 2;
      const side = bus ? bus.width / 2 : 1.335;
      const roof = bus?.height ?? 3.86;
      for (let j = 0; j < 8; j++) {
        const corner = bounds[n++];
        corner.set(j & 1 ? side : -side, j & 2 ? roof : 0, j & 4 ? end : -end);
        corner.applyQuaternion(body.quaternion).add(body.position).sub(focus);
      }
    }

    const vertical = Math.tan((camera.fov * Math.PI) / 360) * 0.775;
    const horizontal = vertical * camera.aspect;
    const up = Math.sin(pitch);
    const axial =
      !follow && Math.abs(delta(yaw, rear)) > Math.PI / 2 ? heading : rear;
    const correction = delta(yaw, axial);
    // On an inside corner the line straight behind can hit the same wall.
    // Check both sides of the requested view before bringing the eye in.
    const turn = Math.abs(correction);
    const direction = Math.sign(correction) || 1;
    const outside = follow ? Math.min(pan + 0.035, Math.PI / 2 - turn) : 0;
    let step = 0,
      side = direction;
    for (;;) {
      const angle = yaw + side * step;
      const sin = Math.sin(angle),
        cos = Math.cos(angle);
      const fit = range(n, sin, cos, up, horizontal, vertical);
      const wanted = Math.max(fit, bus ? 14.2 : 27.4) * scale;
      const radius = Math.max(fit, damp(distance ?? wanted, wanted, 6, dt));
      const limit = ceiling(focus, sin, cos, radius);
      const rise = Math.min(up * radius, limit);
      const span = Math.sqrt(radius * radius - rise * rise);
      let clear = clearReach(walls, focus, sin, cos, span, rise);
      // Under a low deck, look along the vehicle instead of lifting
      // through the road. In open streets only steer the automatic view.
      const constrained = limit < 0.7 * radius;
      const sweep = constrained || !follow ? turn : turn + 0.14;
      if (clear < span - 0.14 && step < sweep && (constrained || follow)) {
        if (!constrained && step > 0 && step < outside && side === direction) {
          side = -direction;
        } else {
          step = Math.min(sweep, step + (step < 0.06 ? 0.004 : 0.02));
          side = direction;
        }
        continue;
      }
      distance = radius;
      yaw = angle;
      clear = Math.min(clear, damp(reach ?? clear, clear, 8, dt));
      reach = clear;
      let height = rise;
      if (clear < span * (follow ? 0.8 : 0.96) && limit > rise) {
        for (let i = 0; i < 5; i++) {
          const d = Math.hypot(clear, height);
          const min = range(n, sin, cos, height / d, horizontal, vertical);
          if (d >= min) break;
          height = Math.sqrt(min * min - clear * clear);
        }
      }
      lift = Math.min(
        limit,
        Math.max(height, damp(lift ?? height, height, 5, dt)),
      );
      eye.y = focus.y + lift;
      do {
        eye.x = focus.x + sin * clear;
        eye.z = focus.z + cos * clear;
        clear -= 0.32;
      } while (clear > 0.1 && walls.resolve(eye, 0.25, true));
      camera.position.copy(eye);
      break;
    }
    camera.lookAt(focus);
    return true;
  }

  return {
    toggle,
    update,
    orbit,
    scroll,
    get yaw() {
      return yaw;
    },
    get active() {
      return !!ride;
    },
  };
}
