import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { Calendar, User, ArrowRight } from 'lucide-react';
import { getBlogPosts } from '../lib/supabase';
import { formatDate } from '../lib/utils';
import { useSettings } from '../contexts/SettingsContext';
import { fadeInUp } from '../lib/animations';
import type { BlogPost } from '../types';

export function BlogSection() {
  const { t, language } = useSettings();
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function fetchPosts() {
      try {
        const data = await getBlogPosts('published');
        if (!cancelled) {
          setPosts(data.slice(0, 3));
        }
      } catch {
        // silently fail - supabase functions return empty arrays on error
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    fetchPosts();
    return () => { cancelled = true; };
  }, []);

  // Don't render if no posts and not loading
  if (!loading && posts.length === 0) return null;

  const fmtDate = (dateStr: string) =>
    formatDate(dateStr, language === 'ar' ? 'ar-MA' : 'en-US', { year: 'numeric', month: 'long', day: 'numeric' });

  return (
    <section className="bg-white py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.05 }}
          transition={{ duration: 0.6, type: 'spring', stiffness: 100 }}
          className="text-center mb-14"
        >
          <motion.h2
            className="text-3xl sm:text-4xl font-bold bg-gradient-to-r from-gray-900 via-[#FF5533] to-gray-900 bg-clip-text text-transparent inline-block"
            animate={{
              backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'],
            }}
            transition={{
              duration: 5,
              repeat: Infinity,
              ease: 'linear',
            }}
            style={{ backgroundSize: '200% 200%' }}
          >
            {t('Latest from Our Blog', 'آخر المقالات من مدونتنا', 'Derniers articles de notre blog')}
          </motion.h2>
          <p className="text-gray-500 mt-4 text-lg max-w-2xl mx-auto">
            {t(
              'Discover stories, travel tips, and guides about Morocco and beyond.',
              'اكتشف القصص ونصائح السفر والأدلة حول المغرب وما وراءه.',
              'Découvrez des récits, des conseils de voyage et des guides sur le Maroc et au-delà.',
            )}
          </p>
        </motion.div>

        {/* Loading skeleton */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[1, 2, 3].map((i) => (
              <div key={i} className="animate-pulse">
                <div className="h-56 bg-gray-200 rounded-2xl mb-4" />
                <div className="h-5 bg-gray-200 rounded w-3/4 mb-3" />
                <div className="h-4 bg-gray-200 rounded w-full mb-2" />
                <div className="h-4 bg-gray-200 rounded w-2/3" />
              </div>
            ))}
          </div>
        ) : (
          /* Blog Cards Grid */
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {posts.map((post, index) => {
              const postTitle =
                language === 'ar' && post.title_ar ? post.title_ar : post.title_en;
              const postExcerpt =
                language === 'ar' && post.excerpt_ar
                  ? post.excerpt_ar
                  : post.excerpt_en;

              return (
                <motion.div
                  key={post.id}
                  custom={index}
                  variants={fadeInUp}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, margin: '-50px' }}
                >
                  <Link
                    to={`/blog/${post.slug}`}
                    className="group block bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-500 border border-gray-100 h-full flex flex-col"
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
                          <span className="text-[#FF5533]/40 text-6xl font-bold">T</span>
                        </div>
                      )}

                      {/* Gradient overlay */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                      {/* Category/tag badge */}
                      {post.tags && post.tags.length > 0 && (
                        <div className="absolute top-4 left-4">
                          <span className="bg-[#FF5533] text-white text-xs font-semibold px-3 py-1.5 rounded-full shadow-lg">
                            {post.tags[0]}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Content */}
                    <div className="p-6 flex flex-col flex-1">
                      <h3 className="text-lg font-bold text-gray-900 group-hover:text-[#FF5533] transition-colors duration-300 mb-2 line-clamp-2">
                        {postTitle}
                      </h3>

                      <p className="text-gray-500 text-sm line-clamp-2 mb-4 flex-1">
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
                          {fmtDate(post.published_at ?? post.created_at ?? '')}
                        </span>
                      </div>

                      {/* Read More */}
                      <div className="mt-4 flex items-center gap-1.5 text-[#FF5533] text-sm font-semibold group-hover:gap-3 transition-all duration-300">
                        {t('Read More', 'اقرأ المزيد', 'Lire la suite')}
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-300" />
                      </div>
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        )}

        {/* View All Button */}
        {!loading && posts.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.05 }}
            transition={{ duration: 0.5, delay: 0.5 }}
            className="text-center mt-12"
          >
            <Link to="/blog">
              <motion.button
                className="inline-flex items-center gap-2 bg-[#FF5533] hover:bg-[#e84a2a] text-white px-8 py-3.5 rounded-xl font-semibold shadow-lg shadow-[#FF5533]/20 hover:shadow-[#FF5533]/30 transition-all duration-300 group"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
              >
                {t('View All Articles', 'عرض جميع المقالات', 'Voir tous les articles')}
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform duration-300" />
              </motion.button>
            </Link>
          </motion.div>
        )}
      </div>
    </section>
  );
}
