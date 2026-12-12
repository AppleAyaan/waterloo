import { defineConfig } from "vite";
import { cloudflare } from "@cloudflare/vite-plugin";
import { revisions } from "./scripts/game-assets.mjs";
export default defineConfig(({ command }) => ({
  plugins: [cloudflare()],
  define: {
    __GAME_REVISIONS__: JSON.stringify(
      command === "build" ? revisions("public") : {},
    ),
  },
  build: { chunkSizeWarningLimit: 850 },
}));
