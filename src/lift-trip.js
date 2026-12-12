// Distances below are measured from the face of the landing door. The
// centre of the car moves in Y only when the landing and car leaves meet.
const smooth = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
export function trip(u, v, from, to) {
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
      const t = smooth(time / align),
        step = smooth((time - align) / 1.441);
      const out = smooth((time - leave) / 1.592);
      const turn = smooth((time - shut + 0.172) / 1.02);
      return {
        u: u + (0.982 - u) * t - 2.053 * step + 2.481 * out,
        v: v * (1 - t),
        y: from + (to - from) * smooth((time - start) / (stop - start)),
        origin: smooth(time / 0.676) - smooth((time - shut) / 0.676),
        destination:
          smooth((time - unseal) / 0.676) - smooth((time - end) / 0.676),
        door:
          smooth(time / 0.676) -
          smooth((time - shut) / 0.676) +
          smooth((time - unseal) / 0.676) -
          smooth((time - end) / 0.676),
        heading:
          -Math.PI * 0.5 +
          turn * Math.PI -
          smooth((time - leave - 0.18) / 1.962) * 1.322,
        inside:
          smooth((time - align + 0.275) / 1.159) -
          smooth((time - leave - 0.835) / 1.44),
      };
    },
  };
}
