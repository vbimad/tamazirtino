import { useState, useEffect, useRef } from 'react';
import {
  Search, Eye, EyeOff, Info, Plus, Pencil, Trash2,
  RefreshCw, ExternalLink, GripVertical,
} from 'lucide-react';
import {
  getDiscoverItems,
  createDiscoverItem,
  updateDiscoverItem,
  deleteDiscoverItem,
} from '../../../lib/supabase';
import type { DiscoverItem, DiscoverSectionType } from '../../../lib/types';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Label } from '../../../components/ui/label';
import { Skeleton } from '../../../components/ui/skeleton';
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
// Section configuration
// ---------------------------------------------------------------------------

interface SectionConfig {
  key: DiscoverSectionType;
  titleEn: string;
  titleAr: string;
}

const SECTIONS: SectionConfig[] = [
  { key: 'things_agadir', titleEn: 'Top things to do in Agadir', titleAr: 'أفضل الأنشطة في أكادير' },
  { key: 'top_destinations', titleEn: 'Top destinations', titleAr: 'أفضل الوجهات' },
  { key: 'top_categories', titleEn: 'Top categories', titleAr: 'أفضل الفئات' },
  { key: 'attractions_agadir', titleEn: 'Top attractions in Agadir', titleAr: 'أفضل المعالم في أكادير' },
  { key: 'experiences_beach', titleEn: 'Experiences in Agadir Beach', titleAr: 'تجارب في شاطئ أكادير' },
  { key: 'tours_morocco', titleEn: 'Tours in Morocco', titleAr: 'جولات في المغرب' },
  { key: 'things_morocco', titleEn: 'Things to do in Morocco', titleAr: 'أنشطة للقيام بها في المغرب' },
];

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface FormData {
  title_en: string;
  title_ar: string;
  link: string;
  section_type: DiscoverSectionType;
  sort_order: number;
  active: boolean;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const emptyFormData: FormData = {
  title_en: '',
  title_ar: '',
  link: '',
  section_type: 'things_agadir',
  sort_order: 0,
  active: true,
};

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export default function DiscoverTab() {
  const { t } = useSettings();
  const [activeSection, setActiveSection] = useState<DiscoverSectionType>('things_agadir');
  const mountedRef = useRef(true);

  // Data
  const [items, setItems] = useState<DiscoverItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Search
  const [search, setSearch] = useState('');

  // Form dialog
  const [formOpen, setFormOpen] = useState(false);
  const [formData, setFormData] = useState<FormData>(emptyFormData);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Delete dialog
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string } | null>(null);
  const [deleting, setDeleting] = useState(false);

  // ---------- data fetching ----------

  const fetchData = async () => {
    if (!mountedRef.current) return;

    try {
      setLoading(true);
      setError(null);

      const data = await getDiscoverItems();

      if (!mountedRef.current) return;
      setItems(data || []);
    } catch (err: unknown) {
      if (!mountedRef.current) return;
      const e = err instanceof Error ? err : null;
      if (e?.name === 'AbortError' || e?.message?.includes('aborted')) return;
      setError(e?.message || 'Failed to load data');
    } finally {
      if (mountedRef.current) {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    mountedRef.current = true;
    fetchData();

    return () => {
      mountedRef.current = false;
    };
  }, []);

  // ---------- filtering ----------

  const filteredItems = items
    .filter((item) => item.section_type === activeSection)
    .filter(
      (item) =>
        item.title_en.toLowerCase().includes(search.toLowerCase()) ||
        item.title_ar.includes(search)
    )
    .sort((a, b) => (a.sort_order ?? 999) - (b.sort_order ?? 999));

  // ---------- toggle active ----------

  const toggleItemActive = async (id: string, currentValue: boolean) => {
    if (!mountedRef.current) return;
    try {
      setSaving(true);
      await updateDiscoverItem(id, { active: !currentValue });
      if (mountedRef.current) {
        setItems((prev) =>
          prev.map((item) =>
            item.id === id ? { ...item, active: !currentValue } : item
          )
        );
      }
    } catch (err: unknown) {
      const e = err instanceof Error ? err : null;
      if (e?.name === 'AbortError' || e?.message?.includes('aborted')) return;
      if (mountedRef.current) setError(e?.message || 'Failed to update item');
    } finally {
      if (mountedRef.current) setSaving(false);
    }
  };

  // ---------- create / edit ----------

  const openCreate = () => {
    setEditingId(null);
    setFormData({
      ...emptyFormData,
      section_type: activeSection,
      sort_order: filteredItems.length,
    });
    setFormOpen(true);
  };

  const openEdit = (item: DiscoverItem) => {
    setEditingId(item.id);
    setFormData({
      title_en: item.title_en,
      title_ar: item.title_ar || '',
      link: item.link || '',
      section_type: item.section_type,
      sort_order: item.sort_order ?? 0,
      active: item.active ?? true,
    });
    setFormOpen(true);
  };

  const handleSave = async () => {
    if (!formData.title_en.trim() || !mountedRef.current) return;
    try {
      setSaving(true);

      const payload = {
        title_en: formData.title_en.trim(),
        title_ar: formData.title_ar.trim(),
        link: formData.link.trim() || undefined,
        section_type: formData.section_type,
        sort_order: formData.sort_order,
        active: formData.active,
      };

      if (editingId) {
        await updateDiscoverItem(editingId, payload);
      } else {
        await createDiscoverItem(payload as Omit<DiscoverItem, 'id' | 'created_at'>);
      }

      if (mountedRef.current) {
        setFormOpen(false);
        await fetchData();
      }
    } catch (err: unknown) {
      const e = err instanceof Error ? err : null;
      if (e?.name === 'AbortError' || e?.message?.includes('aborted')) return;
      if (mountedRef.current) {
        setError(e?.message || 'Failed to save item');
      }
    } finally {
      if (mountedRef.current) setSaving(false);
    }
  };

  // ---------- delete ----------

  const openDelete = (id: string, name: string) => {
    setDeleteTarget({ id, name });
  };

  const handleDelete = async () => {
    if (!deleteTarget || !mountedRef.current) return;
    try {
      setDeleting(true);
      await deleteDiscoverItem(deleteTarget.id);
      if (mountedRef.current) {
        setDeleteTarget(null);
        await fetchData();
      }
    } catch (err: unknown) {
      const e = err instanceof Error ? err : null;
      if (e?.name === 'AbortError' || e?.message?.includes('aborted')) return;
      if (mountedRef.current) {
        setError(e?.message || 'Failed to delete item');
      }
    } finally {
      if (mountedRef.current) setDeleting(false);
    }
  };

  // ---------- counts per section ----------

  const getCountForSection = (sectionKey: DiscoverSectionType) => {
    return items.filter((item) => item.section_type === sectionKey && item.active).length;
  };

  // ---------- render ----------

  return (
    <div className="space-y-6 p-6">
      {/* Info Banner */}
      <div
        className="flex items-start gap-3 px-4 py-3 rounded-lg text-sm"
        style={{ backgroundColor: '#EFF6FF', border: '1px solid #BFDBFE', color: '#1E40AF' }}
      >
        <Info className="h-5 w-5 mt-0.5 shrink-0" style={{ color: '#3B82F6' }} />
        <p>
          {t(
            'Manage the "Discover" section on the homepage. Add items to each category tab that visitors can browse. Items marked as active will appear on the website.',
            'إدارة قسم "اكتشف" على الصفحة الرئيسية. أضف عناصر إلى كل علامة تبويب يمكن للزوار تصفحها. العناصر المميزة كنشطة ستظهر على الموقع.',
            'Gérer la section "Découvrir" sur la page d\'accueil. Ajoutez des éléments à chaque onglet de catégorie que les visiteurs peuvent parcourir. Les éléments marqués comme actifs apparaîtront sur le site.'
          )}
        </p>
      </div>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold" style={{ color: '#111827' }}>
            {t('Discover Section', 'قسم اكتشف', 'Section Découvrir')}
          </h2>
          <p className="text-sm mt-1" style={{ color: '#6B7280' }}>
            {t(
              'Manage the 7 category tabs in the Discover section',
              'إدارة علامات التبويب السبعة في قسم اكتشف',
              'Gérer les 7 onglets de catégorie dans la section Découvrir'
            )}
          </p>
        </div>
        <Button
          onClick={() => fetchData()}
          variant="outline"
          className="gap-2"
          disabled={loading}
          style={{ borderColor: '#E5E7EB', color: '#374151' }}
        >
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          {t('Refresh', 'تحديث', 'Actualiser')}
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

      {/* Section Tabs */}
      <div className="flex flex-wrap gap-2">
        {SECTIONS.map((section) => {
          const count = getCountForSection(section.key);
          const isActive = activeSection === section.key;

          return (
            <button
              key={section.key}
              onClick={() => setActiveSection(section.key)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all"
              style={{
                backgroundColor: isActive ? '#FF5533' : '#F3F4F6',
                color: isActive ? '#FFFFFF' : '#374151',
                border: isActive ? '1px solid #FF5533' : '1px solid #E5E7EB',
              }}
            >
              <span className="truncate max-w-[150px]">{t(section.titleEn, section.titleAr)}</span>
              <span
                className="text-xs px-2 py-0.5 rounded-full"
                style={{
                  backgroundColor: isActive ? 'rgba(255,255,255,0.2)' : count > 0 ? '#DCFCE7' : '#E5E7EB',
                  color: isActive ? '#FFFFFF' : count > 0 ? '#166534' : '#6B7280',
                }}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Search + Add New Button */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="relative max-w-sm flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4" style={{ color: '#9CA3AF' }} />
          <Input
            placeholder={t('Search items...', 'بحث في العناصر...', 'Rechercher des éléments...')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
            style={{ border: '1px solid #d1d5db' }}
          />
        </div>
        <Button
          onClick={openCreate}
          className="gap-2"
          style={{ backgroundColor: '#FF5533', color: '#FFFFFF' }}
          onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = '#E6442A'; }}
          onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = '#FF5533'; }}
        >
          <Plus className="h-4 w-4" />
          {t('Add Item', 'إضافة عنصر', 'Ajouter un élément')}
        </Button>
      </div>

      {/* Table / Loading */}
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
                <TableHead className="w-12">{t('Order', 'الترتيب', 'Ordre')}</TableHead>
                <TableHead className="w-16">{t('Active', 'نشط', 'Actif')}</TableHead>
                <TableHead>{t('Title (EN)', 'العنوان (إنجليزي)', 'Titre (EN)')}</TableHead>
                <TableHead>{t('Title (AR)', 'العنوان (عربي)', 'Titre (AR)')}</TableHead>
                <TableHead>{t('Link', 'الرابط', 'Lien')}</TableHead>
                <TableHead className="text-center">{t('Status', 'الحالة', 'Statut')}</TableHead>
                <TableHead className="text-right">{t('Actions', 'الإجراءات', 'Actions')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredItems.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-10" style={{ color: '#6B7280' }}>
                    {search
                      ? t('No items match your search.', 'لا توجد عناصر تطابق بحثك.', 'Aucun élément ne correspond à votre recherche.')
                      : t('No items in this section yet. Click "Add Item" to create one.', 'لا توجد عناصر في هذا القسم بعد. انقر على "إضافة عنصر" لإنشاء واحد.', 'Aucun élément dans cette section. Cliquez sur "Ajouter un élément" pour en créer un.')}
                  </TableCell>
                </TableRow>
              ) : (
                filteredItems.map((item) => (
                  <TableRow
                    key={item.id}
                    style={{
                      backgroundColor: item.active ? '#F0FDF4' : 'transparent',
                    }}
                  >
                    <TableCell>
                      <div className="flex items-center gap-1 text-sm" style={{ color: '#6B7280' }}>
                        <GripVertical className="h-4 w-4" />
                        {item.sort_order ?? 0}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Checkbox
                        checked={item.active || false}
                        onCheckedChange={() => toggleItemActive(item.id, item.active || false)}
                        disabled={saving}
                      />
                    </TableCell>
                    <TableCell className="font-medium max-w-[200px] truncate" style={{ color: '#111827' }}>
                      {item.title_en}
                    </TableCell>
                    <TableCell dir="rtl" className="max-w-[200px] truncate" style={{ color: '#374151' }}>
                      {item.title_ar || '-'}
                    </TableCell>
                    <TableCell>
                      {item.link ? (
                        <a
                          href={item.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-sm hover:underline"
                          style={{ color: '#3B82F6' }}
                        >
                          <ExternalLink className="h-3 w-3" />
                          {t('View', 'عرض', 'Voir')}
                        </a>
                      ) : (
                        <span style={{ color: '#9CA3AF' }}>-</span>
                      )}
                    </TableCell>
                    <TableCell className="text-center">
                      {item.active ? (
                        <span className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded-full" style={{ backgroundColor: '#DCFCE7', color: '#166534' }}>
                          <Eye className="h-3 w-3" />
                          {t('Visible', 'ظاهر', 'Visible')}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded-full" style={{ backgroundColor: '#F3F4F6', color: '#6B7280' }}>
                          <EyeOff className="h-3 w-3" />
                          {t('Hidden', 'مخفي', 'Masqué')}
                        </span>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => openEdit(item)}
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
                          onClick={() => openDelete(item.id, item.title_en)}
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
              {editingId ? t('Edit Item', 'تعديل العنصر', 'Modifier l\'élément') : t('Add New Item', 'إضافة عنصر جديد', 'Ajouter un nouvel élément')}
            </DialogTitle>
            <DialogDescription style={{ color: '#6B7280' }}>
              {editingId
                ? t('Update the item details below.', 'قم بتحديث تفاصيل العنصر أدناه.', 'Mettez à jour les détails de l\'élément ci-dessous.')
                : t('Fill in the details to add a new item to this section.', 'املأ التفاصيل لإضافة عنصر جديد إلى هذا القسم.', 'Remplissez les détails pour ajouter un nouvel élément à cette section.')}
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            {/* Title EN */}
            <div className="grid gap-2">
              <Label htmlFor="form-title-en" style={{ color: '#374151' }}>{t('Title (English)', 'العنوان (إنجليزي)', 'Titre (Anglais)')} *</Label>
              <Input
                id="form-title-en"
                value={formData.title_en}
                onChange={(e) => setFormData((p) => ({ ...p, title_en: e.target.value }))}
                placeholder={t('e.g. Agadir Beach', 'مثال: شاطئ أكادير', 'ex. Plage d\'Agadir')}
                style={{ border: '1px solid #d1d5db' }}
                onFocus={(e) => { e.currentTarget.style.borderColor = '#FF5533'; e.currentTarget.style.boxShadow = '0 0 0 2px rgba(255,85,51,0.15)'; }}
                onBlur={(e) => { e.currentTarget.style.borderColor = '#d1d5db'; e.currentTarget.style.boxShadow = 'none'; }}
              />
            </div>

            {/* Title AR */}
            <div className="grid gap-2">
              <Label htmlFor="form-title-ar" style={{ color: '#374151' }}>{t('Title (Arabic)', 'العنوان (عربي)', 'Titre (Arabe)')}</Label>
              <Input
                id="form-title-ar"
                value={formData.title_ar}
                onChange={(e) => setFormData((p) => ({ ...p, title_ar: e.target.value }))}
                dir="rtl"
                placeholder="شاطئ أكادير"
                style={{ border: '1px solid #d1d5db' }}
                onFocus={(e) => { e.currentTarget.style.borderColor = '#FF5533'; e.currentTarget.style.boxShadow = '0 0 0 2px rgba(255,85,51,0.15)'; }}
                onBlur={(e) => { e.currentTarget.style.borderColor = '#d1d5db'; e.currentTarget.style.boxShadow = 'none'; }}
              />
            </div>

            {/* Link */}
            <div className="grid gap-2">
              <Label htmlFor="form-link" style={{ color: '#374151' }}>{t('Link (optional)', 'الرابط (اختياري)', 'Lien (optionnel)')}</Label>
              <Input
                id="form-link"
                value={formData.link}
                onChange={(e) => setFormData((p) => ({ ...p, link: e.target.value }))}
                placeholder="/tours/agadir-beach or https://..."
                style={{ border: '1px solid #d1d5db' }}
                onFocus={(e) => { e.currentTarget.style.borderColor = '#FF5533'; e.currentTarget.style.boxShadow = '0 0 0 2px rgba(255,85,51,0.15)'; }}
                onBlur={(e) => { e.currentTarget.style.borderColor = '#d1d5db'; e.currentTarget.style.boxShadow = 'none'; }}
              />
              <p className="text-xs" style={{ color: '#6B7280' }}>
                {t('Leave empty if this is just a display item with no link.', 'اتركه فارغًا إذا كان هذا عنصر عرض فقط بدون رابط.', 'Laissez vide si c\'est un élément d\'affichage sans lien.')}
              </p>
            </div>

            {/* Section */}
            <div className="grid gap-2">
              <Label htmlFor="form-section" style={{ color: '#374151' }}>{t('Section', 'القسم', 'Section')}</Label>
              <Select
                value={formData.section_type}
                onValueChange={(value) => setFormData((p) => ({ ...p, section_type: value as DiscoverSectionType }))}
              >
                <SelectTrigger style={{ border: '1px solid #d1d5db' }}>
                  <SelectValue placeholder={t('Select section', 'اختر القسم', 'Sélectionner la section')} />
                </SelectTrigger>
                <SelectContent>
                  {SECTIONS.map((section) => (
                    <SelectItem key={section.key} value={section.key}>
                      {t(section.titleEn, section.titleAr)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Sort Order */}
            <div className="grid gap-2">
              <Label htmlFor="form-sort" style={{ color: '#374151' }}>{t('Sort Order', 'ترتيب العرض', 'Ordre de tri')}</Label>
              <Input
                id="form-sort"
                type="number"
                min={0}
                value={formData.sort_order}
                onChange={(e) => setFormData((p) => ({ ...p, sort_order: parseInt(e.target.value) || 0 }))}
                style={{ border: '1px solid #d1d5db' }}
                onFocus={(e) => { e.currentTarget.style.borderColor = '#FF5533'; e.currentTarget.style.boxShadow = '0 0 0 2px rgba(255,85,51,0.15)'; }}
                onBlur={(e) => { e.currentTarget.style.borderColor = '#d1d5db'; e.currentTarget.style.boxShadow = 'none'; }}
              />
              <p className="text-xs" style={{ color: '#6B7280' }}>
                {t('Lower numbers appear first.', 'الأرقام الأصغر تظهر أولاً.', 'Les numéros les plus bas apparaissent en premier.')}
              </p>
            </div>

            {/* Active */}
            <div className="flex items-center gap-2">
              <Checkbox
                id="form-active"
                checked={formData.active}
                onCheckedChange={(checked) =>
                  setFormData((p) => ({ ...p, active: checked === true }))
                }
                style={{ accentColor: '#FF5533' }}
              />
              <Label htmlFor="form-active" className="cursor-pointer" style={{ color: '#374151' }}>
                {t('Active (visible on website)', 'نشط (ظاهر على الموقع)', 'Actif (visible sur le site)')}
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
              disabled={saving || !formData.title_en.trim()}
              style={{ backgroundColor: '#FF5533', color: '#FFFFFF' }}
              onMouseEnter={(e) => { if (!saving && formData.title_en.trim()) (e.currentTarget as HTMLElement).style.backgroundColor = '#E6442A'; }}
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
            <AlertDialogTitle style={{ color: '#111827' }}>{t('Delete Item', 'حذف العنصر', 'Supprimer l\'élément')}</AlertDialogTitle>
            <AlertDialogDescription style={{ color: '#6B7280' }}>
              {t('Are you sure you want to delete', 'هل أنت متأكد من حذف', 'Êtes-vous sûr de vouloir supprimer')} <strong>{deleteTarget?.name}</strong>? {t('This action cannot be undone.', 'لا يمكن التراجع عن هذا الإجراء.', 'Cette action est irréversible.')}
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
