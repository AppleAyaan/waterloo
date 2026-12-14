import { Vector3 } from "three";
import { asset } from "./asset.js";
import { streetLine, streetRun, uptownDwell } from "./ion-uptown-route.js";
import { ionModel } from "./ion-model.js";
import {
  articulated,
  displacement,
  halfLength,
  campusDwell,
  parkDwell,
  parkTime as parkArrival,
} from "./rail.js";

// Each line has four trains. Keep the UW arrival phase and northern
// turnback clock fixed, extending the cycle two headways to the south.
// Opposing trips wrap together for a short off-map transfer at each end.
export const headway = 106,
  northArrival = 64;
const services = 4,
  period = services * headway,
  start = northArrival / 2 - headway,
  end = start + period;
const mod = (a, n) => a - Math.floor(a / n) * n;
export const gateTime = (t) => mod(t + headway / 2, headway) - headway / 2;
const ease = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));

function run(line, direction, offset) {
  const parkTime = parkArrival(line);
  const street = streetRun(line, direction > 0, parkTime, end);
  const terminal = direction > 0 ? "willis" : "square";
  const times = {
    uw: [0, campusDwell / 2],
    park: [parkTime, parkDwell / 2],
    [terminal]: [street.time, uptownDwell / 2],
  };
  // The two acceleration integrals meet on the constant-speed straight.
  const middle = (parkTime + (campusDwell - parkDwell) / 2) / 2;
  const solve = articulated(line);
  return {
    direction,
    destination: direction > 0 ? "Fairway" : "Conestoga",
    phase: 0,
    parkTime,
    terminal,
    uptownTime: street.time,
    position: new Vector3(),
    solve,
    line,
    sample(clock) {
      // Allow a negative time in solo play before the first train arrives.
      // Count actual off-map transfers even when a suspended tab skips
      // more than half a service cycle. Only odd crossings switch tracks.
      const cycle = Math.floor((clock - offset - start) / period);
      const south = clock - offset - cycle * period;
      const phase = direction > 0 ? south : start + end - south;
      this.wrapped = Math.abs((cycle - this.cycle) % 2) === 1;
      this.cycle = cycle;
      this.phase = phase;
      this.fade =
        1 - ease((Math.min(phase - start, end - phase) - 0.23) / 0.89);
      const stop =
        phase > street.start ? terminal : phase > middle ? "park" : "uw";
      const [time, half] = times[stop];
      this.distance =
        stop === terminal
          ? street.distance(phase)
          : (stop === "park" ? line.park : line.station) +
            displacement(phase - time, 2 * half);
      line.sample(this.distance, this.position);
      const q = direction * (phase - time);
      this.stop = Math.abs(q) <= half ? stop : null;
      // First the plug doors come outward, then the leaves part. The
      // walking collision tests the current clearance of the actual leaves.
      this.open = ease(
        Math.min((q + half - 0.74) / 1.42, (half - q - 1) / 1.55),
      );
      this.seconds = half - q;
      this.accepting = this.open === 1;
      this.warning = this.open > 0 && this.seconds < 3.86;
    },
    until(stop) {
      if (!times[stop]) return Infinity;
      const [time, half] = times[stop];
      const arrival = time - direction * half;
      return mod(direction * (arrival - this.phase), period);
    },
  };
}

export function timetable(lines) {
  const west = streetLine(lines[0], true);
  const east = streetLine(lines[1], false);
  const trips = [];
  for (let i = 0; i < services; i++) {
    const south = run(west, 1, i * headway);
    const north = run(east, -1, i * headway);
    south.returnTrip = north;
    north.returnTrip = south;
    trips.push(south, north);
  }
  return trips;
}

export function ionService(lines, group) {
  const trips = timetable(lines);
  const nearest = [null, null];
  let loading;
  function load(loader) {
    // One model per track. Both share the same decoded parts and atlases.
    return (loading ??= loader
      .loadAsync(asset("/art/ION-504.glb"))
      .then(({ scene }) => {
        for (const direction of [1, -1]) {
          const model = ionModel(scene);
          model.group.visible = false;
          group.add(model.group);
          for (const trip of trips)
            if (trip.direction === direction) trip.model = model;
        }
      }));
  }
  function tick(clock, player, sound) {
    const ride = player?.ion;
    for (const trip of trips) {
      trip.wasWarning = trip.warning;
      trip.sample(clock);
      if (trip.model) trip.model.group.visible = false;
      trip.visible = false;
    }
    if (ride?.trip.wrapped) ride.trip = ride.trip.returnTrip;
    if (!player) return;
    const eye = ride ? ride.trip.position : player;
    // Near the tight King bend two same-direction trips can be in range.
    // Always bind the closer one, including the current passenger's car.
    nearest.fill(null);
    for (const trip of trips) {
      if (!trip.model) continue;
      const { position } = trip;
      const d2 = (eye.x - position.x) ** 2 + (eye.z - position.z) ** 2;
      if (d2 > 200 ** 2) continue;
      const k = trip.direction > 0 ? 0 : 1;
      if (nearest[k] && nearest[k].d2 <= d2) continue;
      trip.d2 = d2;
      nearest[k] = trip;
    }
    for (const trip of nearest) {
      if (!trip) continue;
      const { model, distance, open, direction, d2 } = trip;
      trip.visible = model.group.visible = true;
      if (model.distance !== distance || model.open !== open) {
        const joints = trip.solve(distance + halfLength);
        model.update(
          joints,
          direction > 0 ? open : 0,
          direction < 0 ? open : 0,
          direction,
        );
        model.distance = distance;
        model.open = open;
      }
      if (trip.warning && !trip.wasWarning && d2 < 81 ** 2 && sound) {
        sound(810, 0.84, 0.072);
        sound(1215, 0.69, 0.025);
      }
    }
  }
  return { trips, lines: [trips[0].line, trips[1].line], load, tick };
}
