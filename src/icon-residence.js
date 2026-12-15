import { amenities } from "./icon-amenities.js";
import { suite } from "./icon-suites.js";

export function iconRoom(key) {
  if (key === "amenities") return amenities();
  return suite(key);
}
