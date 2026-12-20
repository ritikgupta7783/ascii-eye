// Local image embedding helper. Node.js only; no npm packages required.
// Usage: node tools/embed-photo.js my-photo.jpg
const fs = require("fs");
const path = require("path");

const file = process.argv[2];
if (!file || !fs.existsSync(file)) {
  console.error("Usage: node tools/embed-photo.js <photo.jpg|photo.png>");
  process.exit(1);
}
const ext = path.extname(file).slice(1).toLowerCase().replace("jpg", "jpeg");
const base64 = fs.readFileSync(file).toString("base64");
const root = path.join(__dirname, "..");
const output = path.join(root, "my-portrait.js");

let settings = fs.readFileSync(path.join(root, "portrait.js"), "utf8")
  .match(/window\.PORTRAIT_SETTINGS = (\{[\s\S]*?\n\});/);
settings = settings ? settings[1] : "{}";

fs.writeFileSync(output,
  "// Personal portrait file. Keep private; do not publish it to a public repository.\n" +
  `window.PORTRAIT_SETTINGS = ${settings};\n` +
  `window.PORTRAIT_SRC = "data:image/${ext};base64,${base64}";\n`
);
console.log(`Created my-portrait.js (${Math.round(fs.statSync(output).size / 1024)} KB).`);
