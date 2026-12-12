// The room Worker only needs bay centres to validate entry. Keep the
// geometry, reference coordinates and all WebGL imports out of its bundle.
import { writeFileSync } from "node:fs";
import { offlineWorld } from "./offline-world.mjs";
const { world } = await offlineWorld({ withCars: true });
const stalls = world.fleet.cars.map(({ origin: { x, z, y } }) =>
  [x, z, y].map((v) => Math.round(v * 100)),
);
writeFileSync(
  new URL("../src/parking-bays.json", import.meta.url),
  "[\n" + stalls.map((a) => "  " + JSON.stringify(a)).join(",\n") + "\n]\n",
);
