import { build } from "esbuild";
import { mkdir, readFile, writeFile, copyFile } from "node:fs/promises";
import { resolve } from "node:path";
const root=process.cwd();
const out=resolve(root,"www");
await mkdir(out,{recursive:true});
await build({entryPoints:["main.js"],bundle:true,format:"esm",platform:"browser",target:["es2020"],outfile:resolve(out,"app.js"),minify:true});
let html=await readFile("index.html","utf8");
html=html.replace('href="css/style.css"','href="./style.css"')
         .replace('<script type="importmap">\n  { "imports": { "three": "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js" } }\n  </script>','')
         .replace('<script type="module" src="js/main.js"></script>','<script type="module" src="./app.js"></script>');
await writeFile(resolve(out,"index.html"),html);
await copyFile("css/style.css",resolve(out,"style.css"));
console.log("Web build created in www/");
