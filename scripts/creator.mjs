// The profile form also runs for a returning player and for a private invite.
// Watch the real session requests so this check works against built assets.
import assert from "node:assert/strict";
import { chromium } from "playwright";
import {
  actors,
  appearance,
  fabrics,
  hairColours,
  outerwear,
} from "../src/appearance.js";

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
  const sessions = [],
    errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("websocket", (s) => {
    const target = new URL(s.url());
    if (target.pathname === "/session") sessions.push(target.searchParams);
  });
  const url = new URL(process.env.URL || "http://127.0.0.1:5173/");
  const room = crypto.randomUUID().replaceAll("-", "");
  url.hash = "room=" + room;
  await page.goto(url.href);
  const button = (name) => page.getByRole("button", { name, exact: true });
  const name = page.getByLabel("Display name");
  const outfit = page.locator("#outfit");
  const play = button("Play");
  await name.waitFor({ timeout: 55000 });
  assert.ok(await play.isDisabled());
  await name.fill("<bad>");
  assert.ok(await play.isDisabled());
  await name.fill("  Zoë  Park ");
  await page
    .locator(".portraits canvas:visible")
    .nth(actors.length - 1)
    .waitFor();
  // A hidden avatar paints just the pale studio backdrop into every tile.
  const portraits = await page
    .locator(".portraits canvas")
    .evaluateAll((tiles) =>
      tiles.map((tile) => {
        const pixels = tile
          .getContext("2d")
          .getImageData(0, 0, tile.width, tile.height).data;
        let dark = 0;
        for (let i = 0; i < pixels.length; i += 4) {
          if (pixels[i + 3] && pixels[i] + pixels[i + 1] + pixels[i + 2] < 360)
            dark++;
        }
        return dark > tile.width * tile.height * 0.01;
      }),
    );
  assert.deepEqual(
    portraits,
    actors.map(() => true),
    "Empty character portrait",
  );
  const current = () =>
    page.locator(".portraits [aria-pressed=true]").getAttribute("aria-label");
  const before = await current();
  await button("Randomize character").tap();
  assert.notEqual(await current(), before);
  await button("Close-up").tap();
  await button("Rotate left").tap();
  await button("Rotate right").tap();
  await button("Close-up").tap();
  for (const [width, height] of [
    [320, 568],
    [667, 320],
    [844, 390],
    [1240, 760],
  ]) {
    await page.setViewportSize({ width, height });
    const r = await play.boundingBox();
    assert.ok(r.y + r.height <= height + 1, "Play is clipped at " + width);
  }
  for (const i of actors.keys()) {
    await button("Character " + (i + 1)).tap();
    for (const { name: style } of outerwear) {
      await outfit.selectOption({ label: style });
      assert.equal(await outfit.inputValue(), style);
      assert.equal(await current(), "Character " + (i + 1));
    }
  }
  await button("Next outfit").tap();
  assert.equal(await outfit.inputValue(), outerwear[0].name);
  await button("Previous outfit").tap();
  assert.equal(await outfit.inputValue(), outerwear.at(-1).name);
  for (const [label] of fabrics) {
    await button(label).tap();
    assert.equal(await button(label).getAttribute("aria-pressed"), "true");
  }
  await button("Character 3").tap();
  await outfit.selectOption({ label: "Field jacket" });
  await button("Denim").tap();
  await button("Hair colour").tap();
  assert.equal(await button("Close-up").getAttribute("aria-pressed"), "true");
  for (const [label] of hairColours) {
    await button(label).tap();
    assert.equal(await button(label).getAttribute("aria-pressed"), "true");
  }
  await button("Copper").tap();
  await button("Outfit colour").tap();
  assert.equal(await button("Close-up").getAttribute("aria-pressed"), "false");
  assert.equal(await button("Denim").getAttribute("aria-pressed"), "true");
  assert.deepEqual(sessions, []);
  await play.tap();
  await page
    .locator("#party")
    .filter({ hasText: "1 / 8" })
    .waitFor({ timeout: 12000 });
  assert.equal(sessions.length, 1);
  assert.equal(sessions[0].get("name"), "Zoë Park");
  assert.equal(sessions[0].get("room"), room);
  const look = appearance(2, 0, 4, 2);
  assert.equal(
    await page.evaluate(() => Number(localStorage.getItem("playerLook"))),
    look,
  );
  if (await page.evaluate(() => !!window.debugGame)) {
    assert.equal(await page.evaluate(() => debugGame.p.appearance), look);
    await page.waitForFunction(
      () =>
        debugGame.pose.root.parent === debugGame.scene &&
        debugGame.pose.avatar.visible,
    );
  }
  // The saved head can still use its distant mesh and another full
  // character's animation clips when its full download is unavailable.
  let blocked = 0;
  await page.route("**/player-3.glb*", (route) => {
    blocked++;
    return route.abort("failed");
  });
  await page.reload();
  await name.waitFor({ timeout: 55000 });
  assert.ok(blocked > 0, "Missing model fallback was not exercised");
  await page.locator("#start button[type=submit]:enabled").waitFor();
  assert.equal(await name.inputValue(), "Zoë Park");
  assert.equal(await current(), "Character 3");
  assert.equal(await outfit.inputValue(), "Field jacket");
  assert.equal(await button("Denim").getAttribute("aria-pressed"), "true");
  await button("Hair colour").tap();
  assert.equal(await button("Copper").getAttribute("aria-pressed"), "true");
  assert.equal(sessions.length, 1);
  assert.deepEqual(errors, []);
  console.log(
    "Character, outfit, colours, rotation, name validation, private join and restored profile with interrupted model download passed",
  );
} finally {
  await browser.close();
}
