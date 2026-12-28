import { build } from "esbuild";
import { copyFile, readFile, writeFile } from "node:fs/promises";
await build({
  entryPoints: ["src/desk.tsx", "src/app.tsx"],
  bundle: true,
  format: "esm",
  minify: true,
  loader: { ".woff2": "file", ".woff": "file" },
  outdir: "dist",
  jsx: "automatic",
});
await copyFile("index.html", "dist/index.html");
await writeFile(
  "dist/library.html",
  (await readFile("index.html", "utf8"))
    .replaceAll("./desk.", "./app.")
    .replace("Prediction workspace", "Library"),
);
for (const file of ["vedaksha_wasm_bg.wasm", "LICENSE"])
  await copyFile(
    "node_modules/vedaksha-wasm/" + file,
    "dist/" + (file === "LICENSE" ? "engine-license.txt" : file),
  );
for (const font of ["newsreader", "dm-sans"])
  await copyFile(
    "node_modules/@fontsource/" + font + "/LICENSE",
    "dist/" + font + "-license.txt",
  );
