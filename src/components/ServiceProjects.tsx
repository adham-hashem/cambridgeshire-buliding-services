import { useState } from 'react';
import { Calendar, MapPin } from 'lucide-react';
import { BeforeAfterSlider } from './BeforeAfterSlider';
import { Lightbox } from './Lightbox';
import { displayDate, displayLocation, displayTitle, projectImages, type Project, type ProjectImage } from '../lib/projects';

function Thumbnails({ images, onOpen }: { images: ProjectImage[]; onOpen: (image: ProjectImage) => void }) {
  const columns = images.length === 1 ? 'grid-cols-1' : images.length === 2 ? 'grid-cols-2' : 'grid-cols-2 md:grid-cols-3';
  return (
    <div className={`grid gap-3 ${columns}`}>
      {images.map((image) => (
        <button key={image.path} type="button" onClick={() => onOpen(image)} aria-label={`Enlarge photo: ${image.alt}`} className="block overflow-hidden bg-charcoal-100 aspect-[4/3] cursor-zoom-in">
          <img
            src={image.src} srcSet={image.srcSet} sizes={images.length === 1 ? '(min-width: 1024px) 60vw, 100vw' : '(min-width: 768px) 25vw, 50vw'}
            alt={image.alt} width={image.width || 800} height={image.height || 600} loading="lazy" decoding="async"
            className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
          />
        </button>
      ))}
    </div>
  );
}

/** One completed project: comparison sliders for before/after jobs, then its photo gallery. */
export function ProjectShowcase({ project }: { project: Project }) {
  const [open, setOpen] = useState<number | null>(null);
  const { before, after, gallery } = projectImages(project);
  const pairs = Math.min(before.length, after.length);
  const all = [...before, ...after, ...gallery];
  const openImage = (image: ProjectImage) => setOpen(all.findIndex((i) => i.path === image.path));
  const location = displayLocation(project);
  const date = displayDate(project);
  const groups = [
    { label: 'More before photos', images: before.slice(pairs) },
    { label: 'More after photos', images: after.slice(pairs) },
    { label: pairs > 0 ? 'Project photos' : '', images: gallery },
  ].filter((g) => g.images.length > 0);

  return (
    <article id={`project-${project.id}`} className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 scroll-mt-40">
      <div className="lg:col-span-4 space-y-3">
        <h3 className="text-2xl font-light font-display tracking-tight">{displayTitle(project)}</h3>
        <div className="flex flex-wrap gap-4 text-charcoal-500 text-xs font-body">
          {location && <span className="flex items-center gap-1.5"><MapPin size={12} /> {location}</span>}
          {date && <span className="flex items-center gap-1.5"><Calendar size={12} /> {date}</span>}
        </div>
        <p className="text-charcoal-500 text-sm leading-relaxed font-body whitespace-pre-line">{(project.description || project.short_description || '').trim()}</p>
      </div>
      <div className="lg:col-span-8 space-y-5">
        {Array.from({ length: pairs }, (_, i) => <BeforeAfterSlider key={before[i].path} before={before[i]} after={after[i]} />)}
        {groups.map((g) => (
          <div key={g.label || 'gallery'} className="space-y-2">
            {g.label && <p className="text-[11px] tracking-widest uppercase font-body font-medium text-charcoal-500">{g.label}</p>}
            <Thumbnails images={g.images} onOpen={openImage} />
          </div>
        ))}
      </div>
      {open !== null && <Lightbox images={all} index={open} onChange={setOpen} onClose={() => setOpen(null)} />}
    </article>
  );
}
