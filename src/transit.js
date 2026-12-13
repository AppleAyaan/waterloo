import { stationDatum } from "./east-grade";
import { station } from "./station";
import { vehicle } from "./ion";
import { articulated, displacement, railLine } from "./rail";
import { textures as t } from "./build";

import { trackBed, trackBallast } from "./track-bed.js";
import { trackGates } from "./track-gates.js";
import { overhead } from "./track-wire.js";
import { crossingDecks } from "./track-crossings.js";

export function train(b, data) {
  const line = railLine(data.rail, -6.5);
  const lines = [line, railLine(data.rail, 0)];
  trackBallast(b, lines, t.ballast);
  trackBed(b, line, true);
  trackBed(b, lines[1], false);
  overhead(b, lines);
  crossingDecks(b, lines, t);
  const pads = station(b.raised(stationDatum), b);
  const cars = Array.from({ length: 5 }, (_, i) => vehicle(i));
  b.group.add(...cars);
  const gates = trackGates(b, line);
  const solve = articulated(line);
  let elapsed = -9;
  const update = (dt, player, sound, clock = null) => {
    pads.step(dt);
    if (
      elapsed < 3.6 &&
      elapsed + dt >= 3.6 &&
      player &&
      Math.hypot(player.x - 314, player.z + 125) < 88
    ) {
      sound(810, 0.84, 0.072);
      sound(1215, 0.69, 0.025);
    }
    elapsed = clock === null ? elapsed + dt : clock % 172;
    if (elapsed > 96) elapsed -= 172;
    gates(elapsed, player);
    const joints = solve(line.station + 15.1 + displacement(elapsed));
    const visible =
      !!player &&
      Math.hypot(player.x - joints[2].x, player.z - joints[2].z) < 200;
    cars.forEach((g, i) => {
      g.visible = visible;
      const front = joints[i],
        back = joints[i + 1];
      g.position.lerpVectors(front, back, 0.5);
      // The local positive Z axis runs from the back joint to the front.
      // Keep the pitch too, so neighbouring bellows meet on the downhill.
      const dx = front.x - back.x,
        dz = front.z - back.z;
      g.rotation.set(
        -Math.atan2(front.y - back.y, Math.hypot(dx, dz)),
        Math.atan2(dx, dz),
        0,
        "YXZ",
      );
    });
  };
  update.validate = pads.blink;
  return update;
}
