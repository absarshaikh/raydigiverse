import { chromium } from '../../nizam-jewellers/node_modules/playwright/index.mjs';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';

const base = 'http://localhost:4200';
const outDir = join(process.cwd(), 'tmp-verify');
await mkdir(outDir, { recursive: true });

const browser = await chromium.launch({ channel: 'msedge', headless: true });

async function capture(name, viewport, path, scrollY = 0) {
  const page = await browser.newPage({ viewport });
  await page.goto(base + path, { waitUntil: 'networkidle' });
  if (scrollY) {
    await page.evaluate((y) => window.scrollTo(0, y), scrollY);
    await page.waitForTimeout(400);
  }
  await page.screenshot({ path: join(outDir, name) });
  await page.close();
}

await capture('home-hero-desktop.png', { width: 1440, height: 900 }, '/');
await capture('home-services-desktop.png', { width: 1440, height: 900 }, '/', 1100);
await capture('home-work-desktop.png', { width: 1440, height: 900 }, '/', 2100);
await capture('work-top-desktop.png', { width: 1440, height: 900 }, '/work');
await capture('work-cards-desktop.png', { width: 1440, height: 900 }, '/work', 700);
await capture('contact-form-desktop.png', { width: 1440, height: 900 }, '/contact', 420);
await capture('home-mobile.png', { width: 390, height: 844 }, '/');
await capture('services-mobile-view.png', { width: 390, height: 844 }, '/services');
await capture('contact-mobile.png', { width: 390, height: 844 }, '/contact');

await browser.close();
console.log('Captured viewport screenshots');
