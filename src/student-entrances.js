import { Build, textures as t } from "./build";
import { exitBar, hingedLeaves, hinges, pull, rail } from "./door-joinery";
import { fullLight, insetFrame } from "./door-panels";
import { visionGlass } from "./vision-glass";

const aluminium = 0xc8c7bf;
const charcoal = 0x44494d;
let exterior;

export function studentEntrance(pivot, d) {
  const mpr = d.internal && !d.name;
  const bike = d.y < -1;
  const old =
    bike ||
    d.y < 0 ||
    d.name?.startsWith("1510") ||
    d.name === "Red South" ||
    d.name === "Bomber patio" ||
    d.name === "1124";
  const colour = old ? aluminium : charcoal;
  const glass = d.internal
    ? t.insideGlass
    : (exterior ??= visionGlass(t.atrium, "Science vision"));
  const high = mpr ? 2.191 : bike ? 2.139 : 2.188;
  const frame = new Build(Infinity);
  insetFrame(frame, d, {
    high,
    colour,
    glass,
    crown: bike && !d.internal ? 2.223 : d.y < 0 && !bike ? 2.641 : 2.596,
    backing: mpr || bike ? colour : undefined,
    sidelights: d.name === "1510",
  });
  pivot.add(frame.finish());
  return hingedLeaves(pivot, d, d, (side, w, bank) => {
    const x = -side * w * 0.5;
    const stile = mpr ? 0.184 : bike ? 0.121 : old ? 0.081 : 0.064;
    const b = fullLight(side, w, high, {
      colour,
      glass,
      stile,
      top: mpr || bike ? 0.135 : 0.083,
      foot: mpr || bike ? 0.274 : 0.161,
      label: d.assist && side === -1 && bank === 0,
    });
    if (mpr || bike || old)
      rail(
        b,
        x,
        1.013,
        0,
        w - 2 * stile,
        mpr || bike ? 0.192 : 0.074,
        0.054,
        colour,
      );
    hinges(b, side, 1, 0.02, high, aluminium);
    exitBar(b, x, 1.014, w, side);
    if (mpr) {
      const latch = -side * (w - 0.067);
      rail(b, latch, 1.005, 0.033, 0.07, 0.261, 0.02, aluminium);
      b.pole(latch, 1.035, 0.045, 0.033, 0.013, 0x383a3c, 0, Math.PI / 2);
      b.box(latch, 0.946, 0.071, 0.043, 0.043, 0.072, aluminium);
      rail(
        b,
        latch + side * 0.061,
        0.946,
        0.107,
        0.151,
        0.025,
        0.032,
        aluminium,
      );
      rail(
        b,
        -side * 0.186,
        high - 0.054,
        0.061,
        0.315,
        0.091,
        0.067,
        aluminium,
      );
      rail(
        b,
        -side * 0.403,
        high - 0.019,
        0.068,
        0.193,
        0.018,
        0.025,
        aluminium,
      );
    } else
      pull(
        b,
        -side * (w - stile * 0.6),
        1.048,
        1,
        aluminium,
        old ? 0.307 : 0.52,
      );
    return b.finish();
  });
}
