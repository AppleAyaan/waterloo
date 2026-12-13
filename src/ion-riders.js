import { boardingCentre, deck, length, location, point } from "./island.js";
import { ionDoors } from "./ion-model.js";
import { campusDwell } from "./rail.js";

export const doorStations = ionDoors.map((d) => boardingCentre + d.center);
export const doorsOpen = 2.16,
  doorsWarn = campusDwell - 3.86,
  gatherLead = 62,
  gatherLast = 9,
  waitLane = 1.45,
  inside = 2.95;

export const platformSide = (direction) => (direction > 0 ? -1 : 1);
export const platformPoint = (direction, s, r) =>
  point(s, platformSide(direction) * r);
export const platformEnds = [
  { s: 0, lane: 5, point: point(0, 0) },
  { s: length, lane: length - 5, point: point(length, 0) },
];

export function trackFacing(direction) {
  const [x, z] = platformPoint(direction, 30, 0),
    [u, v] = platformPoint(direction, 30, 1);
  return Math.atan2(u - x, v - z);
}

// Inside an open car the floor is level with the boarding deck.
export function carFloor(x, z) {
  const [s, r] = location(x, z);
  return s > 0 && s < length && Math.abs(r) > 2.1 ? deck : undefined;
}

export function serviceAt(trip) {
  if (trip.stop === "uw")
    return { arriving: 0, dwell: campusDwell - trip.seconds };
  return { arriving: trip.until("uw"), dwell: null };
}

export function nextService(trips, direction) {
  let best = null,
    when = Infinity;
  for (const trip of trips) {
    if (trip.direction !== direction) continue;
    const at = serviceAt(trip);
    if (at.dwell !== null) return { trip, ...at };
    if (at.arriving < when) {
      when = at.arriving;
      best = { trip, ...at };
    }
  }
  return best;
}

export const alightAt = (i) => doorsOpen + 0.45 + 0.85 * i;
export const boardAt = (i) => doorsOpen + 4.3 + 0.9 * i;
export const canBoard = (dwell, walk) => dwell + walk < doorsWarn - 0.4;

export function waitingSpots(direction) {
  const spots = [];
  for (const s of doorStations)
    for (const [ds, r] of [
      [-1.6, 1.3],
      [1.7, 1.55],
      [-2.5, 1.7],
      [0.95, 1.2],
      [2.6, 1.35],
    ]) {
      const along = s + ds * Math.sign(s - boardingCentre);
      const [x, z] = platformPoint(direction, along, r);
      spots.push({ x, z, s: along, door: s, direction });
    }
  return spots;
}
