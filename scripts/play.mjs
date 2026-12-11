import { chromium } from "playwright";
import assert from "node:assert/strict";
import { places } from "../src/places.js";
const browser = await chromium.launch({
  channel: process.env.CHROME_CHANNEL || "chrome",
  args: ["--enable-webgl", "--ignore-gpu-blocklist"],
});
const errors = [];
const url = process.env.URL || "http://127.0.0.1:5173/";
async function session(mobile = false) {
  const page = await browser.newPage({
    viewport: mobile
      ? { width: 390, height: 844 }
      : { width: 1240, height: 780 },
    hasTouch: mobile,
    isMobile: mobile,
  });
  page.on("crash", () => console.error("Chrome renderer crashed"));
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.status() + " " + r.url());
  });
  await page.goto(url);
  await page.locator("#loading").waitFor({ state: "detached", timeout: 30000 });
  return page;
}
try {
  const page = await session();
  const key = (k) => page.keyboard.press(k);
  const walkTo = async (label) => {
    await page.keyboard.down("w");
    try {
      await page
        .locator("#action")
        .filter({ hasText: label })
        .waitFor({ timeout: 11000 });
    } finally {
      await page.keyboard.up("w");
    }
    await page.waitForTimeout(300);
    await key("e");
  };
  await walkTo("Ride Lime");
  await page.waitForTimeout(650);
  await page.keyboard.down("w");
  await page
    .locator("#action")
    .filter({ hasText: "Brake" })
    .waitFor({ timeout: 5000 });
  await page.keyboard.up("w");
  await page.keyboard.down("Space");
  await page.waitForTimeout(720);
  await page.keyboard.up("Space");
  await key("e");
  await page.waitForTimeout(720);
  assert.match(await page.locator("#keys").innerText(), /Move/);
  console.log("Ride, brake and park passed");
  for (const place of places.filter(
    (p) =>
      p.interior &&
      (!process.env.ONLY || process.env.ONLY.split(",").includes(p.id)),
  )) {
    await key("m");
    await page.locator("#list button").filter({ hasText: place.name }).click();
    await page.locator("#travel").click();
    await walkTo("Enter");
    console.log(
      place.id,
      await page.locator("#location").textContent(),
      await page.locator("#action").textContent(),
    );
    await page.waitForFunction(
      (label) => document.querySelector("#location").textContent === label,
      place.interior,
      { timeout: 4000 },
    );
    console.log("Entered", place.interior);
    if (place.id === "LZ") {
      await walkTo("Order");
      await page
        .locator("dialog button")
        .filter({ hasText: "On the Rocks" })
        .click();
      await page.getByText("4 lines", { exact: true }).click();
      assert.equal(await page.locator("#cash").innerText(), "$12.50");
      console.log("Order and wallet passed");
    } else {
      await page.keyboard.down("s");
      await page
        .locator("#action")
        .filter({ hasText: "Go outside" })
        .waitFor({ timeout: 5000 });
      await page.keyboard.up("s");
      await key("e");
      await page.waitForFunction(
        (label) => document.querySelector("#location").textContent === label,
        place.name,
        { timeout: 4000 },
      );
    }
  }
  await page.close();
  const touch = await session(true);
  await touch.locator("#mini").tap();
  await touch
    .locator("#list button")
    .filter({ hasText: "University of Waterloo Station" })
    .tap();
  await touch.locator("#travel").tap();
  await touch.waitForFunction(() =>
    document.querySelector("#location").textContent.includes("Station"),
  );
  await touch.locator("#pause").tap();
  assert.ok(await touch.locator("dialog").isVisible());
  console.log("Touch controls passed");
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
