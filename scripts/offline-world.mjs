// Construct the real scene and collider tables in Node without a renderer.
// Give the sign painters an empty canvas. Only its dimensions are meaningful
// here. Never use this fixture to check lettering, pixels or visual quality.
import { registerHooks } from "node:module";
import { readFileSync } from "node:fs";
import { Texture, TextureLoader } from "three";
import { campusPlan } from "../src/footprints.js";

export async function offlineWorld({ withBuildings = false } = {}) {
  const source = new URL("../src/", import.meta.url).href;
  const hook = registerHooks({
    resolve(specifier, context, resolve) {
      if (
        context.parentURL?.startsWith(source) &&
        /^\.\/[\w-]+$/.test(specifier)
      )
        return resolve(specifier + ".js", context);
      return resolve(specifier, context);
    },
  });
  const context = new Proxy(
    { measureText: (s) => ({ width: s.length * 10 }) },
    { get: (target, prop) => target[prop] ?? (() => context) },
  );
  const original = TextureLoader.prototype.load;
  globalThis.document = {
    createElement: () => ({ getContext: () => context }),
  };
  globalThis.Path2D = function () {
    return context;
  };
  TextureLoader.prototype.load = function (url) {
    const map = new Texture();
    map.name = url;
    return map;
  };
  try {
    const { prepare, textures } = await import("../src/build.js");
    prepare();
    const { outdoors } = await import("../src/grounds.js");
    const { installMath } = await import("../src/math.js");
    const { installDavisLift } = await import("../src/davis-lift.js");
    const { installLibrary } = await import("../src/library.js");
    const { installStudent } = await import("../src/student-centre.js");
    const { installDoors } = await import("../src/doors.js");
    const file = new URL("../public/campus.json", import.meta.url);
    const world = outdoors(campusPlan(JSON.parse(readFileSync(file))));
    const mathHall = installMath(world);
    const library = installLibrary(world);
    const davisLift = installDavisLift(world);
    installStudent(world);
    const doors = installDoors(world);
    if (withBuildings) {
      const { GLTFLoader } = await import("three/addons/loaders/GLTFLoader.js");
      const { MeshoptDecoder } =
        await import("three/addons/libs/meshopt_decoder.module.js");
      const { loadModels, models } = await import("../src/models.js");
      const parser = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
      const loader = {
        loadAsync(path) {
          const buf = readFileSync(
            new URL("../public" + path, import.meta.url),
          );
          return parser
            .parseAsync(
              buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.length),
              "",
            )
            .then((model) => {
              // Retain the Blender slot names for offline sightline checks.
              model.scene.traverse((o) => {
                if (o.isMesh) o.userData.surface = o.material.name;
              });
              return model;
            });
        },
      };
      const subset = Array.isArray(withBuildings)
        ? Object.fromEntries(withBuildings.map((id) => [id, models[id]]))
        : models;
      if (subset.MC)
        mathHall.furnish(await loader.loadAsync("/art/comfy-chair.glb"));
      world.group.add(
        ...(await loadModels(loader, subset, { hasDistant: true })),
      );
    }
    return { world, doors, textures, davisLift, library };
  } finally {
    hook.deregister();
    delete globalThis.document;
    delete globalThis.Path2D;
    TextureLoader.prototype.load = original;
  }
}
