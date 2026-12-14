import { stationDatum } from "./east-grade";
import { station } from "./station";
import { parkTrees } from "./ion-park-station.js";
import { ionService, gateTime, northArrival } from "./ion.js";
import { passengerActions } from "./ion-ride.js";
import { railLine, parkTime } from "./rail";
import { textures as t } from "./build";

import { trackBed, trackBallast, trackTies } from "./track-bed.js";
import { trackGates } from "./track-gates.js";
import { overhead } from "./track-wire.js";
import { crossingDecks } from "./track-crossings.js";

export function train(b, data) {
  const line = railLine(data.rail, -6.5);
  const lines = [line, railLine(data.rail, 0)];
  trackBallast(b, lines, t.ballast);
  trackTies(b, lines, t.stone);
  trackBed(b, line, true);
  trackBed(b, lines[1], false);
  overhead(b, lines);
  crossingDecks(b, lines, t);
  parkTrees(data.trees);
  const pads = station(b.raised(stationDatum), b, lines, data.paths);
  const gates = trackGates(b, line, lines[1]);
  const service = ionService(lines, b.group);
  const westPark = parkTime(line),
    eastPark = parkTime(lines[1]);
  let time = -9;
  const update = (dt, player, sound, clock = null) => {
    pads.step(dt);
    time = clock ?? time + dt;
    gates(
      gateTime(time),
      player,
      gateTime(time - northArrival),
      gateTime(time - westPark),
      gateTime(time - northArrival + eastPark),
    );
    service.tick(time, player, sound);
  };
  return Object.assign(update, passengerActions(service.trips), {
    lines,
    trips: service.trips,
    validate: pads.blink,
    load: service.load,
  });
}
