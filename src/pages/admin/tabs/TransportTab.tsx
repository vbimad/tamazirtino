import { useState, useEffect, useCallback, useRef } from 'react';
import {
  Search, Plus, Pencil, Trash2, Bus, Plane, Car, Users as UsersIcon,
  Clock, MapPin, CheckCircle2, XCircle,
} from 'lucide-react';
import {
  getTransportServices, createTransportService, updateTransportService, deleteTransportService,
} from '../../../lib/supabase';
import type { TransportService } from '../../../types';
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
import { toast } from 'sonner';

// ---------------------------------------------------------------------------

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_]+/g, '-')
    .replace(/-+/g, '-');
}

const SERVICE_TYPES = [
  { value: 'airport_transfer', labelEn: 'Airport Transfer', labelAr: 'نقل المطار' },
  { value: 'intercity', labelEn: 'Inter-city', labelAr: 'بين المدن' },
  { value: 'private_car', labelEn: 'Private Car', labelAr: 'سيارة خاصة' },
  { value: 'shared_shuttle', labelEn: 'Shared Shuttle', labelAr: 'حافلة مشتركة' },
] as const;

const TYPE_COLORS: Record<string, string> = {
  airport_transfer: 'bg-blue-100 text-blue-700',
  intercity: 'bg-green-100 text-green-700',
  private_car: 'bg-purple-100 text-purple-700',
  shared_shuttle: 'bg-orange-100 text-orange-700',
};

const TYPE_ICONS: Record<string, React.ElementType> = {
  airport_transfer: Plane,
  intercity: Bus,
  private_car: Car,
  shared_shuttle: UsersIcon,
};

interface TransportForm {
  title_en: string;
  title_ar: string;
  slug: string;
  image: string;
  type: TransportService['type'];
  origin_en: string;
  origin_ar: string;
  destination_en: string;
  destination_ar: string;
  price: number;
  duration_minutes: number;
  max_passengers: number;
  description_en: string;
  description_ar: string;
  vehicle_type_en: string;
  vehicle_type_ar: string;
  is_active: boolean;
  featured: boolean;
  rating: number;
  reviews_count: number;
}

const emptyForm: TransportForm = {
  title_en: '',
  title_ar: '',
  slug: '',
  image: '',
  type: 'airport_transfer',
  origin_en: '',
  origin_ar: '',
  destination_en: '',
  destination_ar: '',
  price: 0,
  duration_minutes: 0,
  max_passengers: 4,
  description_en: '',
  description_ar: '',
  vehicle_type_en: '',
  vehicle_type_ar: '',
  is_active: true,
  featured: false,
  rating: 0,
  reviews_count: 0,
};

// ===========================================================================

export default function TransportTab() {
  const { t, formatPrice } = useSettings();
  const mountedRef = useRef(true);
  const [services, setServices] = useState<TransportService[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Cleanup on unmount
  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; };
  }, []);

  // Filters
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState<string>('all');

  // Form dialog
  const [formOpen, setFormOpen] = useState(false);
  const [formData, setFormData] = useState<TransportForm>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Delete dialog
  const [deleteTarget, setDeleteTarget] = useState<TransportService | null>(null);
  const [deleting, setDeleting] = useState(false);

  // ---------- data fetching ----------

  const fetchData = useCallback(async () => {
    if (!mountedRef.current) return;
    try {
      setLoading(true);
      setError(null);
      const data = await getTransportServices();
      if (!mountedRef.current) return;
      setServices(data);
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

  const filtered = services.filter((s) => {
    const matchesSearch =
      s.title_en.toLowerCase().includes(search.toLowerCase()) ||
      s.title_ar.includes(search) ||
      (s.origin_en ?? '').toLowerCase().includes(search.toLowerCase()) ||
      (s.destination_en ?? '').toLowerCase().includes(search.toLowerCase());
    const matchesType = filterType === 'all' || s.type === filterType;
    return matchesSearch && matchesType;
  });

  // ---------- stats ----------

  const totalActive = services.filter((s) => s.is_active).length;
  const airportCount = services.filter((s) => s.type === 'airport_transfer').length;
  const intercityCount = services.filter((s) => s.type === 'intercity').length;

  // ---------- create / edit ----------

  const openCreate = () => {
    setEditingId(null);
    setFormData(emptyForm);
    setFormOpen(true);
  };

  const openEdit = (s: TransportService) => {
    setEditingId(s.id);
    setFormData({
      title_en: s.title_en,
      title_ar: s.title_ar,
      slug: s.slug ?? '',
      image: s.image || '',
      type: s.type,
      origin_en: s.origin_en ?? '',
      origin_ar: s.origin_ar ?? '',
      destination_en: s.destination_en ?? '',
      destination_ar: s.destination_ar ?? '',
      price: s.price ?? 0,
      duration_minutes: s.duration_minutes ?? 0,
      max_passengers: s.max_passengers ?? 0,
      description_en: s.description_en || '',
      description_ar: s.description_ar || '',
      vehicle_type_en: s.vehicle_type_en || '',
      vehicle_type_ar: s.vehicle_type_ar || '',
      is_active: s.is_active ?? true,
      featured: s.featured ?? false,
      rating: s.rating ?? 0,
      reviews_count: s.reviews_count ?? 0,
    });
    setFormOpen(true);
  };

  const handleSave = async () => {
    if (!formData.title_en.trim()) {
      toast.error(t('Title (EN) is required', 'العنوان (EN) مطلوب', 'Le titre (EN) est requis'));
      return;
    }
    setSaving(true);
    try {
      const slug = formData.slug || slugify(formData.title_en);
      const payload = { ...formData, slug };

      if (editingId) {
        await updateTransportService(editingId, payload);
        toast.success(t('Transport service updated', 'تم تحديث خدمة النقل', 'Service de transport mis à jour'));
      } else {
        await createTransportService(payload);
        toast.success(t('Transport service created', 'تم إنشاء خدمة النقل', 'Service de transport créé'));
      }
      setFormOpen(false);
      fetchData();
    } catch (err: unknown) {
      console.error('[TransportTab] Save error:', err);
      const msg = err instanceof Error ? err.message : 'Save failed';
      toast.error(
        msg.includes('row-level security') || msg.includes('permission')
          ? t('Permission denied. Check admin access.', 'تم رفض الإذن. تحقق من صلاحيات الأدمن.', 'Permission refusée. Vérifiez l\'accès administrateur.')
          : msg
      );
    } finally {
      setSaving(false);
    }
  };

  // ---------- delete ----------

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteTransportService(deleteTarget.id);
      toast.success(t('Transport service deleted', 'تم حذف خدمة النقل', 'Service de transport supprimé'));
      setDeleteTarget(null);
      fetchData();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      toast.error(message || 'Delete failed');
    } finally {
      setDeleting(false);
    }
  };

  // ---------- toggle active ----------

  const toggleActive = async (s: TransportService) => {
    try {
      await updateTransportService(s.id, { is_active: !s.is_active });
      toast.success(s.is_active
        ? t('Service deactivated', 'تم إلغاء تفعيل الخدمة', 'Service désactivé')
        : t('Service activated', 'تم تفعيل الخدمة', 'Service activé'));
      fetchData();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      toast.error(message);
    }
  };

  const getTypeBadge = (type: string) => {
    const Icon = TYPE_ICONS[type] || Bus;
    const color = TYPE_COLORS[type] || 'bg-gray-100 text-gray-700';
    const label = SERVICE_TYPES.find((st) => st.value === type);
    return (
      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${color}`}>
        <Icon className="w-3 h-3" />
        {label ? t(label.labelEn, label.labelAr) : type}
      </span>
    );
  };

  // ---------- loading ----------

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-10 w-36" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-24 rounded-xl" />)}
        </div>
        <Skeleton className="h-96 rounded-xl" />
      </div>
    );
  }

  // ---------- error ----------

  if (error) {
    return (
      <div className="text-center py-20">
        <p className="text-red-500 mb-4">{error}</p>
        <Button onClick={fetchData}>{t('Retry', 'إعادة المحاولة', 'Réessayer')}</Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            {t('Transport Services', 'خدمات النقل', 'Services de transport')}
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            {t(
              'Manage airport transfers and inter-city transport services.',
              'إدارة خدمات النقل من وإلى المطار وبين المدن.',
              'Gérer les transferts aéroport et les services de transport interurbain.',
            )}
          </p>
        </div>
        <Button onClick={openCreate} className="bg-[#FF5533] hover:bg-[#e84a2a] text-white">
          <Plus className="w-4 h-4 mr-2" />
          {t('Add Transport', 'إضافة نقل', 'Ajouter un transport')}
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: t('Total Services', 'إجمالي الخدمات', 'Total des services'), value: services.length, icon: Bus, color: 'text-[#FF5533]', bg: 'bg-[#FF5533]/10' },
          { label: t('Active', 'نشط', 'Actif'), value: totalActive, icon: CheckCircle2, color: 'text-green-600', bg: 'bg-green-50' },
          { label: t('Airport Transfers', 'نقل المطار', 'Transferts aéroport'), value: airportCount, icon: Plane, color: 'text-blue-600', bg: 'bg-blue-50' },
          { label: t('Inter-city', 'بين المدن', 'Interurbain'), value: intercityCount, icon: MapPin, color: 'text-emerald-600', bg: 'bg-emerald-50' },
        ].map((stat) => (
          <div key={stat.label} className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 ${stat.bg} rounded-lg flex items-center justify-center`}>
                <stat.icon className={`w-5 h-5 ${stat.color}`} />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                <p className="text-xs text-gray-500">{stat.label}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('Search services...', 'ابحث عن الخدمات...', 'Rechercher des services...')}
            className="pl-10"
          />
        </div>
        <Select value={filterType} onValueChange={setFilterType}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder={t('All Types', 'جميع الأنواع', 'Tous les types')} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('All Types', 'جميع الأنواع', 'Tous les types')}</SelectItem>
            {SERVICE_TYPES.map((st) => (
              <SelectItem key={st.value} value={st.value}>
                {t(st.labelEn, st.labelAr)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-xl border border-gray-100">
          <Bus className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">{t('No transport services found.', 'لم يتم العثور على خدمات نقل.', 'Aucun service de transport trouvé.')}</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[50px]">#</TableHead>
                <TableHead>{t('Service', 'الخدمة', 'Service')}</TableHead>
                <TableHead>{t('Type', 'النوع', 'Type')}</TableHead>
                <TableHead>{t('Route', 'المسار', 'Itinéraire')}</TableHead>
                <TableHead>{t('Price', 'السعر', 'Prix')}</TableHead>
                <TableHead>{t('Duration', 'المدة', 'Durée')}</TableHead>
                <TableHead>{t('Passengers', 'الركاب', 'Passagers')}</TableHead>
                <TableHead>{t('Status', 'الحالة', 'Statut')}</TableHead>
                <TableHead className="text-right">{t('Actions', 'إجراءات', 'Actions')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((s, idx) => (
                <TableRow key={s.id} className="hover:bg-gray-50/50">
                  <TableCell className="text-gray-400 text-sm">{idx + 1}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      {s.image ? (
                        <img src={s.image} alt={s.title_en} className="w-10 h-10 rounded-lg object-cover" />
                      ) : (
                        <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center">
                          <Bus className="w-5 h-5 text-gray-400" />
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="font-medium text-gray-900 text-sm truncate">{s.title_en}</p>
                        <p className="text-xs text-gray-400 truncate">{s.title_ar}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>{getTypeBadge(s.type ?? 'airport_transfer')}</TableCell>
                  <TableCell>
                    <div className="text-sm text-gray-700">
                      <span>{s.origin_en}</span>
                      <span className="text-gray-400 mx-1">→</span>
                      <span>{s.destination_en}</span>
                    </div>
                  </TableCell>
                  <TableCell className="font-semibold text-gray-900">{formatPrice(s.price ?? 0)}</TableCell>
                  <TableCell>
                    <span className="inline-flex items-center gap-1 text-sm text-gray-600">
                      <Clock className="w-3.5 h-3.5" />
                      {s.duration_minutes} {t('min', 'د', 'min')}
                    </span>
                  </TableCell>
                  <TableCell>
                    <span className="inline-flex items-center gap-1 text-sm text-gray-600">
                      <UsersIcon className="w-3.5 h-3.5" />
                      {s.max_passengers}
                    </span>
                  </TableCell>
                  <TableCell>
                    <button onClick={() => toggleActive(s)} className="focus:outline-none">
                      {s.is_active ? (
                        <Badge className="bg-green-100 text-green-700 hover:bg-green-200 cursor-pointer">
                          <CheckCircle2 className="w-3 h-3 mr-1" />
                          {t('Active', 'نشط', 'Actif')}
                        </Badge>
                      ) : (
                        <Badge className="bg-gray-100 text-gray-500 hover:bg-gray-200 cursor-pointer">
                          <XCircle className="w-3 h-3 mr-1" />
                          {t('Inactive', 'معطل', 'Inactif')}
                        </Badge>
                      )}
                    </button>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button variant="ghost" size="icon" onClick={() => openEdit(s)}>
                        <Pencil className="w-4 h-4 text-gray-500" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => setDeleteTarget(s)}>
                        <Trash2 className="w-4 h-4 text-red-500" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {/* ═══════════ Create / Edit Dialog ═══════════ */}
      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingId
                ? t('Edit Transport Service', 'تعديل خدمة النقل', 'Modifier le service de transport')
                : t('New Transport Service', 'خدمة نقل جديدة', 'Nouveau service de transport')}
            </DialogTitle>
            <DialogDescription>
              {t('Fill in the details below.', 'املأ التفاصيل أدناه.', 'Remplissez les détails ci-dessous.')}
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            {/* Row: Title EN / AR */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>{t('Title (EN)', 'العنوان (EN)', 'Titre (EN)')}</Label>
                <Input
                  value={formData.title_en}
                  onChange={(e) => {
                    const title_en = e.target.value;
                    setFormData((f) => ({
                      ...f,
                      title_en,
                      slug: editingId ? f.slug : slugify(title_en),
                    }));
                  }}
                  placeholder="Airport Transfer Marrakech"
                />
              </div>
              <div className="space-y-2">
                <Label>{t('Title (AR)', 'العنوان (AR)', 'Titre (AR)')}</Label>
                <Input
                  value={formData.title_ar}
                  onChange={(e) => setFormData((f) => ({ ...f, title_ar: e.target.value }))}
                  placeholder="نقل المطار مراكش"
                  dir="rtl"
                />
              </div>
            </div>

            {/* Slug */}
            <div className="space-y-2">
              <Label>{t('Slug', 'الرابط', 'Slug')}</Label>
              <Input
                value={formData.slug}
                onChange={(e) => setFormData((f) => ({ ...f, slug: e.target.value }))}
                placeholder="airport-transfer-marrakech"
              />
            </div>

            {/* Type + Vehicle */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>{t('Service Type', 'نوع الخدمة', 'Type de service')}</Label>
                <Select
                  value={formData.type}
                  onValueChange={(v) => setFormData((f) => ({ ...f, type: v as TransportService['type'] }))}
                >
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {SERVICE_TYPES.map((st) => (
                      <SelectItem key={st.value} value={st.value}>
                        {t(st.labelEn, st.labelAr)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>{t('Vehicle Type (EN)', 'نوع المركبة (EN)', 'Type de véhicule (EN)')}</Label>
                <Input
                  value={formData.vehicle_type_en}
                  onChange={(e) => setFormData((f) => ({ ...f, vehicle_type_en: e.target.value }))}
                  placeholder="Mercedes V-Class"
                />
              </div>
            </div>

            {/* Vehicle AR */}
            <div className="space-y-2">
              <Label>{t('Vehicle Type (AR)', 'نوع المركبة (AR)', 'Type de véhicule (AR)')}</Label>
              <Input
                value={formData.vehicle_type_ar}
                onChange={(e) => setFormData((f) => ({ ...f, vehicle_type_ar: e.target.value }))}
                placeholder="مرسيدس فئة V"
                dir="rtl"
              />
            </div>

            {/* Origin EN/AR */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>{t('Origin (EN)', 'نقطة الانطلاق (EN)', 'Origine (EN)')}</Label>
                <Input
                  value={formData.origin_en}
                  onChange={(e) => setFormData((f) => ({ ...f, origin_en: e.target.value }))}
                  placeholder="Marrakech Airport"
                />
              </div>
              <div className="space-y-2">
                <Label>{t('Origin (AR)', 'نقطة الانطلاق (AR)', 'Origine (AR)')}</Label>
                <Input
                  value={formData.origin_ar}
                  onChange={(e) => setFormData((f) => ({ ...f, origin_ar: e.target.value }))}
                  placeholder="مطار مراكش"
                  dir="rtl"
                />
              </div>
            </div>

            {/* Destination EN/AR */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>{t('Destination (EN)', 'الوجهة (EN)', 'Destination (EN)')}</Label>
                <Input
                  value={formData.destination_en}
                  onChange={(e) => setFormData((f) => ({ ...f, destination_en: e.target.value }))}
                  placeholder="Marrakech City Center"
                />
              </div>
              <div className="space-y-2">
                <Label>{t('Destination (AR)', 'الوجهة (AR)', 'Destination (AR)')}</Label>
                <Input
                  value={formData.destination_ar}
                  onChange={(e) => setFormData((f) => ({ ...f, destination_ar: e.target.value }))}
                  placeholder="وسط مدينة مراكش"
                  dir="rtl"
                />
              </div>
            </div>

            {/* Price / Duration / Max Passengers */}
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>{t('Price', 'السعر', 'Prix')}</Label>
                <Input
                  type="number"
                  min={0}
                  value={formData.price}
                  onChange={(e) => setFormData((f) => ({ ...f, price: Number(e.target.value) }))}
                />
              </div>
              <div className="space-y-2">
                <Label>{t('Duration (min)', 'المدة (دقيقة)', 'Durée (min)')}</Label>
                <Input
                  type="number"
                  min={0}
                  value={formData.duration_minutes}
                  onChange={(e) => setFormData((f) => ({ ...f, duration_minutes: Number(e.target.value) }))}
                />
              </div>
              <div className="space-y-2">
                <Label>{t('Max Passengers', 'أقصى ركاب', 'Passagers max')}</Label>
                <Input
                  type="number"
                  min={1}
                  value={formData.max_passengers}
                  onChange={(e) => setFormData((f) => ({ ...f, max_passengers: Number(e.target.value) }))}
                />
              </div>
            </div>

            {/* Image URL */}
            <div className="space-y-2">
              <Label>{t('Image URL', 'رابط الصورة', 'URL de l\'image')}</Label>
              <Input
                value={formData.image}
                onChange={(e) => setFormData((f) => ({ ...f, image: e.target.value }))}
                placeholder="https://..."
              />
            </div>

            {/* Description EN */}
            <div className="space-y-2">
              <Label>{t('Description (EN)', 'الوصف (EN)', 'Description (EN)')}</Label>
              <Textarea
                value={formData.description_en}
                onChange={(e) => setFormData((f) => ({ ...f, description_en: e.target.value }))}
                rows={3}
              />
            </div>

            {/* Description AR */}
            <div className="space-y-2">
              <Label>{t('Description (AR)', 'الوصف (AR)', 'Description (AR)')}</Label>
              <Textarea
                value={formData.description_ar}
                onChange={(e) => setFormData((f) => ({ ...f, description_ar: e.target.value }))}
                rows={3}
                dir="rtl"
              />
            </div>

            {/* Checkboxes */}
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2">
                <Checkbox
                  id="is_active"
                  checked={formData.is_active}
                  onCheckedChange={(v) => setFormData((f) => ({ ...f, is_active: !!v }))}
                />
                <Label htmlFor="is_active">{t('Active', 'نشط', 'Actif')}</Label>
              </div>
              <div className="flex items-center gap-2">
                <Checkbox
                  id="featured"
                  checked={formData.featured}
                  onCheckedChange={(v) => setFormData((f) => ({ ...f, featured: !!v }))}
                />
                <Label htmlFor="featured">{t('Featured', 'مميز', 'En vedette')}</Label>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setFormOpen(false)}>
              {t('Cancel', 'إلغاء', 'Annuler')}
            </Button>
            <Button
              onClick={handleSave}
              disabled={saving}
              className="bg-[#FF5533] hover:bg-[#e84a2a] text-white"
            >
              {saving ? t('Saving...', 'جاري الحفظ...', 'Enregistrement...') : editingId ? t('Update', 'تحديث', 'Mettre à jour') : t('Create', 'إنشاء', 'Créer')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ═══════════ Delete Confirm Dialog ═══════════ */}
      <AlertDialog open={!!deleteTarget} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('Delete Transport Service', 'حذف خدمة النقل', 'Supprimer le service de transport')}</AlertDialogTitle>
            <AlertDialogDescription>
              {t(
                `Are you sure you want to delete "${deleteTarget?.title_en}"? This action cannot be undone.`,
                `هل أنت متأكد من حذف "${deleteTarget?.title_ar}"؟ لا يمكن التراجع عن هذا الإجراء.`,
                `Êtes-vous sûr de vouloir supprimer "${deleteTarget?.title_en}" ? Cette action est irréversible.`,
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('Cancel', 'إلغاء', 'Annuler')}</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={deleting}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              {deleting ? t('Deleting...', 'جاري الحذف...', 'Suppression...') : t('Delete', 'حذف', 'Supprimer')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
