import { Helmet } from 'react-helmet-async';
import { BUSINESS, absoluteUrl } from '../lib/business';

interface SeoProps {
  title: string;
  description: string;
  /** Canonical path, e.g. "/services". */
  path: string;
  image?: string;
  noindex?: boolean;
  jsonLd?: object[];
}

export function Seo({ title, description, path, image = '/images/social/home.jpg', noindex, jsonLd }: SeoProps) {
  const url = absoluteUrl(path);
  return (
    <Helmet>
      <title>{title}</title>
      <meta name="description" content={description} />
      {noindex ? <meta name="robots" content="noindex" /> : <meta name="robots" content="index, follow, max-image-preview:large" />}
      {!noindex && <link rel="canonical" href={url} />}
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content={BUSINESS.name} />
      <meta property="og:locale" content="en_GB" />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={absoluteUrl(image)} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta name="twitter:card" content="summary_large_image" />
      {jsonLd && <script type="application/ld+json">{JSON.stringify({ '@context': 'https://schema.org', '@graph': jsonLd })}</script>}
    </Helmet>
  );
}
