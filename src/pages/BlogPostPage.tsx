import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowLeft, Calendar, User, Eye, Clock } from 'lucide-react';
import DOMPurify from 'dompurify';
import { getBlogPostBySlug, getRecentBlogPosts } from '../lib/supabase';
import { formatDate } from '../lib/utils';
import { useSettings } from '../contexts/SettingsContext';
import { Footer } from '../components/Footer';
import SEO from '../components/SEO';
import ShareButtons from '../components/ShareButtons';
import { fadeIn } from '../lib/animations';
import type { BlogPost } from '../types';

export default function BlogPostPage() {
  const { slug } = useParams<{ slug: string }>();
  const { t, language, dir } = useSettings();

  const [post, setPost] = useState<BlogPost | null>(null);
  const [relatedPosts, setRelatedPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    async function load() {
      setLoading(true);
      setNotFound(false);
      try {
        if (!slug) {
          setNotFound(true);
          return;
        }
        const data = await getBlogPostBySlug(slug);
        if (!data) {
          setNotFound(true);
          return;
        }
        setPost(data);

        // Fetch related posts (limit to 4 so we have 3 after excluding current)
        const recentPosts = await getRecentBlogPosts(4);
        setRelatedPosts(
          recentPosts.filter((p) => p.id !== data.id).slice(0, 3),
        );
      } catch {
        setNotFound(true);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [slug]);

  const fmtDate = (dateStr: string) =>
    formatDate(dateStr, language === 'ar' ? 'ar-MA' : 'en-US', { year: 'numeric', month: 'long', day: 'numeric' });

  function estimateReadTime(content: string): number {
    const words = content.replace(/<[^>]*>/g, '').split(/\s+/).length;
    return Math.max(1, Math.ceil(words / 200));
  }

  // Loading skeleton
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="animate-pulse">
          <div className="h-[400px] bg-gray-200" />
          <div className="max-w-3xl mx-auto px-4 py-12 space-y-6">
            <div className="h-10 bg-gray-200 rounded w-3/4" />
            <div className="flex gap-4">
              <div className="h-4 w-24 bg-gray-200 rounded" />
              <div className="h-4 w-24 bg-gray-200 rounded" />
              <div className="h-4 w-24 bg-gray-200 rounded" />
            </div>
            <div className="space-y-3 pt-4">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                <div key={i} className="h-4 bg-gray-200 rounded w-full" />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 404
  if (notFound || !post) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center space-y-6">
            <div className="text-8xl font-bold text-gray-200">404</div>
            <h1 className="text-3xl font-bold text-gray-900">
              {t('Article Not Found', 'المقال غير موجود', 'Article non trouvé')}
            </h1>
            <p className="text-gray-500 max-w-md mx-auto">
              {t(
                'The article you are looking for does not exist or has been removed.',
                'المقال الذي تبحث عنه غير موجود أو تمت إزالته.',
                'L\'article que vous recherchez n\'existe pas ou a été supprimé.',
              )}
            </p>
            <Link
              to="/blog"
              className="inline-flex items-center gap-2 bg-[#FF5533] text-white px-6 py-3 rounded-xl font-semibold hover:bg-[#e64a2e] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              {t('Back to Blog', 'العودة للمدونة', 'Retour au blog')}
            </Link>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const title = language === 'ar' ? post.title_ar : post.title_en;
  const content = language === 'ar' ? post.content_ar : post.content_en;
  // Sanitize HTML content with a strict allowlist — disallow forms, inputs,
  // scripts, styles, iframes, and event handlers to prevent stored XSS.
  const sanitizedContent = DOMPurify.sanitize(content ?? '', {
    FORBID_TAGS: ['style', 'form', 'input', 'textarea', 'select', 'button', 'iframe', 'object', 'embed', 'script'],
    FORBID_ATTR: ['onerror', 'onload', 'onclick', 'onmouseover', 'onfocus', 'onblur', 'style'],
    ALLOW_DATA_ATTR: false,
  });
  const readTime = estimateReadTime(content ?? '');

  const excerpt = language === 'ar' ? post.excerpt_ar : post.excerpt_en;

  return (
    <div dir={dir} className="min-h-screen bg-gray-50 flex flex-col">
      <SEO
        title={`${title} | Tamazirtino`}
        description={excerpt?.slice(0, 160) || title}
        image={post.cover_image}
        type="article"
      />
      {/* Cover image hero */}
      <motion.div
        variants={fadeIn}
        initial="hidden"
        animate="visible"
        className="relative h-[300px] sm:h-[450px] overflow-hidden"
      >
        <img
          src={post.cover_image}
          alt={title}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />
        <div className="absolute bottom-8 left-0 right-0 px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto">
            <Link
              to="/blog"
              className="inline-flex items-center gap-2 text-white/80 hover:text-white transition-colors mb-4 text-sm"
            >
              <ArrowLeft className="w-4 h-4" />
              {t('Back to Blog', 'العودة للمدونة', 'Retour au blog')}
            </Link>
            {/* Tags */}
            {post.tags && post.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-3">
                {post.tags.map((tag, idx) => (
                  <span
                    key={idx}
                    className="text-xs font-medium text-white bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white drop-shadow-lg leading-tight">
              {title}
            </h1>
          </div>
        </div>
      </motion.div>

      {/* Article meta */}
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <motion.div
          variants={fadeIn}
          initial="hidden"
          animate="visible"
          className="flex flex-wrap items-center gap-4 sm:gap-6 py-6 text-sm text-gray-500 border-b border-gray-200"
        >
          <span className="flex items-center gap-1.5">
            <User className="w-4 h-4" />
            {post.author}
          </span>
          <span className="flex items-center gap-1.5">
            <Calendar className="w-4 h-4" />
            {fmtDate(post.published_at || post.created_at || '')}
          </span>
          <span className="flex items-center gap-1.5">
            <Eye className="w-4 h-4" />
            {post.views} {t('views', 'مشاهدة', 'vues')}
          </span>
          <span className="flex items-center gap-1.5">
            <Clock className="w-4 h-4" />
            {readTime} {t('min read', 'دقيقة قراءة', 'min de lecture')}
          </span>
        </motion.div>

        {/* Share buttons below meta */}
        <motion.div
          variants={fadeIn}
          initial="hidden"
          animate="visible"
          className="py-4"
        >
          <ShareButtons
            url={typeof window !== 'undefined' ? window.location.href : ''}
            title={title}
            description={excerpt}
            image={post.cover_image}
            compact
          />
        </motion.div>
      </div>

      {/* Article content */}
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex-1 w-full">
        <motion.article
          variants={fadeIn}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="prose prose-lg max-w-none prose-headings:text-gray-900 prose-p:text-gray-600 prose-a:text-[#FF5533] prose-a:no-underline hover:prose-a:underline prose-img:rounded-xl prose-strong:text-gray-900"
          dangerouslySetInnerHTML={{ __html: sanitizedContent }}
        />

        {/* Share buttons at end of article */}
        <motion.div
          variants={fadeIn}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="mt-10 pt-6 border-t border-gray-200"
        >
          <p className="text-sm text-gray-500 mb-3 font-medium">
            {t('Enjoyed this article? Share it!', '\u0623\u0639\u062C\u0628\u0643 \u0647\u0630\u0627 \u0627\u0644\u0645\u0642\u0627\u0644\u061F \u0634\u0627\u0631\u0643\u0647!', 'Vous avez aimé cet article ? Partagez-le !')}
          </p>
          <ShareButtons
            url={typeof window !== 'undefined' ? window.location.href : ''}
            title={title}
            description={excerpt}
            image={post.cover_image}
          />
        </motion.div>

        {/* Related posts */}
        {relatedPosts.length > 0 && (
          <motion.div
            variants={fadeIn}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="mt-16 pt-10 border-t border-gray-200"
          >
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              {t('More Articles', 'المزيد من المقالات', 'Plus d\'articles')}
            </h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {relatedPosts.map((rp) => {
                const rpTitle = language === 'ar' ? rp.title_ar : rp.title_en;
                const rpExcerpt = language === 'ar' ? rp.excerpt_ar : rp.excerpt_en;
                return (
                  <Link
                    key={rp.id}
                    to={`/blog/${rp.slug}`}
                    className="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300"
                  >
                    <div className="h-40 overflow-hidden">
                      <img
                        src={rp.cover_image}
                        alt={rpTitle}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                    <div className="p-5">
                      <h3 className="font-bold text-gray-900 group-hover:text-[#FF5533] transition-colors mb-2 line-clamp-2">
                        {rpTitle}
                      </h3>
                      <p className="text-gray-500 text-sm line-clamp-2">{rpExcerpt}</p>
                      <div className="mt-3 text-xs text-gray-400 flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {fmtDate(rp.published_at || rp.created_at || '')}
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </motion.div>
        )}
      </div>

      <Footer />
    </div>
  );
}
