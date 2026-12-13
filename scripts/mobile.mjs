import { startGame, openDoors } from "./start-game.mjs";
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
  await wait(700);
  await touch("touchStart", move);
  await wait(850);
  assert.notEqual(await page.locator("#speed").innerText(), "0 km/h");
  await shot("mobile-scooter");
  await touch("touchEnd");
  await touch("touchStart", await pad("#run", 0, 0, 1));
  await wait(660);
  await touch("touchEnd");
  assert.equal(await page.locator("#speed").innerText(), "0 km/h");
  await page.locator("#use").filter({ hasText: "Park" }).tap();
  await wait(650);
  assert.equal(await page.locator("#run").innerText(), "Run");
  console.log("Scooter ride, braking and parking passed");
  const before = await page.evaluate(() => window.debugGame?.p.x);
  await touch("touchStart", move, look);
  await wait(430);
  assert.equal(await page.locator(".pad.active").count(), 2);
  await shot("multitouch");
  await touch("touchEnd");
  await wait(180);
  assert.equal(await page.locator(".pad.active").count(), 0);
  if (before !== undefined) {
    const { x, yaw } = await page.evaluate(() => ({
      x: debugGame.p.x,
      yaw: debugGame.camera.rotation.y,
    }));
    assert.ok(x < before - 0.2);
    console.log("Moved and rotated camera", x, yaw);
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
