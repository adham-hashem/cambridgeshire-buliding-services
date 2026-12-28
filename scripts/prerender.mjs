// Runs after both Vite builds. Writes a complete HTML file for every public page, plus
// sitemap.xml, a real 404 page and the empty shell used by the dashboard.
import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

// Change this date whenever the written copy on the pages is updated.
const CONTENT_DATE = '2026-12-28';
const DIST = path.resolve('dist');

process.env.NODE_ENV = 'production'; // React's production renderer
const { getPages, render, SITE_URL } = await import(pathToFileURL(path.resolve('dist-ssr/entry-server.js')).href);
const template = await fs.readFile(path.join(DIST, 'index.html'), 'utf8');
const manifest = JSON.parse(await fs.readFile(path.join(DIST, '.vite/manifest.json'), 'utf8'));

const SEO_BLOCK = /<!--seo-start-->[\s\S]*?<!--seo-end-->/;
if (!SEO_BLOCK.test(template) || !template.includes('<!--initial-data-->') || !template.includes('<div id="root"></div>')) {
  throw new Error('index.html is missing the placeholders that the prerender step fills in.');
}

/** Scripts a page needs beyond the main bundle, including shared chunks. */
function chunksFor(modules) {
  const files = new Set();
  const visit = (key) => {
    const entry = manifest[key];
    if (!entry || files.has(entry.file) || entry.isEntry) return;
    files.add(entry.file);
    (entry.imports || []).forEach(visit);
  };
  for (const module of modules) {
    if (!manifest[module]) throw new Error(`No build output found for ${module}`);
    visit(module);
  }
  return [...files].filter((file) => !template.includes(file));
}

async function buildHtml({ path: url, data, modules }) {
  const { html, helmet } = await render(url, data);
  const head = [helmet.title, helmet.meta, helmet.link, helmet.script].map((x) => x.toString()).join('\n    ');
  const preloads = chunksFor(modules).map((file) => `<link rel="modulepreload" crossorigin href="/${file}">`);
  if (url === '/') {
    preloads.unshift('<link rel="preload" as="image" href="/home.webp" imagesrcset="/home-768.webp 768w, /home-1280.webp 1280w, /home.webp 1920w" imagesizes="100vw" fetchpriority="high">');
  }
  const json = JSON.stringify(data).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
  return template
    .replace(SEO_BLOCK, () => `${head}\n    ${preloads.join('\n    ')}`)
    .replace('<div id="root"></div>', () => `<div id="root">${html}</div>`)
    .replace('<!--initial-data-->', () => `<script>window.__INITIAL_DATA__=${json}</script>`);
}

const { pages, warnings } = await getPages(CONTENT_DATE);
warnings.forEach((w) => console.warn(`[prerender] ${w}. Pages will load this from the browser instead.`));

await Promise.all(pages.map(async (page) => {
  const html = await buildHtml(page);
  if (!/<h1[\s>]/.test(html) || !html.includes('rel="canonical"')) throw new Error(`${page.path} rendered without its heading or canonical link.`);
  const file = page.path === '/' ? path.join(DIST, 'index.html') : path.join(DIST, decodeURIComponent(page.path), 'index.html');
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, html);
}));

await fs.writeFile(path.join(DIST, '404.html'), await buildHtml({ path: '/page/not/found', data: {}, modules: ['src/pages/public/NotFoundPage.tsx'] }));
await fs.writeFile(path.join(DIST, 'app.html'), template
  .replace(SEO_BLOCK, '<title>Cambridgeshire Building Services</title>')
  .replace('<!--initial-data-->', ''));

const escapeXml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
await fs.writeFile(path.join(DIST, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map((p) => `  <url><loc>${escapeXml(SITE_URL + p.path)}</loc>${p.lastmod ? `<lastmod>${p.lastmod}</lastmod>` : ''}</url>`).join('\n')}
</urlset>
`);

await fs.rm(path.join(DIST, '.vite'), { recursive: true, force: true });
await fs.rm('dist-ssr', { recursive: true, force: true });
console.log(`[prerender] Wrote ${pages.length} pages, 404.html, app.html and sitemap.xml`);
process.exit(0); // the Supabase client keeps timers open
