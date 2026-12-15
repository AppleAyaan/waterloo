import { lobby } from "./icon-lobby.js";
import { suite } from "./icon-suites.js";

export function iconRoom(key) {
  if (key === "lobby") return lobby();
  return suite(key);
}
