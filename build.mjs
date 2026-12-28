import { build } from "esbuild";
import { copyFile } from "node:fs/promises";
await build({
  entryPoints: ["src/app.tsx"],
  bundle: true,
  minify: true,
  loader: { ".woff2": "file", ".woff": "file" },
  outfile: "dist/app.js",
  jsx: "automatic",
});
await copyFile("index.html", "dist/index.html");
