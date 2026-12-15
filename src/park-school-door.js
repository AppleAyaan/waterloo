import * as T from "three";
import { hingedLeaves } from "./door-joinery.js";
import { schoolJoinery } from "./park-finish.js";

export function schoolDoor(pivot, d) {
  return hingedLeaves(pivot, d, d, (side, width) => {
    const leaf = new T.Group();
    const geometry = new T.BoxGeometry(width, 2.102, 0.058);
    const uv = geometry.attributes.uv;
    for (let i = 0; i < uv.count; i++) {
      const x = uv.getX(i),
        y = 1 - uv.getY(i);
      if (i < 16) uv.setXY(i, (8 + 126 * y) / 1024, (974 + 17 * x) / 1024);
      else
        uv.setXY(
          i,
          ((i < 20 ? 5 : 252) + x * 238) / 1024,
          (479 + y * 423) / 1024,
        );
    }
    const panel = new T.Mesh(geometry, schoolJoinery);
    panel.castShadow = panel.receiveShadow = true;
    panel.position.set(-side * width * 0.5, 1.061, 0);
    leaf.add(panel);
    return leaf;
  });
}
