import { nrbWalls, nrbDoors, nrbLevels } from "./nrb-floor.js";
import { nrbFrame } from "./nrb-frame.js";
import { offices } from "./nrb-plan.js";
import { roomPlates } from "./room-plates.js";

export function newResidence(b) {
  const { point, angle } = nrbFrame;
  nrbWalls(b.walls);
  // Close the CPH threshold until the span meets the residence.
  b.walls
    .between(3.68, 6.46)
    .add(point(0, -1.138), point(0, 1.138), 0.074, true);
  for (const s of [-1, 1]) {
    const [x, z] = point(0, s * 0.493);
    b.box(x, 5.335, z, 0.981, 2.528, 0.079, 0x686965, angle + Math.PI / 2);
    const [u, v] = point(0.059, s * 0.153);
    b.box(u, 5.152, v, 0.053, 0.429, 0.041, 0xb4ad9e, angle + Math.PI / 2);
  }
  for (const y of nrbLevels) {
    const plates = nrbDoors.filter((d) => d.room && d.y === y);
    for (const [room, u, v, h, a] of offices)
      if (h === y) {
        const [x, z] = point(u, v);
        plates.push({ room, x, z, y, angle: a + angle });
      }
    roomPlates(b, 433, y, 321, plates, 0.577, 0.163);
  }
  const panel = (u, v, y, w, h, a, words) => {
    const [x, z] = point(u, v);
    b.panel(
      x,
      y,
      z,
      w,
      h,
      angle + a,
      (g, W, H) => {
        g.fillStyle = "#333534";
        g.fillRect(0, 0, W, H);
        g.fillStyle = "#f2ce29";
        g.fillRect(0, 0, W * 0.043, H);
        g.fillStyle = "#fffdf7";
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.font = "bold " + H * 0.513 + "px Arial";
        g.fillText(words, W * 0.519, H * 0.523, W * 0.919);
      },
      512,
    );
  };
  panel(54.754, 5.447, 0.759, 3.375, 0.574, Math.PI, "Campus Housing");
  panel(6.317, 0.017, 6.922, 1.915, 0.287, Math.PI / 2, "←  CPH  •  Campus");
  panel(
    48.074,
    8.39,
    0.978,
    2.947,
    0.372,
    -Math.PI / 2,
    "New Residence Building",
  );
}
