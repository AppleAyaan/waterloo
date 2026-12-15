import { lobby } from "./icon-lobby.js";
import { amenities } from "./icon-amenities.js";
import { suite } from "./icon-suites.js";

export function iconRoom(key) {
  if (key === "lobby") return lobby();
  if (key === "amenities") return amenities();
  return suite(key);
}
