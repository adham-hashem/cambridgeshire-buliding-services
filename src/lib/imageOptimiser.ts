import { supabase } from './supabase';
import type { ImageMeta } from './projects';

export const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const MAX_IMAGE_SIZE = 25 * 1024 * 1024;
const WIDTHS = [480, 960, 1600];
const QUALITY = 0.82;

export function slugify(text: string): string {
  return text.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60).replace(/-+$/, '');
}

function encode(canvas: HTMLCanvasElement, type: string): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, type, QUALITY));
}

async function resize(bitmap: ImageBitmap, width: number): Promise<{ blob: Blob; width: number; height: number }> {
  const height = Math.max(1, Math.round((bitmap.height * width) / bitmap.width));
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('This browser could not process the photo.');
  context.imageSmoothingQuality = 'high';
  context.fillStyle = '#ffffff';
  context.fillRect(0, 0, width, height);
  context.drawImage(bitmap, 0, 0, width, height);
  // Browsers that cannot write WebP silently return PNG, which is far too large for photos.
  let blob = await encode(canvas, 'image/webp');
  if (!blob || blob.type !== 'image/webp') blob = await encode(canvas, 'image/jpeg');
  if (!blob) throw new Error('This browser could not process the photo.');
  return { blob, width, height };
}

/**
 * Compresses a photo in the browser, creates smaller copies for phones and uploads them all
 * under a descriptive name. Returns the main path and the details stored with the project.
 */
export async function optimiseAndUpload(source: Blob, folder: string, baseName: string): Promise<{ path: string; meta: ImageMeta }> {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(source, { imageOrientation: 'from-image' });
  } catch {
    throw new Error('A photo could not be read. Please use a JPG, PNG or WEBP file.');
  }
  const uploaded: { w: number; h: number; path: string }[] = [];
  try {
    const largest = Math.min(WIDTHS[WIDTHS.length - 1], bitmap.width);
    const widths = [...WIDTHS.filter((w) => w < largest), largest];
    const id = Math.random().toString(36).slice(2, 8);
    for (const target of widths) {
      const { blob, width, height } = await resize(bitmap, target);
      const path = `${folder}/${baseName}-${id}-${width}.${blob.type === 'image/webp' ? 'webp' : 'jpg'}`;
      const { error } = await supabase.storage.from('media').upload(path, blob, { cacheControl: '31536000', contentType: blob.type, upsert: false });
      if (error) throw new Error(`Upload failed: ${error.message}`);
      uploaded.push({ w: width, h: height, path });
    }
  } catch (error) {
    if (uploaded.length) await supabase.storage.from('media').remove(uploaded.map((u) => u.path));
    throw error;
  } finally {
    bitmap.close();
  }
  const main = uploaded.pop()!;
  return { path: main.path, meta: { w: main.w, h: main.h, variants: uploaded.map(({ w, path }) => ({ w, path })) } };
}
