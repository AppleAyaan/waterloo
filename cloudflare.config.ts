import { defineConfig } from "cf/config";
export default defineConfig({
  worker: {
    name: "waterloo",
    compatibilityDate: "2026-12-11",
    domains: ["waterloo.hanzpo.com"],
  },
});
