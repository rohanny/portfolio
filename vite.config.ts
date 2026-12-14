import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig, loadEnv } from "vite";
import { serveSpotify } from "./api/spotify.ts";

const projectRoot = fileURLToPath(new URL(".", import.meta.url));

export default defineConfig({
  plugins: [react(), tailwindcss(), {
    name: "spotify-local",
    configureServer(server) {
      const env = loadEnv(server.config.mode, projectRoot, "SPOTIFY_");
      server.middlewares.use("/api/spotify", (req, res) => serveSpotify(req, res, env));
    },
  }],
  resolve: {
    alias: {
      "@": path.resolve(projectRoot, "src"),
    },
  },
});
