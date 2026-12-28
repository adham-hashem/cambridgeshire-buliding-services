// Single source of truth for the business details shown across the site.
// Only add facts here that are genuinely true: they also feed the structured data.

export const SITE_URL = 'https://www.cambridgeshirebuildingservices.com';

export const BUSINESS = {
  name: 'Cambridgeshire Building Services',
  phone: '07383608438',
  phoneHref: 'tel:07383608438',
  phoneInternational: '+447383608438',
  email: 'cambridgeshirebuildingservices@gmail.com',
  location: 'Cambridge, UK',
  hours: '7 days a week',
  facebook: 'https://www.facebook.com/share/1EFQ3AFoBn',
  googleReview: 'https://g.page/r/Cf4dGoWN_wn0EAE/review',
};

export const SERVICE_AREAS = [
  'Cambridge', 'Ely', 'Huntingdon', 'Peterborough', 'St Ives', 'St Neots', 'Cambourne', 'Wisbech',
  'March', 'Chatteris', 'Whittlesey', 'Ramsey', 'Soham', 'Littleport', 'Sawston', 'Histon',
  'Waterbeach', 'Milton', 'Fulbourn', 'Cherry Hinton', 'Trumpington', 'Girton', 'Cottenham', 'Bar Hill',
];

export function absoluteUrl(path: string): string {
  if (/^https?:\/\//.test(path)) return path;
  return `${SITE_URL}${path === '/' ? '/' : path}`;
}
