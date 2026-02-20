import { useState, useEffect, useCallback, useRef } from 'react';
import {
  Search, Plus, Pencil, Trash2, ImageIcon, Eye, Sparkles,
} from 'lucide-react';
import {
  getBlogPosts, createBlogPost, updateBlogPost, deleteBlogPost,
} from '../../../lib/supabase';
import { formatDate } from '../../../lib/utils';
import type { BlogPost, BlogPostStatus } from '../../../types';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Label } from '../../../components/ui/label';
import { Textarea } from '../../../components/ui/textarea';
import { Skeleton } from '../../../components/ui/skeleton';
import { Badge } from '../../../components/ui/badge';
import {
  Table, TableHeader, TableBody, TableHead, TableRow, TableCell,
} from '../../../components/ui/table';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription,
} from '../../../components/ui/dialog';
import {
  AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle,
  AlertDialogDescription, AlertDialogFooter, AlertDialogCancel, AlertDialogAction,
} from '../../../components/ui/alert-dialog';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '../../../components/ui/select';
import { useSettings } from '../../../contexts/SettingsContext';
import { SEOChecker } from '../components/SEOChecker';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_]+/g, '-')
    .replace(/-+/g, '-');
}

const fmtDate = (iso: string) =>
  formatDate(iso, 'en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

// ---------------------------------------------------------------------------

interface BlogForm {
  title_en: string;
  title_ar: string;
  slug: string;
  content_en: string;
  content_ar: string;
  excerpt_en: string;
  excerpt_ar: string;
  cover_image: string;
  author: string;
  tags: string;
  meta_title: string;
  meta_description: string;
  meta_keywords: string;
  status: BlogPostStatus;
}

const emptyForm: BlogForm = {
  title_en: '',
  title_ar: '',
  slug: '',
  content_en: '',
  content_ar: '',
  excerpt_en: '',
  excerpt_ar: '',
  cover_image: '',
  author: '',
  tags: '',
  meta_title: '',
  meta_description: '',
  meta_keywords: '',
  status: 'draft',
};

// ---------------------------------------------------------------------------

export default function BlogTab() {
  const { t } = useSettings();
  const mountedRef = useRef(true);
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Cleanup on unmount
  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; };
  }, []);

  // Filters
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');

  // Form dialog
  const [formOpen, setFormOpen] = useState(false);
  const [formData, setFormData] = useState<BlogForm>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Delete dialog
  const [deleteTarget, setDeleteTarget] = useState<BlogPost | null>(null);
  const [deleting, setDeleting] = useState(false);

  // ---------- data fetching ----------

  const fetchData = useCallback(async () => {
    if (!mountedRef.current) return;
    try {
      setLoading(true);
      setError(null);
      const data = await getBlogPosts();
      if (!mountedRef.current) return;
      setPosts(data);
    } catch (err: unknown) {
      const e = err instanceof Error ? err : null;
      if (e?.name === 'AbortError' || e?.message?.includes('aborted')) return;
      if (!mountedRef.current) return;
      setError(e?.message || 'Failed to load blog posts');
    } finally {
      if (mountedRef.current) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // ---------- filtering ----------

  const filtered = posts.filter((p) => {
    const matchesSearch =
      p.title_en.toLowerCase().includes(search.toLowerCase()) ||
      (p.author ?? '').toLowerCase().includes(search.toLowerCase());
    const matchesStatus = filterStatus === 'all' || p.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  // ---------- create / edit ----------

  const openCreate = () => {
    setEditingId(null);
    setFormData(emptyForm);
    setFormOpen(true);
  };

  const openEdit = (post: BlogPost) => {
    setEditingId(post.id);
    setFormData({
      title_en: post.title_en,
      title_ar: post.title_ar,
      slug: post.slug,
      content_en: post.content_en ?? '',
      content_ar: post.content_ar ?? '',
      excerpt_en: post.excerpt_en ?? '',
      excerpt_ar: post.excerpt_ar ?? '',
      cover_image: post.cover_image || '',
      author: post.author ?? '',
      tags: (post.tags || []).join(', '),
      meta_title: post.meta_title || '',
      meta_description: post.meta_description || '',
      meta_keywords: (post.meta_keywords || []).join(', '),
      status: post.status,
    });
    setFormOpen(true);
  };

  const handleTitleChange = (val: string) => {
    setFormData((prev) => ({
      ...prev,
      title_en: val,
      slug: editingId ? prev.slug : slugify(val),
    }));
  };

  const handleSave = async () => {
    if (!formData.title_en.trim()) return;
    try {
      setSaving(true);

      const tagsArray = formData.tags
        .split(',')
        .map((tg) => tg.trim())
        .filter(Boolean);

      const metaKeywordsArray = formData.meta_keywords
        .split(',')
        .map((tg) => tg.trim())
        .filter(Boolean);

      const payload: Record<string, unknown> = {
        title_en: formData.title_en.trim(),
        title_ar: formData.title_ar.trim(),
        slug: formData.slug.trim() || slugify(formData.title_en),
        content_en: formData.content_en,
        content_ar: formData.content_ar,
        excerpt_en: formData.excerpt_en.trim(),
        excerpt_ar: formData.excerpt_ar.trim(),
        cover_image: formData.cover_image.trim(),
        author: formData.author.trim(),
        tags: tagsArray,
        meta_title: formData.meta_title.trim() || undefined,
        meta_description: formData.meta_description.trim() || undefined,
        meta_keywords: metaKeywordsArray,
        status: formData.status,
      };

      // Auto-set published_at when publishing
      if (formData.status === 'published') {
        if (editingId) {
          // Check if the post was previously draft
          const existing = posts.find((p) => p.id === editingId);
          if (existing && existing.status === 'draft') {
            payload.published_at = new Date().toISOString();
          }
        } else {
          payload.published_at = new Date().toISOString();
        }
      }

      if (editingId) {
        await updateBlogPost(editingId, payload);
      } else {
        payload.views = 0;
        await createBlogPost(payload as Omit<BlogPost, 'id' | 'created_at'>);
      }
      setFormOpen(false);
      await fetchData();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      setError(message || 'Failed to save blog post');
    } finally {
      setSaving(false);
    }
  };

  // ---------- delete ----------

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      await deleteBlogPost(deleteTarget.id);
      setDeleteTarget(null);
      await fetchData();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      setError(message || 'Failed to delete blog post');
    } finally {
      setDeleting(false);
    }
  };

  // ---------- render ----------

  return (
    <div className="space-y-6 p-6">
      {/* Info Banner */}
      <div
        className="px-4 py-3 rounded-lg text-sm flex items-start gap-2"
        style={{ backgroundColor: '#EFF6FF', border: '1px solid #BFDBFE', color: '#1E40AF' }}
      >
        <svg className="h-5 w-5 mt-0.5 shrink-0" style={{ color: '#3B82F6' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <span>
          {t(
            'Manage blog articles. Published articles appear on the /blog page and individual article pages.',
            'إدارة مقالات المدونة. المقالات المنشورة تظهر في صفحة /blog وصفحات المقالات الفردية.',
            'Gérer les articles du blog. Les articles publiés apparaissent sur la page /blog et les pages individuelles.'
          )}
        </span>
      </div>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold" style={{ color: '#111827' }}>
            {t('Blog & Articles', 'المدونة والمقالات', 'Blog & Articles')}
          </h2>
          <p className="text-sm mt-1" style={{ color: '#6B7280' }}>
            {t(`Manage blog content (${posts.length} total)`, `إدارة محتوى المدونة (${posts.length} إجمالي)`, `Gérer le contenu du blog (${posts.length} au total)`)}
          </p>
        </div>
        <Button
          onClick={openCreate}
          className="gap-2"
          style={{ backgroundColor: '#FF5533', color: '#FFFFFF', border: 'none' }}
          onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = '#E64A2E'; }}
          onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = '#FF5533'; }}
        >
          <Plus className="h-4 w-4" />
          {t('Add Article', 'إضافة مقال', 'Ajouter un article')}
        </Button>
      </div>

      {/* Error */}
      {error && (
        <div
          className="px-4 py-3 rounded-lg text-sm"
          style={{ backgroundColor: '#FEF2F2', border: '1px solid #FECACA', color: '#EF4444' }}
        >
          {error}
          <button
            onClick={() => setError(null)}
            className="ml-2 underline"
            style={{ color: '#EF4444' }}
          >
            {t('Dismiss', 'إغلاق', 'Fermer')}
          </button>
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative max-w-sm flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4" style={{ color: '#6B7280' }} />
          <Input
            placeholder={t('Search...', 'بحث...', 'Rechercher...')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
            style={{ borderColor: '#E5E7EB' }}
            onFocus={(e) => { e.currentTarget.style.borderColor = '#FF5533'; e.currentTarget.style.boxShadow = '0 0 0 2px rgba(255,85,51,0.15)'; }}
            onBlur={(e) => { e.currentTarget.style.borderColor = '#d1d5db'; e.currentTarget.style.boxShadow = 'none'; }}
          />
        </div>
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder={t('All Statuses', 'جميع الحالات', 'Tous les statuts')} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('All Statuses', 'جميع الحالات', 'Tous les statuts')}</SelectItem>
            <SelectItem value="draft">{t('Draft', 'مسودة', 'Brouillon')}</SelectItem>
            <SelectItem value="published">{t('Published', 'منشور', 'Publié')}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-14 w-full rounded-lg" />
          ))}
        </div>
      ) : (
        <div className="rounded-lg overflow-x-auto" style={{ border: '1px solid #E5E7EB' }}>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-16">{t('Cover', 'الغلاف', 'Couverture')}</TableHead>
                <TableHead>{t('Title (EN)', 'العنوان (إنجليزي)', 'Titre (EN)')}</TableHead>
                <TableHead>{t('Author', 'الكاتب', 'Auteur')}</TableHead>
                <TableHead className="text-center">{t('Status', 'الحالة', 'Statut')}</TableHead>
                <TableHead>{t('Tags', 'الوسوم', 'Tags')}</TableHead>
                <TableHead className="text-center">{t('Views', 'المشاهدات', 'Vues')}</TableHead>
                <TableHead>{t('Created', 'تاريخ الإنشاء', 'Créé le')}</TableHead>
                <TableHead className="text-right">{t('Actions', 'الإجراءات', 'Actions')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-10" style={{ color: '#6B7280' }}>
                    {search || filterStatus !== 'all'
                      ? t('No posts match your filters.', 'لا توجد مقالات تطابق عوامل التصفية.', 'Aucun article ne correspond à vos filtres.')
                      : t('No blog posts yet.', 'لا توجد مقالات بعد.', 'Aucun article pour le moment.')}
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((post) => (
                  <TableRow key={post.id}>
                    <TableCell>
                      {post.cover_image ? (
                        <img
                          src={post.cover_image}
                          alt={post.title_en}
                          className="h-10 w-14 rounded-md object-cover"
                        />
                      ) : (
                        <div
                          className="h-10 w-14 rounded-md flex items-center justify-center"
                          style={{ backgroundColor: '#F3F4F6' }}
                        >
                          <ImageIcon className="h-4 w-4" style={{ color: '#6B7280' }} />
                        </div>
                      )}
                    </TableCell>
                    <TableCell className="font-medium max-w-[220px] truncate">
                      {post.title_en}
                    </TableCell>
                    <TableCell className="text-sm" style={{ color: '#6B7280' }}>{post.author}</TableCell>
                    <TableCell className="text-center">
                      <Badge
                        variant={post.status === 'published' ? 'default' : 'secondary'}
                        className="text-xs capitalize"
                        style={
                          post.status === 'published'
                            ? { backgroundColor: '#10B981', color: '#FFFFFF' }
                            : { backgroundColor: '#F3F4F6', color: '#6B7280' }
                        }
                      >
                        {post.status === 'published' ? t('Published', 'منشور', 'Publié') : t('Draft', 'مسودة', 'Brouillon')}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1 max-w-[160px]">
                        {(post.tags || []).slice(0, 3).map((tag) => (
                          <Badge key={tag} variant="outline" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                        {(post.tags || []).length > 3 && (
                          <span className="text-xs" style={{ color: '#6B7280' }}>
                            +{(post.tags ?? []).length - 3}
                          </span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      <span className="inline-flex items-center gap-1 text-sm" style={{ color: '#6B7280' }}>
                        <Eye className="h-3.5 w-3.5" />
                        {post.views}
                      </span>
                    </TableCell>
                    <TableCell className="text-sm" style={{ color: '#6B7280' }}>
                      {fmtDate(post.created_at ?? '')}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <Button variant="ghost" size="sm" onClick={() => openEdit(post)}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          style={{ color: '#EF4444' }}
                          onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = '#FEF2F2'; (e.currentTarget as HTMLElement).style.color = '#DC2626'; }}
                          onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent'; (e.currentTarget as HTMLElement).style.color = '#EF4444'; }}
                          onClick={() => setDeleteTarget(post)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      )}

      {/* Create / Edit Dialog (xl size) */}
      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="sm:max-w-6xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {editingId ? t('Edit Blog Post', 'تعديل المقال', "Modifier l'article") : t('Create Blog Post', 'إنشاء مقال', 'Créer un article')}
              <Badge
                variant="outline"
                className="ml-2 text-xs gap-1"
                style={{ borderColor: '#FF5533', color: '#FF5533' }}
              >
                <Sparkles className="h-3 w-3" />
                {t('AI SEO', 'SEO ذكي', 'SEO IA')}
              </Badge>
            </DialogTitle>
            <DialogDescription>
              {editingId
                ? t('Update the blog post details below. AI SEO checker analyzes your content in real-time.', 'قم بتحديث تفاصيل المقال أدناه. فاحص SEO الذكي يحلل محتواك في الوقت الفعلي.', "Modifiez les détails de l'article ci-dessous. L'analyseur SEO IA analyse votre contenu en temps réel.")
                : t('Write a new blog post for the Tamazirtino blog. AI SEO checker analyzes your content in real-time.', 'اكتب مقالاً جديداً لمدونة تمازيرتينو. فاحص SEO الذكي يحلل محتواك في الوقت الفعلي.', "Rédigez un nouvel article pour le blog Tamazirtino. L'analyseur SEO IA analyse votre contenu en temps réel.")}
            </DialogDescription>
          </DialogHeader>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 py-4">
            {/* Main Form - Left Side (2/3 width) */}
            <div className="lg:col-span-2 space-y-5">
            {/* Titles */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="blog-title-en">{t('Title (English)', 'العنوان (إنجليزي)', 'Titre (Anglais)')} *</Label>
                <Input
                  id="blog-title-en"
                  value={formData.title_en}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  placeholder={t('e.g. Top 10 Things to Do in Marrakech', 'مثال: أفضل 10 أشياء في مراكش', 'ex. Top 10 des choses à faire à Marrakech')}
                  style={{ borderColor: '#E5E7EB' }}
                  onFocus={(e) => { e.currentTarget.style.borderColor = '#FF5533'; e.currentTarget.style.boxShadow = '0 0 0 2px rgba(255,85,51,0.15)'; }}
                  onBlur={(e) => { e.currentTarget.style.borderColor = '#d1d5db'; e.currentTarget.style.boxShadow = 'none'; }}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="blog-title-ar">{t('Title (Arabic)', 'العنوان (عربي)', 'Titre (Arabe)')}</Label>
                <Input
                  id="blog-title-ar"
                  value={formData.title_ar}
                  onChange={(e) => setFormData((p) => ({ ...p, title_ar: e.target.value }))}
                  dir="rtl"
                  style={{ borderColor: '#E5E7EB' }}
                  onFocus={(e) => { e.currentTarget.style.borderColor = '#FF5533'; e.currentTarget.style.boxShadow = '0 0 0 2px rgba(255,85,51,0.15)'; }}
                  onBlur={(e) => { e.currentTarget.style.borderColor = '#d1d5db'; e.currentTarget.style.boxShadow = 'none'; }}
                />
              </div>
            </div>

            {/* Slug */}
            <div className="grid gap-2">
              <Label htmlFor="blog-slug">{t('Slug', 'الرابط المختصر', 'Slug')}</Label>
              <Input
                id="blog-slug"
                value={formData.slug}
                onChange={(e) => setFormData((p) => ({ ...p, slug: e.target.value }))}
                className="font-mono text-sm"
                style={{ borderColor: '#E5E7EB' }}
                onFocus={(e) => { e.currentTarget.style.borderColor = '#FF5533'; e.currentTarget.style.boxShadow = '0 0 0 2px rgba(255,85,51,0.15)'; }}
                onBlur={(e) => { e.currentTarget.style.borderColor = '#d1d5db'; e.currentTarget.style.boxShadow = 'none'; }}
              />
            </div>

            {/* Content EN */}
            <div className="grid gap-2">
              <Label htmlFor="blog-content-en">
                {t('Content (English)', 'المحتوى (إنجليزي)', 'Contenu (Anglais)')}
                <span className="ml-2 text-xs font-normal" style={{ color: '#6B7280' }}>
                  {t('Markdown supported', 'يدعم Markdown', 'Markdown supporté')}
                </span>
              </Label>
              <Textarea
                id="blog-content-en"
                value={formData.content_en}
                onChange={(e) => setFormData((p) => ({ ...p, content_en: e.target.value }))}
                rows={10}
                className="font-mono text-sm"
                placeholder={t('Write your blog post content here... Markdown is supported.', 'اكتب محتوى المقال هنا... يدعم Markdown.', 'Rédigez le contenu de votre article ici... Markdown est supporté.')}
                style={{ borderColor: '#E5E7EB' }}
                onFocus={(e) => { e.currentTarget.style.borderColor = '#FF5533'; e.currentTarget.style.boxShadow = '0 0 0 2px rgba(255,85,51,0.15)'; }}
                onBlur={(e) => { e.currentTarget.style.borderColor = '#d1d5db'; e.currentTarget.style.boxShadow = 'none'; }}
              />
            </div>

            {/* Content AR */}
            <div className="grid gap-2">
              <Label htmlFor="blog-content-ar">
                {t('Content (Arabic)', 'المحتوى (عربي)', 'Contenu (Arabe)')}
                <span className="ml-2 text-xs font-normal" style={{ color: '#6B7280' }}>
                  {t('Markdown supported', 'يدعم Markdown', 'Markdown supporté')}
                </span>
              </Label>
              <Textarea
                id="blog-content-ar"
                value={formData.content_ar}
                onChange={(e) => setFormData((p) => ({ ...p, content_ar: e.target.value }))}
                rows={10}
                dir="rtl"
                className="font-mono text-sm"
                style={{ borderColor: '#E5E7EB' }}
                onFocus={(e) => { e.currentTarget.style.borderColor = '#FF5533'; e.currentTarget.style.boxShadow = '0 0 0 2px rgba(255,85,51,0.15)'; }}
                onBlur={(e) => { e.currentTarget.style.borderColor = '#d1d5db'; e.currentTarget.style.boxShadow = 'none'; }}
              />
            </div>

            {/* Excerpts */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="blog-excerpt-en">{t('Excerpt (English)', 'المقتطف (إنجليزي)', 'Extrait (Anglais)')}</Label>
                <Textarea
                  id="blog-excerpt-en"
                  value={formData.excerpt_en}
                  onChange={(e) => setFormData((p) => ({ ...p, excerpt_en: e.target.value }))}
                  rows={3}
                  placeholder={t('Brief summary...', 'ملخص موجز...', 'Résumé bref...')}
                  style={{ borderColor: '#E5E7EB' }}
                  onFocus={(e) => { e.currentTarget.style.borderColor = '#FF5533'; e.currentTarget.style.boxShadow = '0 0 0 2px rgba(255,85,51,0.15)'; }}
                  onBlur={(e) => { e.currentTarget.style.borderColor = '#d1d5db'; e.currentTarget.style.boxShadow = 'none'; }}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="blog-excerpt-ar">{t('Excerpt (Arabic)', 'المقتطف (عربي)', 'Extrait (Arabe)')}</Label>
                <Textarea
                  id="blog-excerpt-ar"
                  value={formData.excerpt_ar}
                  onChange={(e) => setFormData((p) => ({ ...p, excerpt_ar: e.target.value }))}
                  rows={3}
                  dir="rtl"
                  style={{ borderColor: '#E5E7EB' }}
                  onFocus={(e) => { e.currentTarget.style.borderColor = '#FF5533'; e.currentTarget.style.boxShadow = '0 0 0 2px rgba(255,85,51,0.15)'; }}
                  onBlur={(e) => { e.currentTarget.style.borderColor = '#d1d5db'; e.currentTarget.style.boxShadow = 'none'; }}
                />
              </div>
            </div>

            {/* Cover Image */}
            <div className="grid gap-2">
              <Label htmlFor="blog-cover">{t('Cover Image URL', 'رابط صورة الغلاف', "URL de l'image de couverture")}</Label>
              <Input
                id="blog-cover"
                value={formData.cover_image}
                onChange={(e) => setFormData((p) => ({ ...p, cover_image: e.target.value }))}
                placeholder="https://..."
                style={{ borderColor: '#E5E7EB' }}
                onFocus={(e) => { e.currentTarget.style.borderColor = '#FF5533'; e.currentTarget.style.boxShadow = '0 0 0 2px rgba(255,85,51,0.15)'; }}
                onBlur={(e) => { e.currentTarget.style.borderColor = '#d1d5db'; e.currentTarget.style.boxShadow = 'none'; }}
              />
              {formData.cover_image && (
                <img
                  src={formData.cover_image}
                  alt={t('Cover preview', 'معاينة الغلاف', 'Aperçu de la couverture')}
                  className="h-32 w-full rounded-md object-cover mt-1"
                />
              )}
            </div>

            {/* Author + Status */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="blog-author">{t('Author', 'الكاتب', 'Auteur')}</Label>
                <Input
                  id="blog-author"
                  value={formData.author}
                  onChange={(e) => setFormData((p) => ({ ...p, author: e.target.value }))}
                  placeholder={t('Author name', 'اسم الكاتب', "Nom de l'auteur")}
                  style={{ borderColor: '#E5E7EB' }}
                  onFocus={(e) => { e.currentTarget.style.borderColor = '#FF5533'; e.currentTarget.style.boxShadow = '0 0 0 2px rgba(255,85,51,0.15)'; }}
                  onBlur={(e) => { e.currentTarget.style.borderColor = '#d1d5db'; e.currentTarget.style.boxShadow = 'none'; }}
                />
              </div>
              <div className="grid gap-2">
                <Label>{t('Status', 'الحالة', 'Statut')}</Label>
                <Select
                  value={formData.status}
                  onValueChange={(val: BlogPostStatus) =>
                    setFormData((p) => ({ ...p, status: val }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="draft">{t('Draft', 'مسودة', 'Brouillon')}</SelectItem>
                    <SelectItem value="published">{t('Published', 'منشور', 'Publié')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Tags */}
            <div className="grid gap-2">
              <Label htmlFor="blog-tags">{t('Tags (comma-separated)', 'الوسوم (مفصولة بفاصلة)', 'Tags (séparés par des virgules)')}</Label>
              <Input
                id="blog-tags"
                value={formData.tags}
                onChange={(e) => setFormData((p) => ({ ...p, tags: e.target.value }))}
                placeholder={t('travel, morocco, sahara', 'سفر، المغرب، الصحراء', 'voyage, maroc, sahara')}
                style={{ borderColor: '#E5E7EB' }}
                onFocus={(e) => { e.currentTarget.style.borderColor = '#FF5533'; e.currentTarget.style.boxShadow = '0 0 0 2px rgba(255,85,51,0.15)'; }}
                onBlur={(e) => { e.currentTarget.style.borderColor = '#d1d5db'; e.currentTarget.style.boxShadow = 'none'; }}
              />
              {formData.tags && (
                <div className="flex flex-wrap gap-1">
                  {formData.tags
                    .split(',')
                    .map((tg) => tg.trim())
                    .filter(Boolean)
                    .map((tag) => (
                      <Badge key={tag} variant="outline" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                </div>
              )}
            </div>

            {/* SEO Section */}
            <div className="pt-4" style={{ borderTop: '1px solid #E5E7EB' }}>
              <h3 className="text-sm font-semibold mb-3" style={{ color: '#111827' }}>
                {t('SEO Settings', 'إعدادات تحسين محركات البحث', 'Paramètres SEO')}
              </h3>
              <div className="grid gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="blog-meta-title">{t('Meta Title', 'عنوان الميتا', 'Titre Meta')}</Label>
                  <Input
                    id="blog-meta-title"
                    value={formData.meta_title}
                    onChange={(e) => setFormData((p) => ({ ...p, meta_title: e.target.value }))}
                    placeholder={t('SEO title (defaults to post title)', 'عنوان SEO (افتراضياً عنوان المقال)', "Titre SEO (par défaut le titre de l'article)")}
                    style={{ borderColor: '#E5E7EB' }}
                    onFocus={(e) => { e.currentTarget.style.borderColor = '#FF5533'; e.currentTarget.style.boxShadow = '0 0 0 2px rgba(255,85,51,0.15)'; }}
                    onBlur={(e) => { e.currentTarget.style.borderColor = '#d1d5db'; e.currentTarget.style.boxShadow = 'none'; }}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="blog-meta-desc">{t('Meta Description', 'وصف الميتا', 'Description Meta')}</Label>
                  <Textarea
                    id="blog-meta-desc"
                    value={formData.meta_description}
                    onChange={(e) =>
                      setFormData((p) => ({ ...p, meta_description: e.target.value }))
                    }
                    rows={2}
                    placeholder={t('SEO description (defaults to excerpt)', 'وصف SEO (افتراضياً المقتطف)', "Description SEO (par défaut l'extrait)")}
                    style={{ borderColor: '#E5E7EB' }}
                    onFocus={(e) => { e.currentTarget.style.borderColor = '#FF5533'; e.currentTarget.style.boxShadow = '0 0 0 2px rgba(255,85,51,0.15)'; }}
                    onBlur={(e) => { e.currentTarget.style.borderColor = '#d1d5db'; e.currentTarget.style.boxShadow = 'none'; }}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="blog-meta-kw">{t('Meta Keywords (comma-separated)', 'كلمات الميتا (مفصولة بفاصلة)', 'Mots-clés Meta (séparés par des virgules)')}</Label>
                  <Input
                    id="blog-meta-kw"
                    value={formData.meta_keywords}
                    onChange={(e) =>
                      setFormData((p) => ({ ...p, meta_keywords: e.target.value }))
                    }
                    placeholder={t('morocco, travel, tours', 'المغرب، سفر، رحلات', 'maroc, voyage, circuits')}
                    style={{ borderColor: '#E5E7EB' }}
                    onFocus={(e) => { e.currentTarget.style.borderColor = '#FF5533'; e.currentTarget.style.boxShadow = '0 0 0 2px rgba(255,85,51,0.15)'; }}
                    onBlur={(e) => { e.currentTarget.style.borderColor = '#d1d5db'; e.currentTarget.style.boxShadow = 'none'; }}
                  />
                </div>
              </div>
            </div>
            </div>

            {/* SEO Checker - Right Side (1/3 width) */}
            <div className="lg:col-span-1">
              <div className="sticky top-0">
                <SEOChecker
                  formData={formData}
                  onUpdateFormData={(updates) => setFormData((prev) => ({ ...prev, ...updates }))}
                  t={t}
                />
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setFormOpen(false)}>
              {t('Cancel', 'إلغاء', 'Annuler')}
            </Button>
            <Button
              onClick={handleSave}
              disabled={saving || !formData.title_en.trim()}
              style={{ backgroundColor: '#FF5533', color: '#FFFFFF', border: 'none' }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = '#E64A2E'; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = '#FF5533'; }}
            >
              {saving
                ? t('Saving...', 'جارٍ الحفظ...', 'Enregistrement...')
                : editingId
                  ? t('Update Post', 'تحديث المقال', "Mettre à jour l'article")
                  : formData.status === 'published'
                    ? t('Publish', 'نشر', 'Publier')
                    : t('Save Draft', 'حفظ كمسودة', 'Enregistrer le brouillon')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirm */}
      <AlertDialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('Delete Blog Post', 'حذف المقال', "Supprimer l'article")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t('Are you sure you want to delete ', 'هل أنت متأكد أنك تريد حذف ', 'Êtes-vous sûr de vouloir supprimer ')}
              <strong>{deleteTarget?.title_en}</strong>
              {t('? This action cannot be undone.', '؟ لا يمكن التراجع عن هذا الإجراء.', ' ? Cette action est irréversible.')}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>{t('Cancel', 'إلغاء', 'Annuler')}</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={deleting}
              style={{ backgroundColor: '#EF4444', color: '#FFFFFF', border: 'none' }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = '#DC2626'; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = '#EF4444'; }}
            >
              {deleting ? t('Deleting...', 'جارٍ الحذف...', 'Suppression...') : t('Delete', 'حذف', 'Supprimer')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
