import { Facebook, Instagram, Linkedin, Mail, MapPin, Phone, ArrowRight, Star } from 'lucide-react';
import { motion } from 'motion/react';
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import logoImage from '@/assets/tamazirtino-logo.webp';
import { getCities, subscribe } from '../lib/supabase';
import { sanitizeEmail } from '../lib/sanitize';
import { useSettings } from '../contexts/SettingsContext';
import type { City } from '../types';

// Fallback explore links when API is unavailable
const fallbackExploreLinks = [
  { name: 'Marrakech', nameAr: 'مراكش', slug: 'marrakech' },
  { name: 'Casablanca', nameAr: 'الدار البيضاء', slug: 'casablanca' },
  { name: 'Chefchaouen', nameAr: 'شفشاون', slug: 'chefchaouen' },
  { name: 'Fez Medina', nameAr: 'فاس المدينة', slug: 'fez' },
  { name: 'Sahara Desert', nameAr: 'الصحراء الكبرى', slug: 'sahara-desert' },
];

export function Footer() {
  const [exploreLinks, setExploreLinks] = useState<{ name: string; nameAr: string; slug: string }[]>(fallbackExploreLinks);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterStatus, setNewsletterStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const { t, tk, settings } = useSettings();

  async function handleNewsletterSubmit() {
    const cleanEmail = sanitizeEmail(newsletterEmail);
    if (!cleanEmail) {
      setNewsletterStatus('error');
      return;
    }
    try {
      await subscribe(cleanEmail);
      setNewsletterStatus('success');
      setNewsletterEmail('');
      setTimeout(() => setNewsletterStatus('idle'), 3000);
    } catch (err) {
      console.error('Newsletter subscription failed:', err);
      setNewsletterStatus('error');
    }
  }

  useEffect(() => {
    let cancelled = false;
    async function fetchCities() {
      try {
        const cities = await getCities();
        if (!cancelled && cities && cities.length > 0) {
          const mapped = cities
            .filter((c: City) => c.is_active !== false)
            .slice(0, 5)
            .map((c: City) => ({
              name: c.name_en,
              nameAr: c.name_ar,
              slug: c.slug,
            }));
          if (mapped.length > 0) {
            setExploreLinks(mapped);
          }
        }
      } catch (err: unknown) {
        // Ignore abort errors (happens during hot reload or navigation)
        const message = err instanceof Error ? err.message : String(err);
        if (message.includes('abort') || message.includes('Abort')) return;
        console.error('Failed to fetch cities for Footer:', err);
        // Keep fallback data
      } finally {
        // cleanup handled by cancelled flag
      }
    }
    fetchCities();
    return () => { cancelled = true; };
  }, []);
  
  const companyLinks: Array<{ name: string; href?: string }> = [
    { name: tk('footer.our_story'), href: '/about' },
    { name: tk('footer.careers') },
    { name: tk('footer.sustainability') },
    { name: tk('footer.press_center') },
    { name: tk('footer.blog'), href: '/blog' }
  ];

  const supportLinks: Array<{ name: string; href?: string }> = [
    { name: tk('footer.faq'), href: '/faq' },
    { name: tk('footer.safety_information') },
    { name: tk('footer.cancellation_policy') },
    { name: tk('footer.contact_us'), href: '/contact' },
    { name: tk('footer.group_booking'), href: '/group-booking' },
    { name: tk('footer.mobile_app') }
  ];

  const socialLinks: Array<{ icon: React.ComponentType<React.SVGProps<SVGSVGElement>>; label: string; url: string }> = [
    { icon: Instagram, label: 'Instagram', url: (settings.instagram_url as string) || '#' },
    {
      icon: (props: React.SVGProps<SVGSVGElement>) => (
        <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
        </svg>
      ),
      label: 'X',
      url: (settings.twitter_url as string) || '#'
    },
    { icon: Facebook, label: 'Facebook', url: (settings.facebook_url as string) || '#' },
    { icon: Linkedin, label: 'LinkedIn', url: (settings.linkedin_url as string) || '#' },
  ];

  return (
    <footer className="bg-[#111827] text-white pt-12 sm:pt-20 pb-8 sm:pb-10 relative overflow-hidden">
      {/* Decorative background element */}
      <div className="absolute top-0 right-0 w-1/3 h-1/3 bg-[#FF5533]/5 blur-[120px] rounded-full -translate-y-1/2 translate-x-1/2" />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Top Section: Newsletter */}
        <div className="mb-12 sm:mb-20 grid lg:grid-cols-2 gap-8 sm:gap-12 items-center bg-white/5 backdrop-blur-sm border border-white/10 rounded-3xl p-5 sm:p-8 md:p-12">
          <div>
            <h3 className="text-3xl font-bold mb-4">{tk('footer.newsletter_title')}</h3>
            <p className="text-gray-400 text-lg">{tk('footer.newsletter_subtitle')}</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="email"
                value={newsletterEmail}
                onChange={(e) => {
                  setNewsletterEmail(e.target.value);
                  if (newsletterStatus !== 'idle') setNewsletterStatus('idle');
                }}
                onKeyDown={(e) => { if (e.key === 'Enter') handleNewsletterSubmit(); }}
                placeholder={tk('footer.enter_email')}
                className={`w-full bg-white/10 border rounded-xl py-4 pl-12 pr-4 focus:outline-none focus:border-[#FF5533] transition-colors ${
                  newsletterStatus === 'error' ? 'border-red-500' : 'border-white/20'
                }`}
              />
            </div>
            <motion.button
              onClick={handleNewsletterSubmit}
              className="bg-[#FF5533] hover:bg-[#FF6B4A] text-white px-8 py-4 rounded-xl font-bold flex items-center justify-center gap-2 group transition-all"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              {newsletterStatus === 'success' ? tk('footer.subscribed') : tk('footer.subscribe')}
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </motion.button>
          </div>
          {newsletterStatus === 'error' && (
            <p className="text-red-400 text-sm mt-2">{tk('footer.invalid_email')}</p>
          )}
        </div>

        {/* Main Footer Content */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8 sm:gap-12 mb-12 sm:mb-20">
          {/* Brand Column */}
          <div className="sm:col-span-2 lg:col-span-2 text-center sm:text-left">
            <Link to="/" className="inline-flex items-center mb-8 group justify-center sm:justify-start">
              <img
                src={logoImage}
                alt={(settings.site_name as string) || 'Tamazirtino'}
                className="h-32 w-auto brightness-0 invert opacity-90 group-hover:opacity-100 transition-opacity"
              />
            </Link>
            <p className="text-gray-400 text-lg leading-relaxed mb-8 max-w-sm">
              {(settings.site_description as string) || tk('footer.default_description')}
            </p>
            <div className="space-y-4">
              <div className="flex items-center gap-3 text-gray-300">
                <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center border border-white/10">
                  <MapPin className="w-5 h-5 text-[#FF5533]" />
                </div>
                <span>{(settings.address as string) || tk('footer.default_address')}</span>
              </div>
              <div className="flex items-center gap-3 text-gray-300">
                <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center border border-white/10">
                  <Phone className="w-5 h-5 text-[#FF5533]" />
                </div>
                <span>{(settings.contact_phone as string) || '+212 5XX-XXXXXX'}</span>
              </div>
              <div className="flex items-center gap-3 text-gray-300">
                <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center border border-white/10">
                  <Mail className="w-5 h-5 text-[#FF5533]" />
                </div>
                <a href={`mailto:${(settings.contact_email as string) || 'contact@tamazirtino.com'}`} className="hover:text-[#FF5533] transition-colors">
                  {(settings.contact_email as string) || 'contact@tamazirtino.com'}
                </a>
              </div>
            </div>
          </div>

          {/* Explore */}
          <div>
            <h4 className="font-bold mb-6 text-lg">{tk('footer.explore')}</h4>
            <ul className="space-y-4">
              {exploreLinks.map((link, index) => (
                <li key={link.slug || index}>
                  <Link to={`/city/${link.slug}`}>
                    <motion.span
                      className="text-gray-400 hover:text-[#FF5533] transition-colors flex items-center gap-2 group"
                      whileHover={{ x: 4 }}
                    >
                      <span className="w-1 h-1 bg-gray-600 rounded-full group-hover:bg-[#FF5533] transition-colors" />
                      {t(link.name, link.nameAr)}
                    </motion.span>
                  </Link>
                </li>
              ))}
              <li>
                <Link to="/">
                  <motion.span
                    className="text-gray-400 hover:text-[#FF5533] transition-colors flex items-center gap-2 group"
                    whileHover={{ x: 4 }}
                  >
                    <span className="w-1 h-1 bg-gray-600 rounded-full group-hover:bg-[#FF5533] transition-colors" />
                    {tk('footer.all_destinations')}
                  </motion.span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Company */}
          <div>
            <h4 className="font-bold mb-6 text-lg">{tk('footer.company')}</h4>
            <ul className="space-y-4">
              {companyLinks.map((link, index) => (
                <li key={index}>
                  {link.href ? (
                    <Link to={link.href}>
                      <motion.span
                        className="text-gray-400 hover:text-[#FF5533] transition-colors flex items-center gap-2 group"
                        whileHover={{ x: 4 }}
                      >
                        <span className="w-1 h-1 bg-gray-600 rounded-full group-hover:bg-[#FF5533] transition-colors" />
                        {link.name}
                      </motion.span>
                    </Link>
                  ) : (
                    <motion.span
                      className="text-gray-400 flex items-center gap-2"
                      whileHover={{ x: 4 }}
                    >
                      <span className="w-1 h-1 bg-gray-600 rounded-full" />
                      {link.name}
                    </motion.span>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="font-bold mb-6 text-lg">{tk('footer.support')}</h4>
            <ul className="space-y-4 mb-8">
              {supportLinks.map((link, index) => (
                <li key={index}>
                  {link.href ? (
                    <Link to={link.href}>
                      <motion.span
                        className="text-gray-400 hover:text-[#FF5533] transition-colors flex items-center gap-2 group"
                        whileHover={{ x: 4 }}
                      >
                        <span className="w-1 h-1 bg-gray-600 rounded-full group-hover:bg-[#FF5533] transition-colors" />
                        {link.name}
                      </motion.span>
                    </Link>
                  ) : (
                    <motion.span
                      className="text-gray-400 flex items-center gap-2"
                      whileHover={{ x: 4 }}
                    >
                      <span className="w-1 h-1 bg-gray-600 rounded-full" />
                      {link.name}
                    </motion.span>
                  )}
                </li>
              ))}
            </ul>
            
            {/* Trustpilot Placeholder */}
            <div className="p-4 bg-white/5 rounded-2xl border border-white/10">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-[#00b67a] font-bold text-sm flex items-center gap-1">
                  <Star className="w-4 h-4 fill-[#00b67a]" /> Trustpilot
                </span>
              </div>
              <div className="flex gap-0.5 mb-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <div key={star} className="w-4 h-4 bg-[#00b67a] flex items-center justify-center">
                    <Star className="w-3 h-3 fill-white text-white" />
                  </div>
                ))}
              </div>
              <p className="text-[10px] text-gray-500 font-medium">Excellent 4.8/5</p>
            </div>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="pt-8 border-t border-white/10">
          <div className="flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="flex flex-col md:flex-row items-center gap-4 md:gap-8">
              <p className="text-sm text-gray-500">
                © {new Date().getFullYear()} {(settings.site_name as string) || 'Tamazirtino'}. {tk('footer.all_rights_reserved')}
              </p>
              <div className="flex items-center gap-6">
                <span className="text-xs text-gray-500">{t('Privacy', 'الخصوصية', 'Confidentialité')}</span>
                <span className="text-xs text-gray-500">{t('Terms', 'الشروط', 'Conditions')}</span>
                <span className="text-xs text-gray-500">{t('Cookies', 'ملفات تعريف الارتباط', 'Cookies')}</span>
              </div>
            </div>

            {/* App Stores & Social */}
            <div className="flex flex-col sm:flex-row items-center gap-8">
              {/* Social Links */}
              <div className="flex items-center gap-4">
                {socialLinks.map((social, index) => (
                  <motion.a
                    key={index}
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.label}
                    className="w-11 h-11 flex items-center justify-center bg-white/5 border border-white/10 rounded-full text-white hover:bg-white/10 transition-colors"
                    whileHover={{ y: -5 }}
                  >
                    <social.icon className="w-5 h-5" />
                  </motion.a>
                ))}
              </div>
              
              {/* App Badges */}
              <div className="flex items-center gap-3">
                <motion.span
                  className="bg-black border border-white/10 rounded-lg px-3 py-1.5 flex items-center gap-2"
                  whileHover={{ scale: 1.05 }}
                >
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="white">
                    <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/>
                  </svg>
                  <div className="text-[10px] leading-tight font-bold">App Store</div>
                </motion.span>
                <motion.span
                  className="bg-black border border-white/10 rounded-lg px-3 py-1.5 flex items-center gap-2"
                  whileHover={{ scale: 1.05 }}
                >
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="white">
                    <path d="M3,20.5V3.5C3,2.91 3.34,2.39 3.84,2.15L13.69,12L3.84,21.85C3.34,21.6 3,21.09 3,20.5M16.81,15.12L6.05,21.34L14.54,12.85L16.81,15.12M20.16,10.81C20.5,11.08 20.75,11.5 20.75,12C20.75,12.5 20.5,12.92 20.16,13.19L17.89,14.5L15.39,12L17.89,9.5L20.16,10.81M6.05,2.66L16.81,8.88L14.54,11.15L6.05,2.66Z"/>
                  </svg>
                  <div className="text-[10px] leading-tight font-bold">Google Play</div>
                </motion.span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
