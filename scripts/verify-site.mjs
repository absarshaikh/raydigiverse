import { chromium } from '../../nizam-jewellers/node_modules/playwright/index.mjs';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';

const base = process.env.RD_BASE_URL || 'http://localhost:4200';
const outDir = join(process.cwd(), 'tmp-verify');
await mkdir(outDir, { recursive: true });

const browser = await chromium.launch({ channel: 'msedge', headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const failures = [];

async function check(name, fn) {
  try {
    await fn();
    console.log(`PASS ${name}`);
  } catch (error) {
    failures.push(`${name}: ${error.message}`);
    console.log(`FAIL ${name}: ${error.message}`);
  }
}

await check('home hero and CTAs', async () => {
  await page.goto(base + '/', { waitUntil: 'networkidle' });
  await page.getByRole('heading', { name: 'Turning Ideas Into Digital Reality.' }).waitFor();
  await page.getByRole('link', { name: "Let's Discuss Your Project" }).first().waitFor();
  await page.screenshot({ path: join(outDir, 'home-desktop.png'), fullPage: true });
});

await check('primary navigation', async () => {
  const routes = [
    ['About Us', '/about', 'A founder-led studio for practical digital products.'],
    ['Services', '/services', 'Custom software and digital products, delivered with care.'],
    ['Industries', '/industries', 'Digital solutions for sectors that need reliable software.'],
    ['Our Work', '/work', 'Projects and experience, presented with clear ownership.'],
    ['Technologies', '/technologies', 'A focused stack we can confidently deliver.'],
    ['Contact', '/contact', "Let's Build Something Meaningful."],
  ];

  for (const [label, path, heading] of routes) {
    await page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: label }).click();
    await page.waitForURL(base + path);
    await page.getByRole('heading', { name: heading }).waitFor();
  }
  await page.screenshot({ path: join(outDir, 'contact-desktop.png'), fullPage: true });
});

await check('service landing page', async () => {
  await page.goto(base + '/services', { waitUntil: 'networkidle' });
  await page.getByRole('link', { name: /Custom Software Development/ }).first().click();
  await page.waitForURL(base + '/services/custom-software-development');
  await page.getByText('Business management applications').waitFor();
});

await check('portfolio ownership distinction', async () => {
  await page.goto(base + '/work', { waitUntil: 'networkidle' });
  await page.getByRole('heading', { name: 'Fruzzo Beverages' }).waitFor();
  await page.getByRole('heading', { name: 'Nizam Jewellers' }).waitFor();
  await page.getByText("not Ray's Digiverse client projects").waitFor();
  await page.screenshot({ path: join(outDir, 'work-desktop.png'), fullPage: true });
});

await check('contact form acknowledgement', async () => {
  await page.goto(base + '/contact', { waitUntil: 'networkidle' });
  await page.getByLabel('Full Name').fill('Asha Mehta');
  await page.getByLabel('Business Email').fill('asha@example.com');
  await page.getByLabel('Company Name').fill('Mehta Retail');
  await page.getByLabel('Phone Number').fill('9876543210');
  await page.getByLabel('Service Required').selectOption('Web Application Development');
  await page.getByLabel('Estimated Budget').selectOption("Let's discuss");
  await page.getByLabel('Project Description').fill('We need a customer portal for orders, invoices and support tickets.');
  await page.getByRole('button', { name: 'Send enquiry' }).click();
  await page.getByRole('status').waitFor();
  const text = await page.getByRole('status').innerText();
  if (!text.includes('enquiry has been received')) {
    throw new Error(`Unexpected acknowledgement: ${text}`);
  }
});

await check('mobile menu and layout', async () => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(base + '/', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Menu' }).click();
  await page.locator('#mobile-nav').getByRole('link', { name: 'Services' }).click();
  await page.waitForURL(base + '/services');
  await page.getByRole('heading', { name: 'Custom software and digital products, delivered with care.' }).waitFor();
  await page.screenshot({ path: join(outDir, 'services-mobile.png'), fullPage: true });
});

await browser.close();

if (failures.length) {
  console.error(failures.join('\n'));
  process.exit(1);
}

console.log('All browser checks passed');
