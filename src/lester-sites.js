// First survey point of each entry in campus.json. Keep the footprint
// on the map and let the surveyed wall chains handle collision.
const plots = new Map([
  [764.92, -253.44], // 321
  [839.77, -206.02], // 308
  [762.38, -245.23], // 295B
  [763.5, -189.49], // 295A
  [865.5, -214.26], // 114 Hickory
  [819.09, -174.99], // 280
]);

export function lesterSite([[x, z]]) {
  return plots.get(x) === z;
}
