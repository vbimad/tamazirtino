import { useState, type FormEvent } from 'react';
import { Plus, Star, Clock, ChevronDown, X, Sparkles, HelpCircle } from 'lucide-react';
import type { City, DurationUnit } from '../../../../types';
import FormDialog from '../../components/FormDialog';
import ImageUploader from '../../components/ImageUploader';
import type { TourFormData } from './types';
import {
  COMBO_ACTIVITY_OPTIONS,
  ITINERARY_ICON_OPTIONS,
  generateSlug,
  inputFocusHandler,
  inputBlurHandler,
} from './types';

interface TourFormDialogProps {
  open: boolean;
  onClose: () => void;
  formData: TourFormData;
  setField: <K extends keyof TourFormData>(key: K, value: TourFormData[K]) => void;
  editingId: string | null;
  saving: boolean;
  onSubmit: (e: FormEvent) => void;
  cities: City[];
  includesText: string;
  onIncludesTextChange: (value: string) => void;
  excludesText: string;
  onExcludesTextChange: (value: string) => void;
  currency: string;
  t: (en: string, ar: string, fr?: string) => string;
}

export default function TourFormDialog({
  open,
  onClose,
  formData,
  setField,
  editingId,
  saving,
  onSubmit,
  cities,
  includesText,
  onIncludesTextChange,
  excludesText,
  onExcludesTextChange,
  currency,
  t,
}: TourFormDialogProps) {
  // Collapsible section states for the form
  const [highlightsOpen, setHighlightsOpen] = useState(false);
  const [itineraryOpen, setItineraryOpen] = useState(false);
  const [reviewsOpen, setReviewsOpen] = useState(false);
  const [faqOpen, setFaqOpen] = useState(false);

  return (
    <FormDialog
      open={open}
      onClose={onClose}
      title={editingId ? t('Edit Tour', 'تعديل الجولة', 'Modifier l\'excursion') : t('Create Tour', 'إنشاء جولة', 'Cr\u00e9er une excursion')}
      onSubmit={onSubmit}
      loading={saving}
      submitText={editingId ? t('Update', 'تحديث', 'Mettre \u00e0 jour') : t('Create', 'إنشاء', 'Cr\u00e9er')}
      size="xl"
    >
      <div className="space-y-5">
        {/* Title EN + AR */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: '#374151', marginBottom: 6 }}>
              {t('Title (English)', 'العنوان (إنجليزي)', 'Titre (Anglais)')}
            </label>
            <input
              type="text"
              value={formData.title_en}
              onChange={(e) => setField('title_en', e.target.value)}
              required
              style={{ width: '100%', padding: '8px 12px', border: '1px solid #E5E7EB', borderRadius: 8, fontSize: 14, outline: 'none', boxSizing: 'border-box' }}
              onFocus={inputFocusHandler}
              onBlur={inputBlurHandler}
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: '#374151', marginBottom: 6 }}>
              {t('Title (Arabic)', 'العنوان (عربي)', 'Titre (Arabe)')}
            </label>
            <input
              type="text"
              value={formData.title_ar}
              onChange={(e) => setField('title_ar', e.target.value)}
              required
              dir="rtl"
              style={{ width: '100%', padding: '8px 12px', border: '1px solid #E5E7EB', borderRadius: 8, fontSize: 14, outline: 'none', boxSizing: 'border-box' }}
              onFocus={inputFocusHandler}
              onBlur={inputBlurHandler}
            />
          </div>
        </div>

        {/* Slug */}
        <div>
          <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: '#374151', marginBottom: 6 }}>
            {t('Slug', 'الرابط المختصر', 'Slug')}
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
          <p style={{ marginTop: 4, fontSize: 12, color: '#9CA3AF' }}>
            {t('Auto-generated from English title', 'يتم إنشاؤه تلقائيًا من العنوان', 'G\u00e9n\u00e9r\u00e9 automatiquement \u00e0 partir du titre anglais')}
          </p>
        </div>

        {/* Description EN + AR */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: '#374151', marginBottom: 6 }}>
              {t('Description (English)', 'الوصف (إنجليزي)', 'Description (Anglais)')}
            </label>
            <textarea
              value={formData.description_en}
              onChange={(e) => setField('description_en', e.target.value)}
              rows={4}
              style={{ width: '100%', padding: '8px 12px', border: '1px solid #E5E7EB', borderRadius: 8, fontSize: 14, resize: 'none', outline: 'none', boxSizing: 'border-box' }}
              onFocus={inputFocusHandler}
              onBlur={inputBlurHandler}
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: '#374151', marginBottom: 6 }}>
              {t('Description (Arabic)', 'الوصف (عربي)', 'Description (Arabe)')}
            </label>
            <textarea
              value={formData.description_ar}
              onChange={(e) => setField('description_ar', e.target.value)}
              rows={4}
              dir="rtl"
              style={{ width: '100%', padding: '8px 12px', border: '1px solid #E5E7EB', borderRadius: 8, fontSize: 14, resize: 'none', outline: 'none', boxSizing: 'border-box' }}
              onFocus={inputFocusHandler}
              onBlur={inputBlurHandler}
            />
          </div>
        </div>

        {/* Price + Duration + Unit */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: '#374151', marginBottom: 6 }}>
              {t(`Price (${currency})`, `السعر (${currency})`, `Prix (${currency})`)}
            </label>
            <input
              type="number"
              value={formData.price}
              onChange={(e) => setField('price', Number(e.target.value))}
              min={0}
              required
              style={{ width: '100%', padding: '8px 12px', border: '1px solid #E5E7EB', borderRadius: 8, fontSize: 14, outline: 'none', boxSizing: 'border-box' }}
              onFocus={inputFocusHandler}
              onBlur={inputBlurHandler}
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: '#374151', marginBottom: 6 }}>
              {t('Duration', 'المدة', 'Dur\u00e9e')}
            </label>
            <input
              type="number"
              value={formData.duration}
              onChange={(e) => setField('duration', Number(e.target.value))}
              min={1}
              required
              style={{ width: '100%', padding: '8px 12px', border: '1px solid #E5E7EB', borderRadius: 8, fontSize: 14, outline: 'none', boxSizing: 'border-box' }}
              onFocus={inputFocusHandler}
              onBlur={inputBlurHandler}
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: '#374151', marginBottom: 6 }}>
              {t('Unit', 'الوحدة', 'Unit\u00e9')}
            </label>
            <select
              value={formData.duration_unit}
              onChange={(e) => setField('duration_unit', e.target.value as DurationUnit)}
              style={{ width: '100%', padding: '8px 12px', border: '1px solid #E5E7EB', borderRadius: 8, fontSize: 14, outline: 'none', backgroundColor: '#FFFFFF', boxSizing: 'border-box' }}
              onFocus={inputFocusHandler}
              onBlur={inputBlurHandler}
            >
              <option value="hours">{t('Hours', 'ساعات', 'Heures')}</option>
              <option value="days">{t('Days', 'أيام', 'Jours')}</option>
            </select>
          </div>
        </div>

        {/* City + Badge + Capacity */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: '#374151', marginBottom: 6 }}>
              {t('City', 'المدينة', 'Ville')}
            </label>
            <select
              value={formData.city_id}
              onChange={(e) => setField('city_id', e.target.value)}
              required
              style={{ width: '100%', padding: '8px 12px', border: '1px solid #E5E7EB', borderRadius: 8, fontSize: 14, outline: 'none', backgroundColor: '#FFFFFF', boxSizing: 'border-box' }}
              onFocus={inputFocusHandler}
              onBlur={inputBlurHandler}
            >
              <option value="">{t('Select a city', 'اختر مدينة', 'S\u00e9lectionner une ville')}</option>
              {cities.map((c) => (
                <option key={c.id} value={c.id}>{c.name_en}</option>
              ))}
            </select>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: '#374151', marginBottom: 6 }}>
              {t('Badge', 'الشارة', 'Badge')}
            </label>
            <input
              type="text"
              value={formData.badge}
              onChange={(e) => setField('badge', e.target.value)}
              placeholder={t('e.g. Popular', 'مثال: شائع', 'ex. Populaire')}
              style={{ width: '100%', padding: '8px 12px', border: '1px solid #E5E7EB', borderRadius: 8, fontSize: 14, outline: 'none', boxSizing: 'border-box' }}
              onFocus={inputFocusHandler}
              onBlur={inputBlurHandler}
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: '#374151', marginBottom: 6 }}>
              {t('Daily Capacity', 'السعة اليومية', 'Capacit\u00e9 journali\u00e8re')}
            </label>
            <input
              type="number"
              value={formData.max_capacity}
              onChange={(e) => setField('max_capacity', Number(e.target.value))}
              min={1}
              style={{ width: '100%', padding: '8px 12px', border: '1px solid #E5E7EB', borderRadius: 8, fontSize: 14, outline: 'none', boxSizing: 'border-box' }}
              onFocus={inputFocusHandler}
              onBlur={inputBlurHandler}
            />
          </div>
        </div>

        {/* Image */}
        <ImageUploader
          value={formData.image}
          onChange={(url) => setField('image', url)}
          onRemove={() => setField('image', '')}
          bucket="images"
          label={t('Main Image', 'الصورة الرئيسية', 'Image principale')}
        />

        {/* Gallery */}
        <ImageUploader
          value={null}
          onChange={() => {}}
          bucket="images"
          label={t('Gallery Images', 'صور المعرض', 'Images de la galerie')}
          multiple
          values={formData.gallery}
          onMultiChange={(urls) => setField('gallery', urls)}
        />

        {/* Includes + Excludes */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: '#374151', marginBottom: 6 }}>
              {t('Includes', 'يشمل', 'Inclus')}
            </label>
            <input
              type="text"
              value={includesText}
              onChange={(e) => onIncludesTextChange(e.target.value)}
              placeholder={t('Hotel, Transport (comma-separated)', 'فندق، نقل (مفصولة بفواصل)', 'H\u00f4tel, Transport (s\u00e9par\u00e9s par des virgules)')}
              style={{ width: '100%', padding: '8px 12px', border: '1px solid #E5E7EB', borderRadius: 8, fontSize: 14, outline: 'none', boxSizing: 'border-box' }}
              onFocus={inputFocusHandler}
              onBlur={inputBlurHandler}
            />
            {includesText && (
              <div style={{ marginTop: 6, display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                {includesText.split(',').map((tag, i) => tag.trim() && (
                  <span key={i} style={{ backgroundColor: '#ECFDF5', color: '#047857', fontSize: 11, padding: '2px 8px', borderRadius: 4, border: '1px solid #A7F3D0' }}>
                    {tag.trim()}
                  </span>
                ))}
              </div>
            )}
          </div>
          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: '#374151', marginBottom: 6 }}>
              {t('Excludes', 'لا يشمل', 'Non inclus')}
            </label>
            <input
              type="text"
              value={excludesText}
              onChange={(e) => onExcludesTextChange(e.target.value)}
              placeholder={t('Flights, Insurance (comma-separated)', 'رحلات جوية، تأمين (مفصولة بفواصل)', 'Vols, Assurance (s\u00e9par\u00e9s par des virgules)')}
              style={{ width: '100%', padding: '8px 12px', border: '1px solid #E5E7EB', borderRadius: 8, fontSize: 14, outline: 'none', boxSizing: 'border-box' }}
              onFocus={inputFocusHandler}
              onBlur={inputBlurHandler}
            />
            {excludesText && (
              <div style={{ marginTop: 6, display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                {excludesText.split(',').map((tag, i) => tag.trim() && (
                  <span key={i} style={{ backgroundColor: '#FEF2F2', color: '#B91C1C', fontSize: 11, padding: '2px 8px', borderRadius: 4, border: '1px solid #FECACA' }}>
                    {tag.trim()}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ── Combo Package Section ── */}
        <div
          style={{
            border: '1px solid #E5E7EB',
            borderRadius: 12,
            overflow: 'hidden',
          }}
        >
          {/* Combo toggle header */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '12px 16px',
              backgroundColor: formData.is_combo ? '#FFF7ED' : '#F9FAFB',
              borderBottom: formData.is_combo ? '1px solid #FED7AA' : '1px solid #E5E7EB',
              transition: 'background-color 0.2s',
            }}
          >
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, fontWeight: 600, color: '#374151', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={formData.is_combo}
                onChange={(e) => setField('is_combo', e.target.checked)}
                style={{ width: 16, height: 16, accentColor: '#FF5533' }}
              />
              {t('Combo Package', 'باقة مجمعة', 'Forfait combo')}
            </label>
            {formData.is_combo && formData.combo_original_value > 0 && formData.price > 0 && formData.combo_original_value > formData.price && (
              <span
                style={{
                  fontSize: 12,
                  fontWeight: 600,
                  color: '#059669',
                  backgroundColor: '#ECFDF5',
                  padding: '2px 8px',
                  borderRadius: 6,
                  border: '1px solid #A7F3D0',
                }}
              >
                {t('Save', 'وفر', '\u00c9conomisez')} {Math.round(((formData.combo_original_value - formData.price) / formData.combo_original_value) * 100)}%
              </span>
            )}
          </div>

          {/* Combo fields (shown when enabled) */}
          {formData.is_combo && (
            <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 14 }}>
              {/* Combo descriptions EN + AR */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: '#374151', marginBottom: 6 }}>
                    {t('Package Description (EN)', 'وصف الباقة (إنجليزي)', 'Description du forfait (AN)')}
                  </label>
                  <textarea
                    value={formData.combo_description_en}
                    onChange={(e) => setField('combo_description_en', e.target.value)}
                    rows={3}
                    placeholder={t("What's included in this combo...", 'ماذا تتضمن هذه الباقة...', 'Qu\'est-ce qui est inclus dans ce combo...')}
                    style={{ width: '100%', padding: '8px 12px', border: '1px solid #E5E7EB', borderRadius: 8, fontSize: 14, resize: 'none', outline: 'none', boxSizing: 'border-box' }}
                    onFocus={inputFocusHandler}
                    onBlur={inputBlurHandler}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: '#374151', marginBottom: 6 }}>
                    {t('Package Description (AR)', 'وصف الباقة (عربي)', 'Description du forfait (AR)')}
                  </label>
                  <textarea
                    value={formData.combo_description_ar}
                    onChange={(e) => setField('combo_description_ar', e.target.value)}
                    rows={3}
                    dir="rtl"
                    placeholder={t("What's included in this combo...", 'ماذا تتضمن هذه الباقة...', 'Qu\'est-ce qui est inclus dans ce combo...')}
                    style={{ width: '100%', padding: '8px 12px', border: '1px solid #E5E7EB', borderRadius: 8, fontSize: 14, resize: 'none', outline: 'none', boxSizing: 'border-box' }}
                    onFocus={inputFocusHandler}
                    onBlur={inputBlurHandler}
                  />
                </div>
              </div>

              {/* Original total value */}
              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: '#374151', marginBottom: 6 }}>
                  {t('Original Total Value', 'القيمة الإجمالية الأصلية', 'Valeur totale d\'origine')}
                </label>
                <input
                  type="number"
                  value={formData.combo_original_value}
                  onChange={(e) => setField('combo_original_value', Number(e.target.value))}
                  min={0}
                  placeholder={t('Total value if booked separately', 'القيمة الإجمالية إذا تم الحجز بشكل منفصل', 'Valeur totale si r\u00e9serv\u00e9 s\u00e9par\u00e9ment')}
                  style={{ width: '100%', padding: '8px 12px', border: '1px solid #E5E7EB', borderRadius: 8, fontSize: 14, outline: 'none', boxSizing: 'border-box' }}
                  onFocus={inputFocusHandler}
                  onBlur={inputBlurHandler}
                />
                <p style={{ marginTop: 4, fontSize: 12, color: '#9CA3AF' }}>
                  {t(
                    'The total price if all activities were booked individually (used to show savings)',
                    'السعر الإجمالي إذا تم حجز جميع الأنشطة بشكل فردي (يستخدم لإظهار التوفير)',
                    'Le prix total si toutes les activit\u00e9s \u00e9taient r\u00e9serv\u00e9es individuellement (utilis\u00e9 pour afficher les \u00e9conomies)',
                  )}
                </p>
              </div>

              {/* Combo activities tags */}
              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: '#374151', marginBottom: 8 }}>
                  {t('Included Activities', 'الأنشطة المتضمنة', 'Activit\u00e9s incluses')}
                </label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {COMBO_ACTIVITY_OPTIONS.map((activity) => {
                    const isSelected = formData.combo_activities.includes(activity.en);
                    return (
                      <button
                        key={activity.en}
                        type="button"
                        onClick={() => {
                          if (isSelected) {
                            setField('combo_activities', formData.combo_activities.filter((a) => a !== activity.en));
                          } else {
                            setField('combo_activities', [...formData.combo_activities, activity.en]);
                          }
                        }}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 6,
                          padding: '6px 14px',
                          borderRadius: 20,
                          border: isSelected ? '2px solid #FF5533' : '1px solid #E5E7EB',
                          backgroundColor: isSelected ? '#FFF5F3' : '#FFFFFF',
                          color: isSelected ? '#FF5533' : '#6B7280',
                          fontSize: 13,
                          fontWeight: isSelected ? 600 : 400,
                          cursor: 'pointer',
                          transition: 'all 0.15s',
                        }}
                      >
                        {isSelected && (
                          <span style={{ fontSize: 14, lineHeight: 1 }}>&#10003;</span>
                        )}
                        {t(activity.en, activity.ar, activity.fr)}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* ── A. Tour Highlights Section ── */}
        <div
          style={{
            border: '1px solid #E5E7EB',
            borderRadius: 12,
            overflow: 'hidden',
          }}
        >
          <div
            onClick={() => setHighlightsOpen(!highlightsOpen)}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '12px 16px',
              backgroundColor: highlightsOpen ? '#FFFBEB' : '#F9FAFB',
              borderBottom: highlightsOpen ? '1px solid #FDE68A' : '1px solid #E5E7EB',
              cursor: 'pointer',
              transition: 'background-color 0.2s',
            }}
          >
            <span style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, fontWeight: 600, color: '#374151' }}>
              <Sparkles size={16} style={{ color: '#F59E0B' }} />
              {t('Tour Highlights', 'أبرز مميزات الجولة', 'Points forts de l\'excursion')}
            </span>
            <ChevronDown
              size={16}
              style={{
                color: '#6B7280',
                transition: 'transform 0.2s',
                transform: highlightsOpen ? 'rotate(180deg)' : 'rotate(0deg)',
              }}
            />
          </div>
          {highlightsOpen && (
            <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                {/* English Highlights */}
                <div>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: '#374151', marginBottom: 6 }}>
                    {t('Highlights (English)', 'المميزات (إنجليزي)', 'Points forts (Anglais)')}
                  </label>
                  {formData.highlights_en.map((h, i) => (
                    <div key={i} style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                      <input
                        type="text"
                        value={h}
                        onChange={(e) => {
                          const updated = [...formData.highlights_en];
                          updated[i] = e.target.value;
                          setField('highlights_en', updated);
                        }}
                        placeholder={t('Highlight...', 'ميزة...', 'Point fort...')}
                        style={{ flex: 1, padding: '8px 12px', border: '1px solid #E5E7EB', borderRadius: 8, fontSize: 14, outline: 'none', boxSizing: 'border-box' }}
                        onFocus={inputFocusHandler}
                        onBlur={inputBlurHandler}
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const updated = formData.highlights_en.filter((_, idx) => idx !== i);
                          setField('highlights_en', updated);
                        }}
                        style={{ width: 36, height: 36, borderRadius: 8, border: 'none', backgroundColor: '#FEF2F2', color: '#EF4444', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}
                      >
                        <X size={14} />
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => setField('highlights_en', [...formData.highlights_en, ''])}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 6, padding: '6px 14px', borderRadius: 8,
                      border: '1px dashed #D1D5DB', backgroundColor: '#FFFFFF', color: '#6B7280',
                      fontSize: 13, cursor: 'pointer', transition: 'all 0.15s',
                    }}
                  >
                    <Plus size={14} />
                    {t('Add Highlight', 'إضافة ميزة', 'Ajouter un point fort')}
                  </button>
                </div>
                {/* Arabic Highlights */}
                <div>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: '#374151', marginBottom: 6 }}>
                    {t('Highlights (Arabic)', 'المميزات (عربي)', 'Points forts (Arabe)')}
                  </label>
                  {formData.highlights_ar.map((h, i) => (
                    <div key={i} style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                      <input
                        type="text"
                        value={h}
                        onChange={(e) => {
                          const updated = [...formData.highlights_ar];
                          updated[i] = e.target.value;
                          setField('highlights_ar', updated);
                        }}
                        dir="rtl"
                        placeholder={t('Highlight...', 'ميزة...', 'Point fort...')}
                        style={{ flex: 1, padding: '8px 12px', border: '1px solid #E5E7EB', borderRadius: 8, fontSize: 14, outline: 'none', boxSizing: 'border-box' }}
                        onFocus={inputFocusHandler}
                        onBlur={inputBlurHandler}
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const updated = formData.highlights_ar.filter((_, idx) => idx !== i);
                          setField('highlights_ar', updated);
                        }}
                        style={{ width: 36, height: 36, borderRadius: 8, border: 'none', backgroundColor: '#FEF2F2', color: '#EF4444', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}
                      >
                        <X size={14} />
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => setField('highlights_ar', [...formData.highlights_ar, ''])}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 6, padding: '6px 14px', borderRadius: 8,
                      border: '1px dashed #D1D5DB', backgroundColor: '#FFFFFF', color: '#6B7280',
                      fontSize: 13, cursor: 'pointer', transition: 'all 0.15s',
                    }}
                  >
                    <Plus size={14} />
                    {t('Add Highlight', 'إضافة ميزة', 'Ajouter un point fort')}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* ── B. Tour Itinerary Section ── */}
        <div
          style={{
            border: '1px solid #E5E7EB',
            borderRadius: 12,
            overflow: 'hidden',
          }}
        >
          <div
            onClick={() => setItineraryOpen(!itineraryOpen)}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '12px 16px',
              backgroundColor: itineraryOpen ? '#EFF6FF' : '#F9FAFB',
              borderBottom: itineraryOpen ? '1px solid #BFDBFE' : '1px solid #E5E7EB',
              cursor: 'pointer',
              transition: 'background-color 0.2s',
            }}
          >
            <span style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, fontWeight: 600, color: '#374151' }}>
              <Clock size={16} style={{ color: '#3B82F6' }} />
              {t('Tour Itinerary', 'برنامج الجولة', 'Itin\u00e9raire de l\'excursion')}
              {formData.itinerary.length > 0 && (
                <span style={{ fontSize: 11, fontWeight: 600, color: '#3B82F6', backgroundColor: '#DBEAFE', padding: '1px 8px', borderRadius: 10 }}>
                  {formData.itinerary.length}
                </span>
              )}
            </span>
            <ChevronDown
              size={16}
              style={{
                color: '#6B7280',
                transition: 'transform 0.2s',
                transform: itineraryOpen ? 'rotate(180deg)' : 'rotate(0deg)',
              }}
            />
          </div>
          {itineraryOpen && (
            <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 14 }}>
              {formData.itinerary.map((step, i) => (
                <div
                  key={i}
                  style={{
                    border: '1px solid #E5E7EB',
                    borderRadius: 10,
                    padding: 14,
                    backgroundColor: '#FAFAFA',
                    position: 'relative',
                  }}
                >
                  {/* Step header */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                    <span style={{ fontSize: 13, fontWeight: 600, color: '#3B82F6' }}>
                      {t('Step', 'الخطوة', '\u00c9tape')} #{i + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        const updated = formData.itinerary.filter((_, idx) => idx !== i);
                        setField('itinerary', updated);
                      }}
                      style={{ width: 28, height: 28, borderRadius: 6, border: 'none', backgroundColor: '#FEF2F2', color: '#EF4444', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                    >
                      <X size={14} />
                    </button>
                  </div>
                  {/* Time + Icon row */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
                    <div>
                      <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: '#374151', marginBottom: 4 }}>
                        {t('Time', 'الوقت', 'Heure')}
                      </label>
                      <input
                        type="text"
                        value={step.time}
                        onChange={(e) => {
                          const updated = [...formData.itinerary];
                          updated[i] = { ...updated[i], time: e.target.value };
                          setField('itinerary', updated);
                        }}
                        placeholder="09:00"
                        style={{ width: '100%', padding: '8px 12px', border: '1px solid #E5E7EB', borderRadius: 8, fontSize: 14, outline: 'none', boxSizing: 'border-box' }}
                        onFocus={inputFocusHandler}
                        onBlur={inputBlurHandler}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: '#374151', marginBottom: 4 }}>
                        {t('Icon', 'الأيقونة', 'Ic\u00f4ne')}
                      </label>
                      <select
                        value={step.icon || ''}
                        onChange={(e) => {
                          const updated = [...formData.itinerary];
                          updated[i] = { ...updated[i], icon: e.target.value };
                          setField('itinerary', updated);
                        }}
                        style={{ width: '100%', padding: '8px 12px', border: '1px solid #E5E7EB', borderRadius: 8, fontSize: 14, outline: 'none', backgroundColor: '#FFFFFF', boxSizing: 'border-box' }}
                        onFocus={inputFocusHandler}
                        onBlur={inputBlurHandler}
                      >
                        <option value="">{t('Select Icon', 'اختر أيقونة', 'Choisir une ic\u00f4ne')}</option>
                        {ITINERARY_ICON_OPTIONS.map((icon) => (
                          <option key={icon} value={icon}>{icon}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  {/* Title EN + AR */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
                    <div>
                      <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: '#374151', marginBottom: 4 }}>
                        {t('Title (EN)', 'العنوان (إنجليزي)', 'Titre (AN)')}
                      </label>
                      <input
                        type="text"
                        value={step.title_en}
                        onChange={(e) => {
                          const updated = [...formData.itinerary];
                          updated[i] = { ...updated[i], title_en: e.target.value };
                          setField('itinerary', updated);
                        }}
                        style={{ width: '100%', padding: '8px 12px', border: '1px solid #E5E7EB', borderRadius: 8, fontSize: 14, outline: 'none', boxSizing: 'border-box' }}
                        onFocus={inputFocusHandler}
                        onBlur={inputBlurHandler}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: '#374151', marginBottom: 4 }}>
                        {t('Title (AR)', 'العنوان (عربي)', 'Titre (AR)')}
                      </label>
                      <input
                        type="text"
                        value={step.title_ar}
                        onChange={(e) => {
                          const updated = [...formData.itinerary];
                          updated[i] = { ...updated[i], title_ar: e.target.value };
                          setField('itinerary', updated);
                        }}
                        dir="rtl"
                        style={{ width: '100%', padding: '8px 12px', border: '1px solid #E5E7EB', borderRadius: 8, fontSize: 14, outline: 'none', boxSizing: 'border-box' }}
                        onFocus={inputFocusHandler}
                        onBlur={inputBlurHandler}
                      />
                    </div>
                  </div>
                  {/* Description EN + AR */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                    <div>
                      <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: '#374151', marginBottom: 4 }}>
                        {t('Description (EN)', 'الوصف (إنجليزي)', 'Description (AN)')}
                      </label>
                      <textarea
                        value={step.description_en}
                        onChange={(e) => {
                          const updated = [...formData.itinerary];
                          updated[i] = { ...updated[i], description_en: e.target.value };
                          setField('itinerary', updated);
                        }}
                        rows={2}
                        style={{ width: '100%', padding: '8px 12px', border: '1px solid #E5E7EB', borderRadius: 8, fontSize: 14, resize: 'none', outline: 'none', boxSizing: 'border-box' }}
                        onFocus={inputFocusHandler}
                        onBlur={inputBlurHandler}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: '#374151', marginBottom: 4 }}>
                        {t('Description (AR)', 'الوصف (عربي)', 'Description (AR)')}
                      </label>
                      <textarea
                        value={step.description_ar}
                        onChange={(e) => {
                          const updated = [...formData.itinerary];
                          updated[i] = { ...updated[i], description_ar: e.target.value };
                          setField('itinerary', updated);
                        }}
                        rows={2}
                        dir="rtl"
                        style={{ width: '100%', padding: '8px 12px', border: '1px solid #E5E7EB', borderRadius: 8, fontSize: 14, resize: 'none', outline: 'none', boxSizing: 'border-box' }}
                        onFocus={inputFocusHandler}
                        onBlur={inputBlurHandler}
                      />
                    </div>
                  </div>
                </div>
              ))}
              <button
                type="button"
                onClick={() => setField('itinerary', [...formData.itinerary, { time: '', title_en: '', title_ar: '', description_en: '', description_ar: '', icon: '' }])}
                style={{
                  display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px', borderRadius: 8,
                  border: '1px dashed #BFDBFE', backgroundColor: '#EFF6FF', color: '#3B82F6',
                  fontSize: 13, fontWeight: 500, cursor: 'pointer', transition: 'all 0.15s',
                }}
              >
                <Plus size={14} />
                {t('Add Step', 'إضافة خطوة', 'Ajouter une \u00e9tape')}
              </button>
            </div>
          )}
        </div>

        {/* ── C. Guest Reviews Section ── */}
        <div
          style={{
            border: '1px solid #E5E7EB',
            borderRadius: 12,
            overflow: 'hidden',
          }}
        >
          <div
            onClick={() => setReviewsOpen(!reviewsOpen)}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '12px 16px',
              backgroundColor: reviewsOpen ? '#FFFBEB' : '#F9FAFB',
              borderBottom: reviewsOpen ? '1px solid #FDE68A' : '1px solid #E5E7EB',
              cursor: 'pointer',
              transition: 'background-color 0.2s',
            }}
          >
            <span style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, fontWeight: 600, color: '#374151' }}>
              <Star size={16} style={{ color: '#F59E0B' }} />
              {t('Guest Reviews', 'تقييمات الضيوف', 'Avis des clients')}
              {formData.reviews.length > 0 && (
                <span style={{ fontSize: 11, fontWeight: 600, color: '#D97706', backgroundColor: '#FEF3C7', padding: '1px 8px', borderRadius: 10 }}>
                  {formData.reviews.length}
                </span>
              )}
            </span>
            <ChevronDown
              size={16}
              style={{
                color: '#6B7280',
                transition: 'transform 0.2s',
                transform: reviewsOpen ? 'rotate(180deg)' : 'rotate(0deg)',
              }}
            />
          </div>
          {reviewsOpen && (
            <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 14 }}>
              {formData.reviews.map((review, i) => (
                <div
                  key={i}
                  style={{
                    border: '1px solid #E5E7EB',
                    borderRadius: 10,
                    padding: 14,
                    backgroundColor: '#FAFAFA',
                    position: 'relative',
                  }}
                >
                  {/* Review header */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                    <span style={{ fontSize: 13, fontWeight: 600, color: '#D97706' }}>
                      {t('Review', 'تقييم', 'Avis')} #{i + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        const updated = formData.reviews.filter((_, idx) => idx !== i);
                        setField('reviews', updated);
                      }}
                      style={{ width: 28, height: 28, borderRadius: 6, border: 'none', backgroundColor: '#FEF2F2', color: '#EF4444', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                    >
                      <X size={14} />
                    </button>
                  </div>
                  {/* Name + Country + Flag */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 100px', gap: 12, marginBottom: 12 }}>
                    <div>
                      <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: '#374151', marginBottom: 4 }}>
                        {t('Name', 'الاسم', 'Nom')}
                      </label>
                      <input
                        type="text"
                        value={review.name}
                        onChange={(e) => {
                          const updated = [...formData.reviews];
                          updated[i] = { ...updated[i], name: e.target.value };
                          setField('reviews', updated);
                        }}
                        style={{ width: '100%', padding: '8px 12px', border: '1px solid #E5E7EB', borderRadius: 8, fontSize: 14, outline: 'none', boxSizing: 'border-box' }}
                        onFocus={inputFocusHandler}
                        onBlur={inputBlurHandler}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: '#374151', marginBottom: 4 }}>
                        {t('Country', 'البلد', 'Pays')}
                      </label>
                      <input
                        type="text"
                        value={review.country}
                        onChange={(e) => {
                          const updated = [...formData.reviews];
                          updated[i] = { ...updated[i], country: e.target.value };
                          setField('reviews', updated);
                        }}
                        style={{ width: '100%', padding: '8px 12px', border: '1px solid #E5E7EB', borderRadius: 8, fontSize: 14, outline: 'none', boxSizing: 'border-box' }}
                        onFocus={inputFocusHandler}
                        onBlur={inputBlurHandler}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: '#374151', marginBottom: 4 }}>
                        {t('Flag', 'العلم', 'Drapeau')}
                      </label>
                      <input
                        type="text"
                        value={review.country_flag}
                        onChange={(e) => {
                          const updated = [...formData.reviews];
                          updated[i] = { ...updated[i], country_flag: e.target.value };
                          setField('reviews', updated);
                        }}
                        placeholder="\uD83C\uDDFA\uD83C\uDDF8"
                        style={{ width: '100%', padding: '8px 12px', border: '1px solid #E5E7EB', borderRadius: 8, fontSize: 14, outline: 'none', boxSizing: 'border-box', textAlign: 'center' }}
                        onFocus={inputFocusHandler}
                        onBlur={inputBlurHandler}
                      />
                    </div>
                  </div>
                  {/* Rating + Date */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
                    <div>
                      <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: '#374151', marginBottom: 4 }}>
                        {t('Rating', 'التقييم', 'Note')}
                      </label>
                      <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => {
                              const updated = [...formData.reviews];
                              updated[i] = { ...updated[i], rating: star };
                              setField('reviews', updated);
                            }}
                            style={{
                              background: 'none', border: 'none', cursor: 'pointer', padding: 2,
                              color: star <= review.rating ? '#F59E0B' : '#D1D5DB',
                              fontSize: 20, lineHeight: 1,
                            }}
                          >
                            <Star size={20} fill={star <= review.rating ? '#F59E0B' : 'none'} />
                          </button>
                        ))}
                        <span style={{ fontSize: 13, color: '#6B7280', marginLeft: 4 }}>({review.rating}/5)</span>
                      </div>
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: '#374151', marginBottom: 4 }}>
                        {t('Date', 'التاريخ', 'Date')}
                      </label>
                      <input
                        type="date"
                        value={review.date}
                        onChange={(e) => {
                          const updated = [...formData.reviews];
                          updated[i] = { ...updated[i], date: e.target.value };
                          setField('reviews', updated);
                        }}
                        style={{ width: '100%', padding: '8px 12px', border: '1px solid #E5E7EB', borderRadius: 8, fontSize: 14, outline: 'none', boxSizing: 'border-box' }}
                        onFocus={inputFocusHandler}
                        onBlur={inputBlurHandler}
                      />
                    </div>
                  </div>
                  {/* Review text EN + AR */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                    <div>
                      <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: '#374151', marginBottom: 4 }}>
                        {t('Review Text (EN)', 'نص التقييم (إنجليزي)', 'Texte de l\'avis (AN)')}
                      </label>
                      <textarea
                        value={review.text_en}
                        onChange={(e) => {
                          const updated = [...formData.reviews];
                          updated[i] = { ...updated[i], text_en: e.target.value };
                          setField('reviews', updated);
                        }}
                        rows={3}
                        style={{ width: '100%', padding: '8px 12px', border: '1px solid #E5E7EB', borderRadius: 8, fontSize: 14, resize: 'none', outline: 'none', boxSizing: 'border-box' }}
                        onFocus={inputFocusHandler}
                        onBlur={inputBlurHandler}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: '#374151', marginBottom: 4 }}>
                        {t('Review Text (AR)', 'نص التقييم (عربي)', 'Texte de l\'avis (AR)')}
                      </label>
                      <textarea
                        value={review.text_ar}
                        onChange={(e) => {
                          const updated = [...formData.reviews];
                          updated[i] = { ...updated[i], text_ar: e.target.value };
                          setField('reviews', updated);
                        }}
                        rows={3}
                        dir="rtl"
                        style={{ width: '100%', padding: '8px 12px', border: '1px solid #E5E7EB', borderRadius: 8, fontSize: 14, resize: 'none', outline: 'none', boxSizing: 'border-box' }}
                        onFocus={inputFocusHandler}
                        onBlur={inputBlurHandler}
                      />
                    </div>
                  </div>
                </div>
              ))}
              <button
                type="button"
                onClick={() => setField('reviews', [...formData.reviews, { name: '', country: '', country_flag: '', rating: 5, date: '', text_en: '', text_ar: '' }])}
                style={{
                  display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px', borderRadius: 8,
                  border: '1px dashed #FDE68A', backgroundColor: '#FFFBEB', color: '#D97706',
                  fontSize: 13, fontWeight: 500, cursor: 'pointer', transition: 'all 0.15s',
                }}
              >
                <Plus size={14} />
                {t('Add Review', 'إضافة تقييم', 'Ajouter un avis')}
              </button>
            </div>
          )}
        </div>

        {/* ── D. FAQ Section ── */}
        <div
          style={{
            border: '1px solid #E5E7EB',
            borderRadius: 12,
            overflow: 'hidden',
          }}
        >
          <div
            onClick={() => setFaqOpen(!faqOpen)}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '12px 16px',
              backgroundColor: faqOpen ? '#F0FDF4' : '#F9FAFB',
              borderBottom: faqOpen ? '1px solid #BBF7D0' : '1px solid #E5E7EB',
              cursor: 'pointer',
              transition: 'background-color 0.2s',
            }}
          >
            <span style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, fontWeight: 600, color: '#374151' }}>
              <HelpCircle size={16} style={{ color: '#10B981' }} />
              {t('Frequently Asked Questions', 'الأسئلة الشائعة', 'Questions fr\u00e9quemment pos\u00e9es')}
              {formData.faq.length > 0 && (
                <span style={{ fontSize: 11, fontWeight: 600, color: '#059669', backgroundColor: '#D1FAE5', padding: '1px 8px', borderRadius: 10 }}>
                  {formData.faq.length}
                </span>
              )}
            </span>
            <ChevronDown
              size={16}
              style={{
                color: '#6B7280',
                transition: 'transform 0.2s',
                transform: faqOpen ? 'rotate(180deg)' : 'rotate(0deg)',
              }}
            />
          </div>
          {faqOpen && (
            <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 14 }}>
              {formData.faq.map((item, i) => (
                <div
                  key={i}
                  style={{
                    border: '1px solid #E5E7EB',
                    borderRadius: 10,
                    padding: 14,
                    backgroundColor: '#FAFAFA',
                    position: 'relative',
                  }}
                >
                  {/* FAQ header */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                    <span style={{ fontSize: 13, fontWeight: 600, color: '#059669' }}>
                      {t('Question', 'سؤال', 'Question')} #{i + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        const updated = formData.faq.filter((_, idx) => idx !== i);
                        setField('faq', updated);
                      }}
                      style={{ width: 28, height: 28, borderRadius: 6, border: 'none', backgroundColor: '#FEF2F2', color: '#EF4444', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                    >
                      <X size={14} />
                    </button>
                  </div>
                  {/* Question EN + AR */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
                    <div>
                      <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: '#374151', marginBottom: 4 }}>
                        {t('Question (EN)', 'السؤال (إنجليزي)', 'Question (AN)')}
                      </label>
                      <input
                        type="text"
                        value={item.question_en}
                        onChange={(e) => {
                          const updated = [...formData.faq];
                          updated[i] = { ...updated[i], question_en: e.target.value };
                          setField('faq', updated);
                        }}
                        style={{ width: '100%', padding: '8px 12px', border: '1px solid #E5E7EB', borderRadius: 8, fontSize: 14, outline: 'none', boxSizing: 'border-box' }}
                        onFocus={inputFocusHandler}
                        onBlur={inputBlurHandler}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: '#374151', marginBottom: 4 }}>
                        {t('Question (AR)', 'السؤال (عربي)', 'Question (AR)')}
                      </label>
                      <input
                        type="text"
                        value={item.question_ar}
                        onChange={(e) => {
                          const updated = [...formData.faq];
                          updated[i] = { ...updated[i], question_ar: e.target.value };
                          setField('faq', updated);
                        }}
                        dir="rtl"
                        style={{ width: '100%', padding: '8px 12px', border: '1px solid #E5E7EB', borderRadius: 8, fontSize: 14, outline: 'none', boxSizing: 'border-box' }}
                        onFocus={inputFocusHandler}
                        onBlur={inputBlurHandler}
                      />
                    </div>
                  </div>
                  {/* Answer EN + AR */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                    <div>
                      <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: '#374151', marginBottom: 4 }}>
                        {t('Answer (EN)', 'الجواب (إنجليزي)', 'R\u00e9ponse (AN)')}
                      </label>
                      <textarea
                        value={item.answer_en}
                        onChange={(e) => {
                          const updated = [...formData.faq];
                          updated[i] = { ...updated[i], answer_en: e.target.value };
                          setField('faq', updated);
                        }}
                        rows={3}
                        style={{ width: '100%', padding: '8px 12px', border: '1px solid #E5E7EB', borderRadius: 8, fontSize: 14, resize: 'none', outline: 'none', boxSizing: 'border-box' }}
                        onFocus={inputFocusHandler}
                        onBlur={inputBlurHandler}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: '#374151', marginBottom: 4 }}>
                        {t('Answer (AR)', 'الجواب (عربي)', 'R\u00e9ponse (AR)')}
                      </label>
                      <textarea
                        value={item.answer_ar}
                        onChange={(e) => {
                          const updated = [...formData.faq];
                          updated[i] = { ...updated[i], answer_ar: e.target.value };
                          setField('faq', updated);
                        }}
                        rows={3}
                        dir="rtl"
                        style={{ width: '100%', padding: '8px 12px', border: '1px solid #E5E7EB', borderRadius: 8, fontSize: 14, resize: 'none', outline: 'none', boxSizing: 'border-box' }}
                        onFocus={inputFocusHandler}
                        onBlur={inputBlurHandler}
                      />
                    </div>
                  </div>
                </div>
              ))}
              <button
                type="button"
                onClick={() => setField('faq', [...formData.faq, { question_en: '', question_ar: '', answer_en: '', answer_ar: '' }])}
                style={{
                  display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px', borderRadius: 8,
                  border: '1px dashed #BBF7D0', backgroundColor: '#F0FDF4', color: '#059669',
                  fontSize: 13, fontWeight: 500, cursor: 'pointer', transition: 'all 0.15s',
                }}
              >
                <Plus size={14} />
                {t('Add Question', 'إضافة سؤال', 'Ajouter une question')}
              </button>
            </div>
          )}
        </div>

        {/* Toggles */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, color: '#374151', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={formData.featured}
              onChange={(e) => setField('featured', e.target.checked)}
              style={{ width: 16, height: 16, accentColor: '#FF5533' }}
            />
            {t('Featured', 'مميز', 'En vedette')}
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, color: '#374151', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={formData.active}
              onChange={(e) => setField('active', e.target.checked)}
              style={{ width: 16, height: 16, accentColor: '#FF5533' }}
            />
            {t('Active', 'نشط', 'Actif')}
          </label>
        </div>
      </div>
    </FormDialog>
  );
}
