// Builds demo/TYS-WARP-demo.html: one file, opens by double click. Run: node demo/build-standalone.mjs
import { build } from "esbuild";
import { readFileSync, writeFileSync } from "node:fs";
const r = await build({
  entryPoints: ["demo/standalone-entry.jsx"], bundle: true, write: false, minify: true,
  loader: { ".js": "jsx", ".png": "dataurl" }, jsx: "automatic", format: "iife",
  define: { "process.env.NODE_ENV": '"production"', "process.env.NEXT_PUBLIC_TYS_MODE": '"demo"' },
});
const js = r.outputFiles[0].text.replace(/<\/script/g, "<\\/script");
const css = readFileSync("app/globals.css", "utf8");
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>TYS-WARP design demo</title><style>${css}</style></head><body><div id="root"></div><script>${js}</script></body></html>`;
writeFileSync("demo/TYS-WARP-demo.html", html);
console.log("bytes", html.length);
