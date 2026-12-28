// Used only at build time by scripts/prerender.mjs to write real HTML for every public page.
import { PassThrough } from 'node:stream';
import { StrictMode } from 'react';
import { renderToPipeableStream } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import type { HelmetServerState } from 'react-helmet-async';
import App from './App';
import { SERVICES, coreServiceFor, pathForServiceRow, servicePath, type ServiceRow } from './data/services';
import { SITE_URL } from './lib/business';
import type { InitialData } from './lib/initialData';
import type { Project } from './lib/projects';
import { supabase } from './lib/supabase';

export { SITE_URL };

export interface PageSpec {
  path: string;
  data: InitialData;
  /** Source modules whose chunks should be preloaded. */
  modules: string[];
  lastmod?: string;
}

const newest = (dates: (string | undefined)[]) => (dates.filter(Boolean) as string[]).map((d) => d.slice(0, 10)).sort().pop();

/** Every indexable page, with the data it needs. `contentDate` is when the written copy last changed. */
export async function getPages(contentDate: string): Promise<{ pages: PageSpec[]; warnings: string[] }> {
  const warnings: string[] = [];
  const [s, p] = await Promise.all([
    supabase.from('services').select('*').order('display_order'),
    supabase.from('projects').select('*').eq('status', 'published').order('created_at', { ascending: false }),
  ]);
  if (s.error) warnings.push(`Services could not be loaded: ${s.error.message}`);
  if (p.error) warnings.push(`Projects could not be loaded: ${p.error.message}`);
  const rows = (s.data || []) as ServiceRow[];
  const live = rows.filter((r) => r.published !== false);
  const projects = (p.data || []) as Project[];
  const projectDate = newest(projects.map((x) => x.updated_at || x.created_at));
  const publicPage = (name: string) => `src/pages/public/${name}.tsx`;

  const pages: PageSpec[] = [
    { path: '/', data: { services: live.slice(0, 8), projects: projects.slice(0, 4) }, modules: [], lastmod: newest([contentDate, projectDate]) },
    { path: '/services', data: { services: live }, modules: [publicPage('ServicesPage')], lastmod: contentDate },
    { path: '/portfolio', data: { projects }, modules: [publicPage('PortfolioPage')], lastmod: newest([contentDate, projectDate]) },
    { path: '/about', data: {}, modules: [publicPage('AboutPage')], lastmod: contentDate },
    { path: '/journal', data: {}, modules: [publicPage('JournalPage')], lastmod: contentDate },
    { path: '/contact', data: {}, modules: [publicPage('ContactPage')], lastmod: contentDate },
    { path: '/privacy', data: {}, modules: [publicPage('PrivacyPolicyPage')], lastmod: '2026-07-20' },
    { path: '/terms', data: {}, modules: [publicPage('TermsOfServicePage')], lastmod: '2026-07-20' },
  ];

  const forService = (slug: string) => projects.filter((x) => x.service_slug === slug)
    .sort((a, b) => Number(b.featured) - Number(a.featured));

  for (const service of SERVICES) {
    const row = rows.find((r) => coreServiceFor(r) === service);
    if (row?.published === false) continue;
    const own = forService(service.slug);
    pages.push({
      path: servicePath(service.slug),
      data: { services: row ? [row] : undefined, projects: own },
      modules: [publicPage('ServicePage'), `src/data/service-content/${service.slug}.ts`],
      lastmod: newest([contentDate, ...own.map((x) => x.updated_at || x.created_at)]),
    });
  }
  for (const row of live.filter((r) => r.slug && !coreServiceFor(r))) {
    pages.push({ path: pathForServiceRow(row), data: { services: [row], projects: forService(row.slug!) }, modules: [publicPage('ServicePage')] });
  }
  for (const page of pages) page.data.path = page.path;
  return { pages, warnings };
}

export function render(url: string, initialData: InitialData): Promise<{ html: string; helmet: HelmetServerState }> {
  const helmetContext: { helmet?: HelmetServerState } = {};
  return new Promise((resolve, reject) => {
    const { pipe } = renderToPipeableStream(
      <StrictMode>
        <StaticRouter location={url}>
          <App initialData={initialData} helmetContext={helmetContext} />
        </StaticRouter>
      </StrictMode>,
      {
        progressiveChunkSize: Number.MAX_SAFE_INTEGER, // keep all content in document order
        onError: reject,
        onAllReady() {
          const chunks: Buffer[] = [];
          const out = new PassThrough();
          out.on('data', (c) => chunks.push(Buffer.from(c)));
          out.on('end', () => resolve({ html: Buffer.concat(chunks).toString('utf8'), helmet: helmetContext.helmet! }));
          pipe(out);
        },
      },
    );
  });
}
