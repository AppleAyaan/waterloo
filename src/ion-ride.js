import { Vector3 } from "three";
import { boardingCentre, deck, location, point } from "./island.js";
import { parkCentre, parkDeck, parkLocation, parkPoint } from "./ion-park.js";
import {
  clampIon,
  ionCenters,
  ionDoors,
  ionSeats,
  ionFloor,
} from "./ion-model.js";
import { readerAt } from "./ion-fare.js";
import { delta, Player } from "./motion.js";

const stops = {
  uw: { name: "University of Waterloo", centre: boardingCentre, point, deck },
  park: {
    name: "Laurier–Waterloo Park",
    centre: parkCentre,
    point: parkPoint,
    deck: parkDeck,
  },
};
const limit = (x, lo, hi) => Math.max(lo, Math.min(x, hi));
const mix = (a, b, t) => a + (b - a) * t;
const ease = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
const yawAt = (trip, z) => trip.model.cars[section(z)].rotation.y;
const threshold = 3.81;
const seatList = ionSeats.map((seat) => ({
  ...seat,
  z: seat.z + ionCenters[seat.car],
  approach: [seat.approach[0], seat.approach[1] + ionCenters[seat.car]],
}));

function platform(p) {
  let stop;
  if (p.x > 307 && p.x < 327 && p.z > -160 && p.z < -79) stop = "uw";
  else if (p.x > 568 && p.x < 609 && p.z > 522 && p.z < 599) stop = "park";
  else return;
  const [s, r] = (stop === "uw" ? location : parkLocation)(p.x, p.z);
  if (s < 0 || s > 79.06 || Math.abs(r) > 2.3) return;
  return { stop, r, z: s - stops[stop].centre, direction: r < 0 ? 1 : -1 };
}

function section(z) {
  if (z > 7.75) return 0;
  if (z > 2.5) return 1;
  if (z >= -2.5) return 2;
  return z >= -7.75 ? 3 : 4;
}
const joints = [7.75, 2.5, -2.5, -7.75];
const pos = new Vector3(),
  next = new Vector3();

// Coordinates are relative to each rigid body, including its pitch. Only the
// flexible gangway interpolates two frames. Motion of the whole train must
// never contribute to the passenger's stride or steering.
function follow(p, step, moving) {
  const r = p.ion;
  const { trip, x, z, y } = r;
  const car = section(z);
  const cars = trip.model.cars;
  pos.set(x, y, z - ionCenters[car]).applyMatrix4(cars[car].matrix);
  let yaw = cars[car].rotation.y;
  const other = z > ionCenters[car] ? car - 1 : car + 1;
  const distance = Math.abs(z - joints[Math.min(car, other)]);
  if (distance < 0.27) {
    const w = ease((0.27 - distance) / 0.54);
    next.set(x, y, z - ionCenters[other]).applyMatrix4(cars[other].matrix);
    pos.lerp(next, w);
    yaw += w * delta(yaw, cars[other].rotation.y);
  }
  p.x = pos.x;
  p.z = pos.z;
  p.y = pos.y;
  p.base = p.y;
  p.angle = yaw + r.heading;
  p.time += step;
  p.speed = Math.min(2.78, moving / step);
  p.change(p.speed < 0.095 ? "idle" : "walk");
  if (moving) p.stride = (p.stride + moving / Player.strideLength(p.speed)) % 1;
}

function nearestDoor(z) {
  let result = ionDoors[0];
  for (const door of ionDoors)
    if (Math.abs(door.center - z) < Math.abs(result.center - z)) result = door;
  return result;
}
function nearestSeat(r) {
  let seat,
    best = Infinity;
  for (const target of seatList) {
    const dx = target.x - r.x,
      dz = target.z - r.z;
    if (Math.abs(dz) > 1.43) continue;
    const cost =
      dx * dx +
      dz * dz -
      0.3 * (dx * Math.sin(r.heading) + dz * Math.cos(r.heading));
    if (cost < best) {
      seat = target;
      best = cost;
    }
  }
  return seat;
}
function halt(p) {
  p.vx = p.vz = p.turn = p.lean = p.speed = p.pushX = p.pushZ = p.waving = 0;
  p.change("idle");
}

// Route every automatic transfer down the aisle first. Only a door centre
// may be crossed, irrespective of the player's starting lateral position.
function walkTo(r, steps, after) {
  let x = r.x,
    z = r.z,
    length = 0;
  const legs = [];
  for (const [u, v] of steps) {
    const d = Math.hypot(u - x, v - z);
    if (d > 0.005) {
      legs.push({ x, z, u, v, start: length, d });
      length += d;
    }
    x = u;
    z = v;
  }
  return {
    legs,
    after,
    t: 0,
    length,
    duration: Math.max(0.18, length / 2.16 + 0.14),
  };
}

function board(p, trip, platform, door) {
  const { r, z, stop } = platform;
  const dir = trip.direction;
  const ride = (p.ion = {
    trip,
    origin: stop,
    x: r + dir * threshold,
    z,
    y: ionFloor,
    heading: p.angle - yawAt(trip, z),
    vx: 0,
    vz: 0,
  });
  const clear = dir * Math.max(Math.abs(ride.x), 1.8);
  ride.walk = walkTo(
    ride,
    [
      [clear, z],
      [clear, door.center],
      [dir * 0.36, door.center],
    ],
    "board",
  );
  halt(p);
  p.ionPass = false;
}

function sit(p, target) {
  const r = p.ion;
  halt(p);
  p.seatBlend = r.vx = r.vz = 0;
  p.seated = {
    kind: "ion",
    t: 0,
    leaving: false,
    target: { angle: yawAt(r.trip, target.z) + target.yaw },
    local: target,
    origin: [r.x, r.z],
    heading: r.heading,
  };
}

function seating(p, dt, input) {
  const s = p.seated;
  if (s.t === 1 && Math.hypot(input.x, input.y) > 0.34) s.leaving = true;
  const r = p.ion,
    target = s.local;
  s.t = limit(s.t + dt * (s.leaving ? -1.54 : 1.16), 0, 1);
  const slide = ease((s.t - 0.123) / 0.733);
  r.x = mix(s.origin[0], target.x, slide);
  r.z = mix(s.origin[1], target.z, slide);
  r.heading = s.heading + delta(s.heading, target.yaw) * ease(s.t / 0.673);
  s.target.angle = yawAt(r.trip, target.z) + target.yaw;
  p.seatBlend = ease((s.t - 0.37) / 0.63);
  r.y = mix(ionFloor, target.y, p.seatBlend);
  if (s.t === 0 && s.leaving) p.seated = null;
}

function leave(p) {
  if (!p.ion) return;
  p.ion = null;
  p.seated = null;
  p.seatBlend = 0;
  halt(p);
}
function land(p, walk) {
  const site = stops[walk.stop],
    end = walk.legs.at(-1);
  const [x, z] = site.point(
    site.centre + end.v,
    end.u - threshold * Math.sign(end.u),
  );
  leave(p);
  p.x = x;
  p.z = z;
  p.base = p.y = site.deck;
}

function transfer(p, dt) {
  const r = p.ion,
    walk = r.walk;
  const { legs, after } = walk;
  walk.t += dt;
  // If a background tab skips the entire dwell, finish on the chosen side
  // of the sill instead of making the passenger run after the departing car.
  const arrived =
    walk.t >= walk.duration ||
    (after !== "seat" && (!r.trip.stop || r.trip.open < 0.985));
  if (arrived) {
    const end = legs.at(-1);
    r.x = end.u;
    r.z = end.v;
    r.walk = null;
    if (after === "exit") land(p, walk);
    if (after === "seat") sit(p, walk.target);
    return;
  }
  // Short acceleration ramps leave a constant gait through the open doorway.
  const f = walk.t / walk.duration,
    a = Math.min(0.26, 0.14 / walk.duration);
  const path =
    ((f < a
      ? (f * f) / (2 * a)
      : f > 1 - a
        ? 1 - a - (1 - f) ** 2 / (2 * a)
        : f - a / 2) *
      walk.length) /
    (1 - a);
  const leg = legs.find((l) => path <= l.start + l.d) || legs.at(-1);
  const u = limit((path - leg.start) / leg.d, 0, 1);
  r.x = mix(leg.x, leg.u, u);
  r.z = mix(leg.z, leg.v, u);
  const target = Math.atan2(leg.u - leg.x, leg.v - leg.z);
  r.heading += limit(delta(r.heading, target), -10 * dt, 10 * dt);
}

function stroll(r, input, yaw, dt) {
  const mag = Math.min(1, Math.hypot(input.x, input.y));
  const moving = mag > 0.05;
  const heading = moving
    ? yaw + Math.atan2(-input.x, input.y) + Math.PI - yawAt(r.trip, r.z)
    : r.heading;
  const diff = delta(r.heading, heading);
  r.heading += limit(diff, -8.9 * dt, 8.9 * dt);
  const speed = moving ? mag * 1.78 * Math.max(0, Math.cos(diff)) : 0;
  const dx = speed * Math.sin(heading) - r.vx,
    dz = speed * Math.cos(heading) - r.vz;
  const m = Math.min(1, (dt * (moving ? 9.2 : 14)) / (Math.hypot(dx, dz) || 1));
  r.vx += dx * m;
  r.vz += dz * m;
  [r.x, r.z] = clampIon(r.x + r.vx * dt, r.z + r.vz * dt);
}

function step(p, dt, input, yaw) {
  if (dt <= 0 || !p.ion) return;
  const r = p.ion,
    x = r.x,
    z = r.z;
  if (r.trip.stop !== r.origin) r.origin = null;
  const sitting = !!p.seated;
  if (sitting) seating(p, dt, input);
  else if (r.walk) transfer(p, dt);
  else stroll(r, input, yaw, dt);
  if (p.ion) follow(p, dt, sitting ? 0 : Math.hypot(r.x - x, r.z - z));
}

// The camera is clipped to the cabin along the requested orbit ray. Through
// the sill, and when backed against a pane, use the passenger's own eyeline.
function camera(p, camera, yaw, pitch) {
  const r = p.ion;
  const rel = yaw - yawAt(r.trip, r.z);
  const sin = Math.sin(rel),
    cos = Math.cos(rel);
  const seat = p.seatBlend || 0;
  let distance = Math.min(
    2.16,
    (1.022 - Math.sign(sin) * r.x) / Math.max(0.001, Math.abs(sin)),
    (12.89 - Math.sign(cos) * r.z) / Math.max(0.001, Math.abs(cos)),
  );
  if (r.walk && r.walk.after !== "seat" && Math.abs(r.x) > 0.78) distance = 0;
  distance *= ease((distance - 0.64) / 0.41);
  const visible = distance > 0.73;
  const floor = p.y - (r.y - ionFloor);
  const height = (visible ? 1.358 : 1.608) - seat * 0.485;
  const h = limit(height + Math.sin(pitch) * distance, 0.658, 1.965);
  const d = distance * Math.cos(pitch);
  camera.position.set(
    p.x + Math.sin(yaw) * d,
    floor + h,
    p.z + Math.cos(yaw) * d,
  );
  camera.rotation.set(
    d < 0.01 ? -pitch : -Math.atan2(h - height, d),
    yaw,
    0,
    "YXZ",
  );
  return visible;
}

function cabinAction(p) {
  const r = p.ion,
    trip = r.trip;
  if (r.walk || p.seated?.leaving) return;
  if (p.seated)
    return {
      label: "Stand up",
      use() {
        if (p.seated?.kind === "ion") p.seated.leaving = true;
      },
    };
  const door = nearestDoor(r.z);
  if (
    trip.accepting &&
    (!r.origin ||
      (trip.direction * r.x > 0.65 && Math.abs(door.center - r.z) < 0.83))
  ) {
    const walk = walkTo(
      r,
      [
        [0, r.z],
        [0, door.center],
        [2.155 * trip.direction, door.center],
      ],
      "exit",
    );
    if (walk.duration < trip.seconds - 2.63) {
      const stop = (walk.stop = trip.stop);
      return {
        label: stop === "uw" ? "Exit at Waterloo" : "Exit at Waterloo Park",
        use() {
          if (
            p.ion !== r ||
            p.seated ||
            r.walk ||
            !trip.accepting ||
            trip.stop !== stop ||
            walk.duration >= trip.seconds - 2.63
          )
            return;
          r.vx = r.vz = 0;
          r.walk = walk;
        },
      };
    }
  }
  const target = nearestSeat(r);
  if (target)
    return {
      label: "Sit down",
      use() {
        if (p.ion !== r || r.walk || p.seated) return;
        r.vx = r.vz = 0;
        const walk = walkTo(
          r,
          [[0, r.z], [0, target.approach[1]], target.approach],
          "seat",
        );
        if (walk.length < 0.085) sit(p, target);
        else {
          r.walk = walk;
          walk.target = target;
        }
      },
    };
}

export function passengerActions(trips) {
  function boardingSpot(p) {
    if (
      p.ion ||
      p.indoor ||
      p.board ||
      p.car ||
      p.down ||
      p.action ||
      p.air ||
      p.hop ||
      p.seated ||
      p.tap ||
      p.speed > 3.3
    )
      return;
    const at = platform(p);
    if (
      !at ||
      Math.abs(at.r) < 0.98 ||
      Math.abs(p.y - stops[at.stop].deck) > 0.11
    )
      return;
    return at;
  }
  function prompt(p) {
    if (p.ion) return cabinAction(p);
    const at = boardingSpot(p);
    if (!at) return;
    const trip = trips.find(
      (t) =>
        t.visible &&
        t.stop === at.stop &&
        t.direction === at.direction &&
        t.accepting,
    );
    const door = nearestDoor(at.z);
    if (!trip || Math.abs(door.center - at.z) > 1.02) return;
    if (!p.ionPass) {
      if (readerAt(p)) return;
      return {
        label: "Find WatCard reader",
        use(notify) {
          notify?.("Tap at a blue platform reader first");
        },
      };
    }
    return {
      label: "Board ION · " + trip.destination,
      use(notify) {
        const now = boardingSpot(p);
        if (
          !p.ionPass ||
          !trip.accepting ||
          trip.stop !== now?.stop ||
          now.direction !== trip.direction ||
          Math.abs(now.z - door.center) > 1.02
        )
          return;
        board(p, trip, now, door);
        if (trip.direction < 0 === (at.stop === "uw"))
          notify?.("Next stop off map · Returns on the opposite track");
      },
    };
  }
  function label(p) {
    if (p.ion) {
      const { trip: t } = p.ion;
      if (t.stop)
        return stops[t.stop].name + (t.warning ? " · Doors closing" : "");
      if (t.direction > 0) {
        if (t.phase < 0) return "Next · University of Waterloo";
        if (t.phase < t.parkTime) return "Next · Laurier–Waterloo Park";
        return "Off map · Returning to Waterloo Park";
      }
      if (t.phase > t.parkTime) return "Next · Laurier–Waterloo Park";
      if (t.phase > 0) return "Next · University of Waterloo";
      return "Off map · Returning to campus";
    }
    const at = platform(p);
    if (!at) return;
    if (!p.ionPass) return stops[at.stop].name;
    let wait = Infinity,
      name;
    for (const t of trips) {
      if (t.direction !== at.direction) continue;
      if (t.stop === at.stop) {
        if (t.accepting)
          return "To " + t.destination + " · Board at black strips";
        if (t.seconds < 5) return "To " + t.destination + " · Doors closing";
        return "To " + t.destination + " · Arriving";
      }
      wait = Math.min(wait, t.until(at.stop));
      name = t.destination;
    }
    return "To " + name + " · " + Math.ceil(wait) + " s";
  }
  return {
    prompt,
    step,
    label,
    camera,
    leave,
    fade: (p) => p.ion?.trip.fade || 0,
  };
}
