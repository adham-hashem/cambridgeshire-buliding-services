import { ArrowRight, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';
import { BUSINESS } from '../lib/business';

const base = 'px-8 py-3.5 font-medium text-[11px] tracking-[0.2em] uppercase transition-all duration-300 font-body inline-flex items-center justify-center gap-2';
const styles = {
  solid: `${base} bg-navy-800 hover:bg-navy-900 text-white hover:shadow-lg`,
  outlineLight: `${base} bg-transparent text-white/80 border border-white/25 hover:border-white/50 hover:text-white`,
  outlineDark: `${base} bg-transparent text-navy-800 border border-navy-200 hover:border-navy-800`,
};

/** Opens the quote form. Passing a service pre-selects it there. */
export function QuoteButton({ service, variant = 'solid', className = '' }: { service?: string; variant?: keyof typeof styles; className?: string }) {
  return (
    <Link to="/contact" state={service ? { service } : undefined} className={`${styles[variant]} ${className}`}>
      Get Free Quote <ArrowRight size={14} />
    </Link>
  );
}

export function CallButton({ variant = 'outlineLight', showNumber = false, className = '' }: { variant?: keyof typeof styles; showNumber?: boolean; className?: string }) {
  return (
    <a href={BUSINESS.phoneHref} aria-label={`Call now on ${BUSINESS.phone}`} className={`${styles[variant]} ${className}`}>
      <Phone size={14} /> Call Now{showNumber && <span className="tracking-wider">{BUSINESS.phone}</span>}
    </a>
  );
}

/** Sticky bar at the bottom of phones and tablets. */
export function MobileContactBar() {
  return (
    <div className="fixed bottom-0 inset-x-0 z-40 lg:hidden bg-white border-t border-charcoal-200 shadow-[0_-4px_16px_rgba(0,0,0,0.08)] pb-[env(safe-area-inset-bottom)]">
      <div className="grid grid-cols-2 gap-2 p-2">
        <CallButton variant="outlineDark" className="!px-2" />
        <QuoteButton className="!px-2" />
      </div>
    </div>
  );
}
