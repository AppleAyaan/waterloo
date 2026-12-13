import { outlets } from "./directory.js";
import { hageyDoors, hageyLevels, hageyWalls } from "./hagey-floor.js";
import { offices } from "./hagey-plan.js";
import { roomPlates } from "./room-plates.js";

export function hagey(b) {
  hageyWalls(b.walls);
  // Temporary return at the south limit of the AL basement sheet.
  b.box(48.954, -0.321, 310.213, 3.235, 2.773, 0.069, 0xbe5d36);
  b.walls.between(-2.274, 0.734).add([47.336, 310.17], [50.571, 310.17], 0.072);
  const [store] = outlets.HH;
  b.actions.push({
    building: "HH",
    store,
    name: "Order at " + store.name,
    x: 47.091,
    y: hageyLevels[0],
    z: 360.887,
    face: 0,
  });
  const plates = [
    ...hageyDoors.filter((d) => d.room),
    ...offices.map(([room, x, z, y, angle]) => ({ room, x, z, y, angle })),
  ];
  for (const y of hageyLevels) {
    for (const [u, v, group] of [
      [-5, 390, (d) => d.x < 15],
      [53, 348, (d) => d.x >= 15 && d.z < 368],
      [29, 392, (d) => d.x >= 15 && d.z >= 368],
    ]) {
      const level = plates.filter((d) => d.y === y && group(d));
      if (level.length) roomPlates(b, u, y, v, level);
    }
  }
  for (const [x, y, z, w, h, angle, message] of [
    [13.65, 4.998, 431.305, 7.451, 0.322, 0, "HUMANITIES  THEATRE"],
    [15.891, 4.876, 352.554, 4.837, 0.335, Math.PI, "HAGEY HALL"],
    [
      49.008,
      4.932,
      325.219,
      4.659,
      0.291,
      Math.PI,
      "SCHOOL OF ACCOUNTING AND FINANCE",
    ],
    [19.355, 4.798, 421.572, 3.022, 0.427, Math.PI, "BOX OFFICE"],
    [48.371, 5.187, 363.86, 4.767, 0.395, Math.PI, "LIQUID ASSETS  •  CAFÉ"],
  ])
    b.panel(
      x,
      y,
      z,
      w,
      h,
      angle,
      (g, width, height) => {
        g.fillStyle = "#202426";
        g.fillRect(0, 0, width, height);
        g.fillStyle = "#f5f4ed";
        g.font = "bold " + height * 0.698 + "px Arial";
        g.textAlign = "center";
        g.fillText(message, width / 2, height * 0.746, width * 0.936);
      },
      512,
    );
}
