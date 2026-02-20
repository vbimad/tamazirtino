import { useState, useEffect, useCallback, useRef } from 'react';
import {
  Plus, Pencil, Trash2, Copy, Shuffle, Search,
} from 'lucide-react';
import {
  getCoupons, createCoupon, updateCoupon, deleteCoupon, getTours,
} from '../../../lib/supabase';
import { formatDate } from '../../../lib/utils';
import type { Coupon, Tour } from '../../../types';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Label } from '../../../components/ui/label';
import { Skeleton } from '../../../components/ui/skeleton';
import { Badge } from '../../../components/ui/badge';
import { Checkbox } from '../../../components/ui/checkbox';
import { Switch } from '../../../components/ui/switch';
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
// Helpers
// ---------------------------------------------------------------------------

function generateCode(length = 8): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = '';
  for (let i = 0; i < length; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

const fmtDate = (iso: string) =>
  formatDate(iso, 'en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

// ---------------------------------------------------------------------------

interface CouponForm {
  code: string;
  type: 'percentage' | 'fixed';
  value: number;
  min_order: string;
  max_discount: string;
  usage_limit: number;
  valid_from: string;
  valid_until: string;
  active: boolean;
  tour_ids: string[];
}

const emptyForm: CouponForm = {
  code: '',
  type: 'percentage',
  value: 0,
  min_order: '',
  max_discount: '',
  usage_limit: 100,
  valid_from: new Date().toISOString().slice(0, 10),
  valid_until: '',
  active: true,
  tour_ids: [],
};

// ---------------------------------------------------------------------------

export default function CouponsTab() {
  const { t, currency, formatPrice } = useSettings();
  const mountedRef = useRef(true);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [tours, setTours] = useState<Tour[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  // Cleanup on unmount
  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; };
  }, []);

  // Form dialog
  const [formOpen, setFormOpen] = useState(false);
  const [formData, setFormData] = useState<CouponForm>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Delete dialog
  const [deleteTarget, setDeleteTarget] = useState<Coupon | null>(null);
  const [deleting, setDeleting] = useState(false);

  // ---------- data fetching ----------

  const fetchData = useCallback(async () => {
    if (!mountedRef.current) return;
    try {
      setLoading(true);
      setError(null);
      const [couponsData, toursData] = await Promise.all([getCoupons(), getTours()]);
      if (!mountedRef.current) return;
      setCoupons(couponsData);
      setTours(toursData);
    } catch (err: unknown) {
      const e = err instanceof Error ? err : null;
      if (e?.name === 'AbortError' || e?.message?.includes('aborted')) return;
      if (!mountedRef.current) return;
      setError(e?.message || 'Failed to load coupons');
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

  const filtered = coupons.filter((c) =>
    c.code.toLowerCase().includes(search.toLowerCase()),
  );

  // ---------- toggle active ----------

  const toggleActive = async (coupon: Coupon) => {
    try {
      await updateCoupon(coupon.id, { active: !coupon.active });
      setCoupons((prev) =>
        prev.map((c) => (c.id === coupon.id ? { ...c, active: !c.active } : c)),
      );
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      setError(message || 'Failed to update coupon');
    }
  };

  // ---------- create / edit ----------

  const openCreate = () => {
    setEditingId(null);
    setFormData({ ...emptyForm, code: generateCode() });
    setFormOpen(true);
  };

  const openEdit = (c: Coupon) => {
    setEditingId(c.id);
    setFormData({
      code: c.code,
      type: c.type,
      value: c.value,
      min_order: c.min_order != null ? String(c.min_order) : '',
      max_discount: c.max_discount != null ? String(c.max_discount) : '',
      usage_limit: c.usage_limit ?? 0,
      valid_from: c.valid_from ? c.valid_from.slice(0, 10) : '',
      valid_until: c.valid_until ? c.valid_until.slice(0, 10) : '',
      active: c.active,
      tour_ids: c.tour_ids || [],
    });
    setFormOpen(true);
  };

  const handleSave = async () => {
    if (!formData.code.trim()) return;
    try {
      setSaving(true);
      const payload: Partial<Coupon> & Record<string, unknown> = {
        code: formData.code.toUpperCase().trim(),
        type: formData.type,
        value: formData.value,
        min_order: formData.min_order ? parseFloat(formData.min_order) : undefined,
        max_discount: formData.max_discount ? parseFloat(formData.max_discount) : undefined,
        usage_limit: formData.usage_limit,
        valid_from: formData.valid_from,
        valid_until: formData.valid_until,
        active: formData.active,
        tour_ids: formData.tour_ids,
      };

      if (editingId) {
        await updateCoupon(editingId, payload);
      } else {
        payload.usage_count = 0;
        await createCoupon(payload as Omit<Coupon, 'id' | 'created_at'>);
      }
      setFormOpen(false);
      await fetchData();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      setError(message || 'Failed to save coupon');
    } finally {
      setSaving(false);
    }
  };

  // ---------- delete ----------

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      await deleteCoupon(deleteTarget.id);
      setDeleteTarget(null);
      await fetchData();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      setError(message || 'Failed to delete coupon');
    } finally {
      setDeleting(false);
    }
  };

  // ---------- tour multi-select helpers ----------

  const toggleTourId = (tourId: string) => {
    setFormData((prev) => ({
      ...prev,
      tour_ids: prev.tour_ids.includes(tourId)
        ? prev.tour_ids.filter((id) => id !== tourId)
        : [...prev.tour_ids, tourId],
    }));
  };

  // ---------- render ----------

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold" style={{ color: '#111827' }}>
            {t('Coupons', 'القسائم', 'Coupons')}
          </h2>
          <p className="text-sm mt-1" style={{ color: '#6B7280' }}>
            {t(`Manage discount coupons (${coupons.length} total)`, `إدارة قسائم الخصم (${coupons.length} إجمالي)`, `Gérer les coupons de réduction (${coupons.length} au total)`)}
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
          {t('Add Coupon', 'إضافة قسيمة', 'Ajouter un coupon')}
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

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4" style={{ color: '#6B7280' }} />
        <Input
          placeholder={t('Search by code...', 'بحث بالرمز...', 'Rechercher par code...')}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10"
          style={{ borderColor: '#E5E7EB' }}
          onFocus={(e) => { e.currentTarget.style.borderColor = '#FF5533'; e.currentTarget.style.boxShadow = '0 0 0 2px rgba(255,85,51,0.15)'; }}
          onBlur={(e) => { e.currentTarget.style.borderColor = '#d1d5db'; e.currentTarget.style.boxShadow = 'none'; }}
        />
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
                <TableHead>{t('Code', 'الرمز', 'Code')}</TableHead>
                <TableHead>{t('Type', 'النوع', 'Type')}</TableHead>
                <TableHead className="text-right">{t('Value', 'القيمة', 'Valeur')}</TableHead>
                <TableHead className="text-right">{t('Min Order', 'الحد الأدنى', 'Commande min.')}</TableHead>
                <TableHead className="text-center">{t('Usage', 'الاستخدام', 'Utilisation')}</TableHead>
                <TableHead>{t('Valid From', 'صالح من', 'Valide du')}</TableHead>
                <TableHead>{t('Valid Until', 'صالح حتى', "Valide jusqu'au")}</TableHead>
                <TableHead className="text-center">{t('Active', 'نشط', 'Actif')}</TableHead>
                <TableHead className="text-right">{t('Actions', 'الإجراءات', 'Actions')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} className="text-center py-10" style={{ color: '#6B7280' }}>
                    {search
                      ? t('No coupons match your search.', 'لا توجد قسائم تطابق بحثك.', 'Aucun coupon ne correspond à votre recherche.')
                      : t('No coupons yet.', 'لا توجد قسائم بعد.', 'Aucun coupon pour le moment.')}
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((c) => (
                  <TableRow key={c.id}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <code
                          className="font-mono font-bold text-sm px-2 py-0.5 rounded"
                          style={{ backgroundColor: '#F3F4F6', color: '#111827' }}
                        >
                          {c.code}
                        </code>
                        <button
                          onClick={() => navigator.clipboard.writeText(c.code)}
                          title={t('Copy code', 'نسخ الرمز', 'Copier le code')}
                          style={{ color: '#6B7280' }}
                          onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.color = '#111827'; }}
                          onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.color = '#6B7280'; }}
                        >
                          <Copy className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-xs capitalize">
                        {c.type === 'percentage' ? t('Percentage', 'نسبة مئوية', 'Pourcentage') : t('Fixed', 'ثابت', 'Fixe')}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right font-medium">
                      {c.type === 'percentage' ? `${c.value}%` : formatPrice(c.value)}
                    </TableCell>
                    <TableCell className="text-right text-sm" style={{ color: '#6B7280' }}>
                      {c.min_order != null ? formatPrice(c.min_order) : '-'}
                    </TableCell>
                    <TableCell className="text-center text-sm">
                      <span style={c.usage_count >= (c.usage_limit ?? 0) ? { color: '#EF4444', fontWeight: 500 } : {}}>
                        {c.usage_count}/{c.usage_limit ?? 0}
                      </span>
                    </TableCell>
                    <TableCell className="text-sm" style={{ color: '#6B7280' }}>{fmtDate(c.valid_from)}</TableCell>
                    <TableCell className="text-sm" style={{ color: '#6B7280' }}>{fmtDate(c.valid_until)}</TableCell>
                    <TableCell className="text-center">
                      <Switch
                        checked={c.active}
                        onCheckedChange={() => toggleActive(c)}
                      />
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <Button variant="ghost" size="sm" onClick={() => openEdit(c)}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          style={{ color: '#EF4444' }}
                          onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = '#FEF2F2'; (e.currentTarget as HTMLElement).style.color = '#DC2626'; }}
                          onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent'; (e.currentTarget as HTMLElement).style.color = '#EF4444'; }}
                          onClick={() => setDeleteTarget(c)}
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
              {editingId ? t('Edit Coupon', 'تعديل القسيمة', 'Modifier le coupon') : t('Create Coupon', 'إنشاء قسيمة', 'Créer un coupon')}
            </DialogTitle>
            <DialogDescription>
              {editingId
                ? t('Update the coupon details below.', 'قم بتحديث تفاصيل القسيمة أدناه.', 'Modifiez les détails du coupon ci-dessous.')
                : t('Configure a new discount coupon.', 'قم بإعداد قسيمة خصم جديدة.', 'Configurez un nouveau coupon de réduction.')}
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            {/* Code */}
            <div className="grid gap-2">
              <Label htmlFor="coupon-code">{t('Code', 'الرمز', 'Code')} *</Label>
              <div className="flex gap-2">
                <Input
                  id="coupon-code"
                  value={formData.code}
                  onChange={(e) =>
                    setFormData((p) => ({ ...p, code: e.target.value.toUpperCase() }))
                  }
                  placeholder="SUMMER20"
                  className="font-mono uppercase"
                  style={{ borderColor: '#E5E7EB' }}
                  onFocus={(e) => { e.currentTarget.style.borderColor = '#FF5533'; e.currentTarget.style.boxShadow = '0 0 0 2px rgba(255,85,51,0.15)'; }}
                  onBlur={(e) => { e.currentTarget.style.borderColor = '#d1d5db'; e.currentTarget.style.boxShadow = 'none'; }}
                />
                <Button
                  variant="outline"
                  size="sm"
                  type="button"
                  onClick={() => setFormData((p) => ({ ...p, code: generateCode() }))}
                  title={t('Generate random code', 'توليد رمز عشوائي', 'Générer un code aléatoire')}
                >
                  <Shuffle className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Type + Value */}
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label>{t('Type', 'النوع', 'Type')}</Label>
                <Select
                  value={formData.type}
                  onValueChange={(val: 'percentage' | 'fixed') =>
                    setFormData((p) => ({ ...p, type: val }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="percentage">{t('Percentage (%)', 'نسبة مئوية (%)', 'Pourcentage (%)')}</SelectItem>
                    <SelectItem value="fixed">{t(`Fixed (${currency})`, `ثابت (${currency})`, `Fixe (${currency})`)}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="coupon-value">{t('Value', 'القيمة', 'Valeur')}</Label>
                <Input
                  id="coupon-value"
                  type="number"
                  min={0}
                  value={formData.value}
                  onChange={(e) =>
                    setFormData((p) => ({ ...p, value: parseFloat(e.target.value) || 0 }))
                  }
                  style={{ borderColor: '#E5E7EB' }}
                  onFocus={(e) => { e.currentTarget.style.borderColor = '#FF5533'; e.currentTarget.style.boxShadow = '0 0 0 2px rgba(255,85,51,0.15)'; }}
                  onBlur={(e) => { e.currentTarget.style.borderColor = '#d1d5db'; e.currentTarget.style.boxShadow = 'none'; }}
                />
              </div>
            </div>

            {/* Min Order + Max Discount */}
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="coupon-min">{t(`Min Order (${currency})`, `الحد الأدنى (${currency})`, `Commande min. (${currency})`)}</Label>
                <Input
                  id="coupon-min"
                  type="number"
                  min={0}
                  value={formData.min_order}
                  onChange={(e) =>
                    setFormData((p) => ({ ...p, min_order: e.target.value }))
                  }
                  placeholder={t('Optional', 'اختياري', 'Facultatif')}
                  style={{ borderColor: '#E5E7EB' }}
                  onFocus={(e) => { e.currentTarget.style.borderColor = '#FF5533'; e.currentTarget.style.boxShadow = '0 0 0 2px rgba(255,85,51,0.15)'; }}
                  onBlur={(e) => { e.currentTarget.style.borderColor = '#d1d5db'; e.currentTarget.style.boxShadow = 'none'; }}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="coupon-max">{t(`Max Discount (${currency})`, `أقصى خصم (${currency})`, `Réduction max. (${currency})`)}</Label>
                <Input
                  id="coupon-max"
                  type="number"
                  min={0}
                  value={formData.max_discount}
                  onChange={(e) =>
                    setFormData((p) => ({ ...p, max_discount: e.target.value }))
                  }
                  placeholder={t('Optional', 'اختياري', 'Facultatif')}
                  style={{ borderColor: '#E5E7EB' }}
                  onFocus={(e) => { e.currentTarget.style.borderColor = '#FF5533'; e.currentTarget.style.boxShadow = '0 0 0 2px rgba(255,85,51,0.15)'; }}
                  onBlur={(e) => { e.currentTarget.style.borderColor = '#d1d5db'; e.currentTarget.style.boxShadow = 'none'; }}
                />
              </div>
            </div>

            {/* Usage Limit */}
            <div className="grid gap-2">
              <Label htmlFor="coupon-limit">{t('Usage Limit', 'حد الاستخدام', "Limite d'utilisation")}</Label>
              <Input
                id="coupon-limit"
                type="number"
                min={1}
                value={formData.usage_limit}
                onChange={(e) =>
                  setFormData((p) => ({ ...p, usage_limit: parseInt(e.target.value) || 1 }))
                }
                style={{ borderColor: '#E5E7EB' }}
                onFocus={(e) => { e.currentTarget.style.borderColor = '#FF5533'; e.currentTarget.style.boxShadow = '0 0 0 2px rgba(255,85,51,0.15)'; }}
                onBlur={(e) => { e.currentTarget.style.borderColor = '#d1d5db'; e.currentTarget.style.boxShadow = 'none'; }}
              />
            </div>

            {/* Date range */}
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="coupon-from">{t('Valid From', 'صالح من', 'Valide du')}</Label>
                <Input
                  id="coupon-from"
                  type="date"
                  value={formData.valid_from}
                  onChange={(e) =>
                    setFormData((p) => ({ ...p, valid_from: e.target.value }))
                  }
                  style={{ borderColor: '#E5E7EB' }}
                  onFocus={(e) => { e.currentTarget.style.borderColor = '#FF5533'; e.currentTarget.style.boxShadow = '0 0 0 2px rgba(255,85,51,0.15)'; }}
                  onBlur={(e) => { e.currentTarget.style.borderColor = '#d1d5db'; e.currentTarget.style.boxShadow = 'none'; }}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="coupon-until">{t('Valid Until', 'صالح حتى', "Valide jusqu'au")}</Label>
                <Input
                  id="coupon-until"
                  type="date"
                  value={formData.valid_until}
                  onChange={(e) =>
                    setFormData((p) => ({ ...p, valid_until: e.target.value }))
                  }
                  style={{ borderColor: '#E5E7EB' }}
                  onFocus={(e) => { e.currentTarget.style.borderColor = '#FF5533'; e.currentTarget.style.boxShadow = '0 0 0 2px rgba(255,85,51,0.15)'; }}
                  onBlur={(e) => { e.currentTarget.style.borderColor = '#d1d5db'; e.currentTarget.style.boxShadow = 'none'; }}
                />
              </div>
            </div>

            {/* Active */}
            <div className="flex items-center gap-2">
              <Checkbox
                id="coupon-active"
                checked={formData.active}
                onCheckedChange={(checked) =>
                  setFormData((p) => ({ ...p, active: checked === true }))
                }
              />
              <Label htmlFor="coupon-active" className="cursor-pointer">
                {t('Active', 'نشط', 'Actif')}
              </Label>
            </div>

            {/* Tour IDs multi-select */}
            {tours.length > 0 && (
              <div className="grid gap-2">
                <Label>{t('Applicable Tours (optional)', 'الرحلات المعنية (اختياري)', 'Circuits applicables (facultatif)')}</Label>
                <p className="text-xs" style={{ color: '#6B7280' }}>
                  {t('Leave empty to apply to all tours.', 'اتركه فارغاً للتطبيق على جميع الرحلات.', 'Laisser vide pour appliquer à tous les circuits.')}
                </p>
                <div
                  className="max-h-40 overflow-y-auto rounded-md p-2 space-y-1"
                  style={{ border: '1px solid #E5E7EB' }}
                >
                  {tours.map((tour) => (
                    <label
                      key={tour.id}
                      className="flex items-center gap-2 py-1 px-2 rounded cursor-pointer text-sm"
                      onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = '#F3F4F6'; }}
                      onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent'; }}
                    >
                      <Checkbox
                        checked={formData.tour_ids.includes(tour.id)}
                        onCheckedChange={() => toggleTourId(tour.id)}
                      />
                      {tour.title_en}
                    </label>
                  ))}
                </div>
                {formData.tour_ids.length > 0 && (
                  <p className="text-xs" style={{ color: '#6B7280' }}>
                    {t(
                      `${formData.tour_ids.length} tour(s) selected`,
                      `${formData.tour_ids.length} رحلة(رحلات) محددة`,
                      `${formData.tour_ids.length} circuit(s) sélectionné(s)`
                    )}
                  </p>
                )}
              </div>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setFormOpen(false)}>
              {t('Cancel', 'إلغاء', 'Annuler')}
            </Button>
            <Button
              onClick={handleSave}
              disabled={saving || !formData.code.trim()}
              style={{ backgroundColor: '#FF5533', color: '#FFFFFF', border: 'none' }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = '#E64A2E'; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = '#FF5533'; }}
            >
              {saving
                ? t('Saving...', 'جارٍ الحفظ...', 'Enregistrement...')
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
            <AlertDialogTitle>{t('Delete Coupon', 'حذف القسيمة', 'Supprimer le coupon')}</AlertDialogTitle>
            <AlertDialogDescription>
              {t(
                `Are you sure you want to delete coupon `,
                `هل أنت متأكد أنك تريد حذف القسيمة `,
                `Êtes-vous sûr de vouloir supprimer le coupon `
              )}
              <strong className="font-mono">{deleteTarget?.code}</strong>
              {t(
                '? This action cannot be undone.',
                '؟ لا يمكن التراجع عن هذا الإجراء.',
                ' ? Cette action est irréversible.'
              )}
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
