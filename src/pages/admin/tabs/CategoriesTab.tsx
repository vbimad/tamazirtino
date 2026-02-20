import { useState, useEffect, useCallback, useRef } from 'react';
import { Search, Plus, Pencil, Trash2, ImageIcon, Info } from 'lucide-react';
import { getCategories, createCategory, updateCategory, deleteCategory } from '../../../lib/supabase';
import type { Category } from '../../../types';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Label } from '../../../components/ui/label';
import { Textarea } from '../../../components/ui/textarea';
import { Skeleton } from '../../../components/ui/skeleton';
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
import { useSettings } from '../../../contexts/SettingsContext';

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

// ---------------------------------------------------------------------------
// Form shape
// ---------------------------------------------------------------------------

interface CategoryForm {
  name_en: string;
  name_ar: string;
  slug: string;
  image: string;
  description_en: string;
  description_ar: string;
  icon: string;
  tours_count: number;
  order_index: number;
  is_active: boolean;
}

const emptyForm: CategoryForm = {
  name_en: '',
  name_ar: '',
  slug: '',
  image: '',
  description_en: '',
  description_ar: '',
  icon: '',
  tours_count: 0,
  order_index: 0,
  is_active: true,
};

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export default function CategoriesTab() {
  const { t } = useSettings();
  const mountedRef = useRef(true);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  // Form dialog
  const [formOpen, setFormOpen] = useState(false);
  const [formData, setFormData] = useState<CategoryForm>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Delete dialog
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);
  const [deleting, setDeleting] = useState(false);

  // ---------- data fetching ----------

  const fetchData = useCallback(async () => {
    if (!mountedRef.current) return;
    try {
      setLoading(true);
      setError(null);
      const data = await getCategories();
      if (!mountedRef.current) return;
      setCategories(data);
    } catch (err: unknown) {
      const e = err instanceof Error ? err : null;
      if (e?.name === 'AbortError' || e?.message?.includes('aborted')) return;
      if (!mountedRef.current) return;
      setError(e?.message || 'Failed to load categories');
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

  const filtered = categories.filter(
    (c) =>
      c.name_en.toLowerCase().includes(search.toLowerCase()) ||
      c.name_ar.includes(search),
  );

  // ---------- create / edit ----------

  const openCreate = () => {
    setEditingId(null);
    setFormData(emptyForm);
    setFormOpen(true);
  };

  const openEdit = (cat: Category) => {
    setEditingId(cat.id);
    setFormData({
      name_en: cat.name_en,
      name_ar: cat.name_ar,
      slug: cat.slug,
      image: cat.image || '',
      description_en: cat.description_en || '',
      description_ar: cat.description_ar || '',
      icon: cat.icon || '',
      tours_count: cat.tours_count ?? 0,
      order_index: cat.order_index ?? 0,
      is_active: cat.is_active !== false,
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
    if (!formData.name_en.trim()) return;
    try {
      setSaving(true);
      const payload = {
        name_en: formData.name_en.trim(),
        name_ar: formData.name_ar.trim(),
        slug: formData.slug.trim() || slugify(formData.name_en),
        image: formData.image.trim(),
        description_en: formData.description_en.trim() || undefined,
        description_ar: formData.description_ar.trim() || undefined,
        icon: formData.icon.trim() || undefined,
        tours_count: formData.tours_count,
        order_index: formData.order_index,
        is_active: formData.is_active,
      };

      if (editingId) {
        await updateCategory(editingId, payload);
      } else {
        await createCategory(payload as Omit<Category, 'id' | 'created_at'>);
      }
      setFormOpen(false);
      await fetchData();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      setError(message || 'Failed to save category');
    } finally {
      setSaving(false);
    }
  };

  // ---------- delete ----------

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      await deleteCategory(deleteTarget.id);
      setDeleteTarget(null);
      await fetchData();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      setError(message || 'Failed to delete category');
    } finally {
      setDeleting(false);
    }
  };

  // ---------- render ----------

  return (
    <div className="space-y-6 p-6">
      {/* Info banner */}
      <div
        className="flex items-start gap-3 px-4 py-3 rounded-lg text-sm"
        style={{ backgroundColor: '#EFF6FF', border: '1px solid #BFDBFE', color: '#1E40AF' }}
      >
        <Info className="h-5 w-5 mt-0.5 shrink-0" style={{ color: '#3B82F6' }} />
        <p>
          {t(
            'Manage the "Are you interested in this?" section on the homepage. Categories with images appear as beautiful cards. Active categories are visible on the website. Clicking a category card takes visitors to that category page.',
            'إدارة قسم "هل أنت مهتم بهذا؟" على الصفحة الرئيسية. التصنيفات ذات الصور تظهر كبطاقات جميلة. التصنيفات النشطة تكون مرئية على الموقع. النقر على بطاقة التصنيف ينقل الزوار إلى صفحة ذلك التصنيف.',
            'G\u00e9rez la section "\u00cates-vous int\u00e9ress\u00e9 par ceci ?" sur la page d\u2019accueil. Les cat\u00e9gories avec images apparaissent sous forme de belles cartes. Les cat\u00e9gories actives sont visibles sur le site. Cliquer sur une carte de cat\u00e9gorie redirige les visiteurs vers la page de cette cat\u00e9gorie.',
          )}
        </p>
      </div>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold" style={{ color: '#111827' }}>
            {t('Categories Section', 'قسم التصنيفات', 'Section Cat\u00e9gories')}
          </h2>
          <p className="text-sm mt-1" style={{ color: '#6B7280' }}>
            {t('Manage tour categories', 'إدارة تصنيفات الجولات', 'G\u00e9rer les cat\u00e9gories d\u2019excursions')} ({categories.length} {t('total', 'إجمالي', 'total')})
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
          {t('Add Category', 'إضافة تصنيف', 'Ajouter une cat\u00e9gorie')}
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

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4" style={{ color: '#9CA3AF' }} />
        <Input
          placeholder={t('Search categories...', 'بحث في التصنيفات...', 'Rechercher des cat\u00e9gories...')}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10"
          style={{ border: '1px solid #d1d5db' }}
          onFocus={(e) => { e.currentTarget.style.borderColor = '#FF5533'; e.currentTarget.style.boxShadow = '0 0 0 2px rgba(255,85,51,0.15)'; }}
          onBlur={(e) => { e.currentTarget.style.borderColor = '#d1d5db'; e.currentTarget.style.boxShadow = 'none'; }}
        />
      </div>

      {/* Table / Loading */}
      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-14 w-full rounded-lg" />
          ))}
        </div>
      ) : (
        <div className="rounded-lg" style={{ border: '1px solid #E5E7EB' }}>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-16">{t('Image', 'الصورة', 'Image')}</TableHead>
                <TableHead>{t('Name (EN)', 'الاسم (إنجليزي)', 'Nom (EN)')}</TableHead>
                <TableHead>{t('Name (AR)', 'الاسم (عربي)', 'Nom (AR)')}</TableHead>
                <TableHead>{t('Slug', 'الرابط', 'Slug')}</TableHead>
                <TableHead>{t('Icon', 'الأيقونة', 'Ic\u00f4ne')}</TableHead>
                <TableHead className="text-center">{t('Tours', 'الجولات', 'Excursions')}</TableHead>
                <TableHead className="text-center">{t('Order', 'الترتيب', 'Ordre')}</TableHead>
                <TableHead className="text-center">{t('Active', 'نشط', 'Actif')}</TableHead>
                <TableHead className="text-right">{t('Actions', 'الإجراءات', 'Actions')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} className="text-center py-10" style={{ color: '#6B7280' }}>
                    {search
                      ? t('No categories match your search.', 'لا توجد تصنيفات تطابق بحثك.', 'Aucune cat\u00e9gorie ne correspond \u00e0 votre recherche.')
                      : t('No categories yet.', 'لا توجد تصنيفات بعد.', 'Aucune cat\u00e9gorie pour le moment.')}
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((cat) => (
                  <TableRow key={cat.id}>
                    <TableCell>
                      {cat.image ? (
                        <img src={cat.image} alt={cat.name_en} className="h-10 w-10 rounded-md object-cover" />
                      ) : (
                        <div className="h-10 w-10 rounded-md flex items-center justify-center" style={{ backgroundColor: '#F3F4F6' }}>
                          <ImageIcon className="h-4 w-4" style={{ color: '#9CA3AF' }} />
                        </div>
                      )}
                    </TableCell>
                    <TableCell className="font-medium" style={{ color: '#111827' }}>{cat.name_en}</TableCell>
                    <TableCell dir="rtl" style={{ color: '#374151' }}>{cat.name_ar}</TableCell>
                    <TableCell className="text-xs font-mono" style={{ color: '#6B7280' }}>{cat.slug}</TableCell>
                    <TableCell style={{ color: '#6B7280' }}>{cat.icon || '-'}</TableCell>
                    <TableCell className="text-center">{cat.tours_count}</TableCell>
                    <TableCell className="text-center" style={{ color: '#6B7280' }}>{cat.order_index ?? 0}</TableCell>
                    <TableCell className="text-center">
                      <span
                        className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium"
                        style={
                          cat.is_active !== false
                            ? { backgroundColor: '#D1FAE5', color: '#047857' }
                            : { backgroundColor: '#F3F4F6', color: '#6B7280' }
                        }
                      >
                        {cat.is_active !== false ? t('Yes', 'نعم', 'Oui') : t('No', 'لا', 'Non')}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => openEdit(cat)}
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
                          onClick={() => setDeleteTarget(cat)}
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
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle style={{ color: '#111827' }}>
              {editingId ? t('Edit Category', 'تعديل التصنيف', 'Modifier la cat\u00e9gorie') : t('Create Category', 'إنشاء تصنيف', 'Cr\u00e9er une cat\u00e9gorie')}
            </DialogTitle>
            <DialogDescription style={{ color: '#6B7280' }}>
              {editingId
                ? t('Update the category details below.', 'قم بتحديث تفاصيل التصنيف أدناه.', 'Mettez \u00e0 jour les d\u00e9tails de la cat\u00e9gorie ci-dessous.')
                : t('Fill in the details to create a new category.', 'املأ التفاصيل لإنشاء تصنيف جديد.', 'Remplissez les d\u00e9tails pour cr\u00e9er une nouvelle cat\u00e9gorie.')}
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="cat-name-en" style={{ color: '#374151' }}>{t('Name (English)', 'الاسم (إنجليزي)', 'Nom (Anglais)')} *</Label>
              <Input
                id="cat-name-en"
                value={formData.name_en}
                onChange={(e) => handleNameChange(e.target.value)}
                placeholder={t('e.g. Desert Tours', 'مثال: جولات الصحراء', 'ex. Excursions d\u00e9sert')}
                style={{ border: '1px solid #d1d5db' }}
                onFocus={(e) => { e.currentTarget.style.borderColor = '#FF5533'; e.currentTarget.style.boxShadow = '0 0 0 2px rgba(255,85,51,0.15)'; }}
                onBlur={(e) => { e.currentTarget.style.borderColor = '#d1d5db'; e.currentTarget.style.boxShadow = 'none'; }}
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="cat-name-ar" style={{ color: '#374151' }}>{t('Name (Arabic)', 'الاسم (عربي)', 'Nom (Arabe)')}</Label>
              <Input
                id="cat-name-ar"
                value={formData.name_ar}
                onChange={(e) => setFormData((p) => ({ ...p, name_ar: e.target.value }))}
                placeholder={t('Name in Arabic', 'الاسم بالعربية', 'Nom en arabe')}
                dir="rtl"
                style={{ border: '1px solid #d1d5db' }}
                onFocus={(e) => { e.currentTarget.style.borderColor = '#FF5533'; e.currentTarget.style.boxShadow = '0 0 0 2px rgba(255,85,51,0.15)'; }}
                onBlur={(e) => { e.currentTarget.style.borderColor = '#d1d5db'; e.currentTarget.style.boxShadow = 'none'; }}
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="cat-slug" style={{ color: '#374151' }}>{t('Slug', 'الرابط', 'Slug')}</Label>
              <Input
                id="cat-slug"
                value={formData.slug}
                onChange={(e) => setFormData((p) => ({ ...p, slug: e.target.value }))}
                placeholder={t('auto-generated-from-name', 'يتم-التوليد-تلقائياً', 'g\u00e9n\u00e9r\u00e9-automatiquement')}
                className="font-mono text-sm"
                style={{ border: '1px solid #d1d5db' }}
                onFocus={(e) => { e.currentTarget.style.borderColor = '#FF5533'; e.currentTarget.style.boxShadow = '0 0 0 2px rgba(255,85,51,0.15)'; }}
                onBlur={(e) => { e.currentTarget.style.borderColor = '#d1d5db'; e.currentTarget.style.boxShadow = 'none'; }}
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="cat-image" style={{ color: '#374151' }}>{t('Image URL', 'رابط الصورة', 'URL de l\u2019image')}</Label>
              <Input
                id="cat-image"
                value={formData.image}
                onChange={(e) => setFormData((p) => ({ ...p, image: e.target.value }))}
                placeholder="https://..."
                style={{ border: '1px solid #d1d5db' }}
                onFocus={(e) => { e.currentTarget.style.borderColor = '#FF5533'; e.currentTarget.style.boxShadow = '0 0 0 2px rgba(255,85,51,0.15)'; }}
                onBlur={(e) => { e.currentTarget.style.borderColor = '#d1d5db'; e.currentTarget.style.boxShadow = 'none'; }}
              />
              {formData.image && (
                <img
                  src={formData.image}
                  alt="Preview"
                  className="h-20 w-20 rounded-md object-cover mt-1"
                />
              )}
            </div>

            <div className="grid gap-2">
              <Label htmlFor="cat-icon" style={{ color: '#374151' }}>{t('Icon Name', 'اسم الأيقونة', 'Nom de l\u2019ic\u00f4ne')}</Label>
              <Input
                id="cat-icon"
                value={formData.icon}
                onChange={(e) => setFormData((p) => ({ ...p, icon: e.target.value }))}
                placeholder={t('e.g. mountain, compass', 'مثال: mountain, compass', 'ex. mountain, compass')}
                style={{ border: '1px solid #d1d5db' }}
                onFocus={(e) => { e.currentTarget.style.borderColor = '#FF5533'; e.currentTarget.style.boxShadow = '0 0 0 2px rgba(255,85,51,0.15)'; }}
                onBlur={(e) => { e.currentTarget.style.borderColor = '#d1d5db'; e.currentTarget.style.boxShadow = 'none'; }}
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="cat-desc-en" style={{ color: '#374151' }}>{t('Description (English)', 'الوصف (إنجليزي)', 'Description (Anglais)')}</Label>
              <Textarea
                id="cat-desc-en"
                value={formData.description_en}
                onChange={(e) => setFormData((p) => ({ ...p, description_en: e.target.value }))}
                rows={3}
                style={{ border: '1px solid #d1d5db' }}
                onFocus={(e) => { e.currentTarget.style.borderColor = '#FF5533'; e.currentTarget.style.boxShadow = '0 0 0 2px rgba(255,85,51,0.15)'; }}
                onBlur={(e) => { e.currentTarget.style.borderColor = '#d1d5db'; e.currentTarget.style.boxShadow = 'none'; }}
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="cat-desc-ar" style={{ color: '#374151' }}>{t('Description (Arabic)', 'الوصف (عربي)', 'Description (Arabe)')}</Label>
              <Textarea
                id="cat-desc-ar"
                value={formData.description_ar}
                onChange={(e) => setFormData((p) => ({ ...p, description_ar: e.target.value }))}
                rows={3}
                dir="rtl"
                style={{ border: '1px solid #d1d5db' }}
                onFocus={(e) => { e.currentTarget.style.borderColor = '#FF5533'; e.currentTarget.style.boxShadow = '0 0 0 2px rgba(255,85,51,0.15)'; }}
                onBlur={(e) => { e.currentTarget.style.borderColor = '#d1d5db'; e.currentTarget.style.boxShadow = 'none'; }}
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="cat-tours-count" style={{ color: '#374151' }}>{t('Tours Count', 'عدد الجولات', 'Nombre d\u2019excursions')}</Label>
              <Input
                id="cat-tours-count"
                type="number"
                min={0}
                value={formData.tours_count}
                onChange={(e) =>
                  setFormData((p) => ({ ...p, tours_count: parseInt(e.target.value) || 0 }))
                }
                style={{ border: '1px solid #d1d5db' }}
                onFocus={(e) => { e.currentTarget.style.borderColor = '#FF5533'; e.currentTarget.style.boxShadow = '0 0 0 2px rgba(255,85,51,0.15)'; }}
                onBlur={(e) => { e.currentTarget.style.borderColor = '#d1d5db'; e.currentTarget.style.boxShadow = 'none'; }}
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="cat-order-index" style={{ color: '#374151' }}>{t('Order Index', 'ترتيب العرض', 'Indice d\u2019ordre')}</Label>
              <Input
                id="cat-order-index"
                type="number"
                min={0}
                value={formData.order_index}
                onChange={(e) =>
                  setFormData((p) => ({ ...p, order_index: parseInt(e.target.value) || 0 }))
                }
                style={{ border: '1px solid #d1d5db' }}
                onFocus={(e) => { e.currentTarget.style.borderColor = '#FF5533'; e.currentTarget.style.boxShadow = '0 0 0 2px rgba(255,85,51,0.15)'; }}
                onBlur={(e) => { e.currentTarget.style.borderColor = '#d1d5db'; e.currentTarget.style.boxShadow = 'none'; }}
              />
              <p className="text-xs" style={{ color: '#9CA3AF' }}>
                {t('Lower numbers appear first on the homepage.', 'الأرقام الأصغر تظهر أولاً في الصفحة الرئيسية.', 'Les nombres les plus bas apparaissent en premier sur la page d\u2019accueil.')}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <input
                id="cat-is-active"
                type="checkbox"
                checked={formData.is_active}
                onChange={(e) =>
                  setFormData((p) => ({ ...p, is_active: e.target.checked }))
                }
                className="h-4 w-4 rounded"
                style={{ accentColor: '#FF5533' }}
              />
              <Label htmlFor="cat-is-active" className="cursor-pointer" style={{ color: '#374151' }}>
                {t('Active (visible on homepage)', 'نشط (مرئي على الصفحة الرئيسية)', 'Actif (visible sur la page d\u2019accueil)')}
              </Label>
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
              disabled={saving || !formData.name_en.trim()}
              style={{ backgroundColor: '#FF5533', color: '#FFFFFF' }}
              onMouseEnter={(e) => { if (!saving && formData.name_en.trim()) (e.currentTarget as HTMLElement).style.backgroundColor = '#E6442A'; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = '#FF5533'; }}
            >
              {saving ? t('Saving...', 'جاري الحفظ...', 'Enregistrement...') : editingId ? t('Update', 'تحديث', 'Mettre \u00e0 jour') : t('Create', 'إنشاء', 'Cr\u00e9er')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirm */}
      <AlertDialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle style={{ color: '#111827' }}>{t('Delete Category', 'حذف التصنيف', 'Supprimer la cat\u00e9gorie')}</AlertDialogTitle>
            <AlertDialogDescription style={{ color: '#6B7280' }}>
              {t('Are you sure you want to delete', 'هل أنت متأكد من حذف', '\u00cates-vous s\u00fbr de vouloir supprimer')} <strong>{deleteTarget?.name_en}</strong>? {t('This action cannot be undone.', 'لا يمكن التراجع عن هذا الإجراء.', 'Cette action est irr\u00e9versible.')}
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
