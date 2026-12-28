import { useState } from 'react';
import { MoveHorizontal } from 'lucide-react';
import type { ProjectImage } from '../lib/projects';

/** Drag, tap or use the arrow keys to compare two photos. */
export function BeforeAfterSlider({ before, after }: { before: ProjectImage; after: ProjectImage }) {
  const [position, setPosition] = useState(50);
  const label = 'absolute top-3 px-3 py-1 bg-charcoal-900/70 text-white text-[10px] tracking-widest uppercase font-body pointer-events-none';
  const ratio = after.width && after.height ? Math.max(0.8, after.width / after.height) : 4 / 3;

  return (
    <div className="relative w-full overflow-hidden bg-charcoal-100 select-none focus-within:ring-2 focus-within:ring-gold-500" style={{ aspectRatio: String(ratio) }}>
      <img src={after.src} srcSet={after.srcSet} sizes="(min-width: 1024px) 60vw, 100vw" alt={after.alt} width={after.width} height={after.height} loading="lazy" className="absolute inset-0 w-full h-full object-cover" />
      <img src={before.src} srcSet={before.srcSet} sizes="(min-width: 1024px) 60vw, 100vw" alt={before.alt} width={before.width} height={before.height} loading="lazy" className="absolute inset-0 w-full h-full object-cover" style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }} />
      <span className={`${label} left-3`}>Before</span>
      <span className={`${label} right-3`}>After</span>
      <div className="absolute inset-y-0 w-0.5 bg-white pointer-events-none" style={{ left: `${position}%` }}>
        <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white shadow-lg flex items-center justify-center text-navy-800">
          <MoveHorizontal size={18} />
        </span>
      </div>
      <input
        type="range" min={0} max={100} value={position} onChange={(e) => setPosition(Number(e.target.value))}
        aria-label="Compare before and after photos" className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize m-0" style={{ touchAction: 'pan-y' }}
      />
    </div>
  );
}
