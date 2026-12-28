import { supabase } from './supabase';
import { SERVICE_AREAS } from './business';
import { findServiceBySlug } from '../data/services';

export interface ImageMeta {
  w?: number;
  h?: number;
  alt?: string;
  /** Smaller copies created at upload time, used for srcset. */
  variants?: { w: number; path: string }[];
}

export type ProjectType = 'gallery' | 'before_after';

export interface Project {
  id: string;
  title: string;
  description: string | null;
  short_description: string | null;
  category: string | null;
  service_type: string | null;
  service_slug?: string | null;
  project_type?: ProjectType | null;
  location: string | null;
  completion_date: string | null;
  cover_image_path: string | null;
  gallery_paths: string[] | null;
  before_image_path: string | null;
  after_image_path: string | null;
  before_image_paths?: string[] | null;
  after_image_paths?: string[] | null;
  image_meta?: Record<string, ImageMeta> | null;
  status: string;
  featured: boolean;
  seo_title: string | null;
  seo_description: string | null;
  created_at: string;
  updated_at?: string;
}

export interface ProjectImage {
  path: string;
  src: string;
  srcSet?: string;
  width?: number;
  height?: number;
  alt: string;
}

export function mediaUrl(path: string): string {
  return supabase.storage.from('media').getPublicUrl(path).data.publicUrl;
}

const unique = (paths: (string | null | undefined)[]) => [...new Set(paths.filter(Boolean) as string[])];

/** Image paths by role. Understands projects saved before multi-image before/after existed. */
export function projectPaths(p: Project) {
  const before = unique(p.before_image_paths?.length ? p.before_image_paths : [p.before_image_path]);
  const after = unique(p.after_image_paths?.length ? p.after_image_paths : [p.after_image_path]);
  const gallery = unique([p.cover_image_path, ...(p.gallery_paths || [])]).filter((x) => !before.includes(x) && !after.includes(x));
  return { before, after, gallery };
}

/** "Ely,UK" -> "Ely" */
export function displayLocation(p: Pick<Project, 'location'>): string {
  return (p.location || '').replace(/,?\s*(UK|United Kingdom)\s*$/i, '').trim();
}

/** Projects titled with only a town name read better with the service in front. */
export function displayTitle(p: Pick<Project, 'title' | 'service_slug'>): string {
  const title = p.title.trim();
  const town = SERVICE_AREAS.find((a) => a.toLowerCase() === title.toLowerCase());
  const service = findServiceBySlug(p.service_slug);
  return town && service ? `${service.name} in ${town}` : title;
}

export function displayDate(p: Pick<Project, 'completion_date'>): string {
  if (!p.completion_date) return '';
  const date = new Date(p.completion_date);
  if (Number.isNaN(date.getTime()) || date.getFullYear() < 2000) return '';
  return date.toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' });
}

/** Alt text built from the real project details; used when no custom description was entered. */
export function defaultAlt(title: string, location: string, role: 'before' | 'after' | 'gallery', position: number, total: number): string {
  const place = location && !title.toLowerCase().includes(location.split(',')[0].toLowerCase()) ? `, ${location}` : '';
  const prefix = role === 'before' ? 'Before: ' : role === 'after' ? 'After: ' : '';
  return `${prefix}${title}${place}${total > 1 ? ` (photo ${position} of ${total})` : ''}`;
}

function toImage(p: Project, path: string, role: 'before' | 'after' | 'gallery', index: number, total: number): ProjectImage {
  const meta = p.image_meta?.[path];
  const sizes = [...(meta?.variants || [])];
  if (meta?.w) sizes.push({ w: meta.w, path });
  return {
    path,
    src: mediaUrl(path),
    srcSet: sizes.length > 1 ? sizes.sort((a, b) => a.w - b.w).map((v) => `${mediaUrl(v.path)} ${v.w}w`).join(', ') : undefined,
    width: meta?.w,
    height: meta?.h,
    alt: meta?.alt || defaultAlt(displayTitle(p), displayLocation(p), role, index + 1, total),
  };
}

export function projectImages(p: Project) {
  const { before, after, gallery } = projectPaths(p);
  return {
    before: before.map((x, i) => toImage(p, x, 'before', i, before.length)),
    after: after.map((x, i) => toImage(p, x, 'after', i, after.length)),
    gallery: gallery.map((x, i) => toImage(p, x, 'gallery', i, gallery.length)),
  };
}

export function coverImage(p: Project): ProjectImage | null {
  const { before, after, gallery } = projectImages(p);
  const all = [...gallery, ...after, ...before];
  return all.find((i) => i.path === p.cover_image_path) || all[0] || null;
}

export async function fetchServiceProjects(serviceSlug: string): Promise<Project[] | null> {
  const { data, error } = await supabase.from('projects').select('*')
    .eq('status', 'published').eq('service_slug', serviceSlug)
    .order('featured', { ascending: false }).order('created_at', { ascending: false });
  return error ? null : (data as Project[]);
}

/** Ask the server to rebuild the static pages and sitemap after a public change. Never blocks the dashboard. */
export async function requestSiteRefresh(): Promise<void> {
  try {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return;
    await fetch('/api/refresh-site', { method: 'POST', headers: { Authorization: `Bearer ${session.access_token}` } });
  } catch {
    // The live pages load projects from the database anyway, so a failed refresh is not an error for the admin.
  }
}
