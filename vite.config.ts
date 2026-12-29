import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import path from "node:path";
import { defineConfig, type Plugin } from "vite";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { metadata, pagePaths } from "./client/src/data/metadata";

function tags(route: string) {
  const { title, url, image, description } = metadata(route);
  const escape = (value: string) =>
    value
      .replaceAll("&", "&amp;")
      .replaceAll('"', "&quot;")
      .replaceAll("<", "&lt;");
  const fields = { title, description, url, image };
  return [
    `<title>${escape(title)}</title>`,
    `<meta name="description" content="${escape(description)}">`,
    `<link rel="canonical" href="${escape(url)}">`,
    '<meta property="og:type" content="website">',
    '<meta name="twitter:card" content="summary_large_image">',
    ...Object.entries(fields).flatMap(([key, value]) => [
      `<meta property="og:${key}" content="${escape(value)}">`,
      `<meta name="twitter:${key}" content="${escape(value)}">`,
    ]),
  ].join("\n");
}

function pages(): Plugin {
  return {
    name: "page-metadata",
    transformIndexHtml(html, ctx) {
      return html.replace(
        "<!-- metadata -->",
        tags(ctx.path === "/index.html" ? "/" : ctx.path)
      );
    },
    writeBundle(output) {
      const dir = output.dir!;
      const template = readFileSync(path.join(dir, "index.html"), "utf8");
      const home = tags("/");
      if (!template.includes(home))
        throw new Error("Metadados ausentes no HTML de entrada.");
      for (const route of pagePaths.filter(route => route !== "/")) {
        const file = path.join(dir, "meta", route + ".html");
        mkdirSync(path.dirname(file), { recursive: true });
        writeFileSync(file, template.replace(home, tags(route)));
      }
    },
    configurePreviewServer(server) {
      server.middlewares.use((req, _res, next) => {
        const route = req.url?.split("?")[0];
        if (route && route !== "/" && pagePaths.includes(route))
          req.url = "/meta" + route + ".html";
        next();
      });
    },
  };
}

const rootPath = path.resolve(process.cwd());

export default defineConfig({
  plugins: [react(), tailwindcss(), pages()],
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
