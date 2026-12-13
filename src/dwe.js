import { dweDoors, dweLevels, dweWalls } from "./dwe-floor.js";
import { offices } from "./dwe-plan.js";
import { roomPlates } from "./room-plates.js";

export function douglasWright(b) {
  dweWalls(b.walls);
  // Temporary closures at the CPH drawing boundary until the adjoining floors arrive.
  for (const y of dweLevels) {
    b.box(342.764, y + 1.27, 234.133, 2.136, 2.54, 0.105, 0x55483f);
    b.walls.between(y - 0.62, y + 2.6).add([341.692, 234.22], [343.836, 234.22], 0.071);
  }
  const plates = [
    ...dweDoors.filter((d) => d.room),
    ...offices.map(([room, x, z, y, angle]) => ({ room, x, z, y, angle })),
  ];
  for (const y of dweLevels) {
    roomPlates(
      b,
      228,
      y,
      245,
      plates.filter((d) => d.y === y && d.x < 265.8),
    );
    roomPlates(
      b,
      277,
      y,
      273,
      plates.filter((d) => d.y === y && d.x >= 265.8 && d.x < 289.5),
    );
    roomPlates(
      b,
      320,
      y,
      249,
      plates.filter((d) => d.y === y && d.x >= 289.5),
    );
  }
  b.panel(
    191.808,
    5.29,
    240.41,
    2.327,
    0.596,
    -Math.PI / 2,
    (g, w, h) => {
      g.fillStyle = "#f8f4ea";
      g.fillRect(0, 0, w, h);
      g.font = "bold " + h * 0.361 + "px Arial";
      g.fillStyle = "#222326";
      g.textAlign = "center";
      g.fillText("DOUGLAS WRIGHT", w / 2, h * 0.431, w * 0.865);
      g.fillText("ENGINEERING BUILDING", w / 2, h * 0.84, w * 0.94);
    },
    512,
  );
  for (const [name, x, y, z] of [
    ["1501", 212.809, dweLevels[0], 238.193],
    ["2402", 297.441, dweLevels[1], 235.249],
    ["2527", 269.44, dweLevels[1], 248.554],
    ["3518", 272.132, dweLevels[2], 267.412],
  ])
    b.actions.push({
      building: "DWE",
      name: "Study in DWE " + name,
      room: "DWE " + name,
      x,
      y,
      z,
    });
}
