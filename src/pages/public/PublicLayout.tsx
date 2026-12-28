import { useState, useEffect } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { Menu, X, Phone, Mail as MailIcon, MapPin, Instagram, Facebook, Clock, Star } from 'lucide-react';
import { MobileContactBar } from '../../components/ContactButtons';
import { CATEGORY_ORDER, SERVICES, servicePath } from '../../data/services';
import { BUSINESS } from '../../lib/business';

export function PublicLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => { setMobileOpen(false); setServicesOpen(false); }, [location.pathname]);

  const onServicePage = location.pathname.startsWith('/services') || SERVICES.some((s) => servicePath(s.slug) === location.pathname);
  const isActive = (path: string) => (path === '/services' ? onServicePage : location.pathname === path);

  const navLinks = [
    { label: 'Home', href: '/' },
    { label: 'Services', href: '/services' },
    { label: 'Projects', href: '/portfolio' },
    { label: 'About Us', href: '/about' },
    { label: 'Journal', href: '/journal' },
    { label: 'Contact', href: '/contact' },
  ];

  const announcementMessages = [
  'From small repairs to complete home renovations.',
  'Specialists in tiling, flooring & wooden fencing.',
  'No project is too small or too large.',
  'Free quotations with no obligation.',
];

  const { phone, email, location: address, name: companyName, hours } = BUSINESS;

  const footerServices = ['kitchen-renovation-cambridge', 'bathroom-renovation-cambridge', 'tiling-services-cambridge', 'upvc-window-installation-cambridge', 'driveway-installation-cambridge', 'patio-installation-cambridge', 'property-maintenance-cambridge'];

  return (
    <div className="bg-cream-50 min-h-screen flex flex-col">
      {/* Top Bar removed by user request */}

      {/* Main Navigation */}
      <nav
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-500 ${
          scrolled
            ? 'bg-white/95 backdrop-blur-lg border-b border-charcoal-200/60 shadow-[0_1px_0_0_rgba(0,0,0,0.04)]'
            : 'bg-cream-50/80 backdrop-blur-md border-b border-charcoal-200/30'
        }`}
      >
        <div className="relative">
        <div className="max-w-7xl mx-auto px-6 md:px-10 flex items-center justify-between h-20 md:h-[90px]">
          {/* Logo */}
          <Link to="/" className="flex items-center group relative z-10">
            <img
              src="/logo-transparent.webp"
              alt={companyName}
              width={330}
              height={280}
              fetchPriority="high"
              className="h-20 md:h-24 w-auto object-contain transition-opacity duration-300 group-hover:opacity-80"
            />
          </Link>

          {/* Desktop Menu */}
          <div className="hidden lg:flex items-center gap-1">
            {navLinks.map((link) => {
              const item = (
              <Link
                key={link.href}
                to={link.href}
                aria-haspopup={link.href === '/services' ? 'true' : undefined}
                aria-expanded={link.href === '/services' ? servicesOpen : undefined}
                className={`relative px-3 xl:px-4 py-2 text-[12px] tracking-widest uppercase font-medium transition-colors duration-300 font-body group ${
                  isActive(link.href)
                    ? 'text-charcoal-900'
                    : 'text-charcoal-500 hover:text-charcoal-900'
                }`}
              >
                {link.label}
                <span className={`absolute bottom-0 left-4 right-4 h-px bg-gold-500 transition-all duration-300 ${isActive(link.href) ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'}`} style={{ transformOrigin: 'left' }} />
              </Link>
              );
              if (link.href !== '/services') return item;
              return (
                <div
                  key={link.href}
                  className="flex"
                  onMouseEnter={() => setServicesOpen(true)}
                  onMouseLeave={() => setServicesOpen(false)}
                  onFocus={() => setServicesOpen(true)}
                  onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setServicesOpen(false); }}
                  onKeyDown={(e) => { if (e.key === 'Escape') setServicesOpen(false); }}
                >
                  {item}
                  <div className={`absolute left-0 right-0 top-full z-50 bg-white border-t border-b border-charcoal-200 shadow-xl transition-opacity duration-200 ${servicesOpen ? 'visible opacity-100' : 'invisible opacity-0'}`}>
                    <div className="max-w-7xl mx-auto px-10 py-8 grid grid-cols-3 xl:grid-cols-6 gap-8">
                      {CATEGORY_ORDER.map((category) => (
                        <div key={category}>
                          <p className="text-gold-600 text-[11px] tracking-widest uppercase font-semibold font-body mb-3">{category}</p>
                          <ul className="space-y-2">
                            {SERVICES.filter((s) => s.category === category).map((s) => (
                              <li key={s.slug}>
                                <Link to={servicePath(s.slug)} className="text-charcoal-500 hover:text-navy-800 text-[13px] leading-snug font-body transition-colors">{s.name}</Link>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* CTA */}
          <div className="hidden lg:flex items-center gap-3 xl:gap-5">
            <a href={BUSINESS.phoneHref} aria-label={`Call now on ${phone}`} className="flex items-center gap-2 text-navy-800 hover:text-gold-600 text-sm font-semibold font-body whitespace-nowrap transition-colors duration-300">
              <Phone size={15} /> {phone}
            </a>
            <Link
              to="/contact"
              className="flex items-center gap-2 px-4 xl:px-5 py-2.5 bg-navy-800 hover:bg-gold-500 text-white text-[11px] tracking-widest uppercase font-medium whitespace-nowrap transition-all duration-300 font-body"
            >
              Get Free Quote
            </Link>
          </div>

          {/* Mobile: number and menu toggle */}
          <div className="flex items-center gap-2 lg:hidden">
          <a href={BUSINESS.phoneHref} aria-label={`Call now on ${phone}`} className="flex items-center gap-1.5 text-navy-800 text-sm font-semibold font-body whitespace-nowrap">
            <Phone size={15} /> {phone}
          </a>
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="p-2 transition-colors"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X size={20} className="text-charcoal-900" /> : <Menu size={20} className="text-charcoal-900" />}
          </button>
          </div>
        </div>
        </div>

        {/* Mobile Menu */}
        <div className={`lg:hidden transition-all duration-500 overflow-hidden ${mobileOpen ? 'max-h-[500px] opacity-100' : 'max-h-0 opacity-0 invisible'}`}>
          <div className="border-t border-charcoal-200 bg-white">
            <div className="max-w-7xl mx-auto px-6 py-6 space-y-1">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  to={link.href}
                  className={`block px-4 py-3 text-[12px] tracking-widest uppercase font-medium font-body transition-colors ${
                    isActive(link.href) ? 'text-charcoal-900 bg-cream-100' : 'text-charcoal-500 hover:text-charcoal-900 hover:bg-cream-50'
                  }`}
                >
                  {link.label}
                </Link>
              ))}
              <div className="pt-4 border-t border-charcoal-100 mt-2">
                <Link to="/contact" className="block text-center px-5 py-3 bg-navy-800 hover:bg-gold-500 text-white text-[11px] tracking-widest uppercase font-medium font-body transition-all duration-300">
                  Get Free Quote
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Announcement Ticker */}
        <div className="relative overflow-hidden bg-navy-800 border-t border-navy-700/50">
          <div className="flex whitespace-nowrap w-max animate-marquee hover:[animation-play-state:paused]">
            {[...announcementMessages, ...announcementMessages].map((msg, i) => (
              <span key={i} className="inline-flex items-center gap-3 px-8 py-2 text-[11px] tracking-[0.2em] uppercase font-body font-medium text-cream-100/90">
                <span className="text-gold-400 text-[8px]">◆</span>
                {msg}
              </span>
            ))}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-grow">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="bg-charcoal-900 text-charcoal-300">
        <div className="max-w-7xl mx-auto px-6 md:px-10 py-20 md:py-28">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 lg:gap-8">
            {/* Brand */}
            <div className="lg:col-span-4 space-y-6">
              <Link to="/" className="inline-block">
                <img
                  src="/logo-transparent.webp"
                  alt={companyName}
                  width={330}
                  height={280}
                  loading="lazy"
                  className="h-16 w-auto brightness-0 invert opacity-80"
                />
              </Link>
              <p className="text-charcoal-400 text-sm leading-relaxed font-body max-w-xs">
                Professional building, renovation, and property improvement services. From kitchens and bathrooms to tiling, flooring, driveways and landscaping — we deliver exceptional workmanship across Cambridgeshire.
              </p>
              <div className="flex flex-col gap-5 pt-1">
                <div className="flex items-center gap-3">
                  <a href="https://www.instagram.com" target="_blank" rel="noreferrer" className="w-9 h-9 flex items-center justify-center border border-charcoal-700 hover:border-charcoal-500 hover:text-white transition-all duration-300" aria-label="Visit our Instagram page">
                    <Instagram size={14} />
                  </a>
                  <a href={BUSINESS.facebook} target="_blank" rel="noreferrer" className="w-9 h-9 flex items-center justify-center border border-charcoal-700 hover:border-charcoal-500 hover:text-white transition-all duration-300" aria-label="Visit our Facebook page">
                    <Facebook size={14} />
                  </a>
                </div>
                <a href={BUSINESS.googleReview} target="_blank" rel="noreferrer" className="inline-flex items-center gap-3 px-4 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-white text-sm font-body transition-all group w-fit">
                  <img src="https://upload.wikimedia.org/wikipedia/commons/c/c1/Google_%22G%22_logo.svg" alt="Google" width={16} height={16} loading="lazy" className="w-4 h-4 bg-white rounded-full p-[2px]" />
                  <span className="font-medium">Review us on Google</span>
                  <div className="flex text-yellow-400 gap-0.5 ml-1">
                    <Star size={12} fill="currentColor" />
                    <Star size={12} fill="currentColor" />
                    <Star size={12} fill="currentColor" />
                    <Star size={12} fill="currentColor" />
                    <Star size={12} fill="currentColor" />
                  </div>
                </a>
              </div>
            </div>

            {/* Navigation */}
            <div className="lg:col-span-2 space-y-5">
              <p className="text-white text-[11px] tracking-widest uppercase font-semibold font-body">Navigation</p>
              <div className="space-y-3">
                {navLinks.map((link) => (
                  <Link key={link.href} to={link.href} className="block text-charcoal-400 hover:text-white text-sm font-body transition-colors duration-300 font-medium">
                    {link.label}
                  </Link>
                ))}
              </div>
            </div>

            {/* Services */}
            <div className="lg:col-span-3 space-y-5">
              <p className="text-white text-[11px] tracking-widest uppercase font-semibold font-body">Services</p>
              <div className="space-y-3">
                {footerServices.map((slug) => {
                  const service = SERVICES.find((s) => s.slug === slug)!;
                  return (
                    <Link key={slug} to={servicePath(slug)} className="block text-charcoal-400 hover:text-white text-sm font-body transition-colors duration-300 font-medium">
                      {slug === 'property-maintenance-cambridge' ? 'Property Maintenance' : service.name}
                    </Link>
                  );
                })}
                <Link to="/services" className="block text-white hover:text-gold-400 text-sm font-body transition-colors duration-300 font-medium">All 24 services</Link>
              </div>
            </div>

            {/* Contact */}
            <div className="lg:col-span-3 space-y-5">
              <p className="text-white text-[11px] tracking-widest uppercase font-semibold font-body">Get in Touch</p>
              <div className="space-y-3">
                <a href={BUSINESS.phoneHref} className="flex items-center gap-2.5 text-white hover:text-gold-400 text-base font-semibold font-body transition-colors duration-300">
                  <Phone size={13} className="flex-shrink-0" /> {phone}
                </a>
                {email && (
                  <a href={`mailto:${email}`} className="flex items-center gap-2.5 text-charcoal-400 hover:text-white text-sm font-body transition-colors duration-300">
                    <MailIcon size={13} className="flex-shrink-0" /> <span className="min-w-0 [overflow-wrap:anywhere]">{email}</span>
                  </a>
                )}
                <div className="flex items-start gap-2.5 text-charcoal-400 text-sm font-body">
                  <MapPin size={13} className="flex-shrink-0 mt-0.5" /> {address}
                </div>
                <div className="flex items-start gap-2.5 text-charcoal-400 text-sm font-body">
                  <Clock size={13} className="flex-shrink-0 mt-0.5" /> {hours}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-charcoal-800">
          <div className="max-w-7xl mx-auto px-6 md:px-10 py-6 flex flex-col md:flex-row items-center justify-between gap-3">
            <p className="text-charcoal-400 text-[11px] tracking-wider font-body" suppressHydrationWarning>&copy; {new Date().getFullYear()} {companyName}. All rights reserved.</p>
            <div className="flex items-center gap-6 text-[11px] tracking-wider text-charcoal-400 font-body">
              <Link to="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link>
              <Link to="/terms" className="hover:text-white transition-colors">Terms of Service</Link>
            </div>
          </div>
        </div>

        {/* Designer Credit */}
        <div className="border-t border-charcoal-800">
          <div className="max-w-7xl mx-auto px-6 md:px-10 py-4 max-[359px]:pb-20 flex items-center justify-center gap-1 text-[11px] tracking-wider text-charcoal-400 font-body">
            <span>Website Designed &amp; Developed by</span>
            <a href="https://www.facebook.com/share/1UFbnuZoKD/" target="_blank" rel="noopener noreferrer" className="p-1.5 hover:text-white transition-colors duration-300" aria-label="Visit the website designer's Facebook page">
              <Facebook size={14} />
            </a>
          </div>
        </div>
      </footer>

      {/* Sticky contact bar - phones and tablets. The spacer keeps the footer clear of it. */}
      <div className="h-[66px] lg:hidden bg-charcoal-900" aria-hidden="true" />
      <MobileContactBar />
    </div>
  );
}
