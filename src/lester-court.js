import { shopApron } from "./university-residences.js";
import { planWalls } from "./plan-walk.js";
import { layers } from "./lester-court-walls.js";
import { lesterLandings, lesterLobbies } from "./lester-lobbies.js";
import { lesterWalls } from "./lester-parcels.js";

export function lesterCourt(b) {
  planWalls(b.walls, layers);
  planWalls(b.walls, lesterWalls);
  for (const { apron, r, y, length, steps } of lesterLandings)
    if (!steps) shopApron(b, apron, -r, r, y, length);
  for (const { apron, r, y, length, steps } of lesterLobbies)
    if (!steps) shopApron(b, apron, -r, r, y, length);
}
