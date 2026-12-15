import { lobby } from "./icon-lobby.js";
import { amenities } from "./icon-amenities.js";
import { suite } from "./icon-suites.js";

export function iconRoom(key, tower) {
  if (key === "lobby") return lobby(tower);
  if (key === "amenities") return amenities();
  return suite(key);
}
