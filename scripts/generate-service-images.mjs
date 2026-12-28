// One-off helper: turns the full-size round service illustrations into web-ready files.
// Usage: node scripts/generate-service-images.mjs "<folder with the original .webp files>"
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const source = process.argv[2];
if (!source || !fs.existsSync(source)) {
  console.error('Pass the folder that holds the original service images.');
  process.exit(1);
}
const registry = fs.readFileSync('src/data/services.ts', 'utf8');
const services = [...registry.matchAll(/slug: '([^']+)', dbSlug: '[^']+', name: '([^']+)'/g)].map((m) => ({ slug: m[1], name: m[2] }));
fs.mkdirSync('public/images/services', { recursive: true });
fs.mkdirSync('public/images/social', { recursive: true });
const circle = (d) => Buffer.from(`<svg width="${d}" height="${d}"><circle cx="${d / 2}" cy="${d / 2}" r="${d / 2}" fill="#fff"/></svg>`);
const logo = await sharp('public/logo-transparent.png').resize({ width: 440 }).png().toBuffer();

await Promise.all(services.map(async ({ slug, name }) => {
  const trimmed = await sharp(path.join(source, `${name}.webp`)).trim({ background: '#ffffff', threshold: 25 }).toBuffer();
  for (const width of [480, 800]) {
    await sharp(trimmed).resize(width, width, { fit: 'cover' }).webp({ quality: 78 }).toFile(`public/images/services/${slug}-${width}.webp`);
  }
  const round = await sharp(trimmed).resize(540, 540, { fit: 'cover' }).composite([{ input: circle(540), blend: 'dest-in' }]).png().toBuffer();
  await sharp({ create: { width: 1200, height: 630, channels: 3, background: '#f8f8f6' } })
    .composite([{ input: logo, left: 80, top: 128 }, { input: round, left: 610, top: 45 }])
    .jpeg({ quality: 80 }).toFile(`public/images/social/${slug}.jpg`);
}));

await sharp('public/home.webp').resize(1200, 630, { fit: 'cover' }).jpeg({ quality: 80 }).toFile('public/images/social/home.jpg');
for (const width of [768, 1280]) {
  await sharp('public/home.webp').resize(width).webp({ quality: 74 }).toFile(`public/home-${width}.webp`);
}
console.log(`Generated images for ${services.length} services.`);
