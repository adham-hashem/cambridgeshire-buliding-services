import { lazy, useEffect, useState, type ReactNode } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle2, ChevronDown, ChevronRight, MapPin, Phone } from 'lucide-react';
import { CallButton, QuoteButton } from '../../components/ContactButtons';
import { ProjectShowcase } from '../../components/ServiceProjects';
import { Seo } from '../../components/Seo';
import {
  SERVICES, findServiceBySlug, serviceIcon, serviceImage, servicePath, serviceSocialImage,
  type ServiceContent, type ServiceDef, type ServiceRow,
} from '../../data/services';
import { BUSINESS, SERVICE_AREAS } from '../../lib/business';
import { useInitialData } from '../../lib/initialData';
import { fetchServiceProjects, type Project } from '../../lib/projects';
import { breadcrumbNode, businessNode, serviceNode } from '../../lib/structuredData';
import { supabase } from '../../lib/supabase';
import { NotFoundPage } from './NotFoundPage';

/** Published projects for a service: from the page HTML first, then refreshed from the database. */
function useServiceProjects(slug: string): Project[] {
  const initial = useInitialData();
  const [projects, setProjects] = useState<Project[]>(initial.projects || []);
  useEffect(() => {
    let active = true;
    fetchServiceProjects(slug).then((data) => { if (active && data) setProjects(data); });
    return () => { active = false; };
  }, [slug]);
  return projects;
}

function Hero({ name, h1, lead, category, image, breadcrumbName }: {
  name: string; h1: string; lead: string; category?: string | null; breadcrumbName: string;
  image?: { src: string; srcSet?: string; alt: string };
}) {
  return (
    <section className="relative overflow-hidden bg-charcoal-900 pt-36 md:pt-44 pb-16 md:pb-24">
      <div className="absolute inset-0 opacity-[0.12]" aria-hidden="true">
        <img src="/two images/pro.webp" alt="" width={735} height={918} className="w-full h-full object-cover" />
      </div>
      <div className="relative z-10 max-w-7xl mx-auto px-6 md:px-10">
        <nav aria-label="Breadcrumb" className="mb-8 md:mb-10">
          <ol className="flex flex-wrap items-center gap-2 text-white/60 text-xs font-body">
            <li><Link to="/" className="hover:text-white transition-colors">Home</Link></li>
            <li aria-hidden="true"><ChevronRight size={12} /></li>
            <li><Link to="/services" className="hover:text-white transition-colors">Services</Link></li>
            <li aria-hidden="true"><ChevronRight size={12} /></li>
            <li aria-current="page" className="text-white">{breadcrumbName}</li>
          </ol>
        </nav>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
          <div className="lg:col-span-7 space-y-6">
            {category && <span className="inline-block px-4 py-1.5 bg-white/10 border border-white/15 text-white/80 text-[10px] tracking-[0.25em] uppercase font-body">{category}</span>}
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-light font-display text-white tracking-tight leading-[1.1]">{h1}</h1>
            <p className="text-white/70 text-base md:text-lg leading-relaxed font-body max-w-xl">{lead}</p>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-2">
              <QuoteButton service={name} />
              <CallButton showNumber />
            </div>
          </div>
          {image && (
            <div className="lg:col-span-5 flex justify-center lg:justify-end">
              <div className="w-56 h-56 sm:w-72 sm:h-72 lg:w-[380px] lg:h-[380px] rounded-full overflow-hidden border-4 border-white/10 bg-white">
                <img src={image.src} srcSet={image.srcSet} sizes="(min-width: 1024px) 380px, 288px" alt={image.alt} width={800} height={800} className="w-full h-full object-cover scale-[1.03]" />
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function Heading({ badge, children }: { badge: string; children: ReactNode }) {
  return (
    <div className="space-y-4 max-w-2xl mb-10 md:mb-14">
      <span className="badge-navy">{badge}</span>
      <h2 className="text-3xl md:text-4xl font-light font-display tracking-tight leading-tight">{children}</h2>
    </div>
  );
}

function ContactCard({ service }: { service: string }) {
  return (
    <aside className="bg-white border border-charcoal-200/60 p-8 space-y-5 lg:sticky lg:top-40">
      <p className="text-xl font-display font-medium text-navy-800">Get a free quote</p>
      <p className="text-charcoal-500 text-sm leading-relaxed font-body">Tell us what you have in mind and add photos if you have them. There is no obligation, and you can always ring us instead.</p>
      <QuoteButton service={service} className="w-full" />
      <a href={BUSINESS.phoneHref} className="flex items-center gap-3 text-navy-800 hover:text-gold-600 font-body font-medium transition-colors">
        <Phone size={16} /> {BUSINESS.phone}
      </a>
    </aside>
  );
}

function ProjectsSection({ projects, name }: { projects: Project[]; name: string }) {
  if (projects.length === 0) return null;
  return (
    <section id="projects" className="section-padding-sm bg-white border-y border-charcoal-200/50">
      <div className="max-w-7xl mx-auto px-6 md:px-10">
        <Heading badge="Completed work">Recent work: {name === 'Property Maintenance & Repairs Before Sale or Letting' ? 'Property Maintenance' : name}</Heading>
        <div className="space-y-16 md:space-y-20">
          {projects.map((p) => <ProjectShowcase key={p.id} project={p} />)}
        </div>
      </div>
    </section>
  );
}

function AreasSection({ heading, text }: { heading: string; text: string }) {
  return (
    <section className="section-padding-sm bg-cream-50">
      <div className="max-w-7xl mx-auto px-6 md:px-10 grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16">
        <div className="space-y-4">
          <span className="badge-navy">Areas we cover</span>
          <h2 className="text-3xl md:text-4xl font-light font-display tracking-tight leading-tight">{heading}</h2>
          <p className="text-charcoal-500 text-base leading-relaxed font-body">{text}</p>
        </div>
        <ul className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-3 content-center">
          {SERVICE_AREAS.map((area) => (
            <li key={area} className="flex items-center gap-2 text-charcoal-500 text-sm font-body"><MapPin size={13} className="text-gold-500 shrink-0" /> {area}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function ClosingCta({ name }: { name: string }) {
  return (
    <section className="relative py-24 md:py-32 bg-charcoal-900">
      <div className="max-w-3xl mx-auto px-6 md:px-10 text-center space-y-6">
        <h2 className="text-3xl md:text-4xl font-light font-display text-white tracking-tight">Ready to talk about your project?</h2>
        <p className="text-white/60 font-body text-sm max-w-md mx-auto">Request a free, no-obligation quote online, or call {BUSINESS.name} on <a href={BUSINESS.phoneHref} className="text-white underline underline-offset-4">{BUSINESS.phone}</a>.</p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
          <QuoteButton service={name} />
          <CallButton />
        </div>
      </div>
    </section>
  );
}

function CoreServiceView({ service, content }: { service: ServiceDef; content: ServiceContent }) {
  const initial = useInitialData();
  const projects = useServiceProjects(service.slug);
  const [row, setRow] = useState<ServiceRow | undefined>(initial.services?.[0]);
  const path = servicePath(service.slug);
  const related = content.related.map(findServiceBySlug).filter((s): s is ServiceDef => !!s);

  // SEO fields and visibility can be overridden from the dashboard's Services screen.
  useEffect(() => {
    let active = true;
    supabase.from('services').select('*').in('slug', [service.dbSlug, service.slug]).limit(1).maybeSingle()
      .then(({ data }) => { if (active && data) setRow(data as ServiceRow); });
    return () => { active = false; };
  }, [service]);

  if (row?.published === false) return <NotFoundPage />;
  const title = row?.seo_title || content.metaTitle;
  const description = row?.seo_description || content.metaDescription;

  return (
    <div className="bg-cream-50">
      <Seo
        title={title} description={description} path={path} image={serviceSocialImage(service.slug)}
        jsonLd={[
          businessNode(),
          serviceNode({ name: service.name, description, path, image: serviceSocialImage(service.slug) }),
          breadcrumbNode([{ name: 'Home', path: '/' }, { name: 'Services', path: '/services' }, { name: service.name, path }]),
        ]}
      />
      <Hero
        name={service.name} breadcrumbName={service.name} category={service.category} h1={content.h1} lead={content.lead}
        image={{ src: serviceImage(service.slug, 800), srcSet: `${serviceImage(service.slug, 480)} 480w, ${serviceImage(service.slug, 800)} 800w`, alt: content.imageAlt }}
      />

      <section className="section-padding-sm">
        <div className="max-w-7xl mx-auto px-6 md:px-10 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
          <div className="lg:col-span-8 space-y-5 text-charcoal-500 text-base leading-relaxed font-body">
            {content.intro.map((p, i) => <p key={i} className={i === 0 ? 'text-lg text-charcoal-700' : ''}>{p}</p>)}
            <h2 className="text-3xl md:text-4xl font-light font-display tracking-tight leading-tight pt-6">{content.details.heading}</h2>
            {content.details.paragraphs.map((p, i) => <p key={i}>{p}</p>)}
          </div>
          <div className="lg:col-span-4"><ContactCard service={service.name} /></div>
        </div>
      </section>

      <section className="section-padding-sm bg-white border-y border-charcoal-200/50">
        <div className="max-w-7xl mx-auto px-6 md:px-10">
          <Heading badge="What we do">{content.work.heading}</Heading>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-px bg-charcoal-200/50">
            {content.work.items.map((item) => (
              <div key={item.title} className="bg-white p-8 md:p-10">
                <h3 className="text-xl font-medium font-display mb-2 tracking-tight">{item.title}</h3>
                <p className="text-charcoal-500 text-sm leading-relaxed font-body">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-padding-sm">
        <div className="max-w-7xl mx-auto px-6 md:px-10">
          <Heading badge="Benefits">{content.benefits.heading}</Heading>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            {content.benefits.items.map((item) => (
              <div key={item.title}>
                <CheckCircle2 className="w-6 h-6 text-gold-500 mb-4" />
                <h3 className="text-lg font-medium font-display mb-2 tracking-tight">{item.title}</h3>
                <p className="text-charcoal-500 text-sm leading-relaxed font-body">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <ProjectsSection projects={projects} name={service.name} />

      <section className="py-20 md:py-28 bg-charcoal-900">
        <div className="max-w-7xl mx-auto px-6 md:px-10">
          <div className="text-center mb-12 md:mb-16">
            <span className="inline-block px-4 py-1.5 border border-white/10 text-white/60 text-[10px] tracking-[0.25em] uppercase font-body mb-6">Our process</span>
            <h2 className="text-3xl md:text-4xl font-light font-display text-white tracking-tight">{content.process.heading}</h2>
          </div>
          <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-white/10">
            {content.process.steps.map((step, i) => (
              <li key={step.title} className="bg-charcoal-900 p-8">
                <span className="block text-gold-400 text-3xl font-display font-light mb-4">{i + 1}</span>
                <h3 className="text-white text-lg font-display font-medium mb-2">{step.title}</h3>
                <p className="text-white/60 text-sm leading-relaxed font-body">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <AreasSection heading={content.areas.heading} text={content.areas.text} />

      <section className="section-padding-sm bg-white border-y border-charcoal-200/50">
        <div className="max-w-4xl mx-auto px-6 md:px-10">
          <Heading badge="FAQs">Questions we are often asked</Heading>
          <div className="divide-y divide-charcoal-200/70 border-y border-charcoal-200/70">
            {content.faqs.map((faq, i) => (
              <details key={faq.q} className="group" open={i === 0}>
                <summary className="flex items-center justify-between gap-6 py-5 cursor-pointer list-none [&::-webkit-details-marker]:hidden">
                  <h3 className="text-lg font-medium font-display tracking-tight">{faq.q}</h3>
                  <ChevronDown size={18} className="shrink-0 text-charcoal-400 transition-transform group-open:rotate-180" />
                </summary>
                <p className="pb-6 pr-10 text-charcoal-500 text-sm leading-relaxed font-body">{faq.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="section-padding-sm">
        <div className="max-w-7xl mx-auto px-6 md:px-10">
          <Heading badge="Related services">Services that often go together</Heading>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {related.map((r) => (
              <Link key={r.slug} to={servicePath(r.slug)} className="group bg-white border border-charcoal-100 p-6 hover-lift block">
                <div className="relative w-16 h-16 rounded-full overflow-hidden mb-4 border-2 border-charcoal-200 group-hover:border-navy-800 transition-colors bg-white">
                  <img src={serviceIcon(r.name)} alt="" width={80} height={80} loading="lazy" className="absolute inset-0 w-full h-full object-cover scale-125" />
                </div>
                <h3 className="text-lg font-medium font-display tracking-tight mb-1">{r.name}</h3>
                <p className="text-charcoal-500 text-sm leading-relaxed font-body">{r.summary}</p>
              </Link>
            ))}
          </div>
          <p className="mt-10 text-sm font-body text-charcoal-500">
            Looking for something else? See <Link to="/services" className="text-navy-800 underline underline-offset-4">all our building services</Link> or browse our <Link to="/portfolio" className="text-navy-800 underline underline-offset-4">completed projects</Link>.
          </p>
        </div>
      </section>

      <ClosingCta name={service.name} />
    </div>
  );
}

// Each page's copy is its own chunk, so visitors only download the page they are reading.
const contentModules = import.meta.glob<{ default: ServiceContent }>('../../data/service-content/*.ts');
const views = Object.fromEntries(SERVICES.map((service) => [service.slug, lazy(async () => {
  const { default: content } = await contentModules[`../../data/service-content/${service.slug}.ts`]();
  return { default: () => <CoreServiceView service={service} content={content} /> };
})]));

/** /{slug}: one of the 24 core services, otherwise "not found". */
export function ServicePage() {
  const { slug = '' } = useParams();
  const View = Object.prototype.hasOwnProperty.call(views, slug) ? views[slug] : null;
  return View ? <View key={slug} /> : <NotFoundPage />;
}

/** /services/{slug}: extra services created later in the dashboard, built from their database record. */
export function ExtraServicePage() {
  const { slug = '' } = useParams();
  return <ExtraServiceView key={slug} slug={slug} />;
}

function ExtraServiceView({ slug }: { slug: string }) {
  const initial = useInitialData();
  const projects = useServiceProjects(slug);
  const [row, setRow] = useState<ServiceRow | null | undefined>(initial.services?.[0]);
  useEffect(() => {
    let active = true;
    supabase.from('services').select('*').eq('slug', slug).eq('published', true).limit(1).maybeSingle()
      .then(({ data }) => { if (active) setRow(data as ServiceRow | null); });
    return () => { active = false; };
  }, [slug]);

  if (row === undefined) return <div className="min-h-screen" />;
  if (row === null) return <NotFoundPage />;
  const path = `/services/${slug}`;
  const description = row.seo_description || row.description || `${row.name} in Cambridge and across Cambridgeshire. Call ${BUSINESS.phone} for a free quote.`;
  const image = row.image_path ? supabase.storage.from('media').getPublicUrl(row.image_path).data.publicUrl : undefined;
  return (
    <div className="bg-cream-50">
      <Seo
        title={row.seo_title || `${row.name} Cambridge | ${BUSINESS.name}`} description={description} path={path}
        jsonLd={[
          businessNode(), serviceNode({ name: row.name, description, path, image }),
          breadcrumbNode([{ name: 'Home', path: '/' }, { name: 'Services', path: '/services' }, { name: row.name, path }]),
        ]}
      />
      <Hero name={row.name} breadcrumbName={row.name} category={row.category} h1={`${row.name} in Cambridge`} lead={row.description || description} image={image ? { src: image, alt: row.name } : undefined} />
      <ProjectsSection projects={projects} name={row.name} />
      <AreasSection heading={`${row.name} across Cambridgeshire`} text="We work throughout Cambridge and the surrounding towns and villages. If you are just outside the places listed here, call us and we will let you know whether we can help." />
      <ClosingCta name={row.name} />
    </div>
  );
}
