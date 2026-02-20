import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  Search,
  Calendar,
  User,
  ArrowRight,
  BookOpen,
  Loader2,
} from 'lucide-react';
import { getBlogPosts } from '../lib/supabase';
import { formatDate } from '../lib/utils';
import { useSettings } from '../contexts/SettingsContext';
import { Footer } from '../components/Footer';
import SEO from '../components/SEO';
import { fadeInUp } from '../lib/animations';
import PageHero from '../components/PageHero';
import type { BlogPost } from '../types';

const POSTS_PER_PAGE = 6;

export default function BlogPage() {
  const { t, language, dir } = useSettings();

  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [visibleCount, setVisibleCount] = useState(POSTS_PER_PAGE);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const data = await getBlogPosts('published');
        setPosts(data);
      } catch (err) {
        console.error('Error loading blog posts:', err);
        setError('Failed to load blog posts. Please try again.');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  // Extract unique categories/tags from all posts
  const categories = useMemo(() => {
    const tagSet = new Set<string>();
    posts.forEach((post) => {
      (post.tags || []).forEach((tag) => tagSet.add(tag));
    });
    return Array.from(tagSet).sort();
  }, [posts]);

  // Filter posts by search and category
  const filteredPosts = useMemo(() => {
    let result = posts;

    // Category filter
    if (activeCategory !== 'all') {
      result = result.filter(
        (post) => post.tags && post.tags.includes(activeCategory),
      );
    }

    // Search filter
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter((post) => {
        const title = language === 'ar' ? post.title_ar : post.title_en;
        const excerpt = language === 'ar' ? post.excerpt_ar : post.excerpt_en;
        const author = post.author;
        return (
          title.toLowerCase().includes(q) ||
          (excerpt ?? '').toLowerCase().includes(q) ||
          (author ?? '').toLowerCase().includes(q) ||
          (post.tags || []).some((tag) => tag.toLowerCase().includes(q))
        );
      });
    }

    return result;
  }, [posts, search, language, activeCategory]);

  // Visible posts based on pagination
  const visiblePosts = filteredPosts.slice(0, visibleCount);
  const hasMore = visibleCount < filteredPosts.length;

  // Reset visible count when filters change
  useEffect(() => {
    setVisibleCount(POSTS_PER_PAGE);
  }, [search, activeCategory]);

  const handleLoadMore = () => {
    setLoadingMore(true);
    // Simulate a small delay for UX
    setTimeout(() => {
      setVisibleCount((prev) => prev + POSTS_PER_PAGE);
      setLoadingMore(false);
    }, 400);
  };

  const fmtDate = (dateStr: string) =>
    formatDate(dateStr, language === 'ar' ? 'ar-MA' : 'en-US', { year: 'numeric', month: 'long', day: 'numeric' });

  // Loading skeleton
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        {/* Skeleton Hero */}
        <div className="relative bg-gradient-to-br from-[#FF5533] via-[#e84a2a] to-[#cc4429] overflow-hidden">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16 sm:pt-10 sm:pb-20">
            <div className="animate-pulse">
              <div className="h-4 w-32 bg-white/20 rounded mb-6" />
              <div className="h-10 w-72 bg-white/20 rounded mb-2" />
              <div className="h-5 w-96 bg-white/15 rounded" />
            </div>
          </div>
          <div className="absolute bottom-0 left-0 right-0">
            <svg viewBox="0 0 1440 50" fill="none" className="w-full h-auto" preserveAspectRatio="none">
              <path d="M0 50V25C360 0 720 0 1080 12.5C1260 18.75 1350 25 1440 25V50H0Z" fill="#F9FAFB" />
            </svg>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="animate-pulse space-y-8">
            <div className="h-12 bg-gray-200 rounded-xl max-w-md" />
            <div className="flex gap-3">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-10 w-24 bg-gray-200 rounded-full" />
              ))}
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="space-y-4">
                  <div className="h-56 bg-gray-200 rounded-2xl" />
                  <div className="h-6 bg-gray-200 rounded w-3/4" />
                  <div className="h-4 bg-gray-200 rounded w-full" />
                  <div className="h-4 bg-gray-200 rounded w-1/2" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div dir={dir} className="min-h-screen bg-gray-50 flex flex-col">
      <SEO title="Blog | Tamazirtino" description="Read the latest travel tips, guides, and stories about Morocco on the Tamazirtino blog." />
      {/* ═══════════ Professional Hero Header ═══════════ */}
      <PageHero
        title={t('Travel Blog', 'مدونة السفر', 'Blog de voyage')}
        subtitle={t('Discover stories, tips, and guides about Morocco and beyond.', 'اكتشف القصص والنصائح والأدلة حول المغرب وما وراءه.', 'Découvrez des histoires, des conseils et des guides sur le Maroc et au-delà.')}
        breadcrumbs={[{ label: t('Blog', 'المدونة', 'Blog') }]}
        floatingIcons={[
          {
            icon: <BookOpen className="w-16 h-16 sm:w-20 sm:h-20" />,
            className: 'absolute top-8 end-[12%] text-white/10',
            animate: { y: [0, -12, 0], rotate: [0, 8, 0] },
            transition: { duration: 4, repeat: Infinity, ease: 'easeInOut' },
          },
          {
            icon: <Calendar className="w-14 h-14 sm:w-16 sm:h-16" />,
            className: 'absolute bottom-12 start-[8%] text-white/10',
            animate: { y: [0, 10, 0], rotate: [0, -6, 0] },
            transition: { duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 1 },
          },
        ]}
      />

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex-1">
        {/* Search Bar */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="mb-8 max-w-lg"
        >
          <div className="relative">
            <Search className="absolute start-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t(
                'Search articles, topics, authors...',
                'ابحث عن المقالات والمواضيع والكتاب...',
                'Rechercher des articles, sujets, auteurs...',
              )}
              aria-label={t('Search articles, topics, authors', 'ابحث عن المقالات والمواضيع والكتاب', 'Rechercher des articles, sujets, auteurs')}
              className="w-full bg-white border border-gray-200 rounded-xl ps-12 pe-4 py-4 focus:outline-none focus:ring-2 focus:ring-[#FF5533]/30 focus:border-[#FF5533] shadow-sm text-gray-900 placeholder-gray-400"
            />
          </div>
        </motion.div>

        {/* Error Banner */}
        {error && (
          <div className="max-w-2xl mx-auto mb-8 p-6 bg-red-50 border border-red-100 rounded-2xl text-center">
            <p className="text-red-600 font-medium mb-3">{error}</p>
            <button
              onClick={() => {
                setError(null);
                setLoading(true);
                getBlogPosts('published')
                  .then((data) => setPosts(data))
                  .catch((err) => {
                    console.error('Error reloading blog posts:', err);
                    setError('Failed to load blog posts. Please try again.');
                  })
                  .finally(() => setLoading(false));
              }}
              className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm hover:bg-red-700"
            >
              {t('Try Again', 'حاول مرة أخرى', 'Réessayer')}
            </button>
          </div>
        )}

        {/* Category Filter Pills */}
        {categories.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="mb-10 flex flex-wrap gap-3"
          >
            <button
              onClick={() => setActiveCategory('all')}
              className={`px-5 py-2.5 rounded-full text-sm font-medium transition-all duration-300 ${
                activeCategory === 'all'
                  ? 'bg-[#FF5533] text-white shadow-lg shadow-[#FF5533]/25'
                  : 'bg-white text-gray-600 border border-gray-200 hover:border-[#FF5533] hover:text-[#FF5533]'
              }`}
            >
              {t('All Articles', 'جميع المقالات', 'Tous les articles')}
            </button>
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setActiveCategory(category)}
                className={`px-5 py-2.5 rounded-full text-sm font-medium transition-all duration-300 ${
                  activeCategory === category
                    ? 'bg-[#FF5533] text-white shadow-lg shadow-[#FF5533]/25'
                    : 'bg-white text-gray-600 border border-gray-200 hover:border-[#FF5533] hover:text-[#FF5533]'
                }`}
              >
                {category}
              </button>
            ))}
          </motion.div>
        )}

        {/* Results count */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-sm text-gray-500 mb-6"
        >
          {filteredPosts.length}{' '}
          {t(
            filteredPosts.length === 1 ? 'article found' : 'articles found',
            filteredPosts.length === 1 ? 'مقال واحد' : 'مقالات',
            filteredPosts.length === 1 ? 'article trouvé' : 'articles trouvés',
          )}
          {activeCategory !== 'all' && (
            <span>
              {' '}
              {t('in', 'في', 'dans')} <strong>{activeCategory}</strong>
            </span>
          )}
        </motion.p>

        {/* Posts grid */}
        <AnimatePresence mode="wait">
          {filteredPosts.length === 0 ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="text-center py-20"
            >
              <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 text-lg mb-2">
                {search
                  ? t(
                      'No articles match your search.',
                      'لا توجد مقالات تطابق بحثك.',
                      'Aucun article ne correspond à votre recherche.',
                    )
                  : t('No blog posts yet.', 'لا توجد منشورات حتى الآن.', 'Aucun article pour le moment.')}
              </p>
              {(search || activeCategory !== 'all') && (
                <button
                  onClick={() => {
                    setSearch('');
                    setActiveCategory('all');
                  }}
                  className="text-[#FF5533] hover:text-[#e84a2a] font-medium text-sm mt-2"
                >
                  {t('Clear all filters', 'مسح جميع الفلاتر', 'Effacer tous les filtres')}
                </button>
              )}
            </motion.div>
          ) : (
            <motion.div
              key={`grid-${activeCategory}-${search}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8"
            >
              {visiblePosts.map((post, index) => {
                const postTitle =
                  language === 'ar' && post.title_ar
                    ? post.title_ar
                    : post.title_en;
                const postExcerpt =
                  language === 'ar' && post.excerpt_ar
                    ? post.excerpt_ar
                    : post.excerpt_en;

                return (
                  <motion.div
                    key={post.id}
                    custom={index % POSTS_PER_PAGE}
                    variants={fadeInUp}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, margin: '-30px' }}
                  >
                    <Link
                      to={`/blog/${post.slug}`}
                      className="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-500 border border-gray-100 flex flex-col h-full"
                    >
                      {/* Cover Image */}
                      <div className="relative h-56 overflow-hidden">
                        {post.cover_image ? (
                          <img
                            src={post.cover_image}
                            alt={postTitle}
                            loading="lazy"
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
                          />
                        ) : (
                          <div className="w-full h-full bg-gradient-to-br from-[#FF5533]/20 to-[#FF5533]/5 flex items-center justify-center">
                            <BookOpen className="w-12 h-12 text-[#FF5533]/30" />
                          </div>
                        )}

                        {/* Gradient overlay on hover */}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                        {/* Category/tag badges */}
                        {post.tags && post.tags.length > 0 && (
                          <div className="absolute top-4 start-4 flex gap-2">
                            <span className="bg-[#FF5533] text-white text-xs font-semibold px-3 py-1.5 rounded-full shadow-lg">
                              {post.tags[0]}
                            </span>
                            {post.tags.length > 1 && (
                              <span className="bg-white/90 backdrop-blur-sm text-gray-700 text-xs font-medium px-2.5 py-1.5 rounded-full shadow">
                                +{post.tags.length - 1}
                              </span>
                            )}
                          </div>
                        )}

                        {/* Read time indicator */}
                        <div className="absolute bottom-4 end-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                          <span className="bg-white/90 backdrop-blur-sm text-gray-700 text-xs font-medium px-3 py-1.5 rounded-full shadow">
                            {t('Read More', 'اقرأ المزيد', 'Lire la suite')}
                          </span>
                        </div>
                      </div>

                      {/* Content */}
                      <div className="p-6 flex flex-col flex-1">
                        <h2 className="text-lg font-bold text-gray-900 group-hover:text-[#FF5533] transition-colors duration-300 mb-2 line-clamp-2">
                          {postTitle}
                        </h2>

                        <p className="text-gray-500 text-sm line-clamp-3 mb-4 flex-1">
                          {postExcerpt}
                        </p>

                        {/* Author + Date */}
                        <div className="flex items-center justify-between text-xs text-gray-400 pt-4 border-t border-gray-100">
                          <span className="flex items-center gap-1.5">
                            <User className="w-3.5 h-3.5" />
                            {post.author}
                          </span>
                          <span className="flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5" />
                            {fmtDate(post.published_at || post.created_at || '')}
                          </span>
                        </div>

                        {/* Read More arrow */}
                        <div className="mt-4 flex items-center gap-1.5 text-[#FF5533] text-sm font-semibold group-hover:gap-3 transition-all duration-300">
                          {t('Read More', 'اقرأ المزيد', 'Lire la suite')}
                          <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-300" />
                        </div>
                      </div>
                    </Link>
                  </motion.div>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Load More Button */}
        {hasMore && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-center mt-12"
          >
            <button
              onClick={handleLoadMore}
              disabled={loadingMore}
              className="inline-flex items-center gap-2 bg-white border-2 border-[#FF5533] text-[#FF5533] hover:bg-[#FF5533] hover:text-white px-8 py-3.5 rounded-xl font-semibold transition-all duration-300 disabled:opacity-60 shadow-sm hover:shadow-lg"
            >
              {loadingMore ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  {t('Loading...', 'جاري التحميل...', 'Chargement...')}
                </>
              ) : (
                <>
                  {t('Load More Articles', 'تحميل المزيد من المقالات', 'Charger plus d\'articles')}
                  <span className="text-sm opacity-70">
                    ({filteredPosts.length - visibleCount}{' '}
                    {t('remaining', 'متبقي', 'restants')})
                  </span>
                </>
              )}
            </button>
          </motion.div>
        )}

        {/* End of list indicator */}
        {!hasMore && filteredPosts.length > POSTS_PER_PAGE && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center text-gray-400 text-sm mt-12"
          >
            {t(
              "You've reached the end of the articles.",
              'لقد وصلت إلى نهاية المقالات.',
              'Vous avez atteint la fin des articles.',
            )}
          </motion.p>
        )}
      </div>

      <Footer />
    </div>
  );
}
