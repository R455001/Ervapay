/**
 * Visual check — screenshots pages at desktop, laptop and real mobile emulation.
 *
 *   npm run shots                 # screenshots "/"
 *   npm run shots -- / /login     # several paths
 *   BASE_URL=http://localhost:3100 npm run shots -- /
 *
 * Needs the app running (npm run dev or npm start). Uses the installed
 * Google Chrome (channel "chrome"), so no browser download is needed.
 * Output: .screenshots/<path>-<viewport>.png (git-ignored), plus
 * <path>-<viewport>-bottom.png: the last screen after scrolling. Full-page
 * captures show the fixed background glow only behind the first screen —
 * the -bottom shot shows what a user really sees further down.
 */
import { mkdir } from "node:fs/promises";
import { chromium, devices } from "@playwright/test";

const BASE_URL = process.env.BASE_URL ?? "http://localhost:5173";
const OUT_DIR = ".screenshots";
const paths = process.argv.slice(2).length ? process.argv.slice(2) : ["/"];

const viewports = [
  { name: "desktop-1440", options: { viewport: { width: 1440, height: 900 } } },
  { name: "laptop-1024", options: { viewport: { width: 1024, height: 768 } } },
  { name: "mobile-390", options: devices["iPhone 14"] },
];

const slug = (p) => (p === "/" ? "home" : p.replace(/^\/|\/$/g, "").replace(/[^\w-]+/g, "_"));

await mkdir(OUT_DIR, { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });

try {
  for (const { name, options } of viewports) {
    const context = await browser.newContext({ ...options, colorScheme: "dark" });
    const page = await context.newPage();

    for (const path of paths) {
      await page.goto(new URL(path, BASE_URL).href, { waitUntil: "networkidle" });
      await page.evaluate(() => document.fonts.ready);

      // Horizontal overflow is a layout bug at any width.
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      const file = `${OUT_DIR}/${slug(path)}-${name}.png`;
      await page.screenshot({ path: file, fullPage: true });

      await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
      await page.waitForTimeout(200);
      await page.screenshot({ path: file.replace(/\.png$/, "-bottom.png") });
      await page.evaluate(() => window.scrollTo(0, 0));

      console.log(`${overflow > 0 ? "⚠ overflow " + overflow + "px" : "✓"}  ${file}`);
    }
    await context.close();
  }
} finally {
  await browser.close();
}
