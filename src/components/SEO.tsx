import { Helmet } from 'react-helmet-async';
import { useSettings } from '../contexts/SettingsContext';

interface SEOProps {
  title?: string;
  description?: string;
  image?: string;
  url?: string;
  type?: string;
  structuredData?: Record<string, unknown>;
}

const DEFAULT_TITLE = 'Tamazirtino | Explore Morocco';
const DEFAULT_DESCRIPTION =
  'Discover the best tours, destinations, and attractions across Morocco with Tamazirtino.';
const SITE_NAME = 'Tamazirtino';
const BRAND_COLOR = '#FF5533';

export default function SEO({
  title = DEFAULT_TITLE,
  description = DEFAULT_DESCRIPTION,
  image,
  url,
  type = 'website',
  structuredData,
}: SEOProps) {
  const { language } = useSettings();
  const locale = language === 'ar' ? 'ar_SA' : 'en_US';
  const localeAlternate = language === 'ar' ? 'en_US' : 'ar_SA';

  const canonicalUrl = url || (typeof window !== 'undefined'
    ? window.location.origin + window.location.pathname.replace(/\/+$/, '')
    : '');

  return (
    <Helmet>
      {/* Primary */}
      <title>{title}</title>
      <meta name="description" content={description} />
      <meta name="theme-color" content={BRAND_COLOR} />

      {/* Open Graph */}
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:type" content={type} />
      <meta property="og:site_name" content={SITE_NAME} />
      {image && <meta property="og:image" content={image} />}
      {canonicalUrl && <meta property="og:url" content={canonicalUrl} />}

      {/* Twitter Card */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      {image && <meta name="twitter:image" content={image} />}

      {/* Additional OG tags */}
      <meta property="og:locale" content={locale} />
      <meta property="og:locale:alternate" content={localeAlternate} />

      {/* Canonical */}
      <link rel="canonical" href={canonicalUrl} />

      {/* Default Organization schema */}
      <script type="application/ld+json">
        {JSON.stringify({
          "@context": "https://schema.org",
          "@type": "TravelAgency",
          "name": "Tamazirtino",
          "description": description,
          "url": "https://tamazirtino.com",
          "logo": "https://tamazirtino.com/favicon.svg",
          "areaServed": {
            "@type": "Country",
            "name": "Morocco"
          },
          "sameAs": []
        })}
      </script>

      {/* Custom structured data */}
      {structuredData && (
        <script type="application/ld+json">
          {JSON.stringify({ "@context": "https://schema.org", ...structuredData })}
        </script>
      )}
    </Helmet>
  );
}
