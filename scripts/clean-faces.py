# /// script
# requires-python = ">=3.11"
# dependencies = ["numpy>=2.0", "shapely>=2.1"]
# ///

"""Cut coplanar surfaces on the final vertex grid of an architectural GLB.

Input is a single joined Blender mesh, Y up, no instancing or skin. Keep the
original split normals, UV seams, materials, glass and primitive boundaries.
The output still goes through gltfpack -vp 16. No runtime dependencies.
"""

import json
import struct
import sys
from pathlib import Path

import numpy as np
import shapely as sh


def read(path):
    blob = path.read_bytes()
    magic, ver, n, jsize, jtag = struct.unpack_from("<4s4I", blob)
    assert magic == b"glTF" and ver == 2 and n == len(blob) and jtag == 0x4E4F534A
    scene = json.loads(blob[20 : 20 + jsize])
    assert (
        len(scene["meshes"]) == 1
        and len(scene["nodes"]) == 1
        and len(scene["buffers"]) == 1
    )
    assert "skins" not in scene and "animations" not in scene
    start = 28 + jsize
    sizes = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}

    def data(idx):
        a = scene["accessors"][idx]
        view = scene["bufferViews"][a["bufferView"]]
        assert "byteStride" not in view and "sparse" not in a
        typ = {5123: "<u2", 5125: "<u4", 5126: "<f4"}[a["componentType"]]
        count = a["count"]
        size = sizes[a["type"]]
        offset = start + view.get("byteOffset", 0) + a.get("byteOffset", 0)
        return np.frombuffer(blob, typ, count * size, offset).reshape((count, size))

    batches = []
    for prim in scene["meshes"][0]["primitives"]:
        assert (
            prim.get("mode", 4) == 4
            and "targets" not in prim
            and "extensions" not in prim
        )
        ix = data(prim["indices"]).astype("i4").reshape(-1, 3)
        attr = {a: data(i) for a, i in prim["attributes"].items()}
        assert attr.keys() <= {"POSITION", "NORMAL", "TEXCOORD_0"}
        assert all(a.dtype == "<f4" and np.isfinite(a).all() for a in attr.values())
        mat = scene["materials"][prim["material"]]
        batches.append((prim, attr, ix, mat.get("alphaMode", "OPAQUE") == "OPAQUE"))
    return scene, batches


def write(path, scene, batches):
    buf = bytearray()
    scene["accessors"] = []
    scene["bufferViews"] = []
    assert "images" not in scene

    def push(array, indices):
        num = len(scene["accessors"])
        buf.extend(bytes((-len(buf)) % 4))
        typ = 5126 if not indices else 5125
        dim = 1 if indices else array.shape[-1]
        record = {
            "bufferView": num,
            "componentType": typ,
            "type": ["", "SCALAR", "VEC2", "VEC3", "VEC4"][dim],
            "count": array.size // dim,
        }
        if not indices:
            record.update(
                min=array.min(axis=0).tolist(), max=array.max(axis=0).tolist()
            )
        scene["accessors"].append(record)
        scene["bufferViews"].append(
            {
                "buffer": 0,
                "byteOffset": len(buf),
                "byteLength": array.size * 4,
                "target": 34963 if indices else 34962,
            }
        )
        buf.extend(array.astype("<u4" if indices else "<f4").tobytes())
        return num

    scene["meshes"][0]["primitives"] = []
    for prim, attrs, indices, _ in batches:
        if not indices.size:
            continue
        prim["attributes"] = {a: push(arr, False) for a, arr in attrs.items()}
        prim["indices"] = push(indices, True)
        scene["meshes"][0]["primitives"].append(prim)
    scene["buffers"] = [{"byteLength": len(buf)}]
    desc = json.dumps(scene, separators=(",", ":")).encode()
    desc += b" " * ((-len(desc)) % 4)
    path.write_bytes(
        struct.pack(
            "<4sIII4s", b"glTF", 2, 28 + len(desc) + len(buf), len(desc), b"JSON"
        )
        + desc
        + struct.pack("<I4s", len(buf), b"BIN\0")
        + buf
    )


def remesh(batches, retry=False):
    # 16 position bits, unified mesh. Use integer normals reduced to
    # relatively prime coordinates, even for non-cardinal faces.
    verts = np.vstack([a["POSITION"] for p, a, i, o in batches])
    low = verts.min(axis=0)
    span = np.max(verts.max(axis=0) - low)
    size = span / np.float32(65535)
    assert size > 0

    def quant(v):
        return np.floor(
            (v - low) * (np.float32(1) / span) * np.float32(65535) + np.float32(0.5)
        ).astype("i8")

    grid = [quant(a["POSITION"]) for p, a, i, o in batches]
    faces = np.concatenate([g[i] for g, (p, a, i, o) in zip(grid, batches)])
    opaque = np.concatenate([np.full(len(i), o) for p, a, i, o in batches])
    normals = np.cross(faces[:, 1] - faces[:, 0], faces[:, 2] - faces[:, 0])
    divisor = np.gcd.reduce(abs(normals), axis=1)
    valid = divisor != 0
    plane = normals // np.maximum(divisor[:, None], 1)
    offset = np.einsum("ij,ij->i", plane, faces[:, 0])
    groups = {}
    for i in np.nonzero(valid & opaque)[0]:
        groups.setdefault((*plane[i], offset[i]), []).append(i)
    removed = int((~valid).sum())
    new = {}
    clipped = 0
    # Fill the smaller mouldings first. Cut larger surfaces against the
    # union of every earlier face which actually intersects their area.
    for (*normal, d), ii in groups.items():
        if len(ii) < 2:
            continue
        axis = int(np.argmax(np.abs(normal)))
        xs = [(axis + 1) % 3, (axis + 2) % 3]
        order = np.array(ii)[np.argsort(abs(normals[ii, axis]), kind="stable")]
        triangles = faces[order]
        plane2 = triangles[:, :, xs]
        polys = sh.polygons(plane2)
        l, r = sh.STRtree(polys).query(polys)
        keep = l > r
        l, r = l[keep], r[keep]
        if not len(l):
            continue
        inter = sh.area(sh.intersection(polys[l], polys[r]))
        cuts = {}
        for j, k in zip(l[inter > 0.25], r[inter > 0.25]):
            cuts.setdefault(j, []).append(k)
        if retry:
            if not cuts:
                continue
            # Node both edges of every intersection together. Trimming just
            # one of them can turn grid rounding into long needle-thin slivers.
            used = sorted(set(cuts) | {k for row in cuts.values() for k in row})
            patch = polys[used]
            borders = sh.union_all(sh.boundary(patch), grid_size=1.0)
            cells = sh.get_parts(sh.polygonize(sh.get_parts(borders)))
            owners = {}
            if len(cells):
                where, who = sh.STRtree(patch).query(
                    sh.point_on_surface(cells), predicate="covered_by"
                )
                for k, j in zip(where, who):
                    owners[k] = min(owners.get(k, j), j)
            pieces = {j: [] for j in used}
            for k, idx in owners.items():
                pieces[used[idx]].append(cells[k])
        else:
            pieces = {
                j: [sh.difference(polys[j], sh.union_all(polys[ks]), grid_size=1.0)]
                for j, ks in cuts.items()
            }
        for j, parts in pieces.items():
            index = order[j]
            shown = sh.union_all(parts, grid_size=1.0)
            valid[index] = False
            if shown.area < 0.5:
                removed += 1
                continue
            parts = sh.get_parts(sh.constrained_delaunay_triangles(shown))
            uv = sh.get_coordinates(parts).reshape((-1, 4, 2))[:, :3, :]
            if len(uv) == 0:
                continue
            a, b, c = plane2[j]
            w = (uv - a) @ np.linalg.inv(np.array([b - a, c - a]))
            weights = np.concatenate([1 - w.sum(axis=2, keepdims=True), w], axis=2)
            points = np.rint(weights @ triangles[j]).astype("i8")
            signed = np.cross(points[:, 1] - points[:, 0], points[:, 2] - points[:, 0])[
                :, axis
            ]
            rev = (signed * normal[axis]) < 0
            weights[rev] = weights[rev, ::-1]
            weights = weights[signed != 0]
            if len(weights):
                new[index] = weights.reshape((-1, 3))
                clipped += 1
    output = []
    first = 0
    for g, (prim, attrs, idx, opa) in zip(grid, batches):
        last = first + len(idx)
        replacements = [
            (idx[k - first], value) for k, value in new.items() if first <= k < last
        ]
        indices = idx[valid[first:last]]
        attrib = {}
        for key, data in attrs.items():
            base = data if key != "POSITION" else g.astype("f4") * size + low
            if replacements:
                more = np.concatenate([w @ base[t] for t, w in replacements])
                if key == "NORMAL":
                    more /= np.linalg.norm(more, axis=1)[:, None]
                base = np.concatenate([base, more.astype("f4")])
            attrib[key] = base
        if replacements:
            indices = np.concatenate(
                [indices, np.arange(len(g), len(attrib["POSITION"])).reshape((-1, 3))]
            )
        output.append((prim, attrib, indices, opa))
        first = last
    print(
        "Faces",
        len(faces),
        "grid",
        size,
        "collapsed",
        int((~valid & (divisor == 0)).sum()),
        "fully hidden",
        removed - int((divisor == 0).sum()),
        "clipped",
        clipped,
        "output",
        sum(len(m[2]) for m in output),
    )
    if not valid.all() and not any(len(item[2]) for item in output):
        raise ValueError("No visible faces after cleanup")
    return output, not valid.all()


def main(source, target):
    if source.resolve() == target.resolve():
        raise ValueError("A separate GLB is required to preserve the artist export")
    scene, batches = read(source)
    result, changed = remesh(batches)
    for i in range(6):
        if not changed:
            break
        updated, changed = remesh(result, True)
        if changed:
            result = updated
    if changed:
        raise RuntimeError("Check non-manifold panels in the source mesh")
    write(target, scene, result)


if __name__ == "__main__":
    if len(sys.argv) != 3:
        raise SystemExit("Usage: uv run scripts/clean-faces.py source.glb clean.glb")
    main(*map(Path, sys.argv[1:]))
