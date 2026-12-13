import * as T from "three";
import { dyes } from "./appearance.js";

// Borrow the player's rig and WebGL context. No second renderer, duplicate
// character downloads or campus simulation while the player is choosing.
export function studio({ renderer, avatar, pose, cast }, stage, portraits) {
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(34, 1, 0.1, 12);
  const root = pose.root,
    home = root.parent,
    canvas = renderer.domElement;
  // The campus follow camera can hide the body when backed up to a wall.
  // The preview has its own camera and always needs the entire rig.
  pose.avatar.visible = true;
  const sky = new T.HemisphereLight(0xfffaff, 0xe3d7ce, 1.65);
  const key = new T.DirectionalLight(0xfff1db, 2.6);
  const rim = new T.DirectionalLight(0xe4f5ff, 3.6);
  key.position.set(-3, 4, 4);
  rim.position.set(2, 3, -3);
  scene.add(sky, key, rim, root);
  const paper = document.createElement("canvas");
  paper.width = paper.height = 512;
  const ctx = paper.getContext("2d");
  const glow = ctx.createRadialGradient(245, 198, 12, 245, 198, 370);
  glow.addColorStop(0, "#f7f4e9");
  glow.addColorStop(1, "#b4bcb9");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 512, 512);
  const background = new T.CanvasTexture(paper);
  background.colorSpace = T.SRGBColorSpace;
  scene.background = background;
  let angle = -0.18,
    close = false;
  function frame(distance, height, aspect) {
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
    camera.position.set(0, height + 0.13, distance);
    camera.lookAt(0, height, 0);
    renderer.render(scene, camera);
  }
  function draw(dt, look) {
    pose(dt);
    root.position.set(0, 0, 0);
    root.rotation.y = 0;
    // Capture each headshot once from the already preloaded crowd meshes.
    for (const [i, portrait] of portraits.entries()) {
      if (portrait.hidden && cast.available(i * dyes)) {
        avatar.detail(100, i * dyes);
        const size = portrait.width,
          logical = size / renderer.getPixelRatio();
        renderer.setViewport(0, 0, logical, logical);
        frame(0.87, 1.56, 1);
        portrait
          .getContext("2d")
          .drawImage(
            canvas,
            0,
            canvas.height - size,
            size,
            size,
            0,
            0,
            size,
            size,
          );
        portrait.hidden = false;
      }
    }
    avatar.detail(0, look);
    root.rotation.y = angle;
    const rect = stage.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    renderer.setViewport(
      rect.left,
      innerHeight - rect.bottom,
      rect.width,
      rect.height,
    );
    const aspect = rect.width / rect.height;
    frame(
      close ? Math.max(1.95, 1.35 / aspect) : Math.max(3.86, 1.65 / aspect),
      close ? 1.32 : 0.85,
      aspect,
    );
    renderer.setViewport(0, 0, innerWidth, innerHeight);
  }
  return {
    draw,
    turn(radians) {
      angle += radians;
    },
    zoom(value) {
      close = value;
    },
    dispose() {
      home.add(root);
      pose(0);
      background.dispose();
    },
  };
}
