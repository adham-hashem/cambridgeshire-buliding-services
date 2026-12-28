import { useCallback, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import type { ProjectImage } from '../lib/projects';

interface LightboxProps {
  images: ProjectImage[];
  index: number;
  onChange: (index: number) => void;
  onClose: () => void;
}

export function Lightbox({ images, index, onChange, onClose }: LightboxProps) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const touchX = useRef(0);
  const image = images[index];
  const go = useCallback((step: number) => onChange((index + step + images.length) % images.length), [index, images.length, onChange]);

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = overflow;
      opener?.focus?.();
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowLeft') go(-1);
      else if (e.key === 'ArrowRight') go(1);
      else if (e.key === 'Tab') {
        const buttons = [...(dialogRef.current?.querySelectorAll('button') || [])];
        const at = buttons.indexOf(document.activeElement as HTMLButtonElement);
        e.preventDefault();
        buttons[(at + (e.shiftKey ? -1 : 1) + buttons.length) % buttons.length]?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [go, onClose]);

  if (!image) return null;
  const control = 'absolute p-3 bg-white/90 hover:bg-white rounded-full text-charcoal-900 transition-all';

  return createPortal(
    <div
      ref={dialogRef} role="dialog" aria-modal="true" aria-label="Project photos"
      className="fixed inset-0 z-[60] bg-charcoal-900/95 flex flex-col items-center justify-center p-4 animate-fade-in"
      onClick={onClose}
      onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => {
        const dx = e.changedTouches[0].clientX - touchX.current;
        if (Math.abs(dx) > 50 && images.length > 1) go(dx > 0 ? -1 : 1);
      }}
    >
      <img
        key={image.path} src={image.src} srcSet={image.srcSet} sizes="100vw" alt={image.alt} width={image.width} height={image.height}
        className="max-w-full max-h-[80vh] w-auto h-auto object-contain" onClick={(e) => e.stopPropagation()}
      />
      <p className="text-white/80 text-sm font-body mt-4 text-center max-w-2xl">{image.alt}</p>
      <button ref={closeRef} type="button" aria-label="Close photos" className={`${control} top-4 right-4`} onClick={onClose}><X size={20} /></button>
      {images.length > 1 && (
        <>
          <button type="button" aria-label="Previous photo" className={`${control} left-4 top-1/2 -translate-y-1/2`} onClick={(e) => { e.stopPropagation(); go(-1); }}><ArrowLeft size={20} /></button>
          <button type="button" aria-label="Next photo" className={`${control} right-4 top-1/2 -translate-y-1/2`} onClick={(e) => { e.stopPropagation(); go(1); }}><ArrowRight size={20} /></button>
        </>
      )}
    </div>,
    document.body,
  );
}
