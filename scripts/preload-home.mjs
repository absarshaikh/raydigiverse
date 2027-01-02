import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const browserDir = 'dist/rays-digiverse/browser';
const indexPath = join(browserDir, 'index.html');
const files = await readdir(browserDir);
const scripts = files.filter((name) => name.endsWith('.js'));

let homeChunk = '';
for (const name of scripts) {
  const source = await readFile(join(browserDir, name), 'utf8');
  if (source.includes('app-home-page') || source.includes('See sales, orders, and follow-up')) {
    homeChunk = name;
    break;
  }
}

if (!homeChunk) {
  throw new Error('Could not find the homepage chunk to preload.');
}

const homeSource = await readFile(join(browserDir, homeChunk), 'utf8');
const deps = [...homeSource.matchAll(/from"\.\/(chunk-[A-Z0-9]+\.js)"/g)].map((match) => match[1]);
const preloads = [homeChunk, ...deps];

let html = await readFile(indexPath, 'utf8');
const tags = preloads
  .filter((name) => !html.includes(`href="${name}"`))
  .map((name) => `<link rel="modulepreload" href="${name}">`)
  .join('');

if (tags) {
  html = html.replace('</body>', `${tags}</body>`);
  await writeFile(indexPath, html);
}

console.log(`Preloaded ${preloads.join(', ')}`);
