#!/usr/bin/env node
// Usage: node scripts/snapshot.mjs <out.png> [width] [height]
// Renders the running canvas server's board to a PNG with headless Chromium.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "playwright-core";

const [out, w = "1200", h = "800"] = process.argv.slice(2);
if (!out) {
  console.error("usage: snapshot.mjs <out.png> [width] [height]");
  process.exit(2);
}

const root = process.env.SKETCHPACT_ROOT ?? process.cwd();
const { url } = JSON.parse(readFileSync(join(root, ".sketchpact", "server.json"), "utf8"));

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: Number(w) + 400, height: Number(h) } });
  await page.goto(url);
  const board = page.locator(".excalidraw").first();
  await board.waitFor();
  await page.waitForTimeout(800);
  await page.getByTestId("zoom-fit").click();
  await page.addStyleTag({
    content: ".layer-ui__wrapper, .welcome-screen-center, .welcome-screen-decor { display: none !important; }",
  });
  await page.waitForTimeout(400);
  await board.screenshot({ path: out });
} finally {
  await browser.close();
}
