import { useState, useEffect, useCallback, useRef } from 'react';
import { Search, Plus, Pencil, Trash2, Star, CheckCircle, XCircle } from 'lucide-react';
import {
  getTestimonials,
  createTestimonial,
  updateTestimonial,
  deleteTestimonial,
} from '../../../lib/supabase';
import type { Testimonial } from '../../../types';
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

interface TestimonialForm {
  name: string;
  location: string;
  rating: number;
  testimonial_en: string;
  testimonial_ar: string;
  avatar: string;
  featured: boolean;
  approved: boolean;
}

const emptyForm: TestimonialForm = {
  name: '',
  location: '',
  rating: 5,
  testimonial_en: '',
  testimonial_ar: '',
  avatar: '',
  featured: false,
  approved: false,
};

// ---------------------------------------------------------------------------
// Stars helper
// ---------------------------------------------------------------------------

function Stars({ count, max = 5 }: { count: number; max?: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: max }).map((_, i) => (
        <Star
          key={i}
          className="h-4 w-4"
          style={i < count
            ? { fill: '#F59E0B', color: '#F59E0B' }
            : { color: '#D1D5DB' }}
        />
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export default function TestimonialsTab() {
  const { t } = useSettings();
  const mountedRef = useRef(true);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [filterApproved, setFilterApproved] = useState<string>('all');
  const [filterFeatured, setFilterFeatured] = useState<string>('all');

  // Cleanup on unmount
  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; };
  }, []);

  // Form dialog
  const [formOpen, setFormOpen] = useState(false);
  const [formData, setFormData] = useState<TestimonialForm>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Delete dialog
  const [deleteTarget, setDeleteTarget] = useState<Testimonial | null>(null);
  const [deleting, setDeleting] = useState(false);

  // ---------- data fetching ----------

  const fetchData = useCallback(async () => {
    if (!mountedRef.current) return;
    try {
      setLoading(true);
      setError(null);
      const data = await getTestimonials();
      if (!mountedRef.current) return;
      setTestimonials(data);
    } catch (err: unknown) {
      const e = err instanceof Error ? err : null;
      if (e?.name === 'AbortError' || e?.message?.includes('aborted')) return;
      if (!mountedRef.current) return;
      setError(e?.message || 'Failed to load testimonials');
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

  const filtered = testimonials.filter((t) => {
    const matchSearch =
      t.name.toLowerCase().includes(search.toLowerCase()) ||
      (t.location ?? '').toLowerCase().includes(search.toLowerCase());
    const matchApproved =
      filterApproved === 'all' ||
      (filterApproved === 'approved' && t.approved) ||
      (filterApproved === 'pending' && !t.approved);
    const matchFeatured =
      filterFeatured === 'all' ||
      (filterFeatured === 'featured' && t.featured) ||
      (filterFeatured === 'not_featured' && !t.featured);
    return matchSearch && matchApproved && matchFeatured;
  });

  // ---------- create / edit ----------

  const openCreate = () => {
    setEditingId(null);
    setFormData(emptyForm);
    setFormOpen(true);
  };

  const openEdit = (t: Testimonial) => {
    setEditingId(t.id);
    setFormData({
      name: t.name,
      location: t.location ?? '',
      rating: t.rating,
      testimonial_en: t.testimonial_en ?? '',
      testimonial_ar: t.testimonial_ar ?? '',
      avatar: t.avatar || '',
      featured: t.featured ?? false,
      approved: t.approved ?? false,
    });
    setFormOpen(true);
  };

  const handleSave = async () => {
    if (!formData.name.trim() || !formData.testimonial_en.trim()) return;
    try {
      setSaving(true);
      const payload = {
        name: formData.name.trim(),
        location: formData.location.trim(),
        rating: formData.rating,
        testimonial_en: formData.testimonial_en.trim(),
        testimonial_ar: formData.testimonial_ar.trim(),
        avatar: formData.avatar.trim() || undefined,
        featured: formData.featured,
        approved: formData.approved,
      };
      if (editingId) {
        await updateTestimonial(editingId, payload);
      } else {
        await createTestimonial(payload as Omit<Testimonial, 'id' | 'created_at'>);
      }
      setFormOpen(false);
      await fetchData();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      setError(message || 'Failed to save testimonial');
    } finally {
      setSaving(false);
    }
  };

  // ---------- quick toggles ----------

  const toggleApproved = async (t: Testimonial) => {
    try {
      await updateTestimonial(t.id, { approved: !t.approved });
      await fetchData();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      setError(message || 'Failed to update');
    }
  };

  const toggleFeatured = async (t: Testimonial) => {
    try {
      await updateTestimonial(t.id, { featured: !t.featured });
      await fetchData();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      setError(message || 'Failed to update');
    }
  };

  // ---------- delete ----------

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      await deleteTestimonial(deleteTarget.id);
      setDeleteTarget(null);
      await fetchData();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      setError(message || 'Failed to delete testimonial');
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
        <span>{t(
          'Manage the Partners & Testimonials section on the homepage. Approved testimonials appear in the rotating carousel.',
          'إدارة قسم الشركاء وآراء العملاء في الصفحة الرئيسية. الآراء المعتمدة تظهر في الدائرة المتحركة.',
          "Gérer la section Partenaires & Témoignages sur la page d'accueil. Les témoignages approuvés apparaissent dans le carrousel."
        )}</span>
      </div>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold" style={{ color: '#111827' }}>
            {t('Partners Section', 'قسم الشركاء', 'Section Partenaires')}
          </h2>
          <p className="text-sm mt-1" style={{ color: '#6B7280' }}>
            {t(
              `Manage partners & testimonials (${testimonials.length} total)`,
              `إدارة الشركاء وآراء العملاء (${testimonials.length} إجمالي)`,
              `Gérer les partenaires & témoignages (${testimonials.length} au total)`
            )}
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
          {t('Add Testimonial', 'إضافة رأي', 'Ajouter un témoignage')}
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

      {/* Search & Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative max-w-sm flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4" style={{ color: '#9CA3AF' }} />
          <Input
            placeholder={t('Search by name or location...', 'بحث بالاسم أو الموقع...', 'Rechercher par nom ou lieu...')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
            onFocus={(e) => { e.currentTarget.style.borderColor = '#FF5533'; e.currentTarget.style.boxShadow = '0 0 0 2px rgba(255,85,51,0.15)'; }}
            onBlur={(e) => { e.currentTarget.style.borderColor = '#d1d5db'; e.currentTarget.style.boxShadow = 'none'; }}
          />
        </div>
        <Select value={filterApproved} onValueChange={setFilterApproved}>
          <SelectTrigger className="w-[160px]">
            <SelectValue placeholder={t('Approval', 'الموافقة', 'Approbation')} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('All Status', 'كل الحالات', 'Tous les statuts')}</SelectItem>
            <SelectItem value="approved">{t('Approved', 'معتمد', 'Approuvé')}</SelectItem>
            <SelectItem value="pending">{t('Pending', 'قيد الانتظار', 'En attente')}</SelectItem>
          </SelectContent>
        </Select>
        <Select value={filterFeatured} onValueChange={setFilterFeatured}>
          <SelectTrigger className="w-[160px]">
            <SelectValue placeholder={t('Featured', 'مميز', 'En vedette')} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('All', 'الكل', 'Tous')}</SelectItem>
            <SelectItem value="featured">{t('Featured', 'مميز', 'En vedette')}</SelectItem>
            <SelectItem value="not_featured">{t('Not Featured', 'غير مميز', 'Non mis en vedette')}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Table / Loading */}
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
                <TableHead className="w-12">{t('Avatar', 'الصورة', 'Avatar')}</TableHead>
                <TableHead>{t('Name', 'الاسم', 'Nom')}</TableHead>
                <TableHead>{t('Location', 'الموقع', 'Lieu')}</TableHead>
                <TableHead>{t('Rating', 'التقييم', 'Note')}</TableHead>
                <TableHead className="min-w-[200px]">{t('Text', 'النص', 'Texte')}</TableHead>
                <TableHead className="text-center">{t('Featured', 'مميز', 'En vedette')}</TableHead>
                <TableHead className="text-center">{t('Approved', 'معتمد', 'Approuvé')}</TableHead>
                <TableHead className="text-right">{t('Actions', 'إجراءات', 'Actions')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-10" style={{ color: '#6B7280' }}>
                    {search || filterApproved !== 'all' || filterFeatured !== 'all'
                      ? t('No testimonials match your filters.', 'لا توجد آراء مطابقة للفلاتر.', 'Aucun témoignage ne correspond à vos filtres.')
                      : t('No testimonials yet.', 'لا توجد آراء بعد.', 'Aucun témoignage pour le moment.')}
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((tItem) => (
                  <TableRow key={tItem.id}>
                    <TableCell>
                      {tItem.avatar ? (
                        <img src={tItem.avatar} alt={tItem.name} className="h-10 w-10 rounded-full object-cover" />
                      ) : (
                        <div
                          className="h-10 w-10 rounded-full flex items-center justify-center text-sm font-bold"
                          style={{ backgroundColor: '#E5E7EB', color: '#6B7280' }}
                        >
                          {tItem.name.charAt(0).toUpperCase()}
                        </div>
                      )}
                    </TableCell>
                    <TableCell className="font-medium">{tItem.name}</TableCell>
                    <TableCell style={{ color: '#6B7280' }}>{tItem.location}</TableCell>
                    <TableCell>
                      <Stars count={tItem.rating} />
                    </TableCell>
                    <TableCell className="text-sm max-w-[250px] truncate" style={{ color: '#4B5563' }}>
                      {(tItem.testimonial_en ?? '').length > 80
                        ? (tItem.testimonial_en ?? '').substring(0, 80) + '...'
                        : tItem.testimonial_en}
                    </TableCell>
                    <TableCell className="text-center">
                      <button
                        onClick={() => toggleFeatured(tItem)}
                        title={tItem.featured ? 'Remove from featured' : 'Mark as featured'}
                      >
                        <Badge
                          variant={tItem.featured ? 'default' : 'outline'}
                          className="cursor-pointer"
                          style={tItem.featured
                            ? { backgroundColor: '#FF5533', color: '#FFFFFF' }
                            : { borderColor: '#E5E7EB', color: '#6B7280' }}
                        >
                          {tItem.featured ? t('Yes', 'نعم', 'Oui') : t('No', 'لا', 'Non')}
                        </Badge>
                      </button>
                    </TableCell>
                    <TableCell className="text-center">
                      <button
                        onClick={() => toggleApproved(tItem)}
                        title={tItem.approved ? 'Unapprove' : 'Approve'}
                      >
                        {tItem.approved ? (
                          <CheckCircle className="h-5 w-5 mx-auto" style={{ color: '#10B981' }} />
                        ) : (
                          <XCircle className="h-5 w-5 mx-auto" style={{ color: '#9CA3AF' }} />
                        )}
                      </button>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => openEdit(tItem)}
                          onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = '#F3F4F6'; }}
                          onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent'; }}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          style={{ color: '#EF4444' }}
                          onClick={() => setDeleteTarget(tItem)}
                          onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = '#FEF2F2'; }}
                          onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent'; }}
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
            <DialogTitle>
              {editingId ? t('Edit Testimonial', 'تعديل الرأي', 'Modifier le témoignage') : t('Add Testimonial', 'إضافة رأي', 'Ajouter un témoignage')}
            </DialogTitle>
            <DialogDescription>
              {editingId
                ? t('Update the testimonial details below.', 'حدّث تفاصيل الرأي أدناه.', 'Modifiez les détails du témoignage ci-dessous.')
                : t('Fill in the details to create a new testimonial.', 'املأ التفاصيل لإنشاء رأي جديد.', 'Remplissez les détails pour créer un nouveau témoignage.')}
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="t-name">{t('Name *', 'الاسم *', 'Nom *')}</Label>
              <Input
                id="t-name"
                value={formData.name}
                onChange={(e) => setFormData((p) => ({ ...p, name: e.target.value }))}
                placeholder={t('e.g. John Smith', 'مثال: أحمد محمد', 'ex. Jean Dupont')}
                onFocus={(e) => { e.currentTarget.style.borderColor = '#FF5533'; e.currentTarget.style.boxShadow = '0 0 0 2px rgba(255,85,51,0.15)'; }}
                onBlur={(e) => { e.currentTarget.style.borderColor = '#d1d5db'; e.currentTarget.style.boxShadow = 'none'; }}
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="t-location">{t('Location', 'الموقع', 'Lieu')}</Label>
              <Input
                id="t-location"
                value={formData.location}
                onChange={(e) => setFormData((p) => ({ ...p, location: e.target.value }))}
                placeholder={t('e.g. New York, USA', 'مثال: الرياض، السعودية', 'ex. Paris, France')}
                onFocus={(e) => { e.currentTarget.style.borderColor = '#FF5533'; e.currentTarget.style.boxShadow = '0 0 0 2px rgba(255,85,51,0.15)'; }}
                onBlur={(e) => { e.currentTarget.style.borderColor = '#d1d5db'; e.currentTarget.style.boxShadow = 'none'; }}
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="t-rating">{t('Rating (1-5)', 'التقييم (1-5)', 'Note (1-5)')}</Label>
              <Select
                value={String(formData.rating)}
                onValueChange={(v) => setFormData((p) => ({ ...p, rating: parseInt(v) }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <SelectItem key={n} value={String(n)}>
                      {n} {t(n > 1 ? 'Stars' : 'Star', n > 1 ? 'نجوم' : 'نجمة', n > 1 ? 'Étoiles' : 'Étoile')}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="t-text-en">{t('Testimonial (English) *', 'الرأي (إنجليزي) *', 'Témoignage (Anglais) *')}</Label>
              <Textarea
                id="t-text-en"
                value={formData.testimonial_en}
                onChange={(e) => setFormData((p) => ({ ...p, testimonial_en: e.target.value }))}
                rows={4}
                placeholder={t('What did the customer say?', 'ماذا قال العميل؟', "Qu'a dit le client ?")}
                onFocus={(e) => { e.currentTarget.style.borderColor = '#FF5533'; e.currentTarget.style.boxShadow = '0 0 0 2px rgba(255,85,51,0.15)'; }}
                onBlur={(e) => { e.currentTarget.style.borderColor = '#d1d5db'; e.currentTarget.style.boxShadow = 'none'; }}
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="t-text-ar">{t('Testimonial (Arabic)', 'الرأي (عربي)', 'Témoignage (Arabe)')}</Label>
              <Textarea
                id="t-text-ar"
                value={formData.testimonial_ar}
                onChange={(e) => setFormData((p) => ({ ...p, testimonial_ar: e.target.value }))}
                rows={4}
                dir="rtl"
                placeholder={t('Testimonial in Arabic', 'الشهادة بالعربية', 'Témoignage en arabe')}
                onFocus={(e) => { e.currentTarget.style.borderColor = '#FF5533'; e.currentTarget.style.boxShadow = '0 0 0 2px rgba(255,85,51,0.15)'; }}
                onBlur={(e) => { e.currentTarget.style.borderColor = '#d1d5db'; e.currentTarget.style.boxShadow = 'none'; }}
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="t-avatar">{t('Avatar URL', 'رابط الصورة الشخصية', "URL de l'avatar")}</Label>
              <Input
                id="t-avatar"
                value={formData.avatar}
                onChange={(e) => setFormData((p) => ({ ...p, avatar: e.target.value }))}
                placeholder="https://..."
                onFocus={(e) => { e.currentTarget.style.borderColor = '#FF5533'; e.currentTarget.style.boxShadow = '0 0 0 2px rgba(255,85,51,0.15)'; }}
                onBlur={(e) => { e.currentTarget.style.borderColor = '#d1d5db'; e.currentTarget.style.boxShadow = 'none'; }}
              />
              {formData.avatar && (
                <img
                  src={formData.avatar}
                  alt="Avatar preview"
                  className="h-16 w-16 rounded-full object-cover mt-1"
                />
              )}
            </div>

            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2">
                <Checkbox
                  id="t-featured"
                  checked={formData.featured}
                  onCheckedChange={(checked) =>
                    setFormData((p) => ({ ...p, featured: !!checked }))
                  }
                />
                <Label htmlFor="t-featured" className="cursor-pointer">{t('Featured', 'مميز', 'En vedette')}</Label>
              </div>
              <div className="flex items-center gap-2">
                <Checkbox
                  id="t-approved"
                  checked={formData.approved}
                  onCheckedChange={(checked) =>
                    setFormData((p) => ({ ...p, approved: !!checked }))
                  }
                />
                <Label htmlFor="t-approved" className="cursor-pointer">{t('Approved', 'معتمد', 'Approuvé')}</Label>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setFormOpen(false)}>
              {t('Cancel', 'إلغاء', 'Annuler')}
            </Button>
            <Button
              onClick={handleSave}
              disabled={saving || !formData.name.trim() || !formData.testimonial_en.trim()}
              style={{ backgroundColor: '#FF5533', color: '#FFFFFF' }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = '#E64D2E'; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = '#FF5533'; }}
            >
              {saving
                ? t('Saving...', 'جاري الحفظ...', 'Enregistrement...')
                : editingId
                  ? t('Update', 'تحديث', 'Mettre à jour')
                  : t('Create', 'إنشاء', 'Créer')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirm */}
      <AlertDialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('Delete Testimonial', 'حذف الرأي', 'Supprimer le témoignage')}</AlertDialogTitle>
            <AlertDialogDescription>
              {t('Are you sure you want to delete the testimonial from', 'هل أنت متأكد من حذف رأي', 'Êtes-vous sûr de vouloir supprimer le témoignage de')} <strong>{deleteTarget?.name}</strong>{t('? This action cannot be undone.', '؟ لا يمكن التراجع عن هذا الإجراء.', ' ? Cette action est irréversible.')}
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
