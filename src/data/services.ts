// The 24 core services. This light registry is used for navigation, links and the admin
// dropdown; the long page copy lives in ./service-content and is loaded per page.

export interface ServiceContent {
  metaTitle: string;
  metaDescription: string;
  h1: string;
  lead: string;
  imageAlt: string;
  intro: string[];
  details: { heading: string; paragraphs: string[] };
  work: { heading: string; items: { title: string; text: string }[] };
  benefits: { heading: string; items: { title: string; text: string }[] };
  process: { heading: string; steps: { title: string; text: string }[] };
  areas: { heading: string; text: string };
  faqs: { q: string; a: string }[];
  related: string[];
}

export interface ServiceDef {
  /** Public URL: /{slug} */
  slug: string;
  /** Must match services.name in the database (also names the round icon image). */
  name: string;
  /** Slug seeded in the database before the public pages existed. */
  dbSlug: string;
  category: string;
  summary: string;
}

export const CATEGORY_ORDER = [
  'General Building', 'Kitchen & Bathroom', 'Tiling & Flooring',
  'Painting & Decorating', 'Doors & Windows', 'Outdoor & Exterior',
];

export const SERVICES: ServiceDef[] = [
  { slug: 'garage-conversion-cambridge', dbSlug: 'garage-conversion', name: 'Garage Conversion', category: 'General Building', summary: 'Turn an underused garage into a warm, usable room, from insulation and floor levels to plastering and finishing.' },
  { slug: 'property-maintenance-cambridge', dbSlug: 'property-maintenance-and-repairs', name: 'Property Maintenance & Repairs Before Sale or Letting', category: 'General Building', summary: 'Repairs, redecoration and snagging that get a house or flat ready for viewings, tenants or handover.' },
  { slug: 'skirting-board-fitting-cambridge', dbSlug: 'skirting-board-installation', name: 'Skirting Board Installation', category: 'General Building', summary: 'New skirting and architrave, scribed to the floor, tightly jointed and ready for paint.' },
  { slug: 'water-leak-repair-cambridge', dbSlug: 'water-leak-repairs', name: 'Water Leak Repairs', category: 'General Building', summary: 'Leaking pipes, taps, wastes and seals traced and repaired, with the damaged finishes put right too.' },
  { slug: 'kitchen-renovation-cambridge', dbSlug: 'kitchen-renovations', name: 'Kitchen Renovations', category: 'Kitchen & Bathroom', summary: 'Full kitchen renovations covering strip-out, units, worktops, splashbacks, flooring and decorating.' },
  { slug: 'bathroom-renovation-cambridge', dbSlug: 'bathroom-renovations', name: 'Bathroom Renovations', category: 'Kitchen & Bathroom', summary: 'Complete bathroom refurbishment by one team: strip-out, plumbing, waterproofing, tiling and fitting.' },
  { slug: 'bath-installation-cambridge', dbSlug: 'bathtub-installation', name: 'Bathtub Installation', category: 'Kitchen & Bathroom', summary: 'New and replacement baths fitted level, supported properly and sealed so they stay watertight.' },
  { slug: 'toilet-installation-cambridge', dbSlug: 'toilet-installation', name: 'Toilet Installation', category: 'Kitchen & Bathroom', summary: 'Close-coupled, back-to-wall and wall-hung toilets supplied with sound connections and a solid fix.' },
  { slug: 'wash-basin-installation-cambridge', dbSlug: 'wash-basin-installation', name: 'Wash Basin Installation', category: 'Kitchen & Bathroom', summary: 'Pedestal, wall-hung, countertop and vanity basins fitted with taps, wastes and neat sealing.' },
  { slug: 'tiling-services-cambridge', dbSlug: 'tile-installation', name: 'Tile Installation', category: 'Tiling & Flooring', summary: 'Ceramic, porcelain, mosaic and natural stone tiling for homes and commercial spaces, inside and out.' },
  { slug: 'floor-tiling-cambridge', dbSlug: 'floor-tiling', name: 'Floor Tiling', category: 'Tiling & Flooring', summary: 'Hard-wearing tiled floors laid flat on a properly prepared base, including over underfloor heating.' },
  { slug: 'vinyl-flooring-cambridge', dbSlug: 'vinyl-flooring-installation', name: 'Vinyl Flooring Installation', category: 'Tiling & Flooring', summary: 'Luxury vinyl tile, click plank and sheet vinyl laid over a smooth, dry and level subfloor.' },
  { slug: 'wall-tiling-cambridge', dbSlug: 'wall-tiling', name: 'Wall Tiling', category: 'Tiling & Flooring', summary: 'Splashbacks, shower walls and feature walls set out carefully and finished with crisp grout lines.' },
  { slug: 'interior-painting-cambridge', dbSlug: 'interior-house-painting', name: 'Interior House Painting', category: 'Painting & Decorating', summary: 'Walls, ceilings and woodwork prepared properly and painted for a clean, lasting finish.' },
  { slug: 'wallpaper-hanging-cambridge', dbSlug: 'wallpaper-installation', name: 'Wallpaper Installation', category: 'Painting & Decorating', summary: 'Old paper stripped, walls prepared and new wallpaper hung with patterns matched and seams tight.' },
  { slug: 'external-door-fitting-cambridge', dbSlug: 'external-door-installation', name: 'External Door Installation', category: 'Doors & Windows', summary: 'Front, back and side doors hung square, weather-sealed and fitted with secure locks.' },
  { slug: 'internal-door-fitting-cambridge', dbSlug: 'internal-door-installation', name: 'Internal Door Installation', category: 'Doors & Windows', summary: 'Internal doors trimmed, hung and fitted with hinges, handles and latches for an even, quiet close.' },
  { slug: 'upvc-window-installation-cambridge', dbSlug: 'upvc-window-installation', name: 'uPVC Window Installation', category: 'Doors & Windows', summary: 'Replacement uPVC windows measured, fitted and sealed for warmer, quieter and more secure rooms.' },
  { slug: 'artificial-grass-cambridge', dbSlug: 'artificial-grass-installation', name: 'Artificial Grass Installation', category: 'Outdoor & Exterior', summary: 'Free-draining artificial lawns laid on a compacted base with secure edges and hidden joints.' },
  { slug: 'block-paving-cambridge', dbSlug: 'block-paving-installation', name: 'Block Paving Installation', category: 'Outdoor & Exterior', summary: 'Block-paved drives, paths and forecourts with solid edging and a base built to carry the load.' },
  { slug: 'patio-installation-cambridge', dbSlug: 'patio-installation', name: 'Patio Installation', category: 'Outdoor & Exterior', summary: 'Porcelain, sandstone and concrete patios laid on a full bed with falls that carry rain away.' },
  { slug: 'driveway-installation-cambridge', dbSlug: 'driveway-installation', name: 'Driveway Installation', category: 'Outdoor & Exterior', summary: 'New and replacement driveways planned around parking, drainage and the way your frontage is used.' },
  { slug: 'turf-laying-cambridge', dbSlug: 'natural-turf-installation', name: 'Natural Turf Installation', category: 'Outdoor & Exterior', summary: 'Fresh turf laid on cultivated, levelled soil so it roots quickly and stays even.' },
  { slug: 'wooden-fence-installation-cambridge', dbSlug: 'wooden-fence-installation', name: 'Wooden Fence Installation', category: 'Outdoor & Exterior', summary: 'Closeboard, panel and picket fencing with firmly set posts, plus gates and repairs.' },
];

export const servicePath = (slug: string) => `/${slug}`;
export const serviceIcon = (name: string) => `/services images/${name}.webp`;
export const serviceImage = (slug: string, width: 480 | 800) => `/images/services/${slug}-${width}.webp`;
export const serviceSocialImage = (slug: string) => `/images/social/${slug}.jpg`;

export function findServiceBySlug(slug: string | null | undefined): ServiceDef | undefined {
  return slug ? SERVICES.find((s) => s.slug === slug) : undefined;
}

export interface ServiceRow {
  id: string;
  name: string;
  description: string | null;
  category: string | null;
  slug: string | null;
  image_path?: string | null;
  featured?: boolean;
  published?: boolean;
  seo_title?: string | null;
  seo_description?: string | null;
}

/** Match a database row to one of the 24 core pages (survives a rename in the dashboard). */
export function coreServiceFor(row: { name: string; slug?: string | null }): ServiceDef | undefined {
  return SERVICES.find((s) => s.dbSlug === row.slug || s.slug === row.slug || s.name === row.name);
}

/** Public URL of any service, including extra ones added later from the dashboard. */
export function pathForServiceRow(row: { name: string; slug?: string | null }): string {
  const core = coreServiceFor(row);
  if (core) return servicePath(core.slug);
  return row.slug ? `/services/${encodeURIComponent(row.slug)}` : '/services';
}
