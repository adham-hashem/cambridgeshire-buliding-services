import { useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Star, Upload, X } from 'lucide-react';
import { ACCEPTED_IMAGE_TYPES, MAX_IMAGE_SIZE } from '../../lib/imageOptimiser';

/** A photo in the form: either already stored (path) or chosen but not yet uploaded (file). */
export interface FormImage {
  id: string;
  preview: string;
  alt: string;
  path?: string;
  file?: File;
}

interface ImageUploaderProps {
  label: string;
  hint?: string;
  images: FormImage[];
  onChange: (update: (images: FormImage[]) => FormImage[]) => void;
  featuredId: string | null;
  onFeature: (id: string) => void;
  onError: (message: string) => void;
}

export function ImageUploader({ label, hint, images, onChange, featuredId, onFeature, onError }: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState<string | null>(null);
  const [over, setOver] = useState(false);

  const addFiles = (files: File[]) => {
    const rejected: string[] = [];
    const accepted = files.filter((file) => {
      if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) rejected.push(`${file.name} is not a JPG, PNG or WEBP photo.`);
      else if (file.size > MAX_IMAGE_SIZE) rejected.push(`${file.name} is larger than 25MB.`);
      else return true;
      return false;
    });
    onError(rejected.join(' '));
    if (accepted.length === 0) return;
    const added = accepted.map((file) => ({ id: crypto.randomUUID(), preview: URL.createObjectURL(file), alt: '', file }));
    onChange((current) => [...current, ...added]);
  };

  const move = (from: number, to: number) => onChange((current) => {
    if (from < 0 || to < 0 || to >= current.length) return current;
    const next = [...current];
    next.splice(to, 0, next.splice(from, 1)[0]);
    return next;
  });

  const remove = (image: FormImage) => {
    if (image.file) URL.revokeObjectURL(image.preview);
    onChange((current) => current.filter((i) => i.id !== image.id));
  };

  const smallButton = 'p-1.5 rounded-md bg-white border border-charcoal-200 text-charcoal-700 hover:border-[#b98545] disabled:opacity-30';

  return (
    <fieldset>
      <legend className="block text-[#1f2937] font-semibold mb-1">{label}</legend>
      {hint && <p className="text-[#6b7280] text-sm mb-3">{hint}</p>}

      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => { if (e.dataTransfer.types.includes('Files')) { e.preventDefault(); setOver(true); } }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); addFiles(Array.from(e.dataTransfer.files)); }}
        className={`w-full border-2 border-dashed rounded-lg p-6 text-center transition-all ${over ? 'border-[#b98545] bg-gold-50' : 'border-charcoal-200 hover:border-[#b98545] hover:bg-cream-50'}`}
      >
        <Upload className="w-7 h-7 text-[#9ca3af] mx-auto mb-2" />
        <span className="block text-[#1f2937] text-sm font-medium">Drop photos here, or tap to choose them</span>
        <span className="block text-[#6b7280] text-xs mt-1">You can select several at once. JPG, PNG or WEBP, up to 25MB each.</span>
      </button>
      <input
        ref={inputRef} type="file" multiple accept="image/jpeg,image/png,image/webp" className="hidden" aria-label={label}
        onChange={(e) => { addFiles(Array.from(e.target.files || [])); e.target.value = ''; }}
      />

      {images.length > 0 && (
        <ul className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-4">
          {images.map((image, index) => {
            const featured = image.id === featuredId;
            return (
              <li
                key={image.id} draggable
                onDragStart={(e) => { setDragging(image.id); e.dataTransfer.effectAllowed = 'move'; }}
                onDragEnd={() => setDragging(null)}
                onDragOver={(e) => { if (dragging) e.preventDefault(); }}
                onDrop={(e) => {
                  if (!dragging) return;
                  e.preventDefault();
                  move(images.findIndex((i) => i.id === dragging), index);
                  setDragging(null);
                }}
                className={`rounded-lg border bg-cream-50 p-2 space-y-2 cursor-grab ${featured ? 'border-[#b98545] ring-1 ring-[#b98545]' : 'border-charcoal-200'} ${dragging === image.id ? 'opacity-40' : ''}`}
              >
                <div className="relative">
                  <img src={image.preview} alt={image.alt || `${label} ${index + 1}`} draggable={false} className="w-full h-28 object-cover rounded-md" />
                  {featured && <span className="absolute top-1.5 left-1.5 badge badge-gold !text-[9px]">Featured</span>}
                </div>
                <div className="flex items-center justify-between gap-1">
                  <button type="button" className={smallButton} title="Move earlier" aria-label="Move earlier" disabled={index === 0} onClick={() => move(index, index - 1)}><ArrowLeft size={14} /></button>
                  <button type="button" className={smallButton} title="Use as featured photo" aria-label="Use as featured photo" aria-pressed={featured} onClick={() => onFeature(image.id)}>
                    <Star size={14} className={featured ? 'text-[#b98545] fill-[#b98545]' : ''} />
                  </button>
                  <button type="button" className={smallButton} title="Remove photo" aria-label="Remove photo" onClick={() => remove(image)}><X size={14} className="text-red-500" /></button>
                  <button type="button" className={smallButton} title="Move later" aria-label="Move later" disabled={index === images.length - 1} onClick={() => move(index, index + 1)}><ArrowRight size={14} /></button>
                </div>
                <input
                  type="text" value={image.alt} placeholder="Describe photo (optional)" aria-label={`Description of photo ${index + 1}`}
                  onChange={(e) => { const alt = e.target.value; onChange((current) => current.map((i) => (i.id === image.id ? { ...i, alt } : i))); }}
                  className="w-full text-xs bg-white border border-charcoal-200 rounded-md px-2 py-1.5 focus:outline-none focus:border-navy-800"
                />
              </li>
            );
          })}
        </ul>
      )}
    </fieldset>
  );
}
