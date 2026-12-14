import { courtArrivals } from "./uwp-court-floor.js";
import { phillipAt } from "./phillip-profile.js";
import { lesterAxis, lesterNorth } from "./lester-grade.js";
// Keep the retail label on the plaza side of the road. The long bend
// past Wilmot puts the sidewalk much farther south at the west end.
export function universityLocation(x, z) {
  if (z >= lesterNorth && z < 164.1 && x > 778 && x < 917) {
    const u = x - lesterAxis(z);
    if (Math.abs(z + 187.64) < 9.64 && u > -9.91)
      return u < 12.75
        ? "Lester Street & Hickory Street West"
        : "Hickory Street West";
    if (u > -18.47 && u < 18.52) return "Lester Street";
  }
  if (z >= -397.53 && z < 161 && x > 582 && x < 618) {
    const [trail, , , gutter] = phillipAt(z);
    if (x >= trail && x <= gutter + 1.03) return "Phillip Street";
  }
  if (x < 465 || x > 913 || z < 161 || z > 325) return;
  const centre =
    x < 512
      ? 175.6 + (0.41 * (512 - x) + 8.64)
      : 175.6 + 0.00177 * Math.max(0, 582 - x) ** 2;
  if (Math.abs(z - centre) < 11.9) {
    if (Math.abs(x - 611) < 13)
      return "University Avenue West & Phillip Street";
    if (Math.abs(x - 817) < 12) return "University Avenue West & Lester Street";
    return "University Avenue West";
  }
  if (z < centre) return;
  if (x > 676) {
    if (x > 778 && z < 276) {
      const axis = 817.32 + 0.217 * (z - 177);
      if (Math.abs(x - axis) < 7) return "Lester Street";
      if (x < axis && z < 265) return "Linden Village";
      if (x > axis && x < 885 && z > 218) return "Walnut Village";
      if (x > axis && z < 212) return "University Avenue West";
    }
    if (x < 704 && z < 247) return "139 University Avenue West";
    if (x < 773 && z >= 241 && z < 294) return "Avenue Apartments";
    if (x > 742 && x < 778 && z < 235) return "131 University Avenue West";
    return;
  }
  // The four entrance codes also identify the ramps outside the lobbies.
  if (z > 208) {
    const entrance = courtArrivals.find(
      (place) => (place.x - x) ** 2 + (place.z - z) ** 2 < 10 ** 2,
    );
    if (entrance) return entrance.name;
  }
  if (z > 315) return "UW Place";
  if (x < 484 + 0.46 * (z - 217)) return "UW Place";
  const aisle = 576 + 0.19 * (z - 213);
  if (Math.abs(aisle - x) < 5 || z < 201) return "UW Place";
  return x < aisle ? "Wilmot Court" : "Wellesley Court";
}
