import { arenaSeatNear } from "./pac-court-floor.js";
import { delta } from "./motion.js";

function blend(f) {
  return f <= 0 ? 0 : f >= 1 ? 1 : f * f * (3 - 2 * f);
}
export function courtSeat(p) {
  if (
    p.indoor ||
    p.board ||
    p.car ||
    p.tap ||
    p.down ||
    p.air ||
    p.seated ||
    p.action ||
    p.speed > 2.8
  )
    return;
  return arenaSeatNear(p.x, p.z, p.y);
}

// Rotate in the aisle first, then lower the hips onto the cushion. Reverse
// from the current phase on a second press, even partway through sitting.
export function sitCourt(p) {
  const target = courtSeat(p);
  if (!target) return;
  p.seated = {
    kind: "bleachers",
    target,
    origin: [p.x, p.z, p.y],
    angle: p.angle,
    t: 0,
    leaving: false,
  };
  p.vx = p.vz = p.turn = p.lean = p.waving = p.speed = p.seatBlend = 0;
  p.change("idle");
  return true;
}

export function standCourt(p) {
  const seat = p.seated;
  if (seat?.kind !== "bleachers" || seat.leaving) return;
  seat.leaving = true;
  if (seat.t >= 1) {
    seat.origin = seat.target.approach;
    seat.angle = seat.target.angle;
  }
}

export function advanceSeat(p, dt, input) {
  const seat = p.seated;
  if (seat.t === 1 && Math.hypot(input.x, input.y) > 0.34) standCourt(p);
  const { target, origin, leaving } = seat;
  const phase = (seat.t = Math.min(
    1,
    Math.max(0, seat.t + dt * (leaving ? -1.54 : 1.16)),
  ));
  const slide = blend((phase - 0.123) / 0.733);
  p.time += dt;
  p.x = origin[0] + (target.x - origin[0]) * slide;
  p.z = origin[1] + (target.z - origin[1]) * slide;
  p.angle = seat.angle + delta(seat.angle, target.angle) * blend(phase / 0.673);
  p.seatBlend = blend((phase - 0.37) / 0.63);
  p.y = origin[2] + (target.y - origin[2]) * p.seatBlend;
  if (phase === 0 && leaving) p.seated = null;
}
