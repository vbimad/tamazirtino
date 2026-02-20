import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { Toaster } from 'sonner';
import { SettingsProvider } from './contexts/SettingsContext';
import { AuthProvider } from './contexts/AuthContext';
import { WishlistProvider } from './contexts/WishlistContext';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { ScrollToTop } from './components/ScrollToTop';
// Lazy-loaded floating widgets (non-essential, deferred)
const WhatsAppFloat = lazy(() => import('./components/WhatsAppFloat'));
const ChatBotWidget = lazy(() => import('./components/ChatBotWidget'));
const PromoPopup = lazy(() => import('./components/PromoPopup'));
const GroupBookingPopup = lazy(() => import('./components/GroupBookingPopup'));

// Critical path — direct import
import HomePage from './pages/HomePage';

// Lazy-loaded pages (smaller initial bundle)
const TourDetailPage = lazy(() => import('./pages/TourDetailPage'));
const BookingPage = lazy(() => import('./pages/BookingPage'));
const CityPage = lazy(() => import('./pages/CityPage'));
const AttractionDetailPage = lazy(() => import('./pages/AttractionDetailPage'));
const CategoryPage = lazy(() => import('./pages/CategoryPage'));
const DestinationPage = lazy(() => import('./pages/DestinationPage'));
const ContactPage = lazy(() => import('./pages/ContactPage'));
const AboutPage = lazy(() => import('./pages/AboutPage'));
const FAQPage = lazy(() => import('./pages/FAQPage'));
const ToursListingPage = lazy(() => import('./pages/ToursListingPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));
const BlogPage = lazy(() => import('./pages/BlogPage'));
const BlogPostPage = lazy(() => import('./pages/BlogPostPage'));
const WishlistPage = lazy(() => import('./pages/WishlistPage'));
const AttractionsListingPage = lazy(() => import('./pages/AttractionsListingPage'));
const DestinationsListingPage = lazy(() => import('./pages/DestinationsListingPage'));
const TransportPage = lazy(() => import('./pages/TransportPage'));
const AuthPage = lazy(() => import('./pages/AuthPage'));
const AuthCallbackPage = lazy(() => import('./pages/AuthCallbackPage'));
const AccountPage = lazy(() => import('./pages/AccountPage'));
const GroupBookingPage = lazy(() => import('./pages/GroupBookingPage'));
const TripPlannerPage = lazy(() => import('./pages/TripPlannerPage'));
const AdminLogin = lazy(() => import('./pages/admin/AdminLogin'));
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));

function PageLoader() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="animate-spin rounded-full h-10 w-10 border-2 border-[#FF5533] border-t-transparent" />
    </div>
  );
}

// Known valid routes — used to detect 404 pages
const VALID_ROUTE_PREFIXES = [
  '/', '/tours/', '/booking/', '/city/', '/blog', '/attractions/',
  '/category/', '/destinations/', '/tours', '/attractions', '/destinations',
  '/transport', '/wishlist', '/trip-planner', '/contact', '/about', '/faq', '/login', '/auth/', '/account', '/admin', '/group-booking',
];

// Floating widgets — hidden on admin & 404 pages
function FloatingWidgets() {
  const location = useLocation();
  if (location.pathname.startsWith('/admin')) return null;
  const isKnown = VALID_ROUTE_PREFIXES.some((prefix) =>
    prefix === '/'
      ? location.pathname === '/'
      : location.pathname.startsWith(prefix),
  );
  if (!isKnown) return null;
  return (
    <Suspense fallback={null}>
      <WhatsAppFloat />
      <ChatBotWidget />
      <PromoPopup />
      <GroupBookingPopup />
    </Suspense>
  );
}


export default function App() {
  return (
    <HelmetProvider>
    <BrowserRouter>
      <ScrollToTop />
      <Toaster position="top-right" richColors />
      <SettingsProvider>
        <AuthProvider>
        <WishlistProvider>
          <div id="main-content">
          <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/tours/:slug" element={<TourDetailPage />} />
            <Route path="/booking/:slug" element={<BookingPage />} />
            <Route path="/city/:slug" element={<CityPage />} />
            <Route path="/blog" element={<BlogPage />} />
            <Route path="/blog/:slug" element={<BlogPostPage />} />
            <Route path="/attractions/:slug" element={<AttractionDetailPage />} />
            <Route path="/category/:slug" element={<CategoryPage />} />
            <Route path="/destinations/:slug" element={<DestinationPage />} />
            <Route path="/tours" element={<ToursListingPage />} />
            <Route path="/attractions" element={<AttractionsListingPage />} />
            <Route path="/destinations" element={<DestinationsListingPage />} />
            <Route path="/transport" element={<TransportPage />} />
            <Route path="/wishlist" element={<WishlistPage />} />
            <Route path="/trip-planner" element={<TripPlannerPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/faq" element={<FAQPage />} />
            <Route path="/group-booking" element={<GroupBookingPage />} />
            <Route path="/login" element={<AuthPage />} />
            <Route path="/auth/callback" element={<AuthCallbackPage />} />
            <Route path="/account" element={<AccountPage />} />
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/admin/*" element={
              <ProtectedRoute>
                <AdminDashboard />
              </ProtectedRoute>
            } />
            {/* 404 catch-all */}
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
          </Suspense>
          </div>
          <FloatingWidgets />
        </WishlistProvider>
        </AuthProvider>
      </SettingsProvider>
    </BrowserRouter>
    </HelmetProvider>
  );
}
