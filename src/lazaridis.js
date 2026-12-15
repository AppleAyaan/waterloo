import { outlets } from "./directory.js";
import { laz } from "./laurier.js";
import { coffeeAngle, coffeeBar } from "./lazaridis-cafe.js";

function coffeeMenu(g, w, h) {
  const store = outlets.LAZ[0];
  g.fillStyle = store.paint;
  g.fillRect(0, 0, w, h);
  g.fillStyle = store.ink;
  g.textBaseline = "middle";
  g.font = "600 " + Math.round(h * 0.28) + "px Jost";
  g.fillText("Byte 75", w * 0.044, h * 0.38);
  g.font = "400 " + Math.round(h * 0.109) + "px Jost";
  g.fillText("Coffee and Social", w * 0.048, h * 0.67);
  g.fillRect(w * 0.44, h * 0.18, 2, h * 0.64);
  g.fillStyle = "#fff6e9";
  g.font = "500 " + Math.round(h * 0.129) + "px Jost";
  store.menu.forEach(({ title, cost }, i) => {
    const y = h * (0.274 + 0.226 * i);
    g.textAlign = "left";
    g.fillText(title, w * 0.49, y);
    g.textAlign = "right";
    g.fillText("$" + cost.toFixed(2), w * 0.951, y);
  });
}

function study(b, u, v, name, y = 0.08) {
  const [x, z] = laz.point(u, v);
  b.actions.push({ building: "LAZ", x, z, y, name, reach: 1.35 });
}

export function lazaridis(b) {
  study(b, 27.74, 22.24, "Study at the café");
  const store = outlets.LAZ[0];
  const face = laz.angle + Math.PI / 2 - coffeeAngle;
  const [x, z] = laz.point(...coffeeBar(coffeeAngle));
  b.actions.push({
    building: "LAZ",
    store,
    x,
    y: 0.08,
    z,
    face,
    name: "Order at " + store.name,
  });
  const [u, v] = laz.point(...coffeeBar(coffeeAngle, -0.148));
  b.panel(u, 2.662, v, 3.32, 1.027, face, coffeeMenu, 768);
}
