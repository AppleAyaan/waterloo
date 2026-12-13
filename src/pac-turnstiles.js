import {
  BoxGeometry,
  Color,
  Group,
  InstancedMesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Object3D,
  PlaneGeometry,
  RingGeometry,
} from "three";
import { textures as t } from "./build";
import { cabinets, gateReader, lanes, laneU, playing } from "./pac-entry.js";
import { pacFrame } from "./pac.js";
import { beginReach } from "./ion-fare.js";

const steel = 0xbcbdb7,
  ink = 0x202125,
  gold = 0xffcc0d;
const available = new Color(0x46cfe6),
  passed = new Color(0x23ffc2);

// Two pivoting panes per lane, with the head and safety stripe bonded to
// the glass. Reuse the same three draw calls for all of the entrances.
export function turnstiles(b, walls) {
  const group = new Group();
  group.name = "PAC East · WatCard";
  const count = lanes.length * 2,
    box = new BoxGeometry();
  const batch = (shape, mat, n = count) => {
    const mesh = new InstancedMesh(shape, mat, n);
    mesh.frustumCulled = false;
    group.add(mesh);
    return mesh;
  };
  const glass = batch(new PlaneGeometry(), t.insideGlass);
  const stripes = batch(
    box,
    new MeshStandardMaterial({ roughness: 0.341 }),
    2 * count,
  );
  const halos = batch(
    new RingGeometry(0.053, 0.065, 20),
    new MeshBasicMaterial(),
    count,
  );
  const m = new Object3D();
  const gates = lanes.map((lane, i) => ({
    ...lane,
    turn: 0,
    hold: 0,
    angle: 0,
    hinges: [-1, 1].map((side, k) => {
      const v = lane.middle + side * (lane.span / 2 - 0.106);
      const width = lane.span / 2 - 0.124;
      const index = i * 2 + k;
      const edge = walls.add(
        [laneU, v],
        [laneU, v - side * width],
        0.017,
        false,
        width,
      );
      m.position.set(laneU - side * 0.723, playing + 1.037, v + 0.076 * side);
      m.rotation.set(-Math.PI / 2, 0, 0);
      m.updateMatrix();
      halos.setMatrixAt(index, m.matrix);
      halos.setColorAt(index, available);
      stripes.setColorAt(index, new Color(ink));
      stripes.setColorAt(index + count, new Color(gold));
      return { edge, v, side, width, index };
    }),
  }));
  // Continuous swept rails beneath the optical cabinets. Rounded ends
  // leave room for the right shoulder to approach the round card target.
  for (const v of cabinets) {
    walls.add([laneU - 0.731, v], [laneU + 0.731, v], 0.101, false);
    b.contact(laneU, v, 2.58, 0.631, playing + 0.003);
    for (const sign of [-1, 1]) {
      const u = laneU + sign * 0.723;
      b.pole(u, playing + 0.51, v, 0.194, 1.017, steel, 0, 0, 0, t.zinc);
      b.pole(u, playing + 1.021, v, 0.179, 0.029, ink);
    }
    b.box(
      laneU,
      playing + 0.954,
      v,
      1.445,
      0.131,
      0.173,
      steel,
      0,
      0,
      0,
      t.zinc,
    );
    b.box(laneU, playing + 1.022, v, 1.445, 0.017, 0.152, ink);
    b.box(
      laneU,
      playing + 0.498,
      v,
      1.322,
      0.797,
      0.016,
      0xffffff,
      0,
      0,
      0,
      t.insideGlass,
    );
    b.box(
      laneU,
      playing + 0.545,
      v,
      0.152,
      0.892,
      0.182,
      steel,
      0,
      0,
      0,
      t.zinc,
    );
  }
  function pose(gate) {
    for (const { side, edge, width, v, index } of gate.hinges) {
      const du = width * Math.sin(gate.angle);
      const dv = -side * width * Math.cos(gate.angle);
      const [x, z] = pacFrame.point(laneU + du, v + dv);
      edge.dx = x - edge.x;
      edge.dz = z - edge.z;
      m.position.set(laneU + du / 2, playing + 0.509, v + dv / 2);
      m.rotation.set(0, Math.atan2(-dv, du), 0);
      m.scale.set(width, 0.724, 1);
      m.updateMatrix();
      glass.setMatrixAt(index, m.matrix);
      m.position.y = playing + 0.916;
      m.scale.set(width, 0.133, 0.016);
      m.updateMatrix();
      stripes.setMatrixAt(index, m.matrix);
      m.position.y = playing + 0.84;
      m.scale.set(width, 0.021, 0.017);
      m.updateMatrix();
      stripes.setMatrixAt(index + count, m.matrix);
      halos.setColorAt(index, gate.hold > 0 ? passed : available);
    }
    glass.instanceMatrix.needsUpdate =
      stripes.instanceMatrix.needsUpdate = true;
    halos.instanceColor.needsUpdate = true;
  }
  for (const gate of gates) pose(gate);
  let moving = false;
  function release(gate, direction, seconds) {
    if (!gate.angle) gate.turn = direction;
    gate.hold = seconds;
    moving = true;
    pose(gate);
  }
  const byReader = (reader) => gates.find((g) => g.reader === reader);
  function accept(reader) {
    const gate = byReader(reader);
    if (!gate) return false;
    release(gate, -1, 3.5);
    return true;
  }
  function step(p, dt) {
    const [u, v] = pacFrame.local(p.x, p.z);
    const distance = u - laneU;
    const nearby =
      !p.indoor && Math.abs(p.y - playing) < 1.5 && Math.abs(distance) < 2.54;
    if (!nearby && !moving) return;
    moving = false;
    for (const g of gates) {
      const present = nearby && Math.abs(v - g.middle) < g.span / 2;
      // Egress is hands-free. Do not reverse a moving panel on an
      // entering player's heels or close it across a paused character.
      if (!g.turn && present && !p.board && distance < 0) release(g, 1, 1.7);
      if (!g.turn) continue;
      g.hold = Math.max(
        g.hold - dt,
        present && Math.abs(distance) < 1.21 ? 0.69 : 0,
      );
      const old = g.angle;
      const target = g.hold > 0 ? g.turn * 1.544 : 0;
      const limit = dt * (g.hold > 0 ? 4.66 : 2.97);
      g.angle += Math.min(limit, Math.max(-limit, target - old));
      if (old !== g.angle) pose(g);
      if (!g.angle && !g.hold) g.turn = 0;
      moving ||= !!g.turn;
    }
  }
  function reader(p) {
    const r = gateReader(p);
    if (r && !byReader(r).turn) return r;
  }
  function tap(p, r) {
    return reader(p) === r && beginReach(p, r);
  }
  return { group, step, reader, tap, accept };
}
