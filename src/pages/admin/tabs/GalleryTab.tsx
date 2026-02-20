import { useState, useEffect, useCallback, useRef } from 'react';
import { Plus, Pencil, Trash2, ImageIcon } from 'lucide-react';
import {
  getGalleryItems,
  createGalleryItem,
  updateGalleryItem,
  deleteGalleryItem,
} from '../../../lib/supabase';
import type { GalleryItem } from '../../../types';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Label } from '../../../components/ui/label';
import { Skeleton } from '../../../components/ui/skeleton';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '../../../components/ui/select';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription,
} from '../../../components/ui/dialog';
import {
  AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle,
  AlertDialogDescription, AlertDialogFooter, AlertDialogCancel, AlertDialogAction,
} from '../../../components/ui/alert-dialog';
import { useSettings } from '../../../contexts/SettingsContext';

// ---------------------------------------------------------------------------
// Form shape
// ---------------------------------------------------------------------------

interface GalleryForm {
  image: string;
  title_en: string;
  title_ar: string;
  category: string;
  sort_order: number;
}

const emptyForm: GalleryForm = {
  image: '',
  title_en: '',
  title_ar: '',
  category: '',
  sort_order: 0,
};

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export default function GalleryTab() {
  const { t } = useSettings();
  const mountedRef = useRef(true);
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filterCategory, setFilterCategory] = useState<string>('all');

  // Cleanup on unmount
  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; };
  }, []);

  // Form dialog
  const [formOpen, setFormOpen] = useState(false);
  const [formData, setFormData] = useState<GalleryForm>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Delete dialog
  const [deleteTarget, setDeleteTarget] = useState<GalleryItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  // ---------- data fetching ----------

  const fetchData = useCallback(async () => {
    if (!mountedRef.current) return;
    try {
      setLoading(true);
      setError(null);
      const data = await getGalleryItems();
      if (!mountedRef.current) return;
      setItems(data);
    } catch (err: unknown) {
      const e = err instanceof Error ? err : null;
      if (e?.name === 'AbortError' || e?.message?.includes('aborted')) return;
      if (!mountedRef.current) return;
      setError(e?.message || 'Failed to load gallery');
    } finally {
      if (mountedRef.current) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // ---------- categories ----------

  const categories = Array.from(new Set(items.map((i) => i.category).filter(Boolean))) as string[];

  const filtered =
    filterCategory === 'all'
      ? items
      : items.filter((i) => i.category === filterCategory);

  // ---------- create / edit ----------

  const openCreate = () => {
    setEditingId(null);
    setFormData({
      ...emptyForm,
      sort_order: items.length > 0 ? Math.max(...items.map((i) => i.sort_order ?? 0)) + 1 : 0,
    });
    setFormOpen(true);
  };

  const openEdit = (item: GalleryItem) => {
    setEditingId(item.id);
    setFormData({
      image: item.image ?? '',
      title_en: item.title_en || '',
      title_ar: item.title_ar || '',
      category: item.category || '',
      sort_order: item.sort_order ?? 0,
    });
    setFormOpen(true);
  };

  const handleSave = async () => {
    if (!formData.image.trim()) return;
    try {
      setSaving(true);
      const payload = {
        image: formData.image.trim(),
        title_en: formData.title_en.trim() || undefined,
        title_ar: formData.title_ar.trim() || undefined,
        category: formData.category.trim() || undefined,
        sort_order: formData.sort_order,
      };
      if (editingId) {
        await updateGalleryItem(editingId, payload);
      } else {
        await createGalleryItem(payload as Omit<GalleryItem, 'id' | 'created_at'>);
      }
      setFormOpen(false);
      await fetchData();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      setError(message || 'Failed to save gallery item');
    } finally {
      setSaving(false);
    }
  };

  // ---------- delete ----------

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      await deleteGalleryItem(deleteTarget.id);
      setDeleteTarget(null);
      await fetchData();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      setError(message || 'Failed to delete gallery item');
    } finally {
      setDeleting(false);
    }
  };

  // ---------- render ----------

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold" style={{ color: '#111827' }}>
            {t('Gallery', 'المعرض', 'Galerie')}
          </h2>
          <p className="text-sm mt-1" style={{ color: '#6B7280' }}>
            {t(`Manage gallery images (${items.length} total)`, `إدارة صور المعرض (${items.length} إجمالي)`, `Gérer les images de la galerie (${items.length} au total)`)}
          </p>
        </div>
        <Button
          onClick={openCreate}
          className="gap-2"
          style={{ backgroundColor: '#FF5533', color: '#FFFFFF' }}
          onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = '#E64D2E'; }}
          onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = '#FF5533'; }}
        >
          <Plus className="h-4 w-4" />
          {t('Upload Image', 'رفع صورة', 'Ajouter une image')}
        </Button>
      </div>

      {/* Error */}
      {error && (
        <div
          className="px-4 py-3 rounded-lg text-sm"
          style={{ backgroundColor: '#FEF2F2', border: '1px solid #FECACA', color: '#B91C1C' }}
        >
          {error}
          <button onClick={() => setError(null)} className="ml-2 underline">{t('Dismiss', 'إخفاء', 'Fermer')}</button>
        </div>
      )}

      {/* Filter */}
      <div className="flex gap-3 items-center">
        <Select value={filterCategory} onValueChange={setFilterCategory}>
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder={t('Filter by category', 'تصفية حسب الفئة', 'Filtrer par catégorie')} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('All Categories', 'كل الفئات', 'Toutes les catégories')}</SelectItem>
            {categories.map((cat) => (
              <SelectItem key={cat} value={cat}>{cat}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Grid / Loading */}
      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="aspect-square rounded-lg" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16" style={{ color: '#6B7280' }}>
          <ImageIcon className="h-12 w-12 mx-auto mb-3" style={{ color: '#D1D5DB' }} />
          <p>{t('No gallery images yet.', 'لا توجد صور في المعرض بعد.', 'Aucune image dans la galerie pour le moment.')}</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="group relative rounded-lg overflow-hidden"
              style={{ border: '1px solid #E5E7EB', backgroundColor: '#F9FAFB' }}
            >
              <div className="aspect-square">
                <img
                  src={item.image}
                  alt={item.title_en || 'Gallery image'}
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Overlay */}
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/50 transition-colors flex items-end">
                <div className="w-full p-3 translate-y-full group-hover:translate-y-0 transition-transform">
                  {item.title_en && (
                    <p className="text-sm font-medium truncate" style={{ color: '#FFFFFF' }}>{item.title_en}</p>
                  )}
                  {item.category && (
                    <p className="text-xs mt-0.5" style={{ color: 'rgba(255,255,255,0.7)' }}>{item.category}</p>
                  )}
                </div>
              </div>

              {/* Sort order badge */}
              <div
                className="absolute top-2 left-2 text-xs px-2 py-0.5 rounded"
                style={{ backgroundColor: 'rgba(0,0,0,0.6)', color: '#FFFFFF' }}
              >
                #{item.sort_order}
              </div>

              {/* Action buttons */}
              <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
                <Button
                  size="sm"
                  variant="secondary"
                  className="h-8 w-8 p-0"
                  style={{ backgroundColor: '#FFFFFF', color: '#111827' }}
                  onClick={() => openEdit(item)}
                >
                  <Pencil className="h-3.5 w-3.5" />
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  className="h-8 w-8 p-0"
                  style={{ backgroundColor: '#FFFFFF', color: '#EF4444' }}
                  onClick={() => setDeleteTarget(item)}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit Dialog */}
      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingId ? t('Edit Image', 'تعديل الصورة', "Modifier l'image") : t('Add Image', 'إضافة صورة', 'Ajouter une image')}
            </DialogTitle>
            <DialogDescription>
              {editingId
                ? t('Update the gallery image details below.', 'حدّث تفاصيل صورة المعرض أدناه.', "Modifiez les détails de l'image ci-dessous.")
                : t('Add a new image to the gallery.', 'أضف صورة جديدة إلى المعرض.', 'Ajoutez une nouvelle image à la galerie.')}
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="g-image">{t('Image URL *', 'رابط الصورة *', "URL de l'image *")}</Label>
              <Input
                id="g-image"
                value={formData.image}
                onChange={(e) => setFormData((p) => ({ ...p, image: e.target.value }))}
                placeholder="https://..."
                onFocus={(e) => { e.currentTarget.style.borderColor = '#FF5533'; e.currentTarget.style.boxShadow = '0 0 0 2px rgba(255,85,51,0.15)'; }}
                onBlur={(e) => { e.currentTarget.style.borderColor = '#d1d5db'; e.currentTarget.style.boxShadow = 'none'; }}
              />
              {formData.image && (
                <img
                  src={formData.image}
                  alt="Preview"
                  className="h-40 w-full rounded-md object-cover mt-1"
                />
              )}
            </div>

            <div className="grid gap-2">
              <Label htmlFor="g-title-en">{t('Title (English)', 'العنوان (إنجليزي)', 'Titre (Anglais)')}</Label>
              <Input
                id="g-title-en"
                value={formData.title_en}
                onChange={(e) => setFormData((p) => ({ ...p, title_en: e.target.value }))}
                placeholder={t('e.g. Sunset in Sahara', 'مثال: غروب في الصحراء', 'ex. Coucher de soleil au Sahara')}
                onFocus={(e) => { e.currentTarget.style.borderColor = '#FF5533'; e.currentTarget.style.boxShadow = '0 0 0 2px rgba(255,85,51,0.15)'; }}
                onBlur={(e) => { e.currentTarget.style.borderColor = '#d1d5db'; e.currentTarget.style.boxShadow = 'none'; }}
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="g-title-ar">{t('Title (Arabic)', 'العنوان (عربي)', 'Titre (Arabe)')}</Label>
              <Input
                id="g-title-ar"
                value={formData.title_ar}
                onChange={(e) => setFormData((p) => ({ ...p, title_ar: e.target.value }))}
                placeholder={t('Title in Arabic', 'العنوان بالعربية', 'Titre en arabe')}
                dir="rtl"
                onFocus={(e) => { e.currentTarget.style.borderColor = '#FF5533'; e.currentTarget.style.boxShadow = '0 0 0 2px rgba(255,85,51,0.15)'; }}
                onBlur={(e) => { e.currentTarget.style.borderColor = '#d1d5db'; e.currentTarget.style.boxShadow = 'none'; }}
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="g-category">{t('Category', 'الفئة', 'Catégorie')}</Label>
              <Input
                id="g-category"
                value={formData.category}
                onChange={(e) => setFormData((p) => ({ ...p, category: e.target.value }))}
                placeholder={t('e.g. Nature, Cities, Culture', 'مثال: طبيعة، مدن، ثقافة', 'ex. Nature, Villes, Culture')}
                onFocus={(e) => { e.currentTarget.style.borderColor = '#FF5533'; e.currentTarget.style.boxShadow = '0 0 0 2px rgba(255,85,51,0.15)'; }}
                onBlur={(e) => { e.currentTarget.style.borderColor = '#d1d5db'; e.currentTarget.style.boxShadow = 'none'; }}
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="g-sort-order">{t('Sort Order', 'ترتيب العرض', "Ordre d'affichage")}</Label>
              <Input
                id="g-sort-order"
                type="number"
                min={0}
                value={formData.sort_order}
                onChange={(e) =>
                  setFormData((p) => ({ ...p, sort_order: parseInt(e.target.value) || 0 }))
                }
                onFocus={(e) => { e.currentTarget.style.borderColor = '#FF5533'; e.currentTarget.style.boxShadow = '0 0 0 2px rgba(255,85,51,0.15)'; }}
                onBlur={(e) => { e.currentTarget.style.borderColor = '#d1d5db'; e.currentTarget.style.boxShadow = 'none'; }}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setFormOpen(false)}>
              {t('Cancel', 'إلغاء', 'Annuler')}
            </Button>
            <Button
              onClick={handleSave}
              disabled={saving || !formData.image.trim()}
              style={{ backgroundColor: '#FF5533', color: '#FFFFFF' }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = '#E64D2E'; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = '#FF5533'; }}
            >
              {saving
                ? t('Saving...', 'جاري الحفظ...', 'Enregistrement...')
                : editingId
                  ? t('Update', 'تحديث', 'Mettre à jour')
                  : t('Add', 'إضافة', 'Ajouter')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirm */}
      <AlertDialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('Delete Gallery Image', 'حذف صورة المعرض', 'Supprimer une image de la galerie')}</AlertDialogTitle>
            <AlertDialogDescription>
              {t('Are you sure you want to delete', 'هل أنت متأكد من حذف', 'Êtes-vous sûr de vouloir supprimer')} {deleteTarget?.title_en ? <strong>{deleteTarget.title_en}</strong> : t('this image', 'هذه الصورة', 'cette image')}{t('? This action cannot be undone.', '؟ لا يمكن التراجع عن هذا الإجراء.', ' ? Cette action est irréversible.')}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>{t('Cancel', 'إلغاء', 'Annuler')}</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={deleting}
              style={{ backgroundColor: '#EF4444', color: '#FFFFFF' }}
            >
              {deleting ? t('Deleting...', 'جاري الحذف...', 'Suppression...') : t('Delete', 'حذف', 'Supprimer')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
