import { useState, useEffect, useCallback, useRef } from 'react';
import {
  Save,
  Loader2,
  CheckCircle,
  Settings,
  Share2,
  Search as SearchIcon,
  Megaphone,
  Users,
  Lock,
  Eye,
  EyeOff,
  DollarSign,
} from 'lucide-react';
import { getSiteSettings, updateSiteSetting } from '../../../lib/supabase';
import { adminAuth } from '../../../lib/adminAuth';
import { useSettings } from '../../../contexts/SettingsContext';

// ---------------------------------------------------------------------------
// Field / Section types
// ---------------------------------------------------------------------------

interface SettingField {
  key: string;
  labelEn: string;
  labelAr: string;
  type: 'text' | 'textarea' | 'email' | 'tel' | 'url' | 'number' | 'toggle' | 'select';
  placeholder?: string;
  options?: { value: string; labelEn: string; labelAr: string }[];
}

interface Section {
  id: string;
  titleEn: string;
  titleAr: string;
  descEn: string;
  descAr: string;
  icon: React.ElementType;
  iconColor: string;
  fields: SettingField[];
}

// ---------------------------------------------------------------------------
// Section definitions
// ---------------------------------------------------------------------------

const sections: Section[] = [
  {
    id: 'general',
    titleEn: 'General',
    titleAr: 'عام',
    descEn: 'Basic site information and contact details.',
    descAr: 'معلومات الموقع الأساسية وبيانات الاتصال.',
    icon: Settings,
    iconColor: '#6366F1',
    fields: [
      { key: 'site_name', labelEn: 'Site Name', labelAr: 'اسم الموقع', type: 'text', placeholder: 'Tamazirtino' },
      { key: 'site_description', labelEn: 'Site Description', labelAr: 'وصف الموقع', type: 'textarea', placeholder: 'Your site description...' },
      { key: 'contact_email', labelEn: 'Contact Email', labelAr: 'البريد الإلكتروني', type: 'email', placeholder: 'contact@example.com' },
      { key: 'contact_phone', labelEn: 'Contact Phone', labelAr: 'رقم الهاتف', type: 'tel', placeholder: '+212 600 000 000' },
      { key: 'address', labelEn: 'Address', labelAr: 'العنوان', type: 'textarea', placeholder: 'Your business address...' },
    ],
  },
  {
    id: 'regional',
    titleEn: 'Regional & Currency',
    titleAr: 'الإقليمية والعملة',
    descEn: 'Currency and frontend language settings.',
    descAr: 'إعدادات العملة ولغة الواجهة الأمامية.',
    icon: DollarSign,
    iconColor: '#10B981',
    fields: [
      {
        key: 'default_currency',
        labelEn: 'Default Currency',
        labelAr: 'العملة الافتراضية',
        type: 'select',
        options: [
          { value: 'MAD', labelEn: 'MAD — Moroccan Dirham', labelAr: 'MAD — الدرهم المغربي' },
          { value: 'USD', labelEn: 'USD — US Dollar', labelAr: 'USD — الدولار الأمريكي' },
          { value: 'EUR', labelEn: 'EUR — Euro', labelAr: 'EUR — اليورو' },
          { value: 'GBP', labelEn: 'GBP — British Pound', labelAr: 'GBP — الجنيه الإسترليني' },
        ],
      },
      {
        key: 'default_frontend_language',
        labelEn: 'Frontend Default Language',
        labelAr: 'لغة الواجهة الأمامية الافتراضية',
        type: 'select',
        options: [
          { value: 'en', labelEn: 'English', labelAr: 'الإنجليزية' },
          { value: 'ar', labelEn: 'Arabic', labelAr: 'العربية' },
        ],
      },
    ],
  },
  {
    id: 'social',
    titleEn: 'Social Media',
    titleAr: 'وسائل التواصل',
    descEn: 'Links to your social media profiles.',
    descAr: 'روابط حسابات التواصل الاجتماعي.',
    icon: Share2,
    iconColor: '#EC4899',
    fields: [
      { key: 'instagram_url', labelEn: 'Instagram URL', labelAr: 'رابط انستغرام', type: 'url', placeholder: 'https://instagram.com/...' },
      { key: 'facebook_url', labelEn: 'Facebook URL', labelAr: 'رابط فيسبوك', type: 'url', placeholder: 'https://facebook.com/...' },
      { key: 'twitter_url', labelEn: 'Twitter / X URL', labelAr: 'رابط تويتر / X', type: 'url', placeholder: 'https://x.com/...' },
      { key: 'linkedin_url', labelEn: 'LinkedIn URL', labelAr: 'رابط لينكدإن', type: 'url', placeholder: 'https://linkedin.com/in/...' },
    ],
  },
  {
    id: 'seo',
    titleEn: 'SEO',
    titleAr: 'تحسين محركات البحث',
    descEn: 'Default meta tags for search engines.',
    descAr: 'وسوم ميتا الافتراضية لمحركات البحث.',
    icon: SearchIcon,
    iconColor: '#F59E0B',
    fields: [
      { key: 'default_meta_title', labelEn: 'Default Meta Title', labelAr: 'عنوان ميتا الافتراضي', type: 'text', placeholder: 'Tamazirtino - Explore Morocco' },
      { key: 'default_meta_description', labelEn: 'Default Meta Description', labelAr: 'وصف ميتا الافتراضي', type: 'textarea', placeholder: 'Discover the best tours...' },
      { key: 'default_meta_keywords', labelEn: 'Default Meta Keywords', labelAr: 'كلمات ميتا الافتراضية', type: 'text', placeholder: 'Morocco tours, travel, Tamazirtino' },
      { key: 'og_image', labelEn: 'Default OG Image URL', labelAr: 'رابط صورة OG الافتراضية', type: 'url', placeholder: 'https://example.com/og-image.jpg' },
    ],
  },
  {
    id: 'promo',
    titleEn: 'Promo Popup',
    titleAr: 'نافذة العروض',
    descEn: 'Configure the promotional popup displayed to visitors.',
    descAr: 'إعدادات النافذة الترويجية التي تظهر للزوار.',
    icon: Megaphone,
    iconColor: '#FF5533',
    fields: [
      { key: 'promo_active', labelEn: 'Active', labelAr: 'مفعّل', type: 'toggle' },
      {
        key: 'promo_display_mode',
        labelEn: 'Display Mode',
        labelAr: 'وضع العرض',
        type: 'select',
        options: [
          { value: 'always', labelEn: 'Always (every page load)', labelAr: 'دائماً (كل تحميل صفحة)' },
          { value: 'once_per_session', labelEn: 'Once per session', labelAr: 'مرة واحدة لكل جلسة' },
          { value: 'once_per_visitor', labelEn: 'Once per visitor', labelAr: 'مرة واحدة لكل زائر' },
        ],
      },
      { key: 'promo_title_en', labelEn: 'Title (English)', labelAr: 'العنوان (إنجليزي)', type: 'text', placeholder: 'Special Offer!' },
      { key: 'promo_title_ar', labelEn: 'Title (Arabic)', labelAr: 'العنوان (عربي)', type: 'text', placeholder: 'عرض خاص!' },
      { key: 'promo_description_en', labelEn: 'Description (English)', labelAr: 'الوصف (إنجليزي)', type: 'textarea', placeholder: 'Get 20% off...' },
      { key: 'promo_description_ar', labelEn: 'Description (Arabic)', labelAr: 'الوصف (عربي)', type: 'textarea', placeholder: 'احصل على خصم 20%...' },
      { key: 'promo_discount_code', labelEn: 'Discount Code', labelAr: 'كود الخصم', type: 'text', placeholder: 'WELCOME20' },
      { key: 'promo_show_delay', labelEn: 'Show Delay (seconds)', labelAr: 'تأخير العرض (ثواني)', type: 'number', placeholder: '5' },
    ],
  },
  {
    id: 'group_popup',
    titleEn: 'Group Booking Popup',
    titleAr: 'نافذة الحجز الجماعي',
    descEn: 'Configure the group booking popup displayed to visitors.',
    descAr: 'إعدادات نافذة الحجز الجماعي التي تظهر للزوار.',
    icon: Users,
    iconColor: '#8B5CF6',
    fields: [
      { key: 'group_popup_active', labelEn: 'Active', labelAr: 'مفعّل', type: 'toggle' },
      {
        key: 'group_popup_display_mode',
        labelEn: 'Display Mode',
        labelAr: 'وضع العرض',
        type: 'select',
        options: [
          { value: 'always', labelEn: 'Always (every page load)', labelAr: 'دائماً (كل تحميل صفحة)' },
          { value: 'once_per_session', labelEn: 'Once per session', labelAr: 'مرة واحدة لكل جلسة' },
          { value: 'once_per_visitor', labelEn: 'Once per visitor', labelAr: 'مرة واحدة لكل زائر' },
        ],
      },
      { key: 'group_popup_show_delay', labelEn: 'Show Delay (seconds)', labelAr: 'تأخير العرض (ثواني)', type: 'number', placeholder: '5' },
      { key: 'group_popup_title_en', labelEn: 'Title (English)', labelAr: 'العنوان (إنجليزي)', type: 'text', placeholder: 'Group Booking Offer!' },
      { key: 'group_popup_title_ar', labelEn: 'Title (Arabic)', labelAr: 'العنوان (عربي)', type: 'text', placeholder: 'عرض الحجز الجماعي!' },
      { key: 'group_popup_description_en', labelEn: 'Description (English)', labelAr: 'الوصف (إنجليزي)', type: 'textarea', placeholder: 'Get up to 20% off for groups of 10+...' },
      { key: 'group_popup_description_ar', labelEn: 'Description (Arabic)', labelAr: 'الوصف (عربي)', type: 'textarea', placeholder: 'احصل على خصم يصل إلى 20٪ للمجموعات...' },
    ],
  },
];

// ---------------------------------------------------------------------------
// Styles
// ---------------------------------------------------------------------------

const inputStyle: React.CSSProperties = {
  width: '100%',
  height: 42,
  padding: '0 14px',
  borderRadius: 10,
  border: '1px solid #d1d5db',
  backgroundColor: '#f9fafb',
  fontSize: 14,
  color: '#111827',
  outline: 'none',
  transition: 'border-color 0.15s, box-shadow 0.15s',
};

const textareaStyle: React.CSSProperties = {
  width: '100%',
  minHeight: 80,
  padding: '10px 14px',
  borderRadius: 10,
  border: '1px solid #d1d5db',
  backgroundColor: '#f9fafb',
  fontSize: 14,
  color: '#111827',
  outline: 'none',
  resize: 'vertical',
  fontFamily: 'inherit',
  transition: 'border-color 0.15s, box-shadow 0.15s',
};

const selectStyle: React.CSSProperties = {
  width: '100%',
  height: 42,
  padding: '0 14px',
  borderRadius: 10,
  border: '1px solid #d1d5db',
  backgroundColor: '#f9fafb',
  fontSize: 14,
  color: '#111827',
  outline: 'none',
  transition: 'border-color 0.15s, box-shadow 0.15s',
  cursor: 'pointer',
  appearance: 'auto' as const,
};

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: 13,
  fontWeight: 600,
  color: '#374151',
  marginBottom: 6,
};

// ---------------------------------------------------------------------------
// Focus handlers
// ---------------------------------------------------------------------------
function onFocus(e: React.FocusEvent<HTMLElement>) {
  (e.target as HTMLElement).style.borderColor = '#FF5533';
  (e.target as HTMLElement).style.boxShadow = '0 0 0 3px rgba(255,85,51,0.1)';
}
function onBlur(e: React.FocusEvent<HTMLElement>) {
  (e.target as HTMLElement).style.borderColor = '#d1d5db';
  (e.target as HTMLElement).style.boxShadow = 'none';
}

// ===========================================================================
// Component
// ===========================================================================

export default function SettingsTab() {
  const { t, refreshSettings } = useSettings();
  const mountedRef = useRef(true);
  const [settings, setSettings] = useState<Record<string, unknown>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [savingSection, setSavingSection] = useState<string | null>(null);
  const [successSection, setSuccessSection] = useState<string | null>(null);

  // Cleanup on unmount
  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; };
  }, []);

  // Password change state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPw, setShowCurrentPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);
  const [pwSaving, setPwSaving] = useState(false);
  const [pwError, setPwError] = useState<string | null>(null);
  const [pwSuccess, setPwSuccess] = useState(false);

  const fetchData = useCallback(async () => {
    if (!mountedRef.current) return;
    try {
      setLoading(true);
      setError(null);
      const data = await getSiteSettings();
      if (!mountedRef.current) return;
      setSettings(data);
    } catch (err: unknown) {
      const e = err instanceof Error ? err : null;
      if (e?.name === 'AbortError' || e?.message?.includes('aborted')) return;
      if (!mountedRef.current) return;
      setError(e?.message || 'Failed to load settings');
    } finally {
      if (mountedRef.current) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const updateLocal = (key: string, value: unknown) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  const saveSection = async (section: Section) => {
    // Simple Camel pattern: try-catch, no AbortController, no timeouts
    if (!mountedRef.current) return;

    setSavingSection(section.id);
    setError(null);
    setSuccessSection(null);

    try {
      // Save each field sequentially to avoid race conditions
      for (const field of section.fields) {
        if (!mountedRef.current) return;
        await updateSiteSetting(field.key, (settings[field.key] as string | number | boolean | null) ?? '');
      }

      if (!mountedRef.current) return;

      // Refresh global context so currency/language changes apply immediately
      try {
        await refreshSettings();
      } catch (refreshErr: unknown) {
        // Silently ignore abort errors from refresh - settings were saved successfully
        const re = refreshErr instanceof Error ? refreshErr : null;
        if (re?.name === 'AbortError' || re?.message?.includes('aborted')) {
          // Refresh interrupted, but settings were saved successfully
        } else {
          throw refreshErr;
        }
      }

      if (!mountedRef.current) return;

      setSuccessSection(section.id);
      setTimeout(() => {
        if (mountedRef.current) {
          setSuccessSection(null);
        }
      }, 3000);
    } catch (err: unknown) {
      // Ignore abort errors - they happen on unmount
      const e = err instanceof Error ? err : null;
      if (e?.name === 'AbortError' || e?.message?.includes('aborted')) {
        return;
      }
      if (mountedRef.current) {
        setError(e?.message || 'Failed to save settings');
      }
    } finally {
      if (mountedRef.current) {
        setSavingSection(null);
      }
    }
  };

  const handleChangePassword = async () => {
    // Simple Camel pattern: try-catch, no AbortController, no timeouts
    if (!mountedRef.current) return;

    setPwError(null);
    setPwSuccess(false);

    if (!currentPassword) {
      setPwError(t('Current password is required', 'كلمة المرور الحالية مطلوبة', 'Le mot de passe actuel est requis'));
      return;
    }
    if (newPassword.length < 6) {
      setPwError(t('New password must be at least 6 characters', 'كلمة المرور الجديدة يجب أن تكون 6 أحرف على الأقل', 'Le nouveau mot de passe doit contenir au moins 6 caractères'));
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwError(t('Passwords do not match', 'كلمات المرور غير متطابقة', 'Les mots de passe ne correspondent pas'));
      return;
    }

    setPwSaving(true);
    try {
      const result = await adminAuth.changePassword(currentPassword, newPassword);

      if (!mountedRef.current) return;

      if (!result.success) {
        setPwError(result.message || t('Password change failed', 'فشل تغيير كلمة المرور', 'Échec du changement de mot de passe'));
      } else {
        setPwSuccess(true);
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
        setTimeout(() => {
          if (mountedRef.current) {
            setPwSuccess(false);
          }
        }, 3000);
      }
    } catch (err: unknown) {
      // Ignore abort errors - they happen on unmount
      const e = err instanceof Error ? err : null;
      if (e?.name === 'AbortError' || e?.message?.includes('aborted')) {
        return;
      }
      if (mountedRef.current) {
        setPwError(e?.message || 'Failed');
      }
    } finally {
      if (mountedRef.current) {
        setPwSaving(false);
      }
    }
  };

  // Loading skeleton
  if (loading) {
    return (
      <div style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 20 }}>
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            style={{
              height: 200,
              borderRadius: 16,
              backgroundColor: '#f3f4f6',
              border: '1px solid #e5e7eb',
              animation: 'pulse 2s ease-in-out infinite',
            }}
          />
        ))}
      </div>
    );
  }

  // -----------------------------------------------------------------------
  // Render field
  // -----------------------------------------------------------------------
  const renderField = (field: SettingField) => {
    const fieldId = `setting-${field.key}`;
    const isArabicField = field.key.endsWith('_ar');

    if (field.type === 'toggle') {
      return (
        <div key={field.key} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button
            type="button"
            onClick={() => {
              const current = settings[field.key] === true || settings[field.key] === 'true';
              updateLocal(field.key, current ? 'false' : 'true');
            }}
            style={{
              position: 'relative',
              width: 48,
              height: 26,
              borderRadius: 13,
              border: 'none',
              backgroundColor: (settings[field.key] === true || settings[field.key] === 'true') ? '#FF5533' : '#d1d5db',
              cursor: 'pointer',
              transition: 'background-color 0.2s',
              flexShrink: 0,
              padding: 0,
            }}
          >
            <span
              style={{
                position: 'absolute',
                top: 3,
                left: (settings[field.key] === true || settings[field.key] === 'true') ? 25 : 3,
                width: 20,
                height: 20,
                borderRadius: '50%',
                backgroundColor: '#ffffff',
                transition: 'left 0.2s',
                boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
              }}
            />
          </button>
          <label style={{ fontSize: 14, fontWeight: 500, color: '#374151' }}>
            {t(field.labelEn, field.labelAr, field.labelEn)}
          </label>
          <span style={{ fontSize: 13, color: '#9ca3af' }}>
            {(settings[field.key] === true || settings[field.key] === 'true')
              ? t('Enabled', 'مفعّل', 'Activé')
              : t('Disabled', 'معطّل', 'Désactivé')}
          </span>
        </div>
      );
    }

    if (field.type === 'select') {
      return (
        <div key={field.key}>
          <label htmlFor={fieldId} style={labelStyle}>
            {t(field.labelEn, field.labelAr, field.labelEn)}
          </label>
          <select
            id={fieldId}
            value={(settings[field.key] as string) ?? (field.options?.[0]?.value ?? '')}
            onChange={(e) => updateLocal(field.key, e.target.value)}
            style={selectStyle}
            onFocus={onFocus}
            onBlur={onBlur}
          >
            {field.options?.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {t(opt.labelEn, opt.labelAr, opt.labelEn)}
              </option>
            ))}
          </select>
        </div>
      );
    }

    if (field.type === 'textarea') {
      return (
        <div key={field.key}>
          <label htmlFor={fieldId} style={labelStyle}>
            {t(field.labelEn, field.labelAr, field.labelEn)}
          </label>
          <textarea
            id={fieldId}
            value={(settings[field.key] as string) ?? ''}
            onChange={(e) => updateLocal(field.key, e.target.value)}
            placeholder={field.placeholder}
            rows={3}
            dir={isArabicField ? 'rtl' : 'ltr'}
            style={textareaStyle}
            onFocus={onFocus}
            onBlur={onBlur}
          />
        </div>
      );
    }

    return (
      <div key={field.key}>
        <label htmlFor={fieldId} style={labelStyle}>
          {t(field.labelEn, field.labelAr, field.labelEn)}
        </label>
        <input
          id={fieldId}
          type={field.type}
          value={(settings[field.key] as string | number) ?? ''}
          onChange={(e) =>
            updateLocal(
              field.key,
              field.type === 'number' ? parseFloat(e.target.value) || 0 : e.target.value,
            )
          }
          placeholder={field.placeholder}
          dir={isArabicField ? 'rtl' : 'ltr'}
          style={inputStyle}
          onFocus={onFocus}
          onBlur={onBlur}
        />
      </div>
    );
  };

  // -----------------------------------------------------------------------
  // Render
  // -----------------------------------------------------------------------
  return (
    <div style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Page Header */}
      <div>
        <h2 style={{ fontSize: 22, fontWeight: 700, color: '#111827', margin: 0 }}>
          {t('Site Settings', 'إعدادات الموقع', 'Paramètres du site')}
        </h2>
        <p style={{ fontSize: 14, color: '#6b7280', marginTop: 4 }}>
          {t(
            'Configure your site\'s general settings, currency, language, social links, and security.',
            'إدارة الإعدادات العامة والعملة واللغة وروابط التواصل والأمان.',
            'Configurez les paramètres généraux, la devise, la langue, les liens sociaux et la sécurité.',
          )}
        </p>
      </div>

      {/* Error */}
      {error && (
        <div
          style={{
            padding: '12px 16px',
            borderRadius: 10,
            backgroundColor: '#fef2f2',
            border: '1px solid #fecaca',
            color: '#dc2626',
            fontSize: 14,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <span>{error}</span>
          <button
            onClick={() => setError(null)}
            style={{
              background: 'none',
              border: 'none',
              color: '#dc2626',
              cursor: 'pointer',
              textDecoration: 'underline',
              fontSize: 13,
            }}
          >
            {t('Dismiss', 'إغلاق', 'Fermer')}
          </button>
        </div>
      )}

      {/* Sections */}
      {sections.map((section) => {
        const Icon = section.icon;
        const isSaving = savingSection === section.id;
        const isSuccess = successSection === section.id;

        return (
          <div
            key={section.id}
            style={{
              backgroundColor: '#ffffff',
              borderRadius: 16,
              border: '1px solid #e5e7eb',
              overflow: 'hidden',
            }}
          >
            {/* Section Header */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '20px 24px',
                borderBottom: '1px solid #f3f4f6',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <div
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 10,
                    backgroundColor: `${section.iconColor}15`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <Icon size={20} style={{ color: section.iconColor }} />
                </div>
                <div>
                  <h3 style={{ fontSize: 16, fontWeight: 600, color: '#111827', margin: 0 }}>
                    {t(section.titleEn, section.titleAr, section.titleEn)}
                  </h3>
                  <p style={{ fontSize: 13, color: '#6b7280', margin: 0, marginTop: 2 }}>
                    {t(section.descEn, section.descAr, section.descEn)}
                  </p>
                </div>
              </div>

              <button
                onClick={() => saveSection(section)}
                disabled={isSaving}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  height: 38,
                  paddingLeft: 16,
                  paddingRight: 16,
                  borderRadius: 10,
                  border: 'none',
                  backgroundColor: isSuccess ? '#10b981' : '#FF5533',
                  color: '#ffffff',
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: isSaving ? 'not-allowed' : 'pointer',
                  opacity: isSaving ? 0.7 : 1,
                  transition: 'all 0.2s',
                  flexShrink: 0,
                }}
              >
                {isSaving ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : isSuccess ? (
                  <CheckCircle size={16} />
                ) : (
                  <Save size={16} />
                )}
                <span>
                  {isSaving
                    ? t('Saving...', 'جارٍ الحفظ...', 'Enregistrement...')
                    : isSuccess
                      ? t('Saved!', 'تم الحفظ!', 'Enregistré !')
                      : t('Save', 'حفظ', 'Enregistrer')}
                </span>
              </button>
            </div>

            {/* Section Fields */}
            <div style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 20 }}>
              {section.fields.map(renderField)}
            </div>
          </div>
        );
      })}

      {/* ================================================================= */}
      {/* Security — Password Change                                        */}
      {/* ================================================================= */}
      <div
        style={{
          backgroundColor: '#ffffff',
          borderRadius: 16,
          border: '1px solid #e5e7eb',
          overflow: 'hidden',
        }}
      >
        {/* Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '20px 24px',
            borderBottom: '1px solid #f3f4f6',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: 10,
                backgroundColor: '#EF444415',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <Lock size={20} style={{ color: '#EF4444' }} />
            </div>
            <div>
              <h3 style={{ fontSize: 16, fontWeight: 600, color: '#111827', margin: 0 }}>
                {t('Security', 'الأمان', 'Sécurité')}
              </h3>
              <p style={{ fontSize: 13, color: '#6b7280', margin: 0, marginTop: 2 }}>
                {t('Change your admin password.', 'تغيير كلمة مرور المسؤول.', "Modifier le mot de passe administrateur.")}
              </p>
            </div>
          </div>
        </div>

        {/* Password Fields */}
        <div style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 20, maxWidth: 480 }}>
          {/* Current password */}
          <div>
            <label htmlFor="pw-current" style={labelStyle}>
              {t('Current Password', 'كلمة المرور الحالية', 'Mot de passe actuel')}
            </label>
            <div style={{ position: 'relative' }}>
              <input
                id="pw-current"
                type={showCurrentPw ? 'text' : 'password'}
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="••••••••"
                style={{ ...inputStyle, paddingRight: 44 }}
                onFocus={onFocus}
                onBlur={onBlur}
              />
              <button
                type="button"
                onClick={() => setShowCurrentPw(!showCurrentPw)}
                style={{
                  position: 'absolute',
                  right: 12,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: '#9ca3af',
                  padding: 0,
                  display: 'flex',
                }}
              >
                {showCurrentPw ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {/* New password */}
          <div>
            <label htmlFor="pw-new" style={labelStyle}>
              {t('New Password', 'كلمة المرور الجديدة', 'Nouveau mot de passe')}
            </label>
            <div style={{ position: 'relative' }}>
              <input
                id="pw-new"
                type={showNewPw ? 'text' : 'password'}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="••••••••"
                style={{ ...inputStyle, paddingRight: 44 }}
                onFocus={onFocus}
                onBlur={onBlur}
              />
              <button
                type="button"
                onClick={() => setShowNewPw(!showNewPw)}
                style={{
                  position: 'absolute',
                  right: 12,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: '#9ca3af',
                  padding: 0,
                  display: 'flex',
                }}
              >
                {showNewPw ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {/* Confirm password */}
          <div>
            <label htmlFor="pw-confirm" style={labelStyle}>
              {t('Confirm New Password', 'تأكيد كلمة المرور الجديدة', 'Confirmer le nouveau mot de passe')}
            </label>
            <input
              id="pw-confirm"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="••••••••"
              style={inputStyle}
              onFocus={onFocus}
              onBlur={onBlur}
            />
          </div>

          {/* Password error / success */}
          {pwError && (
            <div style={{
              padding: '10px 14px',
              borderRadius: 10,
              backgroundColor: '#fef2f2',
              border: '1px solid #fecaca',
              color: '#dc2626',
              fontSize: 13,
            }}>
              {pwError}
            </div>
          )}
          {pwSuccess && (
            <div style={{
              padding: '10px 14px',
              borderRadius: 10,
              backgroundColor: '#f0fdf4',
              border: '1px solid #bbf7d0',
              color: '#16a34a',
              fontSize: 13,
            }}>
              {t('Password changed successfully!', 'تم تغيير كلمة المرور بنجاح!', 'Mot de passe changé avec succès !')}
            </div>
          )}

          {/* Submit button */}
          <button
            onClick={handleChangePassword}
            disabled={pwSaving}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              height: 42,
              borderRadius: 10,
              border: 'none',
              backgroundColor: '#EF4444',
              color: '#ffffff',
              fontSize: 14,
              fontWeight: 600,
              cursor: pwSaving ? 'not-allowed' : 'pointer',
              opacity: pwSaving ? 0.7 : 1,
              transition: 'all 0.2s',
              width: '100%',
              maxWidth: 240,
            }}
          >
            {pwSaving ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <Lock size={16} />
            )}
            <span>
              {pwSaving
                ? t('Changing...', 'جارٍ التغيير...', 'Modification...')
                : t('Change Password', 'تغيير كلمة المرور', 'Changer le mot de passe')}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
