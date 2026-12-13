import { Vector3 } from "three";
import { asset } from "./asset.js";
import { ionModel } from "./ion-model.js";
import {
  articulated,
  displacement,
  halfLength,
  campusDwell,
  parkDwell,
  parkTime as parkArrival,
} from "./rail.js";

// The two arrivals in each direction share one phase origin at UW. Opposing
// trips meet beyond either playable end, allowing an off-map return through
// a short blackout without reversing a moving train in sight of the station.
export const headway = 106,
  northArrival = 64;
const period = 2 * headway,
  start = northArrival / 2 - headway,
  end = start + period;
const mod = (a, n) => a - Math.floor(a / n) * n;
export const gateTime = (t) => mod(t + headway / 2, headway) - headway / 2;
const ease = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));

function run(line, direction, offset) {
  const parkTime = parkArrival(line);
  // The two acceleration integrals meet on the constant-speed straight.
  const middle = (parkTime + (campusDwell - parkDwell) / 2) / 2;
  const solve = articulated(line);
  return {
    direction,
    destination: direction > 0 ? "Fairway" : "Conestoga",
    phase: 0,
    parkTime,
    position: new Vector3(),
    solve,
    line,
    sample(clock) {
      // Allow a negative time in solo play before the first train arrives.
      // Count actual off-map transfers even when a suspended tab skips
      // more than half a service cycle. Only odd crossings switch tracks.
      const cycle = Math.floor((clock - offset - start) / period);
      const south = clock - offset - cycle * period;
      const phase = direction > 0 ? south : northArrival - south;
      this.wrapped = Math.abs((cycle - this.cycle) % 2) === 1;
      this.cycle = cycle;
      this.phase = phase;
      this.fade =
        1 - ease((Math.min(phase - start, end - phase) - 0.23) / 0.89);
      const park = phase > middle;
      this.distance = park
        ? line.park + displacement(phase - parkTime, parkDwell)
        : line.station + displacement(phase);
      line.sample(this.distance, this.position);
      const q = direction * (phase - (park ? parkTime : 0));
      const half = (park ? parkDwell : campusDwell) / 2;
      this.stop = Math.abs(q) <= half ? (park ? "park" : "uw") : null;
      // First the plug doors come outward, then the leaves part. Reserve
      // the final two seconds of full travel for passengers in the sill.
      this.open = ease(
        Math.min((q + half - 0.74) / 1.42, (half - q - 1) / 1.55),
      );
      this.seconds = half - q;
      this.accepting = this.open === 1 && this.seconds >= 4.55;
      this.warning = this.open > 0 && this.seconds < 3.86;
    },
    until(stop) {
      const park = stop === "park";
      const arrival =
        (park ? parkTime : 0) -
        (direction * (park ? parkDwell : campusDwell)) / 2;
      return mod(direction * (arrival - this.phase), period);
    },
  };
}

export function timetable(lines) {
  const trips = [];
  for (const offset of [0, headway]) {
    const south = run(lines[0], 1, offset);
    const north = run(lines[1], -1, offset);
    south.returnTrip = north;
    north.returnTrip = south;
    trips.push(south, north);
  }
  return trips;
}

export function ionService(lines, group) {
  const trips = timetable(lines);
  let loading;
  function load(loader) {
    // Only one train per track can enter the 200 m draw radius. Both share
    // the same decoded components and atlases. No per-trip copies of the GLB.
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
    for (const trip of trips) {
      const { model, position, distance, open, direction } = trip;
      if (!model) continue;
      const d2 = (eye.x - position.x) ** 2 + (eye.z - position.z) ** 2;
      if (d2 > 200 ** 2) continue;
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
  return { trips, load, tick };
}
