/**
 * Packs this portfolio into andre.jpg: one file that is a photo, a website, a
 * PDF, a Word document, a ZIP and a Python program, depending on its extension.
 *
 *   npm run one-file
 *
 * This script only makes the inputs, from the same source as the live site:
 *   site.html   the ride, bundled with its fonts into one offline page
 *   resume.txt  written from src/lib/data
 * build.py (github.com/bryllim/one-file, MIT, unmodified) does the packing.
 */
import { spawnSync } from "node:child_process";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import postcss from "postcss";
import tailwind from "@tailwindcss/postcss";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const at = (...p) => path.join(ROOT, ...p);
const OUT = path.join(HERE, "build");
await mkdir(OUT, { recursive: true });

const bundle = (options) => build({
  bundle: true, write: false, minify: true, charset: "utf8", tsconfig: at("tsconfig.json"), logLevel: "warning", ...options,
}).then((r) => r.outputFiles[0].text);

/* ── the data, as the site sees it ── */
const data = await import("data:text/javascript," + encodeURIComponent(await bundle({
  stdin: { contents: 'export * from "@/lib/data"; export * from "@/lib/boards"; export { RIDE_QUERY } from "@/lib/ride";', resolveDir: ROOT, loader: "ts" },
  format: "esm",
})));
const { personal, projects, roles, education, papers, skills, RIDE_QUERY } = data;

/* ── resume.txt, in build.py's markup ── */
const span = (s) => s.replaceAll(" · ", " – ");
const bare = (url) => url.replace(/^https:\/\/|\/$/g, "");
const resume = [
  `# ${personal.name}`,
  `= ${personal.subtitle}`,
  `> ${[personal.email, bare(personal.portfolioUrl), personal.github, personal.location].join(" · ")}`,
  "", "## Summary", personal.bio,
  "", "## Experience",
  ...roles.flatMap((r) => [`${r.role} | ${/intern/i.test(r.role) ? r.company : `${r.company}, ${r.type}`} | ${span(r.period)}`, ...r.highlights.map((h) => `- ${h}`), ""]),
  "## Projects",
  ...projects.map((p) => `- **${p.name}**: ${p.tagline}. ${p.stack.slice(0, 4).join(", ")}. ${bare(p.live || p.github)}`),
  "", "## Education",
  ...education.flatMap((e) => [
    `${e.degree} | ${e.school.replace(" — Central Visayas Campus", ", CVisC")} | ${span(e.period.replace(/^4th Year · |^Graduated: /, "").replace(": ", " "))}`,
    ...(e.courses.length ? [e.courses.join(", ")] : []),
  ]),
  "", "## Certifications",
  ...papers.map((c) => `- **${c.title}**, ${c.issuer}, ${c.date}`),
  "", "## Skills",
  ...Object.entries(skills).map(([k, v]) => `**${k}**: ${v.join(", ")}`),
  "",
].join("\n");

/* ── site.html ── */
const app = await bundle({
  entryPoints: [path.join(HERE, "entry.tsx")], format: "iife", target: "es2020", jsx: "automatic",
  define: { "process.env.NODE_ENV": '"production"', "process.env.NEXT_PUBLIC_IN_FILE": '"1"' },
});

const FACES = [
  ["sign", "bungee-latin-400", 400], ["road", "barlow-latin-400", 400], ["road", "barlow-latin-600", 600],
  ["road", "barlow-latin-700", 700], ["plate", "barlow-condensed-latin-600", 600],
];
const fonts = await Promise.all(FACES.map(async ([family, file, weight]) => {
  const woff2 = await readFile(at("src/app/fonts", `${file}-normal.woff2`), "base64");
  return `@font-face{font-family:${family};font-weight:${weight};src:url(data:font/woff2;base64,${woff2}) format("woff2")}`;
}));
const sheets = await Promise.all([at("src/app/globals.css"), at("src/components/ride/ride.css"), path.join(HERE, "faces.css")].map((f) => readFile(f, "utf8")));
const { css: styles } = await postcss([tailwind({ optimize: true })]).process(sheets.join("\n"), { from: at("src/app/globals.css") });
const css = `${fonts.join("")}:root{--ff-sign:sign;--ff-road:road;--ff-plate:plate}${styles}`;

const title = `${personal.name.replace(" A. ", " ")} — Software Developer`;
const head = `<meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title>`;

/*
 * The file opens with photo bytes, so a browser never finds a doctype and lays
 * the page out in quirks mode, which breaks the ride's scrolling. The parts
 * therefore arrive inert, and `boot` writes them out again as a proper
 * document once the browser has finished reading.
 */
const boot = `addEventListener("load",function(){setTimeout(function(){
var t=function(i){return document.getElementById(i).textContent},c=t("css"),a=t("app"),h=t("head");
var d=matchMedia(${JSON.stringify(RIDE_QUERY)}).matches?' class="ride-h"':"";
document.open();
document.write('<!doctype html><html lang="en"'+d+'><head><meta charset="utf-8">'+h+"<style>"+c+"</style></head><body><div id=root></div><script>"+a+"<\\/script></body></html>");
document.close()})})`;
const site = `<!doctype html>
${head}
<noscript><div style="font:18px/1.6 system-ui,sans-serif;padding:32px"><h1>${personal.name}</h1><p>${personal.bio}</p><p><a href="mailto:${personal.email}">${personal.email}</a> · <a href="${personal.githubUrl}">${personal.github}</a> · <a href="${personal.portfolioUrl}">${bare(personal.portfolioUrl)}</a></p></div></noscript>
<script type="text/plain" id="head">${head}</script>
<script type="text/plain" id="css">${css}</script>
<script type="text/plain" id="app">${app}</script>
<script>${boot}</script>
`;

/* ── anything that would come out wrong should stop here, not in someone's inbox ── */
const stray = [...new Set([...resume].filter((ch) => ch.codePointAt(0) > 255 && !"·–—•’‘“”…€™".includes(ch)))];
if (stray.length) throw new Error(`resume has characters the PDF font lacks: ${stray.join(" ")}`);
for (const [name, text] of [["app", app], ["css", css]])
  if (/<\/script|<!--|endstream|endobj/i.test(text)) throw new Error(`${name} contains text that would cut the page short`);

await writeFile(path.join(OUT, "resume.txt"), resume);
await writeFile(path.join(OUT, "site.html"), site);
/* build.py sets dates flush right without checking they clear the text, so measure with its own font table. */
const FITS = `
import sys, build as b
for kind, v in b.parse_resume(open(sys.argv[1], encoding="utf-8").read()):
    if kind == "role":
        used = b.text_width(v[0], 10, True) + 7 + b.text_width(v[1], 10, False) + 12 + b.text_width(v[2], 8.5, False)
        if used > b.PAGE_W - 2 * b.MARGIN: sys.exit("too long for one line of the resume: " + " | ".join(v))
`;
const fits = spawnSync("python3", ["-B", "-c", FITS, path.join(OUT, "resume.txt")], { stdio: "inherit", cwd: HERE });
if (fits.status) process.exit(1);
const run = spawnSync("python3", [path.join(HERE, "build.py"), path.join(HERE, "photo.jpg"), path.join(OUT, "resume.txt"), path.join(OUT, "site.html"), "-o", path.join(HERE, "andre.jpg")], { stdio: "inherit" });
process.exit(run.status ?? 1);
