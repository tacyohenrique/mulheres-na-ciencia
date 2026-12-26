import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import path from "node:path";
import { defineConfig } from "vite";

const rootPath = path.resolve(process.cwd());

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(rootPath, "client", "src"),
    },
  },
  root: path.resolve(rootPath, "client"),
  publicDir: path.resolve(rootPath, "client", "public"),
  server: {
    host: true,
    fs: { strict: true, deny: ["**/.*"] },
  },
});
