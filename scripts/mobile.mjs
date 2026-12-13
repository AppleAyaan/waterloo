import { startGame, openDoors, scooterSpeed } from "./start-game.mjs";
import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: process.env.CHROME_CHANNEL || "chrome",
  args: ["--enable-webgl", "--ignore-gpu-blocklist"],
});
try {
  const page = await browser.newPage({
    hasTouch: true,
    isMobile: true,
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
  });
  const client = await page.context().newCDPSession(page);
  const touch = (type, ...points) =>
    client.send("Input.dispatchTouchEvent", { type, touchPoints: points });
  const wait = (n) => page.waitForTimeout(n);
  const shot = async (name) => {
    if (process.env.SHOTS)
      await page.screenshot({
        path: process.env.SHOTS + "/" + name + ".png",
        scale: "css",
      });
  };
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(process.env.URL || "http://127.0.0.1:5173/");
  await startGame(page);
  await openDoors(page);
  await shot("portrait");
  const rotate = async (width, height) => {
    await page.setViewportSize({ width, height });
    await wait(400);
  };
  const pad = async (id, dx, dy, index) => {
    const r = await page.locator(id).boundingBox();
    return {
      id: index,
      x: r.x + r.width * (0.5 + dx * 0.35),
      y: r.y + r.height * (0.5 + dy * 0.35),
    };
  };
  await rotate(844, 390);
  await shot("landscape");
  const move = await pad("#stick", 0, -1, 1),
    look = await pad("#look", 0.9, -0.3, 2);
  await touch("touchStart", move);
  await page
    .locator("#use.available")
    .filter({ hasText: "Ride" })
    .waitFor({ timeout: 8500 });
  await touch("touchEnd");
  await page.locator("#use").tap();
  await touch("touchStart", move);
  await scooterSpeed(page, true);
  await shot("mobile-scooter");
  await touch("touchEnd");
  await touch("touchStart", await pad("#run", 0, 0, 1));
  await scooterSpeed(page, false);
  await touch("touchEnd");
  await page.locator("#use").filter({ hasText: "Off" }).tap();
  await page.locator("#speed").waitFor({ state: "hidden", timeout: 5000 });
  assert.equal(await page.locator("#run").innerText(), "Run");
  console.log("Scooter ride, braking and parking passed");
  const pose = () =>
    page.evaluate(() => {
      if (!window.debugGame) return;
      const { p, camera } = debugGame;
      const m = camera.matrixWorld.elements;
      return { x: p.x, z: p.z, yaw: Math.atan2(m[8], m[10]) };
    });
  const before = await pose();
  await touch("touchStart", move, look);
  await wait(430);
  assert.equal(await page.locator(".pad.active").count(), 2);
  await shot("multitouch");
  await touch("touchEnd");
  await wait(180);
  assert.equal(await page.locator(".pad.active").count(), 0);
  if (before) {
    // After the camera follows the scooter, forward depends on its heading.
    const { x, z, yaw } = await pose();
    assert.ok(Math.hypot(x - before.x, z - before.z) > 0.2);
    assert.ok(Math.cos(yaw - before.yaw) < 0.99);
    console.log("Moved and rotated camera", x, z, yaw);
  }
  await page.locator("#run").tap();
  assert.equal(await page.locator("#run").getAttribute("aria-pressed"), "true");
  await page.locator("#mini").tap();
  await shot("landscape-map");
  await page.locator("#list button").filter({ hasText: "Lazeez" }).tap();
  await page.locator("#travel").tap();
  // The storefront is part of the outdoor scene. Walk through the moving
  // leaves and up to the counter in one gesture.
  if ((await page.locator("#run").getAttribute("aria-pressed")) !== "true")
    await page.locator("#run").tap();
  await touch("touchStart", await pad("#stick", 0, -1, 1));
  await page
    .locator("#use.available")
    .filter({ hasText: "Order" })
    .waitFor({ timeout: 12000 });
  await touch("touchEnd");
  await wait(240);
  assert.equal(
    await page.locator("#location").textContent(),
    "Lazeez Shawarma",
  );
  await shot("mobile-action");
  await page.locator("#use").tap();
  await page.locator("dialog button").filter({ hasText: "Chicken wrap" }).tap();
  await page.getByText("2 lines", { exact: true }).tap();
  assert.equal(await page.locator("#cash").innerText(), "$15.50");
  await page.locator("#pause").tap();
  await page.getByText("Back to Davis Centre", { exact: true }).tap();
  await rotate(667, 320);
  await shot("small");
  await touch("touchStart", await pad("#stick", 1, 0, 1));
  await rotate(320, 667);
  await touch("touchCancel");
  await wait(100);
  assert.equal(await page.locator(".pad.active").count(), 0);
  assert.deepEqual(errors, []);
  console.log(
    "Landscape, simultaneous touch, sprint, map, ordering, pause and rotation passed",
  );
} finally {
  await browser.close();
}
