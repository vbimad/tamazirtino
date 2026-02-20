import { HeroSection } from '../components/HeroSection';
import { InfoBanner } from '../components/InfoBanner';
import { DestinationsSection } from '../components/DestinationsSection';
import { CategoriesSection } from '../components/CategoriesSection';
import { PopularPlacesSection } from '../components/PopularPlacesSection';
import { AppDownloadSection } from '../components/AppDownloadSection';
import { PartnersSection } from '../components/PartnersSection';
import { DiscoverSection } from '../components/DiscoverSection';
import { BlogSection } from '../components/BlogSection';
import { TransportServicesSection } from '../components/TransportServicesSection';
import { Footer } from '../components/Footer';
import SEO from '../components/SEO';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white flex flex-col">
      <SEO title="Tamazirtino | Explore Morocco" description="Discover the best tours, destinations, and attractions across Morocco with Tamazirtino." />
      <main className="flex-1 w-full">
        <HeroSection />
        <InfoBanner />
        <DestinationsSection />
        <TransportServicesSection />
        <CategoriesSection />
        <PopularPlacesSection />
        <AppDownloadSection />
        <PartnersSection />
        <DiscoverSection />
        <BlogSection />
      </main>
      <Footer />
    </div>
  );
}
