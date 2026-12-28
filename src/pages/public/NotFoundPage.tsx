import { Link } from 'react-router-dom';
import { CallButton } from '../../components/ContactButtons';
import { Seo } from '../../components/Seo';

export function NotFoundPage() {
  return (
    <section className="min-h-[80vh] flex items-center justify-center px-6 pt-40 pb-20">
      <Seo title="Page Not Found | Cambridgeshire Building Services" description="The page you were looking for could not be found." path="/404" noindex />
      <div className="max-w-xl text-center space-y-6">
        <span className="badge-navy">Error 404</span>
        <h1 className="text-4xl md:text-5xl font-light font-display tracking-tight">We could not find that page</h1>
        <p className="text-charcoal-500 font-body leading-relaxed">It may have moved, or the address may be mistyped. Our services page lists everything we do, or you can call us directly.</p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
          <Link to="/services" className="btn-outline font-body">View All Services</Link>
          <CallButton variant="outlineDark" showNumber />
        </div>
      </div>
    </section>
  );
}
