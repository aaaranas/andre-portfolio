/**
 * Draws the road. `npm run art` renders every tile of world.cjs to src/art;
 * `npm run art near3` renders only the tiles whose name matches. CHROMIUM may
 * name a browser to use instead of the one Playwright downloads.
 */
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import sharp from "sharp";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(HERE, "../src/art");
const only = new RegExp(process.argv[2] ?? ".");
const queue = createRequire(import.meta.url)("./world.cjs").filter((t) => only.test(t.n));
const font = await readFile(path.join(HERE, "../src/app/fonts/overpass-latin-wght-normal.woff2"), "base64");

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM });
await Promise.all([1, 2, 3, 4].map(async () => {
  for (let t; (t = queue.shift()); ) {
    const k = t.k ?? 0.72, width = Math.round(t.w * k), height = Math.round(t.h * k);
    const page = await browser.newPage({ viewport: { width, height } });
    await page.setContent(`<style>@font-face{font-family:O;src:url(data:font/woff2;base64,${font});font-weight:100 900}body{margin:0}body>svg{width:${width}px;height:${height}px;display:block}</style><span style="font:900 1px O;position:absolute;opacity:.01">A</span>${t.svg}`);
    await page.evaluate(() => document.fonts.ready);
    const png = await page.screenshot({ omitBackground: true, timeout: 60000 });
    await sharp(png).webp({ quality: 82, alphaQuality: 90 }).toFile(path.join(OUT, `${t.n}.webp`));
    await page.close();
  }
}));
await browser.close();
