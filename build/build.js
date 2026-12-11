// Assembles ../index.html from template.html + content.js + compare.js + ../seed.txt
// Steps: node gen-data.js (only if data changes) -> node test.js -> node build.js -> publish
// Publish: index.html + sql-wasm.wasm at the repo root (GitHub Pages)
const fs = require("fs"), path = require("path");
const L = require("./content.js");
const tpl = fs.readFileSync(path.join(__dirname, "template.html"), "utf8");
const cmp = fs.readFileSync(path.join(__dirname, "compare.js"), "utf8").replace(/if \(typeof module[\s\S]*$/, "");
const seed = fs.readFileSync(path.join(__dirname, "..", "seed.txt"), "utf8");
const json = JSON.stringify(L).replace(/<\/script/gi, "<\\/script");
const out = tpl.replace("__SEED__", () => seed).replace("/*__COMPARE__*/", () => cmp).replace("/*__CONTENT__*/", () => json);
fs.writeFileSync(path.join(__dirname, "..", "index.html"), out);
console.log("built", out.length, "bytes");
