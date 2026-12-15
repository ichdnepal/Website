// Keeps the shared parts of every page identical, links each English page to its
// Nepali version and back, and stamps the stylesheet and script links with a
// content hash so browsers fetch fresh copies as soon as they change.
//
// The site has two languages:
//   English pages: *.html in the site root      (ichdnepal.org/...)
//   Nepali pages:  ne/*.html                     (ichdnepal.org/ne/...)
//
// Shared parts:
//   - the <!-- COMMON HEAD START --> ... <!-- COMMON HEAD END --> block in <head>,
//     copied from index.html into every page in both languages
//   - the site header   (<!-- ============ HEADER ============ --> ... </header>)
//   - the site footer   (<!-- ============ FOOTER ============ --> ... </footer>)
//     copied from index.html into the English pages, and from ne/index.html into
//     the Nepali pages
// In-page links like href="#about" become href="/#about" (or "/ne/#about") on the
// other pages. On Nepali pages, links to English pages become links to their
// Nepali versions.
//
// It also writes, on every page:
//   - the <!-- LANGUAGE LINKS --> block in <head> (og:locale and hreflang links)
//   - the href of the language switch (class="lang-switch") in the header, so it
//     opens the same page in the other language
//
// Edit the header, footer or shared head in index.html (English) or ne/index.html
// (Nepali) only, then run:
//   node tools/sync-layout.js
// It also runs automatically before every `firebase deploy` (see firebase.json).

const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const root = path.resolve(__dirname, "..");
const SITE = "https://ichdnepal.org";
const read = (f) => fs.readFileSync(path.join(root, f), "utf8");
const exists = (f) => fs.existsSync(path.join(root, f));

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
  { name: "common head", start: "<!-- COMMON HEAD START", end: "<!-- COMMON HEAD END -->", toHome: false, shared: true },
  { name: "header", start: "<!-- ============ HEADER ============ -->", end: "</header>", toHome: true },
  { name: "footer", start: "<!-- ============ FOOTER ============ -->", end: "</footer>", toHome: true },
];

function locate(html, block, file) {
  const i = html.indexOf(block.start);
  const j = i < 0 ? -1 : html.indexOf(block.end, i);
  if (i < 0 || j < 0) throw new Error(`${file}: cannot find the ${block.name} block`);
  return [i, j + block.end.length];
}

// Pages of the site that have a Nepali version link to it from Nepali pages
const PAGES = ["climate-and-health", "health-emergencies", "disaster-and-climate-resilience", "resources", "safeguarding"];

const LANGS = {
  en: { dir: "", home: "/", locale: "en_GB" },
  ne: { dir: "ne/", home: "/ne/", locale: "ne_NP" },
};
const other = (lang) => (lang === "en" ? "ne" : "en");

// The address a page is served at, e.g. "/", "/resources", "/ne/", "/ne/resources"
function urlOf(lang, name) {
  return LANGS[lang].home + (name === "index" ? "" : name);
}

const linkToHome = (html, lang) => html
  .replace(/href="#top"/g, `href="${LANGS[lang].home}"`)
  .replace(/href="#([\w-]+)"/g, `href="${LANGS[lang].home}#$1"`);

// On Nepali pages, "/resources#x" becomes "/ne/resources#x", "/#contact" becomes "/ne/#contact"
const PAGE_LINK = new RegExp(`href="/((?:${PAGES.join("|")})(?:#[\\w-]*)?|#[\\w-]*)?"`, "g");
const localizeLinks = (html) => html.replace(PAGE_LINK, (m, rest) => `href="/ne/${rest || ""}"`);

function languageLinks(lang, name, eol) {
  const counterpart = other(lang);
  const hasCounterpart = exists(LANGS[counterpart].dir + name + ".html");
  const lines = [
    "<!-- LANGUAGE LINKS START: written by tools/sync-layout.js -->",
    `<meta property="og:locale" content="${LANGS[lang].locale}">`,
  ];
  if (hasCounterpart) {
    const en = SITE + urlOf("en", name), ne = SITE + urlOf("ne", name);
    lines.push(
      `<meta property="og:locale:alternate" content="${LANGS[counterpart].locale}">`,
      `<link rel="alternate" hreflang="en" href="${en}">`,
      `<link rel="alternate" hreflang="ne" href="${ne}">`,
      `<link rel="alternate" hreflang="x-default" href="${en}">`
    );
  }
  lines.push("<!-- LANGUAGE LINKS END -->");
  return lines.join(eol + "  ");
}

function setLanguageLinks(html, lang, name, file) {
  const eol = html.includes("\r\n") ? "\r\n" : "\n";
  const block = languageLinks(lang, name, eol);
  const i = html.indexOf("<!-- LANGUAGE LINKS START");
  if (i >= 0) {
    const end = "<!-- LANGUAGE LINKS END -->";
    const j = html.indexOf(end, i);
    if (j < 0) throw new Error(`${file}: the language links block has no end`);
    return html.slice(0, i) + block + html.slice(j + end.length);
  }
  const k = html.indexOf("<!-- COMMON HEAD START");
  if (k < 0) throw new Error(`${file}: cannot find the common head block`);
  return html.slice(0, k) + block + eol + "  " + html.slice(k);
}

// The header's language switch opens this page in the other language, or that
// language's home page if this page has no translation
function setLanguageSwitch(html, lang, name) {
  const target = other(lang);
  const href = exists(LANGS[target].dir + name + ".html") ? urlOf(target, name) : LANGS[target].home;
  return html.replace(/(<a class="lang-switch" href=")[^"]*"/, `$1${href}"`);
}

function writeIfChanged(file, html) {
  const p = path.join(root, file);
  if (fs.readFileSync(p, "utf8") !== html) {
    fs.writeFileSync(p, html);
    console.log("updated  " + file);
  } else {
    console.log("in sync  " + file);
  }
}

const homes = { en: read("index.html"), ne: exists("ne/index.html") ? read("ne/index.html") : null };

for (const lang of ["en", "ne"]) {
  const home = homes[lang];
  if (!home) continue;
  const dir = LANGS[lang].dir;
  const files = fs.readdirSync(path.join(root, dir || ".")).filter((f) => f.endsWith(".html"));
  for (const f of files) {
    const file = dir + f;
    const name = f.replace(/\.html$/, "");
    let html = read(file);
    for (const block of BLOCKS) {
      if (name === "index" && !block.shared) continue;
      const source = block.shared ? homes.en : home;
      const [a, b] = locate(source, block, block.shared ? "index.html" : dir + "index.html");
      let shared = source.slice(a, b);
      if (block.toHome && name !== "index") shared = linkToHome(shared, lang);
      if (block.shared && name === "index" && lang === "en") continue;
      const [c, d] = locate(html, block, file);
      html = html.slice(0, c) + shared + html.slice(d);
    }
    if (lang === "ne") html = localizeLinks(html);
    html = setLanguageLinks(html, lang, name, file);
    html = setLanguageSwitch(html, lang, name);
    writeIfChanged(file, stamp(html));
  }
}
