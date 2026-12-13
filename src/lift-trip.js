import { smoothstep } from "./ease.js";
import { delta, Player } from "./motion.js";

// Distances below are measured from the face of the landing door. The
// centre of the car moves in Y only when the landing and car leaves meet.
export function trip(u, v, from, to, exit = 1.41) {
  const align = Math.max(0.79, Math.hypot(u - 0.982, v) / 1.861);
  const shut = align + 1.441;
  const start = shut + 0.731;
  const stop = start + 1.008 + Math.abs(from - to) / 4.82;
  // Level at the landing for several fixed steps before opening.
  const unseal = stop + 0.078;
  const leave = unseal + 0.713;
  const end = leave + 1.592;
  const duration = end + 0.676;
  return {
    duration,
    stop,
    at(time) {
      const t = smoothstep(time / align),
        step = smoothstep((time - align) / 1.441);
      const out = smoothstep((time - leave) / 1.592);
      const turn = smoothstep((time - shut + 0.172) / 1.02);
      return {
        u: u + (0.982 - u) * t - 2.053 * step + (1.071 + exit) * out,
        v: v * (1 - t),
        y: from + (to - from) * smoothstep((time - start) / (stop - start)),
        origin: smoothstep(time / 0.676) - smoothstep((time - shut) / 0.676),
        destination:
          smoothstep((time - unseal) / 0.676) -
          smoothstep((time - end) / 0.676),
        door:
          smoothstep(time / 0.676) -
          smoothstep((time - shut) / 0.676) +
          smoothstep((time - unseal) / 0.676) -
          smoothstep((time - end) / 0.676),
        heading:
          -Math.PI * 0.5 +
          turn * Math.PI -
          smoothstep((time - leave - 0.18) / 1.962) * 1.322,
        inside:
          smoothstep((time - align + 0.275) / 1.159) -
          smoothstep((time - leave - 0.835) / 1.44),
      };
    },
  };
}

export function walkPassenger(p, dt, x, z, sample) {
  p.vx = (x - p.x) / dt;
  p.vz = (z - p.z) / dt;
  p.x = x;
  p.z = z;
  p.y = sample.y;
  p.speed = Math.hypot(p.vx, p.vz);
  p.stride += (p.speed * dt) / Player.strideLength(p.speed);
  p.time += dt;
  p.boost = Math.max(0, p.boost - dt);
  const focus = p.speed > 0.22 ? Math.atan2(p.vx, p.vz) : sample.heading;
  p.angle += delta(p.angle, focus) * (1 - Math.exp(-dt * 12));
  p.change(p.speed > 0.08 ? "walk" : "idle");
}
