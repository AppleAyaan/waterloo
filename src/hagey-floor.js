import { flight, stairEdges } from "./levels.js";
import { onPlan } from "./plan.js";
import { planWalls, stairHeight } from "./plan-walk.js";
import { roomSeats } from "./room-seats.js";
import {
  rooms,
  entries,
  aisleSeats,
  climbs,
  landings,
  outline,
} from "./hagey-plan.js";
import { layers } from "./hagey-walls.js";

export const hageyLevels = outline.slice(0, 3).map(([y]) => y);
const [one, two, three] = hageyLevels;
const basement = outline[3][0];
const flights = climbs.map((args) => flight(...args));
const indoors = (x, z) =>
  x >= -23.1 && x <= 106.409 && z >= 310.17 && z <= 431.64;
const seatNear = roomSeats("HH", rooms, aisleSeats);

export const hageyDoors = entries.map(([id, x, z, y, angle, width, use]) => ({
  building: "HH",
  name: "HH " + id,
  room: use ? undefined : id,
  internal: use !== "exit",
  single: width < 1.575,
  kind: use ? undefined : width < 1.575 ? "lecture" : "link",
  finish: !use ? 0x985d38 : undefined,
  storey: hageyLevels.indexOf(y) + 1,
  x,
  z,
  y,
  angle,
  width,
}));

function underpass(x, z, h) {
  if (h >= -0.26) return;
  // Between the two stair enclosures the asphalt dips below -0.26.
  // The landing under this walk is at -2.769, well below the pavement.
  if (x >= 3.423 && x <= 6.898 && z >= 346.466 && z <= 349.447 && h > basement)
    return;
  if (x >= 47.336 && x <= 50.571 && z <= 322.629) return basement;
  if (x >= 50.571 && z >= 321.36 && z <= 323.95)
    return basement - 0.487 * Math.min(1, Math.max(0, (x - 60) / 18));
  if (onPlan(x, z, outline[3][1]) || onPlan(x, z, outline[4][1]))
    return basement;
}

// Follow the three banks of the house independently. The orchestra and
// balcony each rake in three directions and overlap for several rows.
const unit = (t) => Math.max(0, Math.min(1, t));
function audience(x, z, h) {
  if (h > 4.3) {
    if (!onPlan(x, z, outline[7][1])) return;
    const d = Math.max((449.7 - x - z) / Math.SQRT2, 32.369 - x, 407.569 - z);
    const side = Math.min((x - 19.523) / 1.826, (z - 394.117) / 1.824);
    return two + unit(side) * (-0.833 + unit((d - 8.91) / 4.191) * 1.269);
  }
  if (onPlan(x, z, outline[8][1])) return outline[8][0];
  if (onPlan(x, z, outline[6][1])) {
    const d = Math.max(
      (447.708 - x - z) / 12.767,
      (33.362 - x) / 8.222,
      (408.562 - z) / 8.222,
    );
    return 0.701 + 1.434 * unit(d);
  }
}

// The circular tiers of 1101 open onto the second-floor balcony, 2101.
function accounting(x, z) {
  const dx = x - 67.214,
    dz = z - 336.77;
  const azimuth = ((Math.atan2(dz, dx) * 180) / Math.PI + 360) % 360;
  if (azimuth < 79 || azimuth > 191) return;
  const radius = Math.hypot(dx, dz);
  if (radius > 13.361) return;
  return one + (two - one) * unit((radius - 4.476) / 8.885);
}

export function hageyLevel(x, z, h = 0) {
  if (!indoors(x, z)) return;
  if (x >= 53.274 && x <= 55.477 && z > 407.487 && z < 410.22) {
    const dx = x - 53.8996,
      dz = z - 409.3247;
    if (Math.abs(dx + dz) <= 1.303 && dx - dz >= 0 && dx - dz <= 1.126)
      return one;
  }
  const tread = stairHeight(flights, landings, x, z, h, 0.862);
  if (tread !== undefined) return tread;
  const link = underpass(x, z, h);
  if (link !== undefined) return link;
  if (h < -0.26 || x > 77.009 || z < 324.941) return;
  if (h < 8.05) {
    const row =
      z >= 394 && x >= 19 && x <= 56
        ? audience(x, z, h)
        : z >= 330 && z <= 351 && x >= 53 && x < 71
          ? accounting(x, z)
          : undefined;
    if (row !== undefined) return row;
  }
  const level = h < 4.07 ? 0 : h < 7.9 ? 1 : 2;
  if (onPlan(x, z, outline[level][1])) return hageyLevels[level];
}

export function hageyLocation(x, z, h) {
  const y = hageyLevel(x, z, h);
  if (y === undefined) return;
  if (y < 0) return z < 324 ? "HH · Arts tunnel" : "Hagey Hall · Lower level";
  if (x >= 19 && z >= 394 && y < 7.8) {
    if (onPlan(x, z, outline[7][1]) && y > 4.3)
      return "Humanities Theatre · Balcony";
    if (onPlan(x, z, outline[6][1]) || onPlan(x, z, outline[8][1]))
      return "Humanities Theatre";
  }
  if (y < 7 && x > 53 && x < 71 && z < 351 && accounting(x, z) !== undefined)
    return "HH 1101";
  for (const [id, x0, z0, base, x1, z1] of rooms) {
    if (y === base && x >= x0 && z >= z0 && x <= x1 && z <= z1)
      return "HH " + id;
  }
  if (y === one) return "Hagey Hall";
  if (y === two) return "Hagey Hall · Second floor";
  if (y === three) return "Hagey Hall · Third floor";
  return "Hagey Hall · Stairs";
}

export function hageySeatNear(x, z, h) {
  if (!indoors(x, z)) return;
  return seatNear(x, z, h);
}

export function hageyWalls(walls) {
  planWalls(walls, layers);
  for (const step of flights) stairEdges(walls, step);
}
