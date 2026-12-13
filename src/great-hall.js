import { meetingWells } from "./student-atrium.js";
import { PI, textures as t } from "./build";
import { axes } from "./plan";
import {
  card,
  armchair,
  taskLight,
  spot,
  partition,
  closedBay,
  oak,
  chalk,
  frame,
  white,
} from "./student-room";
import { rectangle } from "./student-market";
import { eventFronts, union, mainLevel } from "./student-floor";
import { maple } from "./door-panels";

const centre = -3.735;
const side = PI / 2;
function broadloom() {
  // The hall has a light woven ground crossed by dark interlocking S curves.
  // Use the original carpet normal under two different widths of tufting.
  const m = t.broadloom.clone();
  m.color.setRGB(1.422, 1.212, 0.892);
  m.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <map_fragment>",
      `#include <map_fragment>
    vec2 loopPos = vMapUv*3.321;
    vec2 tile = fract(loopPos);
    float distanceToArc=abs(min(length(tile),length(vec2(1.)-tile))-.5);
    float fw=clamp(fwidth(loopPos.x)+fwidth(loopPos.y),.002,.32);
    float yarn=1.-smoothstep(.033-.5*fw,.033+.5*fw,distanceToArc);
    float hairline=1.-smoothstep(.012-.5*fw,.012+.5*fw,abs(distanceToArc-.094));
    diffuseColor.rgb*=mix(1.-yarn*.53-hairline*.251,.92,smoothstep(.146,.32,fw));`,
    );
  };
  return m;
}
function frieze(g, w, h) {
  // The folded grey relief alternates light and dark interlocking figures.
  g.fillStyle = "#928c80";
  g.fillRect(0, 0, w, h);
  for (const [x, y, tone, flipped] of [
    [-0.043, 0.16, "#494844", 0],
    [0.073, 0.5, "#323231", 1],
    [0.169, 0.057, "#a79f8f", 0],
    [0.238, 0.47, "#747063", 0],
    [0.355, 0.251, "#555451", 1],
    [0.416, 0.49, "#28282a", 0],
    [0.511, 0.046, "#bbb5a4", 0],
    [0.573, 0.523, "#6c645e", 1],
    [0.689, 0.261, "#aca494", 0],
    [0.782, 0.019, "#4a4744", 1],
    [0.864, 0.292, "#393937", 1],
    [0.951, 0.552, "#aeaa9f", 0],
  ]) {
    g.save();
    g.translate(x * w, y * h);
    g.scale(0.108 * w, h * 0.614);
    if (flipped) {
      g.translate(0, 1);
      g.scale(1, -1);
    }
    g.fillStyle = tone;
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(0.514, 0);
    g.arc(0.514, 0.25, 0.25, -PI / 2, 0.33 * PI);
    g.lineTo(1, 0.536);
    g.lineTo(1, 1);
    g.lineTo(0.455, 1);
    g.lineTo(0.455, 0.701);
    g.lineTo(0, 0.701);
    g.closePath();
    g.fill();
    g.restore();
  }
}
function arcade(b) {
  const y = -mainLevel;
  b.floor(rectangle(-10.656, -14.479, 10.676, 7.004), 0.011, broadloom());
  for (const [angle, d] of [
    [0, 10.755],
    [PI, 10.755],
    [side, 10.684],
    [-side, 10.684],
  ]) {
    const { point } = axes(0, centre, angle);
    // The north lintel spans both doors. Its two lower piers flank
    // the whole opening instead of running through the door leaves.
    const inner = angle === PI ? 3.221 : 1.662;
    for (const u of [-8.23, -inner, inner, 8.23]) {
      b.walls.add(point(u, d - 0.718), point(u, d + 0.049), 0.207);
    }
    for (const edge of [-1, 1]) {
      const [x, z] = point(4.962 * edge, d - 0.335);
      const panel = b.panel(x, y + 3.853, z, 6.096, 1.109, angle + PI, frieze);
      // Recessed panels sit behind the projecting column heads.
      panel.material.toneMapped = false;
      for (const u of [2.269, 4.941, 7.47]) {
        const [X, Z] = point(edge * u, d - 0.37);
        b.box(X, y + 3.866, Z, 0.015, 1.156, 0.035, 0x6b6152, angle);
      }
    }
  }
  // Paired rows centred under the cluster of 16 drum pendants. Leave the
  // two facing spaces between the chairs clear in both directions.
  for (const v of [
    -7.57, -6.723, -5.876, -5.029, -4.182, -3.335, -2.488, -1.641, -0.794,
    0.053,
  ]) {
    armchair(b, -3.43, v, side);
    armchair(b, -0.434, v, -side);
    armchair(b, 0.434, v, side);
    armchair(b, 3.43, v, -side);
  }
  for (const u of [-3.43, 0, 3.43]) {
    b.walls.rect(u, -3.767, u === 0 ? 1.677 : 0.85, 8.483, false);
  }
  for (const z of [-7.146, -3.756, -0.368])
    for (const x of [-1.946, 1.946]) {
      b.box(x, 0.434, z, 0.681, 0.054, 1.097, 0x948572);
      for (const s of [-0.424, 0.424]) {
        for (const q of [-0.246, 0.246])
          b.box(x + q, 0.224, z + s, 0.031, 0.39, 0.031, frame);
        b.box(x, 0.046, z + s, 0.507, 0.038, 0.036, frame);
      }
      b.walls.rect(x, z, 0.651, 1.107, false);
      b.contact(x, z, 1.242, 1.744, 0.022);
    }
  for (const x of [-9.723, 9.723]) {
    const a = x > 0 ? -side : side;
    for (const v of [
      -10.477, -9.606, -8.735, -7.864, -6.993, -0.451, 0.42, 1.291, 2.162,
      3.033,
    ]) {
      armchair(b, x, v, a, 0x323339);
      b.walls.rect(x, v, 0.842, 0.814, false);
    }
  }
}
function panelled(b) {
  const Maple = maple().clone();
  Maple.color.setRGB(1.278, 1.09, 0.84);
  Maple.normalScale.setScalar(0.136);
  Maple.userData.scale = 1.861;
  for (const { v, d, left, right, width } of eventFronts) {
    const half = width / 2;
    for (const [x0, x1] of [
      [-10.728, left - half],
      [left + half, right - half],
      [right + half, 10.541],
    ]) {
      partition(b, [x0, v], [x1, v], 3.913, oak, 0.177);
      b.wall(
        [d > 0 ? x0 : x1, v + d * 0.091],
        [d > 0 ? x1 : x0, v + d * 0.091],
        0.142,
        3.264,
        Maple,
      );
      b.box(
        (x0 + x1) / 2,
        1.211,
        v + d * 0.095,
        x1 - x0,
        0.008,
        0.009,
        0x886943,
      );
      for (let x = x0 + 1.209; x < x1 - 0.08; x += 1.209)
        b.box(x, 1.666, v + d * 0.095, 0.008, 3.064, 0.009, 0x9a754c);
    }
    for (const u of [left, right]) {
      b.box(u, 3.223, v, width, 1.395, 0.186, oak);
      b.wall(
        [u - d * half, v + d * 0.097],
        [u + d * half, v + d * 0.097],
        2.626,
        0.754,
        Maple,
      );
      b.box(u, 2.584, v, width + 0.068, 0.066, 0.205, frame);
      b.box(u, 2.799, v - d * 0.147, 0.372, 0.165, 0.108, frame);
      b.sign(
        u,
        2.799,
        v - d * 0.211,
        0.358,
        0.148,
        d > 0 ? PI : 0,
        "EXIT",
        "#ad391f",
        "#fffcec",
      );
      b.sign(
        u + Math.sign(u) * (half + 0.246),
        1.523,
        v + d * 0.12,
        0.38,
        0.175,
        d < 0 ? PI : 0,
        u < 0 ? "1120" : "1121",
      );
      spot(b, u, 3.061, v + d * 1.021);
    }
    const a = d < 0 ? PI : 0;
    card(
      b,
      0.006,
      1.627,
      v + d * 0.151,
      0.921,
      1.612,
      a,
      "WATERLOO",
      "Clubs",
      "STUDENT LIFE CENTRE",
      d < 0 ? "#e47c65" : "#bebea4",
      "#2e1f31",
    );
  }
  for (const u of [-10.728, 10.541])
    partition(b, [u, -24.963], [u, -14.57], 3.904, 0xaca395, 0.193);
  b.floor(rectangle(-10.652, -24.892, 10.424, -14.643), 0.008, broadloom());
  b.box(-0.103, 3.247, -19.818, 21.204, 0.183, 10.16, chalk);
  for (const u of [-8.53, -4.323, -0.134, 4.083, 8.223]) {
    for (const v of [-22.96, -19.711, -16.747])
      taskLight(b, u, 3.142, v, 2.448);
  }
  // The paired rooms in the original plan open into one event space.
  for (const x of [-9.711, 9.535]) {
    for (const z of [
      -23.064, -22.342, -21.62, -20.898, -20.176, -19.454, -18.732, -18.01,
      -17.288, -16.566,
    ]) {
      b.box(x, 0.784, z, 1.439, 0.072, 0.694, 0xb4a38a);
      for (const s of [-0.649, 0.649])
        b.box(x + s, 0.391, z, 0.046, 0.782, 0.495, frame);
    }
    b.walls.rect(x, -19.808, 1.442, 7.221, false);
  }
  for (const v of [-28.412, -26.196]) {
    b.box(-0.829, 3.264, v, 25.664, 0.267, 2.212, chalk);
    for (const u of [-11.416, -6.019, -0.384, 4.986, 10.144])
      spot(b, u, 3.123, v);
  }
  for (let u = -13.227; u <= 11.811; u += 0.6096)
    b.box(u, 3.129, -27.303, 0.013, 0.018, 4.402, 0x7c796c);
  for (const v of [
    -29.011, -28.402, -27.792, -27.182, -26.573, -25.963, -25.354,
  ])
    b.box(-0.828, 3.129, v, 25.553, 0.018, 0.012, 0x7c796c);
}
function printing(b) {
  b.box(-6.304, 1.391, 8.341, 4.43, 2.792, 0.191, 0x333633);
  b.box(-6.304, 2.831, 7.848, 4.461, 0.137, 1.231, 0x394345);
  b.sign(
    -6.304,
    2.223,
    8.232,
    1.44,
    0.278,
    PI,
    "W PRINT",
    "#252523",
    "#ffde52",
  );
  for (const x of [-7.051, -5.497]) {
    b.box(x, 0.437, 7.707, 0.871, 0.862, 0.697, 0x484847);
    b.box(x, 0.536, 7.568, 0.82, 0.618, 0.488, chalk);
    for (const y of [0.39, 0.603, 0.755])
      b.box(x, y, 7.317, 0.763, 0.012, 0.039, frame);
    b.box(x, 1.024, 7.799, 0.744, 0.438, 0.445, 0xe3ddd1);
    b.box(x - 0.322, 1.123, 7.658, 0.201, 0.377, 0.609, 0xd8d3cd);
    b.box(x, 1.278, 7.728, 0.934, 0.13, 0.762, chalk);
    b.box(x, 1.364, 7.732, 0.821, 0.074, 0.591, 0x25282a);
    b.box(x + 0.229, 1.168, 7.257, 0.275, 0.198, 0.079, 0x1a252d, 0, 0.361);
    b.box(x + 0.229, 1.17, 7.207, 0.235, 0.163, 0.021, 0x728996, 0, 0.361);
    b.contact(x, 7.797, 1.61, 1.664);
  }
  b.walls.rect(-6.296, 7.777, 4.482, 1.206);
}
function turnkey(b) {
  // Recessed service window on the WUSA side of the hall. The corner
  // counter returns towards 1510 leaving the mouth of 1505 clear.
  partition(b, [-14.488, 5.117], [-14.488, 11.28], 3.522, 0x453831);
  b.box(-13.793, 0.543, 8.198, 1.29, 1.091, 6.071, 0x654833);
  b.box(-13.715, 1.109, 8.198, 1.572, 0.076, 6.153, 0x4b504e);
  b.box(-13.568, 2.73, 8.199, 2.179, 0.637, 6.232, 0x232421);
  b.sign(
    -12.455,
    2.729,
    8.218,
    2.811,
    0.378,
    side,
    "TURNKEY DESK",
    "#292a26",
    "#ffe3a3",
  );
  for (const v of [5.128, 8.282, 11.189])
    b.box(-13.077, 1.708, v, 0.144, 3.376, 0.136, 0x925f3c);
  for (const v of [5.909, 7.004, 9.419, 10.473]) {
    b.box(-14.352, 1.912, v, 0.142, 0.711, 0.969, 0x24262a);
    b.box(-14.276, 1.912, v, 0.025, 0.638, 0.911, v < 8 ? 0x617788 : 0xe8b652);
  }
  b.walls.rect(-13.658, 8.218, 1.504, 6.226);
}
export function greatHall(b, world) {
  arcade(b);
  panelled(b);
  printing(b);
  turnkey(b);
  // 1505, 1510 and the short cross-corridor in front of 1501.
  for (const [l, n, r, s] of [
    [-26.42, -6.682, -14.754, 0.717],
    [-26.42, 5.039, -14.78, 7.631],
    [-25.145, 7.641, -14.764, 9.911],
    [-26.659, 9.947, -14.764, 19.213],
    [-19.291, -24.94, -15.564, -18.41],
    [-19.291, -18.41, -14.775, -6.677],
    [-31.85, -24.974, -19.352, -9.211],
    [-14.811, 14.524, -1.01, 19.225],
    [-9.939, 19.289, -1.036, 25.212],
    [14.978, -7.155, 20.634, 6.689],
  ]) {
    b.box((l + r) * 0.5, 1.987, (n + s) * 0.5, r - l, 3.974, s - n, 0xb9ad9b);
    b.walls.rect((l + r) * 0.5, (n + s) * 0.5, r - l, s - n);
  }
  for (const v of [-17.092, -10.38, -6.24, -4.433, -2.655])
    closedBay(b, -14.767, v, 1.064, side, "", 0x896647);
  closedBay(b, -24.118, 0.722, 0.962, 0, "1803");
  closedBay(b, -24.315, 5.037, 1.026, PI, "1801");
  closedBay(b, -4.827, 14.47, 1.078, PI, "1102");
  for (const v of [-3.865, 1.374, 4.212])
    closedBay(b, 14.973, v, 0.984, -side, "", 0x6a5941);
  // The two short links behind the MPR are open to the gallery above.
  // Return the corridor soffit into each opening and leave the wall
  // reveal visible up to the slab. There is no suspended grid in the void.
  for (const [[left, front], [right], [, rear]] of meetingWells) {
    const x = left < 0 ? -12.722 : 12.653;
    b.box(x, 3.187, (11.491 + rear) / 2, 4.055, 0.205, 11.491 - rear, chalk);
    b.box(x, 3.187, (-24.949 + front) / 2, 4.055, 0.205, 24.949 + front, chalk);
    for (const v of [front - 0.061, rear + 0.061])
      b.box(x, 3.485, v, 4.055, 0.803, 0.124, chalk);
    const inside = left < 0 ? right + 0.162 : left - 0.162;
    b.box(inside, 3.574, (front + rear) / 2, 0.339, 0.996, rear - front, chalk);
    for (const v of [
      -16.611, -13.395, -10.179, -6.963, -3.747, -0.531, 2.685, 5.901, 9.117,
    ])
      spot(b, x, 3.066, v);
  }
  b.box(-1.493, 3.223, 10.703, 18.248, 0.204, 7.375, chalk);
  for (const x of [-8.16, -5.495, -2.83, -0.165, 2.5, 5.165]) {
    spot(b, x, 3.105, 9.433);
    spot(b, x, 3.105, 12.114);
  }
  b.box(-20.627, 2.968, 2.875, 11.848, 0.209, 4.337, chalk);
  for (const x of [-24.219, -20.559, -16.899]) spot(b, x, 2.851, 2.89);
  b.sign(-14.417, 2.594, 2.881, 2.29, 0.241, -side, "GREAT HALL    ↑");
  const [x, z] = union.point(-5.388, -3.735);
  world.actions.push({
    building: "SLC",
    x,
    z,
    y: mainLevel,
    name: "Meet friends at the SLC",
  });
}
