import { useState, useEffect, useCallback, useRef } from 'react';
import {
  Search, Plus, Pencil, Trash2, ImageIcon, Star, CheckCircle2,
} from 'lucide-react';
import {
  getAttractions, createAttraction, updateAttraction, deleteAttraction,
  getCategories, getCities,
} from '../../../lib/supabase';
import type { Attraction, Category, City } from '../../../types';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Label } from '../../../components/ui/label';
import { Textarea } from '../../../components/ui/textarea';
import { Skeleton } from '../../../components/ui/skeleton';
import { Badge } from '../../../components/ui/badge';
import { Checkbox } from '../../../components/ui/checkbox';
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

// ---------------------------------------------------------------------------

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_]+/g, '-')
    .replace(/-+/g, '-');
}

interface AttractionForm {
  name_en: string;
  name_ar: string;
  slug: string;
  image: string;
  badge: string;
  rating: number;
  reviews_count: number;
  price: number;
  category_id: string;
  city_id: string;
  description_en: string;
  description_ar: string;
  featured: boolean;
  is_active: boolean;
  order_index: number;
}

const emptyForm: AttractionForm = {
  name_en: '',
  name_ar: '',
  slug: '',
  image: '',
  badge: '',
  rating: 0,
  reviews_count: 0,
  price: 0,
  category_id: '',
  city_id: '',
  description_en: '',
  description_ar: '',
  featured: false,
  is_active: true,
  order_index: 0,
};

// ---------------------------------------------------------------------------

export default function AttractionsTab() {
  const { t, currency, formatPrice } = useSettings();
  const mountedRef = useRef(true);
  const [attractions, setAttractions] = useState<Attraction[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [cities, setCities] = useState<City[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  // Filters
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('all');

  // Form dialog
  const [formOpen, setFormOpen] = useState(false);
  const [formData, setFormData] = useState<AttractionForm>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Delete dialog
  const [deleteTarget, setDeleteTarget] = useState<Attraction | null>(null);
  const [deleting, setDeleting] = useState(false);

  // ---------- data fetching ----------

  const fetchData = useCallback(async () => {
    if (!mountedRef.current) return;
    try {
      setLoading(true);
      setError(null);
      const [attractionsData, categoriesData, citiesData] = await Promise.all([
        getAttractions(),
        getCategories(),
        getCities(),
      ]);
      if (!mountedRef.current) return;
      setAttractions(attractionsData);
      setCategories(categoriesData);
      setCities(citiesData);
    } catch (err: unknown) {
      const e = err instanceof Error ? err : null;
      if (e?.name === 'AbortError' || e?.message?.includes('aborted')) return;
      if (!mountedRef.current) return;
      setError(e?.message || 'Failed to load data');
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

  const filtered = attractions.filter((a) => {
    const matchesSearch =
      a.name_en.toLowerCase().includes(search.toLowerCase()) ||
      a.name_ar.includes(search);
    const matchesCategory =
      filterCategory === 'all' || a.category_id === filterCategory;
    return matchesSearch && matchesCategory;
  });

  // ---------- helpers ----------

  const getCategoryName = (id: string) =>
    categories.find((c) => c.id === id)?.name_en || '-';

  const getCityName = (id?: string) =>
    id ? cities.find((c) => c.id === id)?.name_en || '-' : '-';

  // ---------- create / edit ----------

  const openCreate = () => {
    setEditingId(null);
    setFormData(emptyForm);
    setFormOpen(true);
  };

  const openEdit = (a: Attraction) => {
    setEditingId(a.id);
    setFormData({
      name_en: a.name_en,
      name_ar: a.name_ar,
      slug: a.slug,
      image: a.image || '',
      badge: a.badge || '',
      rating: a.rating ?? 0,
      reviews_count: a.reviews_count ?? 0,
      price: a.price ?? 0,
      category_id: a.category_id ?? '',
      city_id: a.city_id || '',
      description_en: a.description_en || '',
      description_ar: a.description_ar || '',
      featured: a.featured ?? false,
      is_active: a.is_active !== false,
      order_index: (a as Attraction & { order_index?: number }).order_index ?? 0,
    });
    setFormOpen(true);
  };

  const handleNameChange = (val: string) => {
    setFormData((prev) => ({
      ...prev,
      name_en: val,
      slug: editingId ? prev.slug : slugify(val),
    }));
  };

  const handleSave = async () => {
    if (!formData.name_en.trim() || !formData.category_id) return;
    try {
      setSaving(true);
      const payload = {
        name_en: formData.name_en.trim(),
        name_ar: formData.name_ar.trim(),
        slug: formData.slug.trim() || slugify(formData.name_en),
        image: formData.image.trim(),
        badge: formData.badge.trim() || undefined,
        rating: formData.rating,
        reviews_count: formData.reviews_count,
        price: formData.price,
        category_id: formData.category_id,
        city_id: formData.city_id || undefined,
        description_en: formData.description_en.trim() || undefined,
        description_ar: formData.description_ar.trim() || undefined,
        featured: formData.featured,
        is_active: formData.is_active,
        order_index: formData.order_index,
      };

      if (editingId) {
        await updateAttraction(editingId, payload);
      } else {
        await createAttraction(payload as Omit<Attraction, 'id' | 'created_at' | 'category' | 'city'>);
      }
      setFormOpen(false);
      await fetchData();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      setError(message || 'Failed to save attraction');
    } finally {
      setSaving(false);
    }
  };

  // ---------- delete ----------

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      await deleteAttraction(deleteTarget.id);
      setDeleteTarget(null);
      await fetchData();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      setError(message || 'Failed to delete attraction');
    } finally {
      setDeleting(false);
    }
  };

  // ---------- render ----------

  return (
    <div className="space-y-6 p-6">
      {/* Info Banner */}
      <div
        className="px-4 py-3 rounded-lg text-sm flex items-start gap-3"
        style={{ backgroundColor: '#EFF6FF', border: '1px solid #BFDBFE', color: '#1E40AF' }}
      >
        <svg className="w-5 h-5 mt-0.5 shrink-0" style={{ color: '#3B82F6' }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M12 2a10 10 0 100 20 10 10 0 000-20z" />
        </svg>
        <span>
          {t(
            'Manage the "Most popular things to do" section on the homepage. Each attraction has its own detail page at',
            'إدارة قسم "أشهر الأنشطة" على الصفحة الرئيسية. كل مكان له صفحة تفاصيل خاصة في',
            'Gérer la section "Activités les plus populaires" sur la page d\'accueil. Chaque attraction a sa propre page de détails à'
          )}{' '}
          <code className="px-1 rounded" style={{ backgroundColor: '#DBEAFE' }}>/attractions/[slug]</code>.
        </span>
      </div>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold" style={{ color: '#111827' }}>
            {t('Popular Places', 'الأماكن الشهيرة', 'Lieux populaires')}
          </h2>
          <p className="text-sm mt-1" style={{ color: '#6B7280' }}>
            {t('Manage attractions', 'إدارة الأماكن', 'Gérer les attractions')} ({attractions.length} {t('total', 'إجمالي', 'total')})
          </p>
        </div>
        <Button
          onClick={openCreate}
          className="gap-2"
          style={{ backgroundColor: '#FF5533', color: '#FFFFFF' }}
          onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = '#E6442A'; }}
          onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = '#FF5533'; }}
        >
          <Plus className="h-4 w-4" />
          {t('Add Attraction', 'إضافة مكان', 'Ajouter une attraction')}
        </Button>
      </div>

      {/* Error */}
      {error && (
        <div
          className="px-4 py-3 rounded-lg text-sm"
          style={{ backgroundColor: '#FEF2F2', border: '1px solid #FECACA', color: '#B91C1C' }}
        >
          {error}
          <button onClick={() => setError(null)} className="ml-2 underline">{t('Dismiss', 'إغلاق', 'Fermer')}</button>
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative max-w-sm flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4" style={{ color: '#9CA3AF' }} />
          <Input
            placeholder={t('Search attractions...', 'بحث في الأماكن...', 'Rechercher des attractions...')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
            style={{ border: '1px solid #d1d5db' }}
            onFocus={(e) => { e.currentTarget.style.borderColor = '#FF5533'; e.currentTarget.style.boxShadow = '0 0 0 2px rgba(255,85,51,0.15)'; }}
            onBlur={(e) => { e.currentTarget.style.borderColor = '#d1d5db'; e.currentTarget.style.boxShadow = 'none'; }}
          />
        </div>
        <Select value={filterCategory} onValueChange={setFilterCategory}>
          <SelectTrigger className="w-[200px]" style={{ borderColor: '#d1d5db' }}>
            <SelectValue placeholder={t('All Categories', 'جميع التصنيفات', 'Toutes les catégories')} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('All Categories', 'جميع التصنيفات', 'Toutes les catégories')}</SelectItem>
            {categories.map((c) => (
              <SelectItem key={c.id} value={c.id}>
                {c.name_en}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-14 w-full rounded-lg" />
          ))}
        </div>
      ) : (
        <div className="rounded-lg overflow-x-auto" style={{ border: '1px solid #E5E7EB' }}>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-16">{t('Image', 'الصورة', 'Image')}</TableHead>
                <TableHead>{t('Name (EN)', 'الاسم (إنجليزي)', 'Nom (EN)')}</TableHead>
                <TableHead>{t('Badge', 'الشارة', 'Badge')}</TableHead>
                <TableHead className="text-center">{t('Rating', 'التقييم', 'Note')}</TableHead>
                <TableHead className="text-center">{t('Reviews', 'التقييمات', 'Avis')}</TableHead>
                <TableHead className="text-right">{t(`Price (${currency})`, `السعر (${currency})`, `Prix (${currency})`)}</TableHead>
                <TableHead>{t('Category', 'التصنيف', 'Catégorie')}</TableHead>
                <TableHead>{t('City', 'المدينة', 'Ville')}</TableHead>
                <TableHead className="text-center">{t('Featured', 'مميز', 'En vedette')}</TableHead>
                <TableHead className="text-right">{t('Actions', 'الإجراءات', 'Actions')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={10} className="text-center py-10" style={{ color: '#6B7280' }}>
                    {search || filterCategory !== 'all'
                      ? t('No attractions match your filters.', 'لا توجد أماكن تطابق الفلاتر.', 'Aucune attraction ne correspond à vos filtres.')
                      : t('No attractions yet.', 'لا توجد أماكن بعد.', 'Aucune attraction pour le moment.')}
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((a) => (
                  <TableRow key={a.id}>
                    <TableCell>
                      {a.image ? (
                        <img src={a.image} alt={a.name_en} className="h-10 w-10 rounded-md object-cover" />
                      ) : (
                        <div className="h-10 w-10 rounded-md flex items-center justify-center" style={{ backgroundColor: '#F3F4F6' }}>
                          <ImageIcon className="h-4 w-4" style={{ color: '#9CA3AF' }} />
                        </div>
                      )}
                    </TableCell>
                    <TableCell className="font-medium max-w-[180px] truncate" style={{ color: '#111827' }}>{a.name_en}</TableCell>
                    <TableCell>
                      {a.badge ? (
                        <Badge variant="secondary" className="text-xs">{a.badge}</Badge>
                      ) : (
                        <span style={{ color: '#9CA3AF' }}>-</span>
                      )}
                    </TableCell>
                    <TableCell className="text-center">
                      <span className="inline-flex items-center gap-1">
                        <Star className="h-3.5 w-3.5" style={{ color: '#F59E0B', fill: '#F59E0B' }} />
                        {(a.rating ?? 0).toFixed(1)}
                      </span>
                    </TableCell>
                    <TableCell className="text-center">{a.reviews_count}</TableCell>
                    <TableCell className="text-right font-medium">
                      {formatPrice(a.price ?? 0)}
                    </TableCell>
                    <TableCell className="text-sm">{getCategoryName(a.category_id ?? '')}</TableCell>
                    <TableCell className="text-sm">{getCityName(a.city_id)}</TableCell>
                    <TableCell className="text-center">
                      {a.featured ? (
                        <CheckCircle2 className="h-4 w-4 mx-auto" style={{ color: '#10B981' }} />
                      ) : (
                        <span style={{ color: '#9CA3AF' }}>-</span>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => openEdit(a)}
                          title={t('Edit', 'تعديل', 'Modifier')}
                          onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = '#F3F4F6'; }}
                          onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent'; }}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          style={{ color: '#EF4444' }}
                          onClick={() => setDeleteTarget(a)}
                          title={t('Delete', 'حذف', 'Supprimer')}
                          onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = '#FEF2F2'; (e.currentTarget as HTMLElement).style.color = '#DC2626'; }}
                          onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent'; (e.currentTarget as HTMLElement).style.color = '#EF4444'; }}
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

      {/* Create / Edit Dialog */}
      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle style={{ color: '#111827' }}>
              {editingId ? t('Edit Attraction', 'تعديل المكان', 'Modifier l\'attraction') : t('Create Attraction', 'إنشاء مكان', 'Créer une attraction')}
            </DialogTitle>
            <DialogDescription style={{ color: '#6B7280' }}>
              {editingId
                ? t('Update the attraction details below.', 'قم بتحديث تفاصيل المكان أدناه.', 'Mettez à jour les détails de l\'attraction ci-dessous.')
                : t('Fill in the details to create a new attraction.', 'املأ التفاصيل لإنشاء مكان جديد.', 'Remplissez les détails pour créer une nouvelle attraction.')}
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            {/* Row: name EN + name AR */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="attr-name-en" style={{ color: '#374151' }}>{t('Name (English)', 'الاسم (إنجليزي)', 'Nom (Anglais)')} *</Label>
                <Input
                  id="attr-name-en"
                  value={formData.name_en}
                  onChange={(e) => handleNameChange(e.target.value)}
                  placeholder={t('e.g. Jardin Majorelle', 'مثال: حديقة ماجوريل', 'ex. Jardin Majorelle')}
                  style={{ border: '1px solid #d1d5db' }}
                  onFocus={(e) => { e.currentTarget.style.borderColor = '#FF5533'; e.currentTarget.style.boxShadow = '0 0 0 2px rgba(255,85,51,0.15)'; }}
                  onBlur={(e) => { e.currentTarget.style.borderColor = '#d1d5db'; e.currentTarget.style.boxShadow = 'none'; }}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="attr-name-ar" style={{ color: '#374151' }}>{t('Name (Arabic)', 'الاسم (عربي)', 'Nom (Arabe)')}</Label>
                <Input
                  id="attr-name-ar"
                  value={formData.name_ar}
                  onChange={(e) => setFormData((p) => ({ ...p, name_ar: e.target.value }))}
                  dir="rtl"
                  style={{ border: '1px solid #d1d5db' }}
                  onFocus={(e) => { e.currentTarget.style.borderColor = '#FF5533'; e.currentTarget.style.boxShadow = '0 0 0 2px rgba(255,85,51,0.15)'; }}
                  onBlur={(e) => { e.currentTarget.style.borderColor = '#d1d5db'; e.currentTarget.style.boxShadow = 'none'; }}
                />
              </div>
            </div>

            {/* Slug */}
            <div className="grid gap-2">
              <Label htmlFor="attr-slug" style={{ color: '#374151' }}>{t('Slug', 'الرابط', 'Slug')}</Label>
              <Input
                id="attr-slug"
                value={formData.slug}
                onChange={(e) => setFormData((p) => ({ ...p, slug: e.target.value }))}
                className="font-mono text-sm"
                style={{ border: '1px solid #d1d5db' }}
                onFocus={(e) => { e.currentTarget.style.borderColor = '#FF5533'; e.currentTarget.style.boxShadow = '0 0 0 2px rgba(255,85,51,0.15)'; }}
                onBlur={(e) => { e.currentTarget.style.borderColor = '#d1d5db'; e.currentTarget.style.boxShadow = 'none'; }}
              />
            </div>

            {/* Image */}
            <div className="grid gap-2">
              <Label htmlFor="attr-image" style={{ color: '#374151' }}>{t('Image URL', 'رابط الصورة', 'URL de l\'image')}</Label>
              <Input
                id="attr-image"
                value={formData.image}
                onChange={(e) => setFormData((p) => ({ ...p, image: e.target.value }))}
                placeholder="https://..."
                style={{ border: '1px solid #d1d5db' }}
                onFocus={(e) => { e.currentTarget.style.borderColor = '#FF5533'; e.currentTarget.style.boxShadow = '0 0 0 2px rgba(255,85,51,0.15)'; }}
                onBlur={(e) => { e.currentTarget.style.borderColor = '#d1d5db'; e.currentTarget.style.boxShadow = 'none'; }}
              />
              {formData.image && (
                <img src={formData.image} alt="Preview" className="h-20 w-20 rounded-md object-cover" />
              )}
            </div>

            {/* Badge */}
            <div className="grid gap-2">
              <Label htmlFor="attr-badge" style={{ color: '#374151' }}>{t('Badge', 'الشارة', 'Badge')}</Label>
              <Input
                id="attr-badge"
                value={formData.badge}
                onChange={(e) => setFormData((p) => ({ ...p, badge: e.target.value }))}
                placeholder={t('e.g. Best Seller, New', 'مثال: الأكثر مبيعاً، جديد', 'ex. Meilleure vente, Nouveau')}
                style={{ border: '1px solid #d1d5db' }}
                onFocus={(e) => { e.currentTarget.style.borderColor = '#FF5533'; e.currentTarget.style.boxShadow = '0 0 0 2px rgba(255,85,51,0.15)'; }}
                onBlur={(e) => { e.currentTarget.style.borderColor = '#d1d5db'; e.currentTarget.style.boxShadow = 'none'; }}
              />
            </div>

            {/* Row: rating, reviews, price */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="attr-rating" style={{ color: '#374151' }}>{t('Rating (0-5)', 'التقييم (0-5)', 'Note (0-5)')}</Label>
                <Input
                  id="attr-rating"
                  type="number"
                  min={0}
                  max={5}
                  step={0.1}
                  value={formData.rating}
                  onChange={(e) =>
                    setFormData((p) => ({ ...p, rating: parseFloat(e.target.value) || 0 }))
                  }
                  style={{ border: '1px solid #d1d5db' }}
                  onFocus={(e) => { e.currentTarget.style.borderColor = '#FF5533'; e.currentTarget.style.boxShadow = '0 0 0 2px rgba(255,85,51,0.15)'; }}
                  onBlur={(e) => { e.currentTarget.style.borderColor = '#d1d5db'; e.currentTarget.style.boxShadow = 'none'; }}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="attr-reviews" style={{ color: '#374151' }}>{t('Reviews Count', 'عدد التقييمات', 'Nombre d\'avis')}</Label>
                <Input
                  id="attr-reviews"
                  type="number"
                  min={0}
                  value={formData.reviews_count}
                  onChange={(e) =>
                    setFormData((p) => ({ ...p, reviews_count: parseInt(e.target.value) || 0 }))
                  }
                  style={{ border: '1px solid #d1d5db' }}
                  onFocus={(e) => { e.currentTarget.style.borderColor = '#FF5533'; e.currentTarget.style.boxShadow = '0 0 0 2px rgba(255,85,51,0.15)'; }}
                  onBlur={(e) => { e.currentTarget.style.borderColor = '#d1d5db'; e.currentTarget.style.boxShadow = 'none'; }}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="attr-price" style={{ color: '#374151' }}>{t(`Price (${currency})`, `السعر (${currency})`, `Prix (${currency})`)}</Label>
                <Input
                  id="attr-price"
                  type="number"
                  min={0}
                  value={formData.price}
                  onChange={(e) =>
                    setFormData((p) => ({ ...p, price: parseFloat(e.target.value) || 0 }))
                  }
                  style={{ border: '1px solid #d1d5db' }}
                  onFocus={(e) => { e.currentTarget.style.borderColor = '#FF5533'; e.currentTarget.style.boxShadow = '0 0 0 2px rgba(255,85,51,0.15)'; }}
                  onBlur={(e) => { e.currentTarget.style.borderColor = '#d1d5db'; e.currentTarget.style.boxShadow = 'none'; }}
                />
              </div>
            </div>

            {/* Row: category + city */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label style={{ color: '#374151' }}>{t('Category', 'التصنيف', 'Catégorie')} *</Label>
                <Select
                  value={formData.category_id}
                  onValueChange={(val) => setFormData((p) => ({ ...p, category_id: val }))}
                >
                  <SelectTrigger style={{ borderColor: '#d1d5db' }}>
                    <SelectValue placeholder={t('Select category', 'اختر التصنيف', 'Sélectionner la catégorie')} />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.name_en}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label style={{ color: '#374151' }}>{t('City (optional)', 'المدينة (اختياري)', 'Ville (optionnel)')}</Label>
                <Select
                  value={formData.city_id || 'none'}
                  onValueChange={(val) =>
                    setFormData((p) => ({ ...p, city_id: val === 'none' ? '' : val }))
                  }
                >
                  <SelectTrigger style={{ borderColor: '#d1d5db' }}>
                    <SelectValue placeholder={t('Select city', 'اختر المدينة', 'Sélectionner la ville')} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">{t('None', 'بدون', 'Aucun')}</SelectItem>
                    {cities.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.name_en}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Descriptions */}
            <div className="grid gap-2">
              <Label htmlFor="attr-desc-en" style={{ color: '#374151' }}>{t('Description (English)', 'الوصف (إنجليزي)', 'Description (Anglais)')}</Label>
              <Textarea
                id="attr-desc-en"
                value={formData.description_en}
                onChange={(e) => setFormData((p) => ({ ...p, description_en: e.target.value }))}
                rows={3}
                style={{ border: '1px solid #d1d5db' }}
                onFocus={(e) => { e.currentTarget.style.borderColor = '#FF5533'; e.currentTarget.style.boxShadow = '0 0 0 2px rgba(255,85,51,0.15)'; }}
                onBlur={(e) => { e.currentTarget.style.borderColor = '#d1d5db'; e.currentTarget.style.boxShadow = 'none'; }}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="attr-desc-ar" style={{ color: '#374151' }}>{t('Description (Arabic)', 'الوصف (عربي)', 'Description (Arabe)')}</Label>
              <Textarea
                id="attr-desc-ar"
                value={formData.description_ar}
                onChange={(e) => setFormData((p) => ({ ...p, description_ar: e.target.value }))}
                rows={3}
                dir="rtl"
                style={{ border: '1px solid #d1d5db' }}
                onFocus={(e) => { e.currentTarget.style.borderColor = '#FF5533'; e.currentTarget.style.boxShadow = '0 0 0 2px rgba(255,85,51,0.15)'; }}
                onBlur={(e) => { e.currentTarget.style.borderColor = '#d1d5db'; e.currentTarget.style.boxShadow = 'none'; }}
              />
            </div>

            {/* Order Index */}
            <div className="grid gap-2">
              <Label htmlFor="attr-order" style={{ color: '#374151' }}>{t('Order Index', 'ترتيب العرض', 'Ordre d\'affichage')}</Label>
              <Input
                id="attr-order"
                type="number"
                min={0}
                value={formData.order_index}
                onChange={(e) =>
                  setFormData((p) => ({ ...p, order_index: parseInt(e.target.value) || 0 }))
                }
                placeholder={t('0 = default ordering', '0 = الترتيب الافتراضي', '0 = ordre par défaut')}
                style={{ border: '1px solid #d1d5db' }}
                onFocus={(e) => { e.currentTarget.style.borderColor = '#FF5533'; e.currentTarget.style.boxShadow = '0 0 0 2px rgba(255,85,51,0.15)'; }}
                onBlur={(e) => { e.currentTarget.style.borderColor = '#d1d5db'; e.currentTarget.style.boxShadow = 'none'; }}
              />
            </div>

            {/* Featured & Active */}
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2">
                <Checkbox
                  id="attr-featured"
                  checked={formData.featured}
                  onCheckedChange={(checked) =>
                    setFormData((p) => ({ ...p, featured: checked === true }))
                  }
                  style={{ accentColor: '#FF5533' }}
                />
                <Label htmlFor="attr-featured" className="cursor-pointer" style={{ color: '#374151' }}>
                  {t('Featured attraction', 'مكان مميز', 'Attraction en vedette')}
                </Label>
              </div>
              <div className="flex items-center gap-2">
                <Checkbox
                  id="attr-active"
                  checked={formData.is_active}
                  onCheckedChange={(checked) =>
                    setFormData((p) => ({ ...p, is_active: checked === true }))
                  }
                  style={{ accentColor: '#FF5533' }}
                />
                <Label htmlFor="attr-active" className="cursor-pointer" style={{ color: '#374151' }}>
                  {t('Active (visible on site)', 'نشط (مرئي على الموقع)', 'Actif (visible sur le site)')}
                </Label>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setFormOpen(false)}
              style={{ borderColor: '#E5E7EB', color: '#374151' }}
            >
              {t('Cancel', 'إلغاء', 'Annuler')}
            </Button>
            <Button
              onClick={handleSave}
              disabled={saving || !formData.name_en.trim() || !formData.category_id}
              style={{ backgroundColor: '#FF5533', color: '#FFFFFF' }}
              onMouseEnter={(e) => { if (!saving && formData.name_en.trim() && formData.category_id) (e.currentTarget as HTMLElement).style.backgroundColor = '#E6442A'; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = '#FF5533'; }}
            >
              {saving ? t('Saving...', 'جاري الحفظ...', 'Enregistrement...') : editingId ? t('Update', 'تحديث', 'Mettre à jour') : t('Create', 'إنشاء', 'Créer')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirm */}
      <AlertDialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle style={{ color: '#111827' }}>{t('Delete Attraction', 'حذف المكان', 'Supprimer l\'attraction')}</AlertDialogTitle>
            <AlertDialogDescription style={{ color: '#6B7280' }}>
              {t('Are you sure you want to delete', 'هل أنت متأكد من حذف', 'Êtes-vous sûr de vouloir supprimer')} <strong>{deleteTarget?.name_en}</strong>? {t('This action cannot be undone.', 'لا يمكن التراجع عن هذا الإجراء.', 'Cette action est irréversible.')}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting} style={{ borderColor: '#E5E7EB', color: '#374151' }}>
              {t('Cancel', 'إلغاء', 'Annuler')}
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={deleting}
              style={{ backgroundColor: '#EF4444', color: '#FFFFFF' }}
              onMouseEnter={(e) => { if (!deleting) (e.currentTarget as HTMLElement).style.backgroundColor = '#DC2626'; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = '#EF4444'; }}
            >
              {deleting ? t('Deleting...', 'جاري الحذف...', 'Suppression...') : t('Delete', 'حذف', 'Supprimer')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
