import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // Read by scripts/prerender-routes.mjs to find each room's script and styles.
  build: { manifest: true },
  server: {
    allowedHosts: ["balance-facility-narrative-tutorial.trycloudflare.com"],
  },
  preview: {
    allowedHosts: [".trycloudflare.com"],
  },
});
