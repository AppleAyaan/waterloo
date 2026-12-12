// Construct the real scene and collider tables in Node without a renderer.
// Give the sign painters an empty canvas. Only its dimensions are meaningful
// here. Never use this fixture to check lettering, pixels or visual quality.
import { registerHooks } from "node:module";
import { readFileSync } from "node:fs";
import { Texture, TextureLoader } from "three";
import { campusPlan } from "../src/footprints.js";

export async function offlineWorld() {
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
    const { installLibrary } = await import("../src/library.js");
    const { installStudent } = await import("../src/student-centre.js");
    const { installDoors } = await import("../src/doors.js");
    const file = new URL("../public/campus.json", import.meta.url);
    const world = outdoors(campusPlan(JSON.parse(readFileSync(file))));
    installMath(world);
    installLibrary(world);
    installStudent(world);
    return { world, doors: installDoors(world), textures };
  } finally {
    hook.deregister();
    delete globalThis.document;
    delete globalThis.Path2D;
    TextureLoader.prototype.load = original;
  }
}
