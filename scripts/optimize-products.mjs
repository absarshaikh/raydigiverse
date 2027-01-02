import { mkdir, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import sharp from 'sharp';

const sourceDir = 'assets/products-src';
const outDir = 'public/products';

await mkdir(outDir, { recursive: true });
const files = (await readdir(sourceDir)).filter((name) => name.endsWith('.jpg'));

for (const file of files) {
  const base = file.replace(/\.jpg$/, '');
  const input = join(sourceDir, file);
  await sharp(input).rotate().resize(420, 420, { fit: 'cover' }).webp({ quality: 70 }).toFile(join(outDir, `${base}-420.webp`));
  await sharp(input).rotate().resize(720, 720, { fit: 'cover' }).webp({ quality: 72 }).toFile(join(outDir, `${base}.webp`));
  await sharp(input).rotate().resize(96, 96, { fit: 'cover' }).webp({ quality: 68 }).toFile(join(outDir, `${base}-thumb.webp`));
}

console.log(`Wrote ${files.length * 3} product images`);
