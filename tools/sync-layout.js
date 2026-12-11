// Keeps the shared parts of every page identical to index.html, and stamps the
// stylesheet and script links with a content hash so browsers fetch fresh copies
// as soon as they change.
//
// Shared parts copied from index.html into every other *.html page:
//   - the <!-- COMMON HEAD START --> ... <!-- COMMON HEAD END --> block in <head>
//   - the site header   (<!-- ============ HEADER ============ --> ... </header>)
//   - the site footer   (<!-- ============ FOOTER ============ --> ... </footer>)
// In-page links like href="#about" become href="/#about" on the other pages.
//
// Edit the header, footer or shared head in index.html only, then run:
//   node tools/sync-layout.js
// It also runs automatically before every `firebase deploy` (see firebase.json).

const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const root = path.resolve(__dirname, "..");
const read = (f) => fs.readFileSync(path.join(root, f), "utf8");

const ASSETS = ["css/styles.css", "js/main.js"];
const versions = Object.fromEntries(
  ASSETS.map((f) => [f, crypto.createHash("sha1").update(fs.readFileSync(path.join(root, f))).digest("hex").slice(0, 10)])
);

function stamp(html) {
  for (const f of ASSETS) {
    const re = new RegExp("/" + f.replace(/[.\/]/g, "\\$&") + "(\\?v=\\w+)?", "g");
    html = html.replace(re, "/" + f + "?v=" + versions[f]);
  }
  return html;
}

const BLOCKS = [
  { name: "common head", start: "<!-- COMMON HEAD START", end: "<!-- COMMON HEAD END -->", toHome: false },
  { name: "header", start: "<!-- ============ HEADER ============ -->", end: "</header>", toHome: true },
  { name: "footer", start: "<!-- ============ FOOTER ============ -->", end: "</footer>", toHome: true },
];

function locate(html, block, file) {
  const i = html.indexOf(block.start);
  const j = i < 0 ? -1 : html.indexOf(block.end, i);
  if (i < 0 || j < 0) throw new Error(`${file}: cannot find the ${block.name} block`);
  return [i, j + block.end.length];
}

const linkToHome = (html) => html
  .replace(/href="#top"/g, 'href="/"')
  .replace(/href="#([\w-]+)"/g, 'href="/#$1"');

function writeIfChanged(file, html) {
  const p = path.join(root, file);
  if (fs.readFileSync(p, "utf8") !== html) {
    fs.writeFileSync(p, html);
    console.log("updated  " + file);
  } else {
    console.log("in sync  " + file);
  }
}

const index = stamp(read("index.html"));
writeIfChanged("index.html", index);

const pages = fs.readdirSync(root).filter((f) => f.endsWith(".html") && f !== "index.html");
for (const file of pages) {
  let html = read(file);
  for (const block of BLOCKS) {
    const [a, b] = locate(index, block, "index.html");
    let shared = index.slice(a, b);
    if (block.toHome) shared = linkToHome(shared);
    const [c, d] = locate(html, block, file);
    html = html.slice(0, c) + shared + html.slice(d);
  }
  writeIfChanged(file, stamp(html));
}
