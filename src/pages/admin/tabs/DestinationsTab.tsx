import { useState, useEffect, useCallback, useRef, type FormEvent } from 'react';
import {
  Plus, Pencil, Trash2, Star, MapPin, Globe,
  Search, LayoutGrid, List, Copy,
  Users, Activity, MessageCircle, TrendingUp,
} from 'lucide-react';
import {
  getCities,
  createCity,
  updateCity,
  deleteCity,
  getDestinations,
  createDestination,
  updateDestination,
  deleteDestination,
} from '../../../lib/supabase';
import type { City, Destination } from '../../../types';
import FormDialog from '../components/FormDialog';
import ConfirmDialog from '../components/ConfirmDialog';
import ImageUploader from '../components/ImageUploader';
import { useSettings } from '../../../contexts/SettingsContext';
import { toast } from 'sonner';

type SubTab = 'cities' | 'destinations';

// ---------------------------------------------------------------------------
// Slug helper
// ---------------------------------------------------------------------------
function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

// ---------------------------------------------------------------------------
// Shared focus / blur handlers
// ---------------------------------------------------------------------------
const inputFocusHandler = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
  e.currentTarget.style.borderColor = '#FF5533';
  e.currentTarget.style.boxShadow = '0 0 0 3px rgba(255,85,51,0.1)';
};
const inputBlurHandler = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
  e.currentTarget.style.borderColor = '#E5E7EB';
  e.currentTarget.style.boxShadow = 'none';
};

// ---------------------------------------------------------------------------
// City form data
// ---------------------------------------------------------------------------
interface CityFormData {
  name_en: string;
  name_ar: string;
  slug: string;
  image: string;
  services: string[];
  rating: number;
  tours_count: number;
  description_en: string;
  description_ar: string;
}

const EMPTY_CITY: CityFormData = {
  name_en: '',
  name_ar: '',
  slug: '',
  image: '',
  services: [],
  rating: 0,
  tours_count: 0,
  description_en: '',
  description_ar: '',
};

// ---------------------------------------------------------------------------
// Destination form data
// ---------------------------------------------------------------------------
interface DestFormData {
  name_en: string;
  name_ar: string;
  slug: string;
  image: string;
  activities_count: number;
  reviews_count: number;
  travelers_count: number;
  rating: number;
  featured: boolean;
}

const EMPTY_DEST: DestFormData = {
  name_en: '',
  name_ar: '',
  slug: '',
  image: '',
  activities_count: 0,
  reviews_count: 0,
  travelers_count: 0,
  rating: 0,
  featured: false,
};

// ===========================================================================
// Main Component
// ===========================================================================
export default function DestinationsTab() {
  const { t } = useSettings();
  const [subTab, setSubTab] = useState<SubTab>('cities');

  return (
    <div style={{ padding: 24 }}>
      {/* Section description */}
      <div
        style={{
          backgroundColor: '#EFF6FF',
          border: '1px solid #BFDBFE',
          borderRadius: 12,
          padding: 16,
          marginBottom: 24,
        }}
      >
        <p style={{ fontSize: 14, fontWeight: 500, color: '#1E40AF', margin: 0 }}>
          {t(
            'Manage the Destinations Section on the homepage \u2014 includes destination cards and city listings.',
            '\u0627\u062F\u0627\u0631\u0629 \u0642\u0633\u0645 \u0627\u0644\u0648\u062C\u0647\u0627\u062A \u0639\u0644\u0649 \u0627\u0644\u0635\u0641\u062D\u0629 \u0627\u0644\u0631\u0626\u064A\u0633\u064A\u0629 \u2014 \u064A\u0634\u0645\u0644 \u0628\u0637\u0627\u0642\u0627\u062A \u0627\u0644\u0648\u062C\u0647\u0627\u062A \u0648\u0642\u0648\u0627\u0626\u0645 \u0627\u0644\u0645\u062F\u0646',
            'G\u00e9rer la section Destinations sur la page d\'accueil \u2014 comprend les cartes de destinations et les listes de villes'
          )}
        </p>
      </div>

      {/* Sub-tab switcher */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 4,
          backgroundColor: '#F3F4F6',
          border: '1px solid #E5E7EB',
          borderRadius: 10,
          padding: 4,
          width: 'fit-content',
          marginBottom: 24,
        }}
      >
        <button
          onClick={() => setSubTab('cities')}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            padding: '8px 16px',
            borderRadius: 8,
            border: 'none',
            fontSize: 14,
            fontWeight: 500,
            cursor: 'pointer',
            backgroundColor: subTab === 'cities' ? '#FFFFFF' : 'transparent',
            color: subTab === 'cities' ? '#111827' : '#6B7280',
            boxShadow: subTab === 'cities' ? '0 1px 2px rgba(0,0,0,0.05)' : 'none',
            transition: 'all 0.15s',
          }}
        >
          <MapPin size={16} />
          {t('Cities (Tour Locations)', '\u0627\u0644\u0645\u062F\u0646 (\u0645\u0648\u0627\u0642\u0639 \u0627\u0644\u062C\u0648\u0644\u0627\u062A)', 'Villes (Lieux des excursions)')}
        </button>
        <button
          onClick={() => setSubTab('destinations')}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            padding: '8px 16px',
            borderRadius: 8,
            border: 'none',
            fontSize: 14,
            fontWeight: 500,
            cursor: 'pointer',
            backgroundColor: subTab === 'destinations' ? '#FFFFFF' : 'transparent',
            color: subTab === 'destinations' ? '#111827' : '#6B7280',
            boxShadow: subTab === 'destinations' ? '0 1px 2px rgba(0,0,0,0.05)' : 'none',
            transition: 'all 0.15s',
          }}
        >
          <Globe size={16} />
          {t('Destinations (Top Cards)', '\u0627\u0644\u0648\u062C\u0647\u0627\u062A (\u0627\u0644\u0628\u0637\u0627\u0642\u0627\u062A \u0627\u0644\u0631\u0626\u064A\u0633\u064A\u0629)', 'Destinations (Cartes principales)')}
        </button>
      </div>

      {subTab === 'cities' ? <CitiesSection /> : <DestinationsSection />}
    </div>
  );
}

// ===========================================================================
// Cities Sub-Tab
// ===========================================================================
function CitiesSection() {
  const { t, language } = useSettings();
  const mountedRef = useRef(true);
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
  const [formData, setFormData] = useState<CityFormData>({ ...EMPTY_CITY });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [servicesText, setServicesText] = useState('');

  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [hoveredCard, setHoveredCard] = useState<string | null>(null);

  const fetchCities = useCallback(async () => {
    if (!mountedRef.current) return;
    setLoading(true);
    setError(null);
    try {
      const data = await getCities();
      if (!mountedRef.current) return;
      setCities(data);
    } catch (err: unknown) {
      const e = err instanceof Error ? err : null;
      if (e?.name === 'AbortError' || e?.message?.includes('aborted')) return;
      if (!mountedRef.current) return;
      setError(e?.message || 'Failed to load cities');
    } finally {
      if (mountedRef.current) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    fetchCities();
  }, [fetchCities]);

  const filteredCities = cities.filter((city) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      city.name_en.toLowerCase().includes(q) ||
      city.name_ar.toLowerCase().includes(q) ||
      (city.services || []).some((s) => s.toLowerCase().includes(q))
    );
  });

  const stats = {
    total: cities.length,
    avgRating: cities.length > 0 ? (cities.reduce((sum, c) => sum + (c.rating || 0), 0) / cities.length) : 0,
    totalTours: cities.reduce((sum, c) => sum + (c.tours_count || 0), 0),
    servicesCount: cities.reduce((sum, c) => sum + (c.services || []).length, 0),
  };

  const openCreate = () => {
    setEditingId(null);
    setFormData({ ...EMPTY_CITY });
    setServicesText('');
    setFormOpen(true);
  };

  const openEdit = (city: City) => {
    setEditingId(city.id);
    setFormData({
      name_en: city.name_en,
      name_ar: city.name_ar,
      slug: city.slug,
      image: city.image ?? '',
      services: city.services || [],
      rating: city.rating ?? 0,
      tours_count: city.tours_count ?? 0,
      description_en: city.description_en || '',
      description_ar: city.description_ar || '',
    });
    setServicesText((city.services || []).join(', '));
    setFormOpen(true);
  };

  const setField = <K extends keyof CityFormData>(key: K, value: CityFormData[K]) => {
    setFormData((prev) => {
      const next = { ...prev, [key]: value };
      if (key === 'name_en' && !editingId) {
        next.slug = generateSlug(value as string);
      }
      return next;
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const services = servicesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const payload = { ...formData, services };
    try {
      if (editingId) {
        await updateCity(editingId, payload);
        toast.success('City updated successfully');
      } else {
        await createCity(payload);
        toast.success('City created successfully');
      }
      setFormOpen(false);
      await fetchCities();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      toast.error('Failed to save city: ' + (message || 'Unknown error'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      await deleteCity(deleteId);
      toast.success('City deleted successfully');
      setDeleteId(null);
      await fetchCities();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      toast.error('Failed to delete city: ' + (message || 'Unknown error'));
    } finally {
      setDeleting(false);
    }
  };

  const handleDuplicate = async (city: City) => {
    try {
      await createCity({
        name_en: city.name_en + ' (Copy)',
        name_ar: city.name_ar + ' (\u0646\u0633\u062E\u0629)',
        slug: generateSlug(city.name_en + ' copy'),
        image: city.image,
        services: city.services || [],
        rating: city.rating,
        tours_count: 0,
        description_en: city.description_en || '',
        description_ar: city.description_ar || '',
      });
      toast.success('City duplicated successfully');
      await fetchCities();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      toast.error('Failed to duplicate: ' + (message || ''));
    }
  };

  // ── Error state ──
  if (error) {
    return (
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
        {error}
      </div>
    );
  }

  // ── Loading skeleton ──
  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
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
            <div key={i} style={{ height: 300, backgroundColor: '#F3F4F6', borderRadius: 16 }} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* ── Header ── */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2 style={{ fontSize: 22, fontWeight: 700, color: '#111827', margin: 0 }}>
            {t('Cities', '\u0627\u0644\u0645\u062F\u0646', 'Villes')}
          </h2>
          <p style={{ fontSize: 14, color: '#6B7280', margin: '4px 0 0 0' }}>
            {t('Cities are the locations that tours belong to', '\u0627\u0644\u0645\u062F\u0646 \u0647\u064A \u0627\u0644\u0645\u0648\u0627\u0642\u0639 \u0627\u0644\u062A\u064A \u062A\u0646\u062A\u0645\u064A \u0625\u0644\u064A\u0647\u0627 \u0627\u0644\u062C\u0648\u0644\u0627\u062A', 'Les villes sont les lieux auxquels les excursions appartiennent')}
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
          {t('Add City', '\u0625\u0636\u0627\u0641\u0629 \u0645\u062F\u064A\u0646\u0629', 'Ajouter une ville')}
        </button>
      </div>

      {/* ── Stats Cards ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
        {[
          { label: t('Total Cities', '\u0625\u062C\u0645\u0627\u0644\u064A \u0627\u0644\u0645\u062F\u0646', 'Total des villes'), value: stats.total, icon: MapPin, color: '#FF5533' },
          { label: t('Average Rating', '\u0645\u062A\u0648\u0633\u0637 \u0627\u0644\u062A\u0642\u064A\u064A\u0645', 'Note moyenne'), value: stats.avgRating.toFixed(1), icon: Star, color: '#F59E0B' },
          { label: t('Total Tours', '\u0625\u062C\u0645\u0627\u0644\u064A \u0627\u0644\u062C\u0648\u0644\u0627\u062A', 'Total des excursions'), value: stats.totalTours, icon: Globe, color: '#6366F1' },
          { label: t('Services Count', '\u0639\u062F\u062F \u0627\u0644\u062E\u062F\u0645\u0627\u062A', 'Nombre de services'), value: stats.servicesCount, icon: Activity, color: '#10B981' },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              style={{
                backgroundColor: '#FFFFFF',
                border: '1px solid #E5E7EB',
                borderRadius: 12,
                padding: '16px 20px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                transition: 'box-shadow 0.2s',
              }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.boxShadow = '0 4px 12px rgba(0,0,0,0.06)'; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.boxShadow = 'none'; }}
            >
              <div>
                <p style={{ fontSize: 12, fontWeight: 500, color: '#6B7280', margin: 0, marginBottom: 4 }}>{stat.label}</p>
                <p style={{ fontSize: 24, fontWeight: 700, color: '#111827', margin: 0 }}>{stat.value}</p>
              </div>
              <div
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 10,
                  backgroundColor: stat.color + '14',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Icon size={20} style={{ color: stat.color }} />
              </div>
            </div>
          );
        })}
      </div>

      {/* ── Search & View Toggle Bar ── */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          border: '1px solid #E5E7EB',
          borderRadius: 12,
          padding: '12px 16px',
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          flexWrap: 'wrap',
        }}
      >
        {/* Search */}
        <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
          <Search size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#9CA3AF', pointerEvents: 'none' }} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('Search cities by name or service...', '\u0628\u062D\u062B \u0641\u064A \u0627\u0644\u0645\u062F\u0646 \u0628\u0627\u0644\u0627\u0633\u0645 \u0623\u0648 \u0627\u0644\u062E\u062F\u0645\u0629...', 'Rechercher des villes par nom ou service...')}
            style={{
              width: '100%',
              padding: '8px 12px 8px 36px',
              border: '1px solid #E5E7EB',
              borderRadius: 8,
              fontSize: 14,
              color: '#111827',
              backgroundColor: '#F9FAFB',
              outline: 'none',
              transition: 'border-color 0.15s',
              boxSizing: 'border-box',
            }}
            onFocus={inputFocusHandler}
            onBlur={inputBlurHandler}
          />
        </div>

        {/* Separator */}
        <div style={{ width: 1, height: 24, backgroundColor: '#E5E7EB' }} />

        {/* View toggle */}
        <div style={{ display: 'flex', gap: 2 }}>
          <button
            onClick={() => setViewMode('grid')}
            style={{
              width: 36,
              height: 36,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: 8,
              border: 'none',
              cursor: 'pointer',
              backgroundColor: viewMode === 'grid' ? '#FF5533' : 'transparent',
              color: viewMode === 'grid' ? '#FFFFFF' : '#6B7280',
              transition: 'all 0.15s',
            }}
          >
            <LayoutGrid size={16} />
          </button>
          <button
            onClick={() => setViewMode('list')}
            style={{
              width: 36,
              height: 36,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: 8,
              border: 'none',
              cursor: 'pointer',
              backgroundColor: viewMode === 'list' ? '#FF5533' : 'transparent',
              color: viewMode === 'list' ? '#FFFFFF' : '#6B7280',
              transition: 'all 0.15s',
            }}
          >
            <List size={16} />
          </button>
        </div>
      </div>

      {/* ── Cities Grid / List ── */}
      {filteredCities.length === 0 ? (
        <div
          style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid #E5E7EB',
            borderRadius: 16,
            padding: '60px 20px',
            textAlign: 'center',
          }}
        >
          <MapPin size={40} style={{ color: '#D1D5DB', margin: '0 auto 12px', display: 'block' }} />
          <p style={{ fontSize: 16, fontWeight: 600, color: '#111827', margin: 0 }}>
            {t('No cities found', '\u0644\u0645 \u064A\u062A\u0645 \u0627\u0644\u0639\u062B\u0648\u0631 \u0639\u0644\u0649 \u0645\u062F\u0646', 'Aucune ville trouv\u00e9e')}
          </p>
          <p style={{ fontSize: 14, color: '#6B7280', margin: '4px 0 0 0' }}>
            {searchQuery
              ? t('Try adjusting your search', '\u062D\u0627\u0648\u0644 \u062A\u0639\u062F\u064A\u0644 \u0627\u0644\u0628\u062D\u062B', 'Essayez de modifier votre recherche')
              : t('Create your first city to get started', '\u0623\u0646\u0634\u0626 \u0623\u0648\u0644 \u0645\u062F\u064A\u0646\u0629 \u0644\u0644\u0628\u062F\u0621', 'Cr\u00e9ez votre premi\u00e8re ville pour commencer')}
          </p>
        </div>
      ) : viewMode === 'grid' ? (
        /* ── Grid View ── */
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20 }}>
          {filteredCities.map((city) => {
            const isHovered = hoveredCard === city.id;
            return (
              <div
                key={city.id}
                onMouseEnter={() => setHoveredCard(city.id)}
                onMouseLeave={() => setHoveredCard(null)}
                style={{
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #E5E7EB',
                  borderRadius: 16,
                  overflow: 'hidden',
                  transition: 'box-shadow 0.2s, transform 0.2s',
                  boxShadow: isHovered ? '0 8px 30px rgba(0,0,0,0.08)' : '0 1px 3px rgba(0,0,0,0.04)',
                  transform: isHovered ? 'translateY(-2px)' : 'none',
                  position: 'relative',
                }}
              >
                {/* Image */}
                <div style={{ position: 'relative', height: 180, overflow: 'hidden' }}>
                  {city.image ? (
                    <img
                      src={city.image}
                      alt={city.name_en}
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        transition: 'transform 0.3s',
                        transform: isHovered ? 'scale(1.05)' : 'scale(1)',
                      }}
                    />
                  ) : (
                    <div
                      style={{
                        width: '100%',
                        height: '100%',
                        backgroundColor: '#F3F4F6',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <MapPin size={32} style={{ color: '#D1D5DB' }} />
                    </div>
                  )}

                  {/* Overlay gradient */}
                  <div
                    style={{
                      position: 'absolute',
                      inset: 0,
                      background: 'linear-gradient(to top, rgba(0,0,0,0.5) 0%, transparent 60%)',
                      pointerEvents: 'none',
                    }}
                  />

                  {/* Rating badge on image */}
                  <div
                    style={{
                      position: 'absolute',
                      top: 12,
                      left: 12,
                      backgroundColor: 'rgba(0,0,0,0.6)',
                      backdropFilter: 'blur(4px)',
                      borderRadius: 8,
                      padding: '4px 10px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 4,
                    }}
                  >
                    <Star size={12} style={{ color: '#F59E0B' }} fill="#F59E0B" />
                    <span style={{ fontSize: 13, fontWeight: 600, color: '#FFFFFF' }}>{city.rating?.toFixed(1)}</span>
                  </div>

                  {/* Tours count badge */}
                  <div
                    style={{
                      position: 'absolute',
                      bottom: 12,
                      left: 12,
                      backgroundColor: '#FFFFFF',
                      borderRadius: 8,
                      padding: '4px 10px',
                      fontSize: 13,
                      fontWeight: 700,
                      color: '#FF5533',
                      boxShadow: '0 2px 8px rgba(0,0,0,0.12)',
                    }}
                  >
                    {city.tours_count} {t('Tours', '\u062C\u0648\u0644\u0627\u062A', 'Excursions')}
                  </div>

                  {/* Hover actions */}
                  {isHovered && (
                    <div
                      style={{
                        position: 'absolute',
                        top: 0,
                        right: 0,
                        bottom: 0,
                        width: 44,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 4,
                        background: 'linear-gradient(to left, rgba(0,0,0,0.3) 0%, transparent 100%)',
                        paddingRight: 4,
                      }}
                    >
                      <button
                        onClick={() => openEdit(city)}
                        title={t('Edit', '\u062A\u0639\u062F\u064A\u0644', 'Modifier')}
                        style={{
                          width: 32,
                          height: 32,
                          borderRadius: 8,
                          border: 'none',
                          backgroundColor: 'rgba(255,255,255,0.9)',
                          color: '#374151',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <Pencil size={14} />
                      </button>
                      <button
                        onClick={() => handleDuplicate(city)}
                        title={t('Duplicate', '\u062A\u0643\u0631\u0627\u0631', 'Dupliquer')}
                        style={{
                          width: 32,
                          height: 32,
                          borderRadius: 8,
                          border: 'none',
                          backgroundColor: 'rgba(255,255,255,0.9)',
                          color: '#374151',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <Copy size={14} />
                      </button>
                      <button
                        onClick={() => setDeleteId(city.id)}
                        title={t('Delete', '\u062D\u0630\u0641', 'Supprimer')}
                        style={{
                          width: 32,
                          height: 32,
                          borderRadius: 8,
                          border: 'none',
                          backgroundColor: 'rgba(255,255,255,0.9)',
                          color: '#EF4444',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  )}
                </div>

                {/* Content */}
                <div style={{ padding: '14px 16px 16px' }}>
                  <h3 style={{ fontSize: 15, fontWeight: 600, color: '#111827', margin: 0, marginBottom: 2 }}>
                    {language === 'ar' ? city.name_ar || city.name_en : city.name_en}
                  </h3>
                  {(city.description_en || city.description_ar) && (
                    <p
                      style={{
                        fontSize: 13,
                        color: '#6B7280',
                        margin: 0,
                        marginBottom: 10,
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                        lineHeight: '1.4',
                      }}
                    >
                      {language === 'ar' ? city.description_ar || city.description_en : city.description_en}
                    </p>
                  )}

                  {/* Services tags */}
                  {(city.services || []).length > 0 && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: 12 }}>
                      {(city.services || []).slice(0, 3).map((s, i) => (
                        <span
                          key={i}
                          style={{
                            fontSize: 11,
                            padding: '2px 8px',
                            borderRadius: 4,
                            backgroundColor: '#EFF6FF',
                            color: '#1D4ED8',
                            border: '1px solid #BFDBFE',
                          }}
                        >
                          {s}
                        </span>
                      ))}
                      {(city.services || []).length > 3 && (
                        <span style={{ fontSize: 11, padding: '2px 6px', color: '#9CA3AF' }}>
                          +{(city.services || []).length - 3}
                        </span>
                      )}
                    </div>
                  )}

                  {/* Bottom actions */}
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      borderTop: '1px solid #F3F4F6',
                      paddingTop: 12,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: '#6B7280' }}>
                        <Star size={12} style={{ color: '#F59E0B' }} fill="#F59E0B" />
                        {city.rating?.toFixed(1)}
                      </span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: '#6B7280' }}>
                        <Globe size={12} style={{ color: '#6366F1' }} />
                        {city.tours_count} {t('tours', '\u062C\u0648\u0644\u0627\u062A', 'excursions')}
                      </span>
                    </div>
                    <button
                      onClick={() => openEdit(city)}
                      style={{
                        fontSize: 12,
                        fontWeight: 600,
                        color: '#FF5533',
                        border: 'none',
                        backgroundColor: 'transparent',
                        cursor: 'pointer',
                        padding: '4px 8px',
                        borderRadius: 6,
                        transition: 'background-color 0.15s',
                      }}
                      onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = '#FFF5F3'; }}
                      onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent'; }}
                    >
                      {t('Edit', '\u062A\u0639\u062F\u064A\u0644', 'Modifier')} →
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* ── List View ── */
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {filteredCities.map((city) => (
            <div
              key={city.id}
              style={{
                backgroundColor: '#FFFFFF',
                border: '1px solid #E5E7EB',
                borderRadius: 12,
                padding: 16,
                display: 'flex',
                alignItems: 'center',
                gap: 16,
                transition: 'box-shadow 0.15s',
              }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.boxShadow = '0 2px 8px rgba(0,0,0,0.06)'; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.boxShadow = 'none'; }}
            >
              {/* Thumbnail */}
              <div style={{ width: 80, height: 56, borderRadius: 8, overflow: 'hidden', flexShrink: 0 }}>
                {city.image ? (
                  <img src={city.image} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  <div style={{ width: '100%', height: '100%', backgroundColor: '#F3F4F6', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <MapPin size={20} style={{ color: '#D1D5DB' }} />
                  </div>
                )}
              </div>

              {/* Info */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ fontSize: 14, fontWeight: 600, color: '#111827', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {language === 'ar' ? city.name_ar || city.name_en : city.name_en}
                </p>
                <div style={{ display: 'flex', gap: 12, marginTop: 4 }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 3, fontSize: 12, color: '#6B7280' }}>
                    <Star size={12} style={{ color: '#F59E0B' }} fill="#F59E0B" /> {city.rating?.toFixed(1)}
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 3, fontSize: 12, color: '#6B7280' }}>
                    <Globe size={12} /> {city.tours_count} {t('tours', '\u062C\u0648\u0644\u0627\u062A', 'excursions')}
                  </span>
                </div>
              </div>

              {/* Services tags */}
              <div style={{ display: 'flex', gap: 4, flexShrink: 0, flexWrap: 'wrap', maxWidth: 200 }}>
                {(city.services || []).slice(0, 2).map((s, i) => (
                  <span
                    key={i}
                    style={{
                      fontSize: 11,
                      padding: '2px 8px',
                      borderRadius: 4,
                      backgroundColor: '#EFF6FF',
                      color: '#1D4ED8',
                      border: '1px solid #BFDBFE',
                    }}
                  >
                    {s}
                  </span>
                ))}
                {(city.services || []).length > 2 && (
                  <span style={{ fontSize: 11, color: '#9CA3AF' }}>+{(city.services || []).length - 2}</span>
                )}
              </div>

              {/* Actions */}
              <div style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
                <button
                  onClick={() => openEdit(city)}
                  style={{ width: 32, height: 32, borderRadius: 6, border: 'none', backgroundColor: 'transparent', color: '#6B7280', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.15s' }}
                  onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = '#F3F4F6'; (e.currentTarget as HTMLElement).style.color = '#111827'; }}
                  onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent'; (e.currentTarget as HTMLElement).style.color = '#6B7280'; }}
                >
                  <Pencil size={14} />
                </button>
                <button
                  onClick={() => handleDuplicate(city)}
                  style={{ width: 32, height: 32, borderRadius: 6, border: 'none', backgroundColor: 'transparent', color: '#6B7280', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.15s' }}
                  onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = '#F3F4F6'; (e.currentTarget as HTMLElement).style.color = '#111827'; }}
                  onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent'; (e.currentTarget as HTMLElement).style.color = '#6B7280'; }}
                >
                  <Copy size={14} />
                </button>
                <button
                  onClick={() => setDeleteId(city.id)}
                  style={{ width: 32, height: 32, borderRadius: 6, border: 'none', backgroundColor: 'transparent', color: '#6B7280', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.15s' }}
                  onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = '#FEF2F2'; (e.currentTarget as HTMLElement).style.color = '#EF4444'; }}
                  onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent'; (e.currentTarget as HTMLElement).style.color = '#6B7280'; }}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* City Form Dialog */}
      <FormDialog
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingId ? t('Edit City', '\u062A\u0639\u062F\u064A\u0644 \u0627\u0644\u0645\u062F\u064A\u0646\u0629', 'Modifier la ville') : t('Create City', '\u0625\u0646\u0634\u0627\u0621 \u0645\u062F\u064A\u0646\u0629', 'Cr\u00e9er une ville')}
        onSubmit={handleSubmit}
        loading={saving}
        submitText={editingId ? t('Update', '\u062A\u062D\u062F\u064A\u062B', 'Mettre \u00e0 jour') : t('Create', '\u0625\u0646\u0634\u0627\u0621', 'Cr\u00e9er')}
        size="lg"
      >
        <div className="space-y-4">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: '#374151', marginBottom: 6 }}>
                {t('Name (English)', '\u0627\u0644\u0627\u0633\u0645 (\u0625\u0646\u062C\u0644\u064A\u0632\u064A)', 'Nom (Anglais)')}
              </label>
              <input
                type="text"
                value={formData.name_en}
                onChange={(e) => setField('name_en', e.target.value)}
                required
                style={{ width: '100%', padding: '8px 12px', border: '1px solid #E5E7EB', borderRadius: 8, fontSize: 14, outline: 'none', boxSizing: 'border-box' }}
                onFocus={inputFocusHandler}
                onBlur={inputBlurHandler}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: '#374151', marginBottom: 6 }}>
                {t('Name (Arabic)', '\u0627\u0644\u0627\u0633\u0645 (\u0639\u0631\u0628\u064A)', 'Nom (Arabe)')}
              </label>
              <input
                type="text"
                value={formData.name_ar}
                onChange={(e) => setField('name_ar', e.target.value)}
                required
                dir="rtl"
                style={{ width: '100%', padding: '8px 12px', border: '1px solid #E5E7EB', borderRadius: 8, fontSize: 14, outline: 'none', boxSizing: 'border-box' }}
                onFocus={inputFocusHandler}
                onBlur={inputBlurHandler}
              />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: '#374151', marginBottom: 6 }}>
              {t('Slug', '\u0627\u0644\u0631\u0627\u0628\u0637', 'Slug')}
            </label>
            <input
              type="text"
              value={formData.slug}
              onChange={(e) => setField('slug', generateSlug(e.target.value))}
              required
              style={{ width: '100%', padding: '8px 12px', border: '1px solid #E5E7EB', borderRadius: 8, fontSize: 14, fontFamily: 'monospace', outline: 'none', boxSizing: 'border-box' }}
              onFocus={inputFocusHandler}
              onBlur={inputBlurHandler}
            />
          </div>

          <ImageUploader
            value={formData.image}
            onChange={(url) => setField('image', url)}
            onRemove={() => setField('image', '')}
            bucket="images"
            label={t('City Image', '\u0635\u0648\u0631\u0629 \u0627\u0644\u0645\u062F\u064A\u0646\u0629', 'Image de la ville')}
          />

          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: '#374151', marginBottom: 6 }}>
              {t('Services', '\u0627\u0644\u062E\u062F\u0645\u0627\u062A', 'Services')}
            </label>
            <input
              type="text"
              value={servicesText}
              onChange={(e) => setServicesText(e.target.value)}
              placeholder={t('Hotels, Restaurants, Tours (comma-separated)', '\u0641\u0646\u0627\u062F\u0642\u060C \u0645\u0637\u0627\u0639\u0645\u060C \u062C\u0648\u0644\u0627\u062A (\u0645\u0641\u0635\u0648\u0644\u0629 \u0628\u0641\u0648\u0627\u0635\u0644)', 'H\u00f4tels, Restaurants, Excursions (s\u00e9par\u00e9s par des virgules)')}
              style={{ width: '100%', padding: '8px 12px', border: '1px solid #E5E7EB', borderRadius: 8, fontSize: 14, outline: 'none', boxSizing: 'border-box' }}
              onFocus={inputFocusHandler}
              onBlur={inputBlurHandler}
            />
            {servicesText && (
              <div style={{ marginTop: 6, display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                {servicesText.split(',').map((tag, i) => tag.trim() && (
                  <span
                    key={i}
                    style={{ backgroundColor: '#EFF6FF', color: '#1D4ED8', fontSize: 11, padding: '2px 8px', borderRadius: 4, border: '1px solid #BFDBFE' }}
                  >
                    {tag.trim()}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: '#374151', marginBottom: 6 }}>
                {t('Rating (0-5)', '\u0627\u0644\u062A\u0642\u064A\u064A\u0645 (0-5)', 'Note (0-5)')}
              </label>
              <input
                type="number"
                value={formData.rating}
                onChange={(e) => setField('rating', Math.min(5, Math.max(0, Number(e.target.value))))}
                min={0}
                max={5}
                step={0.1}
                style={{ width: '100%', padding: '8px 12px', border: '1px solid #E5E7EB', borderRadius: 8, fontSize: 14, outline: 'none', boxSizing: 'border-box' }}
                onFocus={inputFocusHandler}
                onBlur={inputBlurHandler}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: '#374151', marginBottom: 6 }}>
                {t('Tours Count', '\u0639\u062F\u062F \u0627\u0644\u062C\u0648\u0644\u0627\u062A', 'Nombre d\'excursions')}
              </label>
              <input
                type="number"
                value={formData.tours_count}
                onChange={(e) => setField('tours_count', Number(e.target.value))}
                min={0}
                style={{ width: '100%', padding: '8px 12px', border: '1px solid #E5E7EB', borderRadius: 8, fontSize: 14, outline: 'none', boxSizing: 'border-box' }}
                onFocus={inputFocusHandler}
                onBlur={inputBlurHandler}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: '#374151', marginBottom: 6 }}>
                {t('Description (English)', '\u0627\u0644\u0648\u0635\u0641 (\u0625\u0646\u062C\u0644\u064A\u0632\u064A)', 'Description (Anglais)')}
              </label>
              <textarea
                value={formData.description_en}
                onChange={(e) => setField('description_en', e.target.value)}
                rows={3}
                style={{ width: '100%', padding: '8px 12px', border: '1px solid #E5E7EB', borderRadius: 8, fontSize: 14, resize: 'none', outline: 'none', boxSizing: 'border-box' }}
                onFocus={inputFocusHandler}
                onBlur={inputBlurHandler}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: '#374151', marginBottom: 6 }}>
                {t('Description (Arabic)', '\u0627\u0644\u0648\u0635\u0641 (\u0639\u0631\u0628\u064A)', 'Description (Arabe)')}
              </label>
              <textarea
                value={formData.description_ar}
                onChange={(e) => setField('description_ar', e.target.value)}
                rows={3}
                dir="rtl"
                style={{ width: '100%', padding: '8px 12px', border: '1px solid #E5E7EB', borderRadius: 8, fontSize: 14, resize: 'none', outline: 'none', boxSizing: 'border-box' }}
                onFocus={inputFocusHandler}
                onBlur={inputBlurHandler}
              />
            </div>
          </div>
        </div>
      </FormDialog>

      <ConfirmDialog
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title={t('Delete City', '\u062D\u0630\u0641 \u0627\u0644\u0645\u062F\u064A\u0646\u0629', 'Supprimer la ville')}
        message={t(
          'Are you sure you want to delete this city? Tours associated with this city may be affected.',
          '\u0647\u0644 \u0623\u0646\u062A \u0645\u062A\u0623\u0643\u062F \u0645\u0646 \u062D\u0630\u0641 \u0647\u0630\u0647 \u0627\u0644\u0645\u062F\u064A\u0646\u0629\u061F \u0642\u062F \u062A\u062A\u0623\u062B\u0631 \u0627\u0644\u062C\u0648\u0644\u0627\u062A \u0627\u0644\u0645\u0631\u062A\u0628\u0637\u0629 \u0628\u0647\u0627.',
          '\u00cates-vous s\u00fbr de vouloir supprimer cette ville ? Les excursions associ\u00e9es \u00e0 cette ville pourraient \u00eatre affect\u00e9es.'
        )}
        confirmText={t('Delete', '\u062D\u0630\u0641', 'Supprimer')}
        variant="danger"
        loading={deleting}
      />
    </div>
  );
}

// ===========================================================================
// Destinations Sub-Tab
// ===========================================================================
function DestinationsSection() {
  const { t, language } = useSettings();
  const mountedRef = useRef(true);
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const [formOpen, setFormOpen] = useState(false);
  const [formData, setFormData] = useState<DestFormData>({ ...EMPTY_DEST });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'featured' | 'regular'>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [hoveredCard, setHoveredCard] = useState<string | null>(null);

  const fetchDestinations = useCallback(async () => {
    if (!mountedRef.current) return;
    setLoading(true);
    setError(null);
    try {
      const data = await getDestinations();
      if (!mountedRef.current) return;
      setDestinations(data);
    } catch (err: unknown) {
      const e = err instanceof Error ? err : null;
      if (e?.name === 'AbortError' || e?.message?.includes('aborted')) return;
      if (!mountedRef.current) return;
      setError(e?.message || 'Failed to load destinations');
    } finally {
      if (mountedRef.current) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    fetchDestinations();
  }, [fetchDestinations]);

  const filteredDestinations = destinations.filter((dest) => {
    const matchesSearch =
      !searchQuery ||
      dest.name_en.toLowerCase().includes(searchQuery.toLowerCase()) ||
      dest.name_ar.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter =
      filterStatus === 'all' ||
      (filterStatus === 'featured' && dest.featured) ||
      (filterStatus === 'regular' && !dest.featured);
    return matchesSearch && matchesFilter;
  });

  const stats = {
    total: destinations.length,
    featured: destinations.filter((d) => d.featured).length,
    avgRating: destinations.length > 0 ? (destinations.reduce((sum, d) => sum + (d.rating || 0), 0) / destinations.length) : 0,
    totalTravelers: destinations.reduce((sum, d) => sum + (d.travelers_count || 0), 0),
  };

  const openCreate = () => {
    setEditingId(null);
    setFormData({ ...EMPTY_DEST });
    setFormOpen(true);
  };

  const openEdit = (dest: Destination) => {
    setEditingId(dest.id);
    setFormData({
      name_en: dest.name_en,
      name_ar: dest.name_ar,
      slug: dest.slug,
      image: dest.image ?? '',
      activities_count: dest.activities_count ?? 0,
      reviews_count: dest.reviews_count ?? 0,
      travelers_count: dest.travelers_count ?? 0,
      rating: dest.rating ?? 0,
      featured: dest.featured ?? false,
    });
    setFormOpen(true);
  };

  const setField = <K extends keyof DestFormData>(key: K, value: DestFormData[K]) => {
    setFormData((prev) => {
      const next = { ...prev, [key]: value };
      if (key === 'name_en' && !editingId) {
        next.slug = generateSlug(value as string);
      }
      return next;
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingId) {
        await updateDestination(editingId, formData);
        toast.success('Destination updated successfully');
      } else {
        await createDestination(formData);
        toast.success('Destination created successfully');
      }
      setFormOpen(false);
      await fetchDestinations();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      toast.error('Failed to save destination: ' + (message || 'Unknown error'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      await deleteDestination(deleteId);
      toast.success('Destination deleted successfully');
      setDeleteId(null);
      await fetchDestinations();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      toast.error('Failed to delete destination: ' + (message || 'Unknown error'));
    } finally {
      setDeleting(false);
    }
  };

  const handleToggleFeatured = async (dest: Destination) => {
    try {
      await updateDestination(dest.id, { featured: !dest.featured });
      setDestinations((prev) =>
        prev.map((d) => (d.id === dest.id ? { ...d, featured: !d.featured } : d)),
      );
      toast.success(`Destination ${!dest.featured ? 'marked as featured' : 'unmarked as featured'}`);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      toast.error('Failed to toggle featured: ' + (message || 'Unknown error'));
    }
  };

  const handleDuplicate = async (dest: Destination) => {
    try {
      await createDestination({
        name_en: dest.name_en + ' (Copy)',
        name_ar: dest.name_ar + ' (\u0646\u0633\u062E\u0629)',
        slug: generateSlug(dest.name_en + ' copy'),
        image: dest.image,
        activities_count: dest.activities_count,
        reviews_count: dest.reviews_count,
        travelers_count: dest.travelers_count,
        rating: dest.rating,
        featured: false,
      });
      toast.success('Destination duplicated successfully');
      await fetchDestinations();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      toast.error('Failed to duplicate: ' + (message || ''));
    }
  };

  // ── Error state ──
  if (error) {
    return (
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
        {error}
      </div>
    );
  }

  // ── Loading skeleton ──
  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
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
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* ── Header ── */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2 style={{ fontSize: 22, fontWeight: 700, color: '#111827', margin: 0 }}>
            {t('Destinations', '\u0627\u0644\u0648\u062C\u0647\u0627\u062A', 'Destinations')}
          </h2>
          <p style={{ fontSize: 14, color: '#6B7280', margin: '4px 0 0 0' }}>
            {t('Scrolling cards shown in the Top Destinations section', '\u0627\u0644\u0628\u0637\u0627\u0642\u0627\u062A \u0627\u0644\u0645\u0639\u0631\u0648\u0636\u0629 \u0641\u064A \u0642\u0633\u0645 \u0623\u0641\u0636\u0644 \u0627\u0644\u0648\u062C\u0647\u0627\u062A', 'Cartes d\u00e9filantes affich\u00e9es dans la section Meilleures destinations')}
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
          {t('Add Destination', '\u0625\u0636\u0627\u0641\u0629 \u0648\u062C\u0647\u0629', 'Ajouter une destination')}
        </button>
      </div>

      {/* ── Stats Cards ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
        {[
          { label: t('Total Destinations', '\u0625\u062C\u0645\u0627\u0644\u064A \u0627\u0644\u0648\u062C\u0647\u0627\u062A', 'Total des destinations'), value: stats.total, icon: Globe, color: '#FF5533' },
          { label: t('Featured', '\u0645\u0645\u064A\u0632\u0629', 'En vedette'), value: stats.featured, icon: Star, color: '#F59E0B' },
          { label: t('Average Rating', '\u0645\u062A\u0648\u0633\u0637 \u0627\u0644\u062A\u0642\u064A\u064A\u0645', 'Note moyenne'), value: stats.avgRating.toFixed(1), icon: TrendingUp, color: '#6366F1' },
          { label: t('Total Travelers', '\u0625\u062C\u0645\u0627\u0644\u064A \u0627\u0644\u0645\u0633\u0627\u0641\u0631\u064A\u0646', 'Total des voyageurs'), value: stats.totalTravelers.toLocaleString(), icon: Users, color: '#10B981' },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              style={{
                backgroundColor: '#FFFFFF',
                border: '1px solid #E5E7EB',
                borderRadius: 12,
                padding: '16px 20px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                transition: 'box-shadow 0.2s',
              }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.boxShadow = '0 4px 12px rgba(0,0,0,0.06)'; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.boxShadow = 'none'; }}
            >
              <div>
                <p style={{ fontSize: 12, fontWeight: 500, color: '#6B7280', margin: 0, marginBottom: 4 }}>{stat.label}</p>
                <p style={{ fontSize: 24, fontWeight: 700, color: '#111827', margin: 0 }}>{stat.value}</p>
              </div>
              <div
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 10,
                  backgroundColor: stat.color + '14',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Icon size={20} style={{ color: stat.color }} />
              </div>
            </div>
          );
        })}
      </div>

      {/* ── Search & Filter Bar ── */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          border: '1px solid #E5E7EB',
          borderRadius: 12,
          padding: '12px 16px',
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          flexWrap: 'wrap',
        }}
      >
        {/* Search */}
        <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
          <Search size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#9CA3AF', pointerEvents: 'none' }} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('Search destinations by name...', '\u0628\u062D\u062B \u0641\u064A \u0627\u0644\u0648\u062C\u0647\u0627\u062A \u0628\u0627\u0644\u0627\u0633\u0645...', 'Rechercher des destinations par nom...')}
            style={{
              width: '100%',
              padding: '8px 12px 8px 36px',
              border: '1px solid #E5E7EB',
              borderRadius: 8,
              fontSize: 14,
              color: '#111827',
              backgroundColor: '#F9FAFB',
              outline: 'none',
              transition: 'border-color 0.15s',
              boxSizing: 'border-box',
            }}
            onFocus={inputFocusHandler}
            onBlur={inputBlurHandler}
          />
        </div>

        {/* Filter pills */}
        <div style={{ display: 'flex', gap: 4, backgroundColor: '#F3F4F6', borderRadius: 8, padding: 3 }}>
          {(['all', 'featured', 'regular'] as const).map((status) => {
            const isActive = filterStatus === status;
            const label = status === 'all'
              ? t('All', '\u0627\u0644\u0643\u0644', 'Tout')
              : status === 'featured'
              ? t('Featured', '\u0645\u0645\u064A\u0632', 'En vedette')
              : t('Regular', '\u0639\u0627\u062F\u064A', 'Standard');
            return (
              <button
                key={status}
                onClick={() => setFilterStatus(status)}
                style={{
                  padding: '6px 14px',
                  borderRadius: 6,
                  border: 'none',
                  fontSize: 13,
                  fontWeight: 500,
                  cursor: 'pointer',
                  backgroundColor: isActive ? '#FFFFFF' : 'transparent',
                  color: isActive ? '#111827' : '#6B7280',
                  boxShadow: isActive ? '0 1px 3px rgba(0,0,0,0.08)' : 'none',
                  transition: 'all 0.15s',
                }}
              >
                {label}
              </button>
            );
          })}
        </div>

        {/* Separator */}
        <div style={{ width: 1, height: 24, backgroundColor: '#E5E7EB' }} />

        {/* View toggle */}
        <div style={{ display: 'flex', gap: 2 }}>
          <button
            onClick={() => setViewMode('grid')}
            style={{
              width: 36,
              height: 36,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: 8,
              border: 'none',
              cursor: 'pointer',
              backgroundColor: viewMode === 'grid' ? '#FF5533' : 'transparent',
              color: viewMode === 'grid' ? '#FFFFFF' : '#6B7280',
              transition: 'all 0.15s',
            }}
          >
            <LayoutGrid size={16} />
          </button>
          <button
            onClick={() => setViewMode('list')}
            style={{
              width: 36,
              height: 36,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: 8,
              border: 'none',
              cursor: 'pointer',
              backgroundColor: viewMode === 'list' ? '#FF5533' : 'transparent',
              color: viewMode === 'list' ? '#FFFFFF' : '#6B7280',
              transition: 'all 0.15s',
            }}
          >
            <List size={16} />
          </button>
        </div>
      </div>

      {/* ── Destinations Grid / List ── */}
      {filteredDestinations.length === 0 ? (
        <div
          style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid #E5E7EB',
            borderRadius: 16,
            padding: '60px 20px',
            textAlign: 'center',
          }}
        >
          <Globe size={40} style={{ color: '#D1D5DB', margin: '0 auto 12px', display: 'block' }} />
          <p style={{ fontSize: 16, fontWeight: 600, color: '#111827', margin: 0 }}>
            {t('No destinations found', '\u0644\u0645 \u064A\u062A\u0645 \u0627\u0644\u0639\u062B\u0648\u0631 \u0639\u0644\u0649 \u0648\u062C\u0647\u0627\u062A', 'Aucune destination trouv\u00e9e')}
          </p>
          <p style={{ fontSize: 14, color: '#6B7280', margin: '4px 0 0 0' }}>
            {searchQuery
              ? t('Try adjusting your search', '\u062D\u0627\u0648\u0644 \u062A\u0639\u062F\u064A\u0644 \u0627\u0644\u0628\u062D\u062B', 'Essayez de modifier votre recherche')
              : t('Create your first destination to get started', '\u0623\u0646\u0634\u0626 \u0623\u0648\u0644 \u0648\u062C\u0647\u0629 \u0644\u0644\u0628\u062F\u0621', 'Cr\u00e9ez votre premi\u00e8re destination pour commencer')}
          </p>
        </div>
      ) : viewMode === 'grid' ? (
        /* ── Grid View ── */
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20 }}>
          {filteredDestinations.map((dest) => {
            const isHovered = hoveredCard === dest.id;
            return (
              <div
                key={dest.id}
                onMouseEnter={() => setHoveredCard(dest.id)}
                onMouseLeave={() => setHoveredCard(null)}
                style={{
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #E5E7EB',
                  borderRadius: 16,
                  overflow: 'hidden',
                  transition: 'box-shadow 0.2s, transform 0.2s',
                  boxShadow: isHovered ? '0 8px 30px rgba(0,0,0,0.08)' : '0 1px 3px rgba(0,0,0,0.04)',
                  transform: isHovered ? 'translateY(-2px)' : 'none',
                  position: 'relative',
                }}
              >
                {/* Image */}
                <div style={{ position: 'relative', height: 180, overflow: 'hidden' }}>
                  {dest.image ? (
                    <img
                      src={dest.image}
                      alt={dest.name_en}
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        transition: 'transform 0.3s',
                        transform: isHovered ? 'scale(1.05)' : 'scale(1)',
                      }}
                    />
                  ) : (
                    <div
                      style={{
                        width: '100%',
                        height: '100%',
                        backgroundColor: '#F3F4F6',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Globe size={32} style={{ color: '#D1D5DB' }} />
                    </div>
                  )}

                  {/* Overlay gradient */}
                  <div
                    style={{
                      position: 'absolute',
                      inset: 0,
                      background: 'linear-gradient(to top, rgba(0,0,0,0.5) 0%, transparent 60%)',
                      pointerEvents: 'none',
                    }}
                  />

                  {/* Rating badge on image */}
                  <div
                    style={{
                      position: 'absolute',
                      top: 12,
                      left: 12,
                      backgroundColor: 'rgba(0,0,0,0.6)',
                      backdropFilter: 'blur(4px)',
                      borderRadius: 8,
                      padding: '4px 10px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 4,
                    }}
                  >
                    <Star size={12} style={{ color: '#F59E0B' }} fill="#F59E0B" />
                    <span style={{ fontSize: 13, fontWeight: 600, color: '#FFFFFF' }}>{dest.rating?.toFixed(1)}</span>
                  </div>

                  {/* Featured star badge on image */}
                  {dest.featured && (
                    <div
                      style={{
                        position: 'absolute',
                        top: 12,
                        right: 12,
                        backgroundColor: '#F59E0B',
                        color: '#FFFFFF',
                        fontSize: 11,
                        fontWeight: 600,
                        padding: '3px 8px',
                        borderRadius: 6,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 3,
                      }}
                    >
                      <Star size={10} fill="#FFFFFF" />
                      {t('Featured', '\u0645\u0645\u064A\u0632', 'En vedette')}
                    </div>
                  )}

                  {/* Hover actions */}
                  {isHovered && (
                    <div
                      style={{
                        position: 'absolute',
                        top: 0,
                        right: 0,
                        bottom: 0,
                        width: 44,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 4,
                        background: 'linear-gradient(to left, rgba(0,0,0,0.3) 0%, transparent 100%)',
                        paddingRight: 4,
                      }}
                    >
                      <button
                        onClick={() => openEdit(dest)}
                        title={t('Edit', '\u062A\u0639\u062F\u064A\u0644', 'Modifier')}
                        style={{
                          width: 32,
                          height: 32,
                          borderRadius: 8,
                          border: 'none',
                          backgroundColor: 'rgba(255,255,255,0.9)',
                          color: '#374151',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <Pencil size={14} />
                      </button>
                      <button
                        onClick={() => handleDuplicate(dest)}
                        title={t('Duplicate', '\u062A\u0643\u0631\u0627\u0631', 'Dupliquer')}
                        style={{
                          width: 32,
                          height: 32,
                          borderRadius: 8,
                          border: 'none',
                          backgroundColor: 'rgba(255,255,255,0.9)',
                          color: '#374151',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <Copy size={14} />
                      </button>
                      <button
                        onClick={() => setDeleteId(dest.id)}
                        title={t('Delete', '\u062D\u0630\u0641', 'Supprimer')}
                        style={{
                          width: 32,
                          height: 32,
                          borderRadius: 8,
                          border: 'none',
                          backgroundColor: 'rgba(255,255,255,0.9)',
                          color: '#EF4444',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <Trash2 size={14} />
                      </button>
                      <button
                        onClick={() => handleToggleFeatured(dest)}
                        title={dest.featured ? t('Remove Featured', '\u0625\u0632\u0627\u0644\u0629 \u0627\u0644\u062A\u0645\u064A\u064A\u0632', 'Retirer la mise en vedette') : t('Mark Featured', '\u062A\u0645\u064A\u064A\u0632', 'Mettre en vedette')}
                        style={{
                          width: 32,
                          height: 32,
                          borderRadius: 8,
                          border: 'none',
                          backgroundColor: 'rgba(255,255,255,0.9)',
                          color: dest.featured ? '#F59E0B' : '#374151',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <Star size={14} fill={dest.featured ? '#F59E0B' : 'none'} />
                      </button>
                    </div>
                  )}
                </div>

                {/* Content */}
                <div style={{ padding: '14px 16px 16px' }}>
                  <h3 style={{ fontSize: 15, fontWeight: 600, color: '#111827', margin: 0, marginBottom: 8 }}>
                    {language === 'ar' ? dest.name_ar || dest.name_en : dest.name_en}
                  </h3>

                  {/* Activities / Reviews / Travelers counts */}
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginBottom: 12 }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: '#6B7280' }}>
                      <Activity size={13} style={{ color: '#6366F1' }} />
                      {dest.activities_count} {t('Activities', '\u0623\u0646\u0634\u0637\u0629', 'Activit\u00e9s')}
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: '#6B7280' }}>
                      <MessageCircle size={13} style={{ color: '#10B981' }} />
                      {dest.reviews_count} {t('Reviews', '\u062A\u0642\u064A\u064A\u0645\u0627\u062A', 'Avis')}
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: '#6B7280' }}>
                      <Users size={13} style={{ color: '#FF5533' }} />
                      {dest.travelers_count?.toLocaleString()} {t('Travelers', '\u0645\u0633\u0627\u0641\u0631\u064A\u0646', 'Voyageurs')}
                    </span>
                  </div>

                  {/* Bottom actions */}
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      borderTop: '1px solid #F3F4F6',
                      paddingTop: 12,
                    }}
                  >
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        onClick={() => handleToggleFeatured(dest)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 4,
                          padding: '4px 10px',
                          borderRadius: 6,
                          border: 'none',
                          fontSize: 12,
                          fontWeight: 500,
                          cursor: 'pointer',
                          backgroundColor: dest.featured ? '#FFFBEB' : '#F3F4F6',
                          color: dest.featured ? '#D97706' : '#6B7280',
                          transition: 'all 0.15s',
                        }}
                      >
                        <Star size={12} fill={dest.featured ? '#F59E0B' : 'none'} style={{ color: dest.featured ? '#F59E0B' : '#6B7280' }} />
                        {dest.featured ? t('Featured', '\u0645\u0645\u064A\u0632', 'En vedette') : t('Regular', '\u0639\u0627\u062F\u064A', 'Standard')}
                      </button>
                    </div>
                    <button
                      onClick={() => openEdit(dest)}
                      style={{
                        fontSize: 12,
                        fontWeight: 600,
                        color: '#FF5533',
                        border: 'none',
                        backgroundColor: 'transparent',
                        cursor: 'pointer',
                        padding: '4px 8px',
                        borderRadius: 6,
                        transition: 'background-color 0.15s',
                      }}
                      onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = '#FFF5F3'; }}
                      onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent'; }}
                    >
                      {t('Edit', '\u062A\u0639\u062F\u064A\u0644', 'Modifier')} →
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* ── List View ── */
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {filteredDestinations.map((dest) => (
            <div
              key={dest.id}
              style={{
                backgroundColor: '#FFFFFF',
                border: '1px solid #E5E7EB',
                borderRadius: 12,
                padding: 16,
                display: 'flex',
                alignItems: 'center',
                gap: 16,
                transition: 'box-shadow 0.15s',
              }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.boxShadow = '0 2px 8px rgba(0,0,0,0.06)'; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.boxShadow = 'none'; }}
            >
              {/* Thumbnail */}
              <div style={{ width: 80, height: 56, borderRadius: 8, overflow: 'hidden', flexShrink: 0 }}>
                {dest.image ? (
                  <img src={dest.image} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  <div style={{ width: '100%', height: '100%', backgroundColor: '#F3F4F6', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Globe size={20} style={{ color: '#D1D5DB' }} />
                  </div>
                )}
              </div>

              {/* Info */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ fontSize: 14, fontWeight: 600, color: '#111827', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {language === 'ar' ? dest.name_ar || dest.name_en : dest.name_en}
                </p>
                <div style={{ display: 'flex', gap: 12, marginTop: 4 }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 3, fontSize: 12, color: '#6B7280' }}>
                    <Star size={12} style={{ color: '#F59E0B' }} fill="#F59E0B" /> {dest.rating?.toFixed(1)}
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 3, fontSize: 12, color: '#6B7280' }}>
                    <Activity size={12} /> {dest.activities_count}
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 3, fontSize: 12, color: '#6B7280' }}>
                    <MessageCircle size={12} /> {dest.reviews_count}
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 3, fontSize: 12, color: '#6B7280' }}>
                    <Users size={12} /> {dest.travelers_count?.toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Featured badge */}
              {dest.featured && (
                <span
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 3,
                    padding: '4px 8px',
                    borderRadius: 6,
                    fontSize: 12,
                    backgroundColor: '#FFFBEB',
                    color: '#D97706',
                    flexShrink: 0,
                  }}
                >
                  <Star size={12} fill="#F59E0B" style={{ color: '#F59E0B' }} />
                  {t('Featured', '\u0645\u0645\u064A\u0632', 'En vedette')}
                </span>
              )}

              {/* Actions */}
              <div style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
                <button
                  onClick={() => openEdit(dest)}
                  style={{ width: 32, height: 32, borderRadius: 6, border: 'none', backgroundColor: 'transparent', color: '#6B7280', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.15s' }}
                  onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = '#F3F4F6'; (e.currentTarget as HTMLElement).style.color = '#111827'; }}
                  onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent'; (e.currentTarget as HTMLElement).style.color = '#6B7280'; }}
                >
                  <Pencil size={14} />
                </button>
                <button
                  onClick={() => handleDuplicate(dest)}
                  style={{ width: 32, height: 32, borderRadius: 6, border: 'none', backgroundColor: 'transparent', color: '#6B7280', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.15s' }}
                  onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = '#F3F4F6'; (e.currentTarget as HTMLElement).style.color = '#111827'; }}
                  onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent'; (e.currentTarget as HTMLElement).style.color = '#6B7280'; }}
                >
                  <Copy size={14} />
                </button>
                <button
                  onClick={() => handleToggleFeatured(dest)}
                  style={{ width: 32, height: 32, borderRadius: 6, border: 'none', backgroundColor: 'transparent', color: dest.featured ? '#F59E0B' : '#6B7280', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.15s' }}
                  onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = '#FFFBEB'; }}
                  onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent'; }}
                >
                  <Star size={14} fill={dest.featured ? '#F59E0B' : 'none'} />
                </button>
                <button
                  onClick={() => setDeleteId(dest.id)}
                  style={{ width: 32, height: 32, borderRadius: 6, border: 'none', backgroundColor: 'transparent', color: '#6B7280', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.15s' }}
                  onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = '#FEF2F2'; (e.currentTarget as HTMLElement).style.color = '#EF4444'; }}
                  onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent'; (e.currentTarget as HTMLElement).style.color = '#6B7280'; }}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Destination Form Dialog */}
      <FormDialog
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingId ? t('Edit Destination', '\u062A\u0639\u062F\u064A\u0644 \u0627\u0644\u0648\u062C\u0647\u0629', 'Modifier la destination') : t('Create Destination', '\u0625\u0646\u0634\u0627\u0621 \u0648\u062C\u0647\u0629', 'Cr\u00e9er une destination')}
        onSubmit={handleSubmit}
        loading={saving}
        submitText={editingId ? t('Update', '\u062A\u062D\u062F\u064A\u062B', 'Mettre \u00e0 jour') : t('Create', '\u0625\u0646\u0634\u0627\u0621', 'Cr\u00e9er')}
        size="lg"
      >
        <div className="space-y-4">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: '#374151', marginBottom: 6 }}>
                {t('Name (English)', '\u0627\u0644\u0627\u0633\u0645 (\u0625\u0646\u062C\u0644\u064A\u0632\u064A)', 'Nom (Anglais)')}
              </label>
              <input
                type="text"
                value={formData.name_en}
                onChange={(e) => setField('name_en', e.target.value)}
                required
                style={{ width: '100%', padding: '8px 12px', border: '1px solid #E5E7EB', borderRadius: 8, fontSize: 14, outline: 'none', boxSizing: 'border-box' }}
                onFocus={inputFocusHandler}
                onBlur={inputBlurHandler}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: '#374151', marginBottom: 6 }}>
                {t('Name (Arabic)', '\u0627\u0644\u0627\u0633\u0645 (\u0639\u0631\u0628\u064A)', 'Nom (Arabe)')}
              </label>
              <input
                type="text"
                value={formData.name_ar}
                onChange={(e) => setField('name_ar', e.target.value)}
                required
                dir="rtl"
                style={{ width: '100%', padding: '8px 12px', border: '1px solid #E5E7EB', borderRadius: 8, fontSize: 14, outline: 'none', boxSizing: 'border-box' }}
                onFocus={inputFocusHandler}
                onBlur={inputBlurHandler}
              />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: '#374151', marginBottom: 6 }}>
              {t('Slug', '\u0627\u0644\u0631\u0627\u0628\u0637', 'Slug')}
            </label>
            <input
              type="text"
              value={formData.slug}
              onChange={(e) => setField('slug', generateSlug(e.target.value))}
              required
              style={{ width: '100%', padding: '8px 12px', border: '1px solid #E5E7EB', borderRadius: 8, fontSize: 14, fontFamily: 'monospace', outline: 'none', boxSizing: 'border-box' }}
              onFocus={inputFocusHandler}
              onBlur={inputBlurHandler}
            />
          </div>

          <ImageUploader
            value={formData.image}
            onChange={(url) => setField('image', url)}
            onRemove={() => setField('image', '')}
            bucket="images"
            label={t('Destination Image', '\u0635\u0648\u0631\u0629 \u0627\u0644\u0648\u062C\u0647\u0629', 'Image de la destination')}
          />

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: '#374151', marginBottom: 6 }}>
                {t('Activities', '\u0627\u0644\u0623\u0646\u0634\u0637\u0629', 'Activit\u00e9s')}
              </label>
              <input
                type="number"
                value={formData.activities_count}
                onChange={(e) => setField('activities_count', Number(e.target.value))}
                min={0}
                style={{ width: '100%', padding: '8px 12px', border: '1px solid #E5E7EB', borderRadius: 8, fontSize: 14, outline: 'none', boxSizing: 'border-box' }}
                onFocus={inputFocusHandler}
                onBlur={inputBlurHandler}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: '#374151', marginBottom: 6 }}>
                {t('Reviews', '\u0627\u0644\u062A\u0642\u064A\u064A\u0645\u0627\u062A', 'Avis')}
              </label>
              <input
                type="number"
                value={formData.reviews_count}
                onChange={(e) => setField('reviews_count', Number(e.target.value))}
                min={0}
                style={{ width: '100%', padding: '8px 12px', border: '1px solid #E5E7EB', borderRadius: 8, fontSize: 14, outline: 'none', boxSizing: 'border-box' }}
                onFocus={inputFocusHandler}
                onBlur={inputBlurHandler}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: '#374151', marginBottom: 6 }}>
                {t('Travelers', '\u0627\u0644\u0645\u0633\u0627\u0641\u0631\u0648\u0646', 'Voyageurs')}
              </label>
              <input
                type="number"
                value={formData.travelers_count}
                onChange={(e) => setField('travelers_count', Number(e.target.value))}
                min={0}
                style={{ width: '100%', padding: '8px 12px', border: '1px solid #E5E7EB', borderRadius: 8, fontSize: 14, outline: 'none', boxSizing: 'border-box' }}
                onFocus={inputFocusHandler}
                onBlur={inputBlurHandler}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: '#374151', marginBottom: 6 }}>
                {t('Rating (0-5)', '\u0627\u0644\u062A\u0642\u064A\u064A\u0645 (0-5)', 'Note (0-5)')}
              </label>
              <input
                type="number"
                value={formData.rating}
                onChange={(e) => setField('rating', Math.min(5, Math.max(0, Number(e.target.value))))}
                min={0}
                max={5}
                step={0.1}
                style={{ width: '100%', padding: '8px 12px', border: '1px solid #E5E7EB', borderRadius: 8, fontSize: 14, outline: 'none', boxSizing: 'border-box' }}
                onFocus={inputFocusHandler}
                onBlur={inputBlurHandler}
              />
            </div>
          </div>

          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, color: '#374151', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={formData.featured}
              onChange={(e) => setField('featured', e.target.checked)}
              style={{ width: 16, height: 16, accentColor: '#FF5533' }}
            />
            {t('Featured Destination', '\u0648\u062C\u0647\u0629 \u0645\u0645\u064A\u0632\u0629', 'Destination en vedette')}
          </label>
        </div>
      </FormDialog>

      <ConfirmDialog
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title={t('Delete Destination', '\u062D\u0630\u0641 \u0627\u0644\u0648\u062C\u0647\u0629', 'Supprimer la destination')}
        message={t(
          'Are you sure you want to delete this destination? This action cannot be undone.',
          '\u0647\u0644 \u0623\u0646\u062A \u0645\u062A\u0623\u0643\u062F \u0645\u0646 \u062D\u0630\u0641 \u0647\u0630\u0647 \u0627\u0644\u0648\u062C\u0647\u0629\u061F \u0644\u0627 \u064A\u0645\u0643\u0646 \u0627\u0644\u062A\u0631\u0627\u062C\u0639 \u0639\u0646 \u0647\u0630\u0627 \u0627\u0644\u0625\u062C\u0631\u0627\u0621.',
          '\u00cates-vous s\u00fbr de vouloir supprimer cette destination ? Cette action est irr\u00e9versible.'
        )}
        confirmText={t('Delete', '\u062D\u0630\u0641', 'Supprimer')}
        variant="danger"
        loading={deleting}
      />
    </div>
  );
}
