import { ev2Halls } from "./ev2-halls";
import { ev2Teaching } from "./ev2-teaching";
import { ev2Furniture } from "./ev2-furniture";
import { ev2Walls } from "./ev2-walls";
import {
  ev2Slabs,
  ev2Levels,
  westCut,
  westLandings,
  ev2Flights,
} from "./ev2-floor.js";
import { textures as t } from "./build";
import { staircase } from "./staircase";
import { stairEdges } from "./levels.js";
import { plate, rect } from "./health-detail";
export function environmentTwo(b) {
  for (const [i, p] of ev2Slabs.entries())
    plate(b, p, ev2Levels[i], i ? [westCut] : [], 0.267, t.terrazzo);
  for (const [l, r, n, s, y] of westLandings) plate(b, rect(l, r, n, s), y);
  ev2Walls(b);
  ev2Furniture(b);
  ev2Teaching(b);
  ev2Halls(b);
  for (const f of ev2Flights) {
    staircase(b, f);
    stairEdges(b.walls, f, false);
  }
}
