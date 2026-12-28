import { BUSINESS, SERVICE_AREAS, SITE_URL, absoluteUrl } from './business';

const BUSINESS_ID = `${SITE_URL}/#business`;

const areaServed = [
  { '@type': 'AdministrativeArea', name: 'Cambridgeshire' },
  ...SERVICE_AREAS.map((name) => ({ '@type': 'Place', name })),
];

/** Facts only: no street address, opening hours, ratings or accreditations are claimed. */
export function businessNode() {
  return {
    '@type': ['Organization', 'LocalBusiness', 'HomeAndConstructionBusiness'],
    '@id': BUSINESS_ID,
    name: BUSINESS.name,
    url: `${SITE_URL}/`,
    logo: absoluteUrl('/logo.webp'),
    image: absoluteUrl('/images/social/home.jpg'),
    telephone: BUSINESS.phoneInternational,
    email: BUSINESS.email,
    address: { '@type': 'PostalAddress', addressLocality: 'Cambridge', addressRegion: 'Cambridgeshire', addressCountry: 'GB' },
    areaServed,
    sameAs: [BUSINESS.facebook],
  };
}

export function websiteNode() {
  return { '@type': 'WebSite', '@id': `${SITE_URL}/#website`, url: `${SITE_URL}/`, name: BUSINESS.name, inLanguage: 'en-GB', publisher: { '@id': BUSINESS_ID } };
}

export function breadcrumbNode(items: { name: string; path: string }[]) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({ '@type': 'ListItem', position: i + 1, name: item.name, item: absoluteUrl(item.path) })),
  };
}

export function serviceNode(service: { name: string; description: string; path: string; image?: string }) {
  return {
    '@type': 'Service',
    '@id': `${absoluteUrl(service.path)}#service`,
    name: service.name,
    serviceType: service.name,
    description: service.description,
    url: absoluteUrl(service.path),
    ...(service.image ? { image: absoluteUrl(service.image) } : {}),
    provider: { '@id': BUSINESS_ID },
    areaServed,
  };
}
