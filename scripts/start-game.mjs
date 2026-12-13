// Exercise the same form as a first-time player, including on deployed builds.
export async function startGame(page, name = "Alex") {
  await page.locator("#loading").waitFor({ state: "detached", timeout: 55000 });
  await page.locator("#player-name").fill(name);
  await page.getByRole("button", { name: "Play", exact: true }).click();
  await page.locator("#start").waitFor({ state: "detached" });
}

export async function openDoors(page) {
  // Walking through an entrance now requires an intentional press with
  // the door in reach. Leave the automatic sensors to the simulation.
  await page.evaluate(() => {
    const prompt = document.querySelector("#action");
    new MutationObserver(() => {
      if (!prompt.hidden && prompt.dataset.text === "Open door")
        window.dispatchEvent(new KeyboardEvent("keydown", { code: "KeyE" }));
    }).observe(prompt, { attributes: true, attributeFilter: ["data-text"] });
  });
}
