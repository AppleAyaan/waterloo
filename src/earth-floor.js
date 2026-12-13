import { flight } from "./levels.js";
import { chemistryLevels } from "./chemistry-floor.js";
import { earthGrade } from "./earth-grade.js";

const [, low, middle, high] = chemistryLevels;
export const galleryFloors = [low, middle, high];
export const vestibule = -1.865,
  pit = -3.069;
const pi = Math.PI;
const esc = "ESC",
  eit = "EIT";
function frame(
  building,
  name,
  x,
  z,
  y,
  angle,
  width,
  style = "glass",
  internal = false,
) {
  return {
    building,
    name,
    x,
    z,
    y,
    angle,
    width,
    style,
    internal,
    clear: width - (style === "mine" ? 0.135 : 0.166),
  };
}
// prettier-ignore
export const earthDoors = [
  frame(esc,"Chemistry 2",108.493,-38.198,low,pi,2.186,"bronze"),
  frame(esc,"Rock Garden",96.58,-11.235,low,-pi/2,2.047),
  frame(esc,"Service court",123.131,-12.581,low,pi/2,2.149),
  frame(esc,"Biology underpass",95.342,40.181,low,-pi/2,2.106),
  ...[middle, high].flatMap((y,i)=>[
    frame(esc,"C2 bridge "+(i+2),108.6255,-37.813,y,pi,2.085,"bronze",true),
    frame(esc,"EIT link "+(i+2),123.174,40.307,y,pi/2,2.104,"link",true),
  ]),
  frame(eit,"Mine portal",123.171,40.031,low,-pi/2,2.068,"mine",true),
  frame(eit,"Assay office passage",146.616,40.031,low,pi/2,2.068,"mine",true),
  frame(eit,"Davis forecourt",171.22,-14.207,vestibule,pi,2.121),
  frame(eit,"Museum lobby",171.22,-11.746,vestibule,pi,2.121,"glass",true),
  frame(eit,"West terrace",141.224,39.009,middle,pi,2.06),
  frame(eit,"Physics walk",142.718,56.836,middle,0,2.073),
  frame(eit,"Upper concourse",142.718,53.875,middle,0,2.073,"glass",true),
  frame(eit,"Courtyard overlook",130.329,40.307,high,pi/2,2.091,"link",true),
  frame(eit,"3033 crossing",193.812,20.39,high,pi/2,2.104,"link",true),
  frame(eit,"Davis bridge",215.809,13.903,4.23,pi/2,2.04,"link",true),
];

const within = (x, z, l, r, n, s) => x >= l && x <= r && z >= n && z <= s;
const storey = (y) => (y < -0.57 || y === 0 ? low : y < 3.528 ? middle : high);

// Switchback cores open onto the north and south cross corridors.
// Only the outer landing is shared by the two half flights.
export const escWells = [
  { x: 97.263, z: -13.947, sign: -1 },
  { x: 116.815, z: 41.79, sign: 1 },
].map(({ x, z, sign }) => {
  const turn = z + sign * 3.419;
  const stairs = [low, middle].map((base, i) => {
    const upper = galleryFloors[i + 1],
      mid = (base + upper) / 2;
    return {
      mid,
      up: flight([x, base, z], [x, mid, turn], 1.458, 12),
      back: flight([x + 1.572, mid, turn], [x + 1.572, upper, z], 1.458, 12),
    };
  });
  return { x, z, sign, turn, stairs };
});

// The north sill sits four steps above the museum. A parallel ramp
// runs under the west side of the stair to the second floor.
export const shortSteps = [168.809, 171.28].map((x) =>
  flight([x, vestibule, -5.289], [x, low, -3.961], 2.071, 4),
);
export const entryRamp = flight(
  [165.679, vestibule, -9.371],
  [165.679, low, -0.743],
  1.99,
  12,
);
export const frontStair = flight(
  [167.27, vestibule, -9.371],
  [167.27, middle, -2.892],
  1.184,
  20,
);
export const fossilSteps = flight(
  [162.262, low, 6.286],
  [161.27, pit, 6.286],
  2.62,
  3,
);
// The long gallery and the lower lecture-theatre wall converge
// at the rock slab. Both visible runs follow that changing bearing.
export const mineralStairs = [
  flight([163.377, low, 24.247], [161.148, middle, 31.798], 2.016, 24, 0.824),
  flight([165.737, middle, 24.247], [163.508, high, 31.798], 1.974, 24, 0.824),
];
export const yardStairs = flight(
  [141.2, -2.608, 8.788],
  [141.2, middle, 16.657],
  2.191,
  24,
  1.048,
);
const rampStart = earthGrade(132.257, 61.056);
export const southRamp = flight(
  [132.257, rampStart, 61.056],
  [139.518, middle, 61.056],
  1.687,
  16,
);
export const southSteps = flight(
  [144.437, 0.588, 60.581],
  [144.437, middle, 58.802],
  2.03,
  5,
);
const bridge = flight(
  [195.319, high, 13.903],
  [214.578, 4.23, 13.903],
  2.643,
  26,
);

function chemistryLanding(x, z, y) {
  for (const well of escWells) {
    if (
      x < well.x - 0.789 ||
      x > well.x + 2.36 ||
      (z - well.z) * well.sign < 0 ||
      (z - well.turn) * well.sign > 1.557
    )
      continue;
    for (const { up, back, mid } of well.stairs) {
      if ((z - well.turn) * well.sign >= 0 && Math.abs(y - mid) < 0.58)
        return mid;
      const h = up.sample(x, z, y) ?? back.sample(x, z, y);
      if (h !== undefined) return h;
    }
  }
  return storey(y);
}
function museumLanding(x, z, y) {
  if (within(x, z, 193.812, 197.351, 15.245, 21.786) && y > 2.907) return high;
  if (x >= 193.812 && x < 215.865 && z >= 12.481 && z <= 15.317 && y > 2.907)
    return bridge.surface(x - 195.319);
  if (within(x, z, 123.155, 154.871, 37.593, 43.16)) return storey(y);
  if (within(x, z, 129.351, 151.48, 43.16, 56.844)) return middle;
  if (within(x, z, 164.518, 172.891, -14.216, -0.739) && y < 2.767) {
    if (z <= -9.371) return vestibule;
    if (x < 166.674) return entryRamp.surface(z + 9.371);
    if (x < 167.872) return frontStair.surface(z + 9.371);
    if (y < middle - 0.61) return shortSteps[0].surface(z + 5.289);
    return middle;
  }
  if (
    within(x, z, 154.72, 164.97, 4.49, 15.61) &&
    y < -0.649 &&
    z < 13.087 + (x - 154.79) * 0.332
  )
    return fossilSteps.surface(162.262 - x);
  if (
    within(x, z, 142.553, 193.812, -11.717, 45.255) ||
    within(x, z, 193.812, 197.387, 22.59, 45.255)
  ) {
    for (const stair of mineralStairs) {
      const h = stair.sample(x, z, y);
      if (h !== undefined) return h;
    }
    return storey(y);
  }
}
export const eastLanding = flight(
  [123.131, low, -12.581],
  [127.896, -2.829, -12.581],
  2.718,
  4,
);
function terrace(x, z, y) {
  if (within(x, z, 123.131, 127.896, -13.94, -11.222))
    return eastLanding.surface(x - 123.131);
  if (within(x, z, 140.056, 142.486, 8.788, 16.658))
    return yardStairs.surface(z - 8.788);
  if (
    within(x, z, 133.098, 142.725, 16.656, 39.012) ||
    within(x, z, 123.151, 133.098, 21.17, 37.595)
  )
    return middle;
  if (
    within(x, z, 139.517, 145.532, 56.815, 58.804) ||
    within(x, z, 139.517, 141.445, 58.804, 61.979)
  )
    return middle;
  if (within(x, z, 143.38, 145.532, 58.804, 60.582))
    return southSteps.surface(60.581 - z);
  if (within(x, z, 132.257, 140.487, 60.188, 61.925))
    return southRamp.surface(x - 132.257);
}

function escFloor(x, z) {
  if (!within(x, z, 95.222, 123.177, -38.202, 54.802)) return false;
  if (z < -37.811) return x > 107.194 && x < 109.855;
  return !(z >= -15.512 && z <= -9.566 && x < 96.58);
}
export function earthLevel(x, z, y = 0) {
  if (y > 0.561 && within(x, z, 72.308, 95.35, 38.072, 41.852))
    return storey(y);
  if (x < 74.288 || x > 215.865 || z < -38.208 || z > 71.117) return;
  if (escFloor(x, z)) return chemistryLanding(x, z, y);
  return terrace(x, z, y) ?? museumLanding(x, z, y) ?? earthGrade(x, z);
}
export function earthLocation(x, z, y = 0) {
  if (y > 0.561 && within(x, z, 72.308, 95.35, 38.072, 41.852))
    return "Biology 1 – ESC · Bridge";
  if (x < 95.22 || x >= 215.865 || z < -38.208 || z > 56.845) return "";
  if (escFloor(x, z)) {
    if (z < -37.814 && y > 1) return "";
    if (!galleryFloors.some((h) => Math.abs(y - h) < 0.09))
      return "Earth Sciences & Chemistry · Stair";
    return (
      "Earth Sciences & Chemistry · Floor " +
      (galleryFloors.indexOf(storey(y)) + 1)
    );
  }
  if (terrace(x, z, y) !== undefined || museumLanding(x, z, y) === undefined)
    return "";
  if (x >= 193.812 && z < 21.89) return "EIT – Davis Centre · Bridge";
  if (y < -0.57) {
    if (x < 146.616 && z > 37.5) return "Earth Sciences Museum · Mine tunnel";
    if (x < 161.805 && z > 35.445)
      return "Earth Sciences Museum · Assay office";
    if (x < 164.97 && z > 4.49 && z < 16.346)
      return "Earth Sciences Museum · Dino room";
    if (z >= 22.343 && x >= 162.861)
      return "Earth Sciences Museum · Mineral room";
    if (z >= 10.74 && x >= 165.231) return "Earth Sciences Museum · Water room";
    return "Earth Sciences Museum";
  }
  if (y < 2 && z >= 5.08 && z <= 12.834 && x < 161.168)
    return "EIT · CEIT Café";
  if (y > 4.9 && z > 38 && x < 159.3) return "ESC – EIT · Courtyard gallery";
  if (Math.abs(y - middle) > 0.095 && Math.abs(y - high) > 0.095)
    return "EIT · Atrium stair";
  return y < 3.5 ? "EIT · Second floor" : "EIT · Third floor";
}
export function earthHeadroom(x, z, y = 0) {
  if (!earthLocation(x, z, y)) return;
  if (x < 123.18) return 2.524;
  if (x < 161.835 && z > 35.45 && y < -0.57) return 2.119;
  if (x > 193.813) return 2.424;
  if (x >= 164.518 && x <= 172.891 && z < -4.55) return 3.327;
  if (x >= 163.245 && x < 169.64 && z > 8 && z < 30) return 3.814;
  return 2.488;
}
