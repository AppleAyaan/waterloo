// Odd-even containment for the concave public walkways. The polygons are
// also used for the visible floor so stepping outside changes the HUD there.
export function onPlan(x, z, points) {
  let inside = false;
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const [x0, z0] = points[j],
      [x1, z1] = points[i];
    if (z0 > z !== z1 > z && x < x0 + ((x1 - x0) * (z - z0)) / (z1 - z0))
      inside = !inside;
  }
  return inside;
}
