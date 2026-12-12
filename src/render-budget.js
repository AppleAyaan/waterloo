import { asset } from "./asset.js";

// Pick once at startup. Landscape rotation must not switch texture sets or
// allocate a second set of render targets while the old ones are still live.
export const mobileGraphics =
  typeof window !== "undefined" &&
  (window.matchMedia(
    "(any-pointer: coarse), (pointer: coarse), (max-width: 730px)",
  ).matches ||
    (navigator.maxTouchPoints > 1 &&
      /iPhone|iPad|Macintosh/.test(navigator.userAgent)));

export function materialPath(name, mobile = mobileGraphics) {
  return asset((mobile ? "/mobile/" : "/") + name + ".webp");
}

// Use the same logical space for all the hand-painted signs, even on the
// phone. The font metrics and the placement on a door must not change.
export function bitmapSize(w, h, phone, panel = false) {
  if (!phone || (w <= 128 && h <= 128)) return [w, h];
  const edge = panel ? 512 : 768;
  const ratio = Math.min(
    panel ? 0.625 : 1,
    edge / Math.max(w, h),
    Math.sqrt((panel ? 64000 : 256 * 1024) / (w * h)),
  );
  return [
    Math.max(1, Math.round(w * ratio)),
    Math.max(1, Math.round(h * ratio)),
  ];
}

// A sign is only rasterized when it actually survives camera culling. Keep
// nearby signs warm across quick camera turns, then release *both* WebGL's
// texture and WebKit's 2D backing store. Never evict a visible sign.
export function panelCache(maxPixels, idleFrames = 120) {
  const entries = new Map();
  let pixels = 0,
    frame = 0;
  function drop({ target }) {
    const entry = entries.get(target);
    if (!entry) return;
    pixels -= entry.area;
    entries.delete(target);
    target.removeEventListener("dispose", drop);
    target.image.width = target.image.height = 0;
    target.image = null;
  }
  function use(map, create) {
    let entry = entries.get(map);
    if (!entry) {
      const image = create();
      map.image = image;
      map.needsUpdate = true;
      entry = { area: image.width * image.height };
      pixels += entry.area;
      map.addEventListener("dispose", drop);
    } else if (entry.frame === frame) return;
    else entries.delete(map);
    entry.frame = frame;
    entries.set(map, entry);
  }
  function finish() {
    for (const [map, entry] of entries) {
      if (
        entry.frame === frame ||
        (pixels <= maxPixels && frame - entry.frame <= idleFrames)
      )
        break;
      map.dispose();
    }
    frame++;
  }
  return {
    use,
    finish,
    get pixels() {
      return pixels;
    },
  };
}
