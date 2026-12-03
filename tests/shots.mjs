import { chromium } from '@playwright/test';
import fs from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const browser = await chromium.launch();
const viewports = [
  { width: 390, height: 844 },
  { width: 768, height: 1024 },
  { width: 1440, height: 900 }
];
const outputDirectory = new URL('./screenshots/', import.meta.url);
await fs.mkdir(outputDirectory, { recursive: true });

for (const viewport of viewports) {
  const page = await browser.newPage({
    viewport: { width: viewport.width, height: viewport.height },
    deviceScaleFactor: 1
  });

  await page.goto('http://127.0.0.1:4173/?noloader=1', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(900);
  const pageHeight = await page.evaluate(() => document.documentElement.scrollHeight);
  const frameCount = Math.ceil(pageHeight / viewport.height);

  for (let frame = 0; frame < frameCount; frame += 1) {
    await page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), frame * viewport.height);
    await page.waitForTimeout(900);
    const frameNumber = String(frame + 1).padStart(2, '0');
    const filename = `${viewport.width}-${frameNumber}.png`;
    await page.screenshot({ path: fileURLToPath(new URL(filename, outputDirectory)) });
  }

  await page.close();
}

await browser.close();
