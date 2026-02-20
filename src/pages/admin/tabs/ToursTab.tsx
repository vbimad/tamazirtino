import { useState, useEffect, useCallback, useRef, type FormEvent } from 'react';
import { Plus, Globe } from 'lucide-react';
import {
  getToursWithError,
  getTours,
  createTour,
  updateTour,
  deleteTour,
  getCities,
} from '../../../lib/supabase';
import type { Tour, City } from '../../../types';
import ConfirmDialog from '../components/ConfirmDialog';
import { useSettings } from '../../../contexts/SettingsContext';
import { toast } from 'sonner';

import type { TourFormData } from './tours/types';
import { EMPTY_FORM, generateSlug } from './tours/types';
import TourStatsCards from './tours/TourStatsCards';
import TourFilters from './tours/TourFilters';
import TourGridCard from './tours/TourGridCard';
import TourListRow from './tours/TourListRow';
import TourFormDialog from './tours/TourFormDialog';

export default function ToursTab() {
  const { t, language, currency, formatPrice } = useSettings();
  const mountedRef = useRef(true);

  const [tours, setTours] = useState<Tour[]>([]);
  const [cities, setCities] = useState<City[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const [formOpen, setFormOpen] = useState(false);
  const [formData, setFormData] = useState<TourFormData>({ ...EMPTY_FORM });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [includesText, setIncludesText] = useState('');
  const [excludesText, setExcludesText] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'inactive'>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [hoveredCard, setHoveredCard] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    if (!mountedRef.current) return;
    setLoading(true);
    setError(null);
    try {
      const [toursResult, citiesData] = await Promise.all([
        getToursWithError(),
        getCities(),
      ]);
      if (!mountedRef.current) return;
      setCities(citiesData);

      if (toursResult.error) {
        setError(toursResult.error);
        setTours([]);
        return;
      }
      if (toursResult.data.length === 0) {
        const fallback = await getTours({ active: true });
        if (!mountedRef.current) return;
        if (fallback.length > 0) {
          setTours(fallback);
          setError(null);
        } else {
          setTours([]);
          setError(null);
        }
        return;
      }
      setTours(toursResult.data);
    } catch (err: unknown) {
      const e = err instanceof Error ? err : null;
      if (e?.name === 'AbortError' || e?.message?.includes('aborted')) return;
      if (!mountedRef.current) return;
      setError(e?.message || 'Failed to load tours');
    } finally {
      if (mountedRef.current) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  // Filtered tours
  const filteredTours = tours.filter((tour) => {
    const matchesSearch =
      !searchQuery ||
      tour.title_en.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tour.title_ar.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (tour.city?.name_en || '').toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter =
      filterStatus === 'all' ||
      (filterStatus === 'active' && tour.active) ||
      (filterStatus === 'inactive' && !tour.active);
    return matchesSearch && matchesFilter;
  });

  const stats = {
    total: tours.length,
    active: tours.filter((t) => t.active).length,
    featured: tours.filter((t) => t.featured).length,
    inactive: tours.filter((t) => !t.active).length,
  };

  const openCreate = () => {
    setEditingId(null);
    setFormData({ ...EMPTY_FORM });
    setIncludesText('');
    setExcludesText('');
    setFormOpen(true);
  };

  const openEdit = (tour: Tour) => {
    setEditingId(tour.id);
    setFormData({
      title_en: tour.title_en,
      title_ar: tour.title_ar,
      slug: tour.slug,
      description_en: tour.description_en ?? '',
      description_ar: tour.description_ar ?? '',
      price: tour.price,
      duration: typeof tour.duration === 'number' ? tour.duration : Number(tour.duration) || 1,
      duration_unit: tour.duration_unit ?? 'hours',
      city_id: tour.city_id ?? '',
      image: tour.image ?? '',
      gallery: tour.gallery || [],
      includes: tour.includes || [],
      excludes: tour.excludes || [],
      badge: tour.badge || '',
      max_capacity: tour.max_capacity ?? 20,
      featured: tour.featured ?? false,
      active: tour.active ?? true,
      is_combo: tour.is_combo || false,
      combo_activities: tour.combo_activities || [],
      combo_description_en: tour.combo_description_en || '',
      combo_description_ar: tour.combo_description_ar || '',
      combo_original_value: tour.combo_original_value || 0,
      highlights_en: tour.highlights_en || [],
      highlights_ar: tour.highlights_ar || [],
      itinerary: (tour.itinerary || []).map(item => ({
        time: item.time ?? '',
        title_en: item.title_en ?? '',
        title_ar: item.title_ar ?? '',
        description_en: item.description_en ?? '',
        description_ar: item.description_ar ?? '',
        icon: item.icon ?? '',
      })),
      reviews: (tour.reviews || []).map(item => ({
        name: item.name ?? '',
        country: item.country ?? '',
        country_flag: item.country_flag ?? '',
        rating: item.rating ?? 0,
        date: item.date ?? '',
        text_en: item.text_en ?? '',
        text_ar: item.text_ar ?? '',
      })),
      faq: (tour.faq || []).map(item => ({
        question_en: item.question_en ?? '',
        question_ar: item.question_ar ?? '',
        answer_en: item.answer_en ?? '',
        answer_ar: item.answer_ar ?? '',
      })),
    });
    setIncludesText((tour.includes || []).join(', '));
    setExcludesText((tour.excludes || []).join(', '));
    setFormOpen(true);
  };

  const setField = <K extends keyof TourFormData>(key: K, value: TourFormData[K]) => {
    setFormData((prev) => {
      const next = { ...prev, [key]: value };
      if (key === 'title_en' && !editingId) {
        next.slug = generateSlug(value as string);
      }
      return next;
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const includes = includesText.split(',').map((s) => s.trim()).filter(Boolean);
    const excludes = excludesText.split(',').map((s) => s.trim()).filter(Boolean);
    const payload = {
      ...formData,
      includes,
      excludes,
      is_combo: formData.is_combo,
      combo_activities: formData.is_combo ? formData.combo_activities : [],
      combo_description_en: formData.is_combo ? formData.combo_description_en : '',
      combo_description_ar: formData.is_combo ? formData.combo_description_ar : '',
      combo_original_value: formData.is_combo ? formData.combo_original_value : 0,
      highlights_en: formData.highlights_en,
      highlights_ar: formData.highlights_ar,
      itinerary: formData.itinerary,
      reviews: formData.reviews,
      faq: formData.faq,
    };
    try {
      if (editingId) {
        await updateTour(editingId, payload);
        toast.success('Tour updated successfully');
      } else {
        await createTour(payload);
        toast.success('Tour created successfully');
      }
      setFormOpen(false);
      await fetchData();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      toast.error('Failed to save tour: ' + (message || 'Unknown error'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      await deleteTour(deleteId);
      toast.success('Tour deleted successfully');
      setDeleteId(null);
      await fetchData();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      toast.error('Failed to delete tour: ' + (message || 'Unknown error'));
    } finally {
      setDeleting(false);
    }
  };

  const handleToggleActive = async (tour: Tour) => {
    try {
      await updateTour(tour.id, { active: !tour.active });
      setTours((prev) => prev.map((t) => (t.id === tour.id ? { ...t, active: !t.active } : t)));
      toast.success(`Tour ${!tour.active ? 'activated' : 'deactivated'} successfully`);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      toast.error('Failed to toggle: ' + (message || ''));
    }
  };

  const handleToggleFeatured = async (tour: Tour) => {
    try {
      await updateTour(tour.id, { featured: !tour.featured });
      setTours((prev) => prev.map((t) => (t.id === tour.id ? { ...t, featured: !t.featured } : t)));
      toast.success(`Tour ${!tour.featured ? 'marked as featured' : 'unmarked as featured'}`);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      toast.error('Failed to toggle: ' + (message || ''));
    }
  };

  const handleDuplicate = async (tour: Tour) => {
    try {
      await createTour({
        ...tour,
        title_en: tour.title_en + ' (Copy)',
        title_ar: tour.title_ar + ' (نسخة)',
        slug: generateSlug(tour.title_en + ' copy'),
        featured: false,
      });
      toast.success('Tour duplicated successfully');
      await fetchData();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      toast.error('Failed to duplicate: ' + (message || ''));
    }
  };

  // ── Error state ──
  if (error) {
    const isRlsOrAuth = /row-level security|policy|permission|JWT|authenticated|anon/i.test(error);
    return (
      <div style={{ padding: 24 }}>
        <div
          style={{
            backgroundColor: '#FEF2F2',
            border: '1px solid #FECACA',
            color: '#B91C1C',
            borderRadius: 12,
            padding: 16,
            fontSize: 14,
          }}
        >
          <strong>{t('Error loading tours', 'خطأ في تحميل الجولات', 'Erreur lors du chargement des excursions')}:</strong> {error}
          {isRlsOrAuth && (
            <div style={{ marginTop: 12, paddingTop: 12, borderTop: '1px solid #FECACA', fontSize: 13 }}>
              {t(
                'The frontend shows tours because it uses the anonymous role (active tours only). The admin panel uses the authenticated role. Apply the RLS policies for the "authenticated" role in Supabase: run the full schema.sql in SQL Editor, including the section "AUTHENTICATED (admin) — full access".',
                'الواجهة الأمامية تعرض الجولات لأنها تستخدم دور الزائر (الجولات النشطة فقط). لوحة التحكم تستخدم دور المستخدم المسجل. طبّق سياسات RLS لدور "authenticated" في Supabase: شغّل ملف schema.sql كاملاً في محرر SQL، بما في ذلك قسم "AUTHENTICATED (admin)".',
                'Le frontend affiche les excursions car il utilise le r\u00f4le anonyme (excursions actives uniquement). Le panneau admin utilise le r\u00f4le authentifi\u00e9. Appliquez les politiques RLS pour le r\u00f4le "authenticated" dans Supabase : ex\u00e9cutez le fichier schema.sql complet dans l\u2019\u00e9diteur SQL, y compris la section "AUTHENTICATED (admin) \u2014 full access".',
              )}
            </div>
          )}
        </div>
        <button
          type="button"
          onClick={() => { setError(null); fetchData(); }}
          style={{ marginTop: 12, padding: '8px 16px', borderRadius: 8, border: '1px solid #FECACA', background: '#FFF', color: '#B91C1C', cursor: 'pointer', fontSize: 14 }}
        >
          {t('Retry', 'إعادة المحاولة', 'R\u00e9essayer')}
        </button>
      </div>
    );
  }

  // ── Loading skeleton ──
  if (loading) {
    return (
      <div style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <div style={{ width: 200, height: 32, backgroundColor: '#F3F4F6', borderRadius: 8 }} />
          <div style={{ width: 140, height: 40, backgroundColor: '#F3F4F6', borderRadius: 8 }} />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} style={{ height: 88, backgroundColor: '#F3F4F6', borderRadius: 12 }} />
          ))}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20 }}>
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} style={{ height: 320, backgroundColor: '#F3F4F6', borderRadius: 16 }} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 24 }}>

      {/* ── Header ── */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2 style={{ fontSize: 22, fontWeight: 700, color: '#111827', margin: 0 }}>
            {t('Tours', 'الجولات', 'Excursions')}
          </h2>
          <p style={{ fontSize: 14, color: '#6B7280', margin: '4px 0 0 0' }}>
            {t('Manage your tours, prices, and availability', 'إدارة الجولات والأسعار والتوفر', 'G\u00e9rez vos excursions, prix et disponibilit\u00e9s')}
          </p>
        </div>
        <button
          onClick={openCreate}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '10px 20px',
            backgroundColor: '#FF5533',
            color: '#FFFFFF',
            border: 'none',
            borderRadius: 10,
            fontSize: 14,
            fontWeight: 600,
            cursor: 'pointer',
            transition: 'background-color 0.15s',
          }}
          onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = '#E6442A'; }}
          onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = '#FF5533'; }}
        >
          <Plus size={18} />
          {t('Add Tour', 'إضافة جولة', 'Ajouter une excursion')}
        </button>
      </div>

      {/* ── Stats Cards ── */}
      <TourStatsCards stats={stats} t={t} />

      {/* ── Search & Filter Bar ── */}
      <TourFilters
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        filterStatus={filterStatus}
        onFilterChange={setFilterStatus}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        t={t}
      />

      {/* ── Tours Grid / List ── */}
      {filteredTours.length === 0 ? (
        <div
          style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid #E5E7EB',
            borderRadius: 16,
            padding: '60px 20px',
            textAlign: 'center',
          }}
        >
          <Globe size={40} style={{ color: '#D1D5DB', margin: '0 auto 12px' }} />
          <p style={{ fontSize: 16, fontWeight: 600, color: '#111827', margin: 0 }}>
            {t('No tours found', 'لم يتم العثور على جولات', 'Aucune excursion trouv\u00e9e')}
          </p>
          <p style={{ fontSize: 14, color: '#6B7280', margin: '4px 0 0 0' }}>
            {searchQuery
              ? t('Try adjusting your search', 'حاول تعديل البحث', 'Essayez de modifier votre recherche')
              : t('Create your first tour to get started', 'أنشئ أول جولة للبدء', 'Cr\u00e9ez votre premi\u00e8re excursion pour commencer')}
          </p>
        </div>
      ) : viewMode === 'grid' ? (
        /* ── Grid View ── */
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20 }}>
          {filteredTours.map((tour) => (
            <TourGridCard
              key={tour.id}
              tour={tour}
              isHovered={hoveredCard === tour.id}
              onHover={setHoveredCard}
              onEdit={openEdit}
              onDuplicate={handleDuplicate}
              onDelete={setDeleteId}
              onToggleActive={handleToggleActive}
              onToggleFeatured={handleToggleFeatured}
              language={language}
              formatPrice={formatPrice}
              t={t}
            />
          ))}
        </div>
      ) : (
        /* ── List View ── */
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {filteredTours.map((tour) => (
            <TourListRow
              key={tour.id}
              tour={tour}
              onEdit={openEdit}
              onDelete={setDeleteId}
              formatPrice={formatPrice}
              t={t}
            />
          ))}
        </div>
      )}

      {/* ── Create / Edit Dialog ── */}
      <TourFormDialog
        open={formOpen}
        onClose={() => setFormOpen(false)}
        formData={formData}
        setField={setField}
        editingId={editingId}
        saving={saving}
        onSubmit={handleSubmit}
        cities={cities}
        includesText={includesText}
        onIncludesTextChange={setIncludesText}
        excludesText={excludesText}
        onExcludesTextChange={setExcludesText}
        currency={currency}
        t={t}
      />

      {/* ── Delete Confirm Dialog ── */}
      <ConfirmDialog
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title={t('Delete Tour', 'حذف الجولة', "Supprimer l'excursion")}
        message={t(
          'Are you sure you want to delete this tour? This action cannot be undone.',
          'هل أنت متأكد أنك تريد حذف هذه الجولة؟ لا يمكن التراجع عن هذا الإجراء.',
          '\u00cates-vous s\u00fbr de vouloir supprimer cette excursion ? Cette action est irr\u00e9versible.',
        )}
        confirmText={t('Delete', 'حذف', 'Supprimer')}
        variant="danger"
        loading={deleting}
      />

      {/* Responsive styles */}
      <style>{`
        @media (max-width: 1024px) {
          div[data-tours-grid] { grid-template-columns: repeat(2, 1fr) !important; }
        }
        @media (max-width: 640px) {
          div[data-tours-grid] { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}
