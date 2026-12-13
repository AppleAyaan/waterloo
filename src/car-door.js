import * as T from "three";

// Driver's door outline in the glTF scene frame, seen from +X: front
// seam, sill, belt, the window frame along the A-pillar and the B-pillar.
// [z, y] corners, front to rear. The belt meets the A-pillar in a notch.
export const doorOutlines = {
  sedan: [
    [0.91, 0.33],
    [0.91, 1.0],
    [0.76, 1.0],
    [0.02, 1.34],
    [-0.36, 1.34],
    [-0.36, 0.33],
  ],
  suv: [
    [0.74, 0.45],
    [0.74, 1.07],
    [0.42, 1.07],
    [-0.03, 1.52],
    [-0.48, 1.52],
    [-0.48, 0.45],
  ],
};
function convex(outline, inboard) {
  const [front, top, notch] = outline;
  const base = [notch[0], front[1]];
  return [
    [front, top, notch, base],
    [base, ...outline.slice(2)],
  ].map((piece) => planes(piece, inboard));
}
function planes(outline, inboard) {
  let cz = 0,
    cy = 0;
  for (const [z, y] of outline) {
    cz += z / outline.length;
    cy += y / outline.length;
  }
  const out = [[1, 0, 0, -inboard]];
  outline.forEach(([z0, y0], i) => {
    const [z1, y1] = outline[(i + 1) % outline.length];
    let ny = z1 - z0,
      nz = -(y1 - y0);
    if (ny * (cy - y0) + nz * (cz - z0) < 0) {
      ny = -ny;
      nz = -nz;
    }
    out.push([0, ny, nz, -(ny * y0 + nz * z0)]);
  });
  return out;
}
const side = (plane, v) =>
  plane[0] * v[0] + plane[1] * v[1] + plane[2] * v[2] + plane[3];
function clip(poly, plane, keep) {
  const out = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i],
      b = poly[(i + 1) % poly.length];
    const da = keep * side(plane, a),
      db = keep * side(plane, b);
    if (da >= 0) out.push(a);
    if (da >= 0 !== db >= 0) {
      const t = da / (da - db);
      out.push(a.map((v, j) => v + (b[j] - v) * t));
    }
  }
  return out;
}

// Split one primitive, in the frame of `matrix`, into the body that stays
// and the door panel. Attributes are interpolated across every cut.
function split(geometry, matrix, cuts) {
  const source = geometry.index ? geometry.toNonIndexed() : geometry;
  const names = Object.keys(source.attributes);
  const sizes = names.map((n) => source.attributes[n].itemSize);
  const normalMatrix = new T.Matrix3().getNormalMatrix(matrix);
  const v = new T.Vector3();
  const count = source.attributes.position.count;
  const verts = [];
  for (let i = 0; i < count; i++) {
    const row = [];
    names.forEach((name, k) => {
      const a = source.attributes[name];
      if (name === "position") {
        v.fromBufferAttribute(a, i).applyMatrix4(matrix);
        row.push(v.x, v.y, v.z);
      } else if (name === "normal") {
        v.fromBufferAttribute(a, i).applyMatrix3(normalMatrix).normalize();
        row.push(v.x, v.y, v.z);
      } else for (let c = 0; c < sizes[k]; c++) row.push(a.getComponent(i, c));
    });
    verts.push(row);
  }
  const offset = names.indexOf("position") === 0 ? 0 : null;
  if (offset === null) return null;
  const body = [],
    door = [];
  const ab = new T.Vector3(),
    ac = new T.Vector3();
  const emit = (list, poly) => {
    for (let i = 1; i + 1 < poly.length; i++) {
      const [a, b, c] = [poly[0], poly[i], poly[i + 1]];
      ab.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
      ac.set(c[0] - a[0], c[1] - a[1], c[2] - a[2]);
      if (ab.cross(ac).lengthSq() > 1e-14) list.push(a, b, c);
    }
  };
  for (let i = 0; i < count; i += 3) {
    let pieces = [[verts[i], verts[i + 1], verts[i + 2]]];
    for (const region of cuts) {
      const left = [];
      for (let rest of pieces) {
        for (const plane of region) {
          const outside = clip(rest, plane, -1);
          if (outside.length >= 3) left.push(outside);
          rest = clip(rest, plane, 1);
          if (rest.length < 3) break;
        }
        if (rest.length >= 3) emit(door, rest);
      }
      pieces = left;
    }
    for (const piece of pieces) emit(body, piece);
  }
  if (!door.length) return null;
  const build = (list, back) => {
    const g = new T.BufferGeometry();
    names.forEach((name, k) => {
      const at = names.slice(0, k).reduce((s, _, j) => s + sizes[j], 0);
      const data = new Float32Array(list.length * sizes[k]);
      list.forEach((row, r) => {
        for (let c = 0; c < sizes[k]; c++) data[r * sizes[k] + c] = row[at + c];
      });
      g.setAttribute(name, new T.BufferAttribute(data, sizes[k]));
    });
    if (back) {
      g.applyMatrix4(back);
      g.attributes.normal && g.normalizeNormals();
    }
    g.computeBoundingSphere();
    return g;
  };
  return { body: build(body, matrix.clone().invert()), door: build(door) };
}

const cache = new WeakMap();
// Cut the driver's door out of a vehicle hull once per model and hang it
// from its front seam. The returned door swings outward with `open`.
export function cutDoor(hull, layout, cabin) {
  const outline = doorOutlines[layout];
  if (!outline) return null;
  hull.updateMatrixWorld(true);
  cabin?.updateMatrixWorld(true);
  const toHull = new T.Matrix4().copy(hull.matrixWorld).invert();
  const fromCabin = new T.Matrix4().copy(hull.matrix).invert();
  const meshes = [];
  const outer = convex(outline, 0.55),
    inner = convex(outline, 0.62);
  hull.traverse((o) => {
    if (o.isMesh && !/^wheel_/.test(o.parent?.name ?? ""))
      meshes.push([o, outer]);
  });
  cabin?.traverse((o) => {
    if (o.isMesh && o.name === "shell_cabin") meshes.push([o, inner]);
  });
  const pivot = new T.Group();
  pivot.name = "driver_door";
  const panels = [];
  let hingeX = 0;
  for (const [mesh, cuts] of meshes) {
    const matrix = new T.Matrix4().multiplyMatrices(
      cuts === inner ? fromCabin : toHull,
      mesh.matrixWorld,
    );
    if (!cache.has(mesh.geometry))
      cache.set(mesh.geometry, split(mesh.geometry, matrix, cuts));
    const parts = cache.get(mesh.geometry);
    if (!parts) continue;
    mesh.geometry = parts.body;
    const material = mesh.material.clone();
    material.side = T.DoubleSide;
    const panel = new T.Mesh(parts.door, material);
    panel.castShadow = mesh.castShadow;
    panel.receiveShadow = mesh.receiveShadow;
    panels.push(panel);
    if (cuts === inner) continue;
    const p = parts.door.attributes.position;
    for (let i = 0; i < p.count; i++)
      if (p.getZ(i) > outline[0][0] - 0.12)
        hingeX = Math.max(hingeX, p.getX(i));
  }
  if (!panels.length) return null;
  const hinge = new T.Vector3(hingeX, 0, outline[0][0]);
  pivot.position.copy(hinge);
  for (const panel of panels) {
    panel.position.copy(hinge).negate();
    pivot.add(panel);
  }
  hull.add(pivot);
  const rear = outline[outline.length - 1][0],
    belt = outline[1][1];
  return {
    pivot,
    hinge,
    rear,
    belt,
    length: hinge.z - rear,
    angle: 0,
    set(angle) {
      this.angle = angle;
      pivot.rotation.y = -angle;
    },
    // A point on the door, `s` metres back from the hinge and `out` metres
    // outside its skin, in the hull frame at the current angle.
    point(s, y, out = 0, target = new T.Vector3()) {
      const a = this.angle;
      return target.set(
        hinge.x + s * Math.sin(a) + out * Math.cos(a),
        y,
        hinge.z - s * Math.cos(a) + out * Math.sin(a),
      );
    },
    dispose() {
      for (const panel of panels) panel.material.dispose();
    },
  };
}
