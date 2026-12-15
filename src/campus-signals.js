import { junctionTime } from "./king-university-signals.js";

// Region of Waterloo intersection 23, pattern 1. Hold each movement for
// its maximum allocation with both pedestrian calls present. Both side
// streets share a phase, but the two mainline left turns finish apart.
export const states = [
  // Columbia east, west, Hagey, east left, west left, Hagey left, two walks
  "RRRGGRSS",
  "RRRGARSS",
  "RRRGRRSS",
  "GRRGRRSS",
  "GRRARRSS",
  "GRRRRRSS",
  "GGRRRRWS",
  "GGRRRRSS",
  "GGRRRR S",
  "AARRRRSS",
  "RRRRRRSS",
  "RRRRRGSS",
  "RRRRRASS",
  "RRGRRRSW",
  "RRGRRRSS",
  "RRGRRRS ",
  "RRARRRSS",
  "RRRARRSS", // Phillip has a one second interval after the west left arrow.
];

const flash = (t, a, b) => (Math.floor(t * 2) & 1 ? b : a);

function hagey(t) {
  if (t < 8.1) return 0;
  if (t < 11.1) return 1;
  if (t < 12.1) return 2;
  if (t < 20.2) return 3;
  if (t < 23.2) return 4;
  if (t < 24.2) return 5;
  if (t < 33.8) return 6;
  if (t < 57.8) return flash(t, 7, 8);
  if (t < 61.5) return 9;
  if (t < 64.9) return 10;
  if (t < 73) return 11;
  if (t < 76) return 12;
  if (t < 77) return 10;
  if (t < 86) return 13;
  if (t < 100) return flash(t, 14, 15);
  if (t < 102.9) return 14;
  if (t < 106.2) return 16;
  return 10;
}

// Region timing sheet 20, August 2025, weekday AM pattern 1. Use full
// calls each cycle. The main green begins at the 30 percent offset. The
// westbound left clears before the eastbound one. The southbound advance
// in the midday program is absent in this pattern.
function phillip(t) {
  if (t < 7) return 0;
  if (t < 10) return 1;
  if (t < 11) return 17;
  if (t < 13) return 4;
  if (t < 14) return 5;
  if (t < 37) return 6;
  if (t < 50) return flash(t, 7, 8);
  if (t < 54) return 9;
  if (t < 56) return 10;
  if (t < 66) return 11;
  if (t < 69) return 12;
  if (t < 70) return 10;
  if (t < 81) return 13;
  if (t < 94) return flash(t, 14, 15);
  if (t < 98) return 16;
  return 10;
}

// A simulated full call cycle.
function longfellow(t) {
  if (t < 57) return 6;
  if (t < 61) return 9;
  if (t < 63) return 10;
  if (t < 73) return 13;
  if (t < 92) return flash(t, 14, 15);
  return 10;
}

// Approximate daylight cycle with two all-red intervals.
function university(t) {
  if (t < 27) return 0;
  if (t < 37) return flash(t, 1, 2);
  if (t < 41) return 3;
  if (t < 43) return 4;
  if (t < 64) return 5;
  if (t < 74) return flash(t, 6, 7);
  if (t < 78) return 8;
  return 4;
}

// Cycle offset and length, phase at each second and the two pedestrian clearances.
const junctions = {
  columbiaHagey: [0, 110, hagey, [33.8, 57.8], [86, 100]],
  columbiaPhillip: [84, 100, phillip, [37, 50], [81, 94]],
  westmountLongfellow: [0, 95, longfellow, null, [73, 92]],
  universitySeagram: [0, 80, university],
  universityPhillip: [17, 80, university],
  universityLester: [35, 80, university],
};

function into(junction, clock) {
  const [offset, period] = junction;
  const time = clock + offset;
  return time - period * Math.floor(time / period);
}

export function campusPhase(key, clock = junctionTime()) {
  const junction = junctions[key];
  return junction[2](into(junction, clock));
}

// Seconds left on one of the two pedestrian countdowns.
export function campusCount(key, side, clock = junctionTime()) {
  const span = junctions[key][3 + side];
  if (!span) return 0;
  const t = into(junctions[key], clock);
  return t >= span[0] && t < span[1] ? Math.ceil(span[1] - t) : 0;
}
