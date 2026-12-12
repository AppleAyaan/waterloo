import { Build, PI, textures as t } from "./build";
import { hingedLeaves, rail, hinges } from "./door-joinery";
import { fullLight, insetFrame, maple, panicPair } from "./door-panels";
import { handle } from "./interior-jambs";

const satin = 0xc5c4bf,
  bronze = 0x433c3b;
function terrace(side, w, powered) {
  const b = fullLight(side, w, 2.151, {
    stile: 0.097,
    foot: 0.146,
    top: 0.117,
    sill: 0.029,
    colour: satin,
    glass: t.insideGlass,
    label: powered && side === 1,
  });
  // The cross rail carries right through the adjacent fixed lights.
  rail(b, (-side * w) / 2, 1.02, 0, w - 0.194, 0.123, 0.052, satin);
  panicPair(b, w, side);
  return b.finish();
}

function panel(side, w, d) {
  const b = new Build(Infinity);
  const x = (-side * w) / 2;
  b.box(x, 1.051, 0, w, 2.074, 0.047, 0x85412f, 0, 0, 0, maple());
  const spindle = -side * (w - 0.071);
  for (const f of [-1, 1])
    handle(b, spindle, 0.982, 0.029 * f, f === 1 ? 0 : PI, side * f);
  b.box(spindle, 1.068, 0, 0.036, 0.042, 0.06, 0xbbb4a8, 0, 0, 0, t.zinc);
  hinges(b, side, d.swing, 0.014, 2.088, satin);
  return b.finish();
}

export function porterDoors(pivot, d) {
  const b = new Build(Infinity);
  const outside = d.kind === "vestibule";
  const high = outside ? 2.151 : 2.095;
  insetFrame(b, d, {
    high,
    crown: high + 0.085,
    colour: outside ? satin : bronze,
  });
  pivot.add(b.finish());
  return hingedLeaves(pivot, d, d, (s, w) =>
    outside ? terrace(s, w, d.assist) : panel(s, w, d),
  );
}
