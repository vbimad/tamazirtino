import { useState, useEffect, useCallback, useRef } from 'react';
import {
  Bot, Save, Loader2, Eye, EyeOff, MessageSquare, Palette, Settings2, Sparkles, Info,
} from 'lucide-react';
import { getAdminSiteSettings, updateSiteSetting } from '../../../lib/supabase';
import { useSettings } from '../../../contexts/SettingsContext';
import { toast } from 'sonner';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const inputFocusHandler = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
  e.currentTarget.style.borderColor = '#FF5533';
  e.currentTarget.style.boxShadow = '0 0 0 3px rgba(255, 85, 51, 0.1)';
};
const inputBlurHandler = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
  e.currentTarget.style.borderColor = '#E5E7EB';
  e.currentTarget.style.boxShadow = 'none';
};

const PRESET_COLORS = [
  '#FF5533', '#3B82F6', '#10B981', '#8B5CF6', '#F59E0B', '#EF4444', '#06B6D4', '#EC4899',
];

const AI_PROVIDERS = [
  { value: 'openai', label: 'OpenAI' },
  { value: 'anthropic', label: 'Anthropic (Claude)' },
  { value: 'gemini', label: 'Google Gemini' },
  { value: 'custom', label: 'Custom' },
];

// ---------------------------------------------------------------------------
// Section Card wrapper
// ---------------------------------------------------------------------------

function SectionCard({
  icon: Icon,
  titleEn,
  titleAr,
  children,
  onSave,
  saving,
  t,
}: {
  icon: React.ElementType;
  titleEn: string;
  titleAr: string;
  children: React.ReactNode;
  onSave: () => void;
  saving: boolean;
  t: (en: string, ar: string, fr?: string) => string;
}) {
  return (
    <div
      style={{
        backgroundColor: '#FFFFFF',
        border: '1px solid #E5E7EB',
        borderRadius: 16,
        overflow: 'hidden',
      }}
    >
      {/* Section header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          padding: '16px 20px',
          borderBottom: '1px solid #F3F4F6',
          backgroundColor: '#FAFAFA',
        }}
      >
        <div
          style={{
            width: 36,
            height: 36,
            borderRadius: 10,
            backgroundColor: '#FF553314',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Icon size={18} style={{ color: '#FF5533' }} />
        </div>
        <h3 style={{ fontSize: 15, fontWeight: 600, color: '#111827', margin: 0 }}>
          {t(titleEn, titleAr)}
        </h3>
      </div>

      {/* Section body */}
      <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 16 }}>
        {children}
      </div>

      {/* Save button */}
      <div
        style={{
          padding: '12px 20px',
          borderTop: '1px solid #F3F4F6',
          display: 'flex',
          justifyContent: 'flex-end',
        }}
      >
        <button
          onClick={onSave}
          disabled={saving}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            padding: '8px 20px',
            backgroundColor: saving ? '#FDA4AF' : '#FF5533',
            color: '#FFFFFF',
            border: 'none',
            borderRadius: 8,
            fontSize: 13,
            fontWeight: 600,
            cursor: saving ? 'not-allowed' : 'pointer',
            transition: 'background-color 0.15s',
          }}
          onMouseEnter={(e) => { if (!saving) (e.currentTarget as HTMLElement).style.backgroundColor = '#E6442A'; }}
          onMouseLeave={(e) => { if (!saving) (e.currentTarget as HTMLElement).style.backgroundColor = '#FF5533'; }}
        >
          {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
          {t('Save', 'حفظ', 'Enregistrer')}
        </button>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

export default function ChatBotTab() {
  const { t, refreshSettings } = useSettings();
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; };
  }, []);

  const [loading, setLoading] = useState(true);
  const [savingSection, setSavingSection] = useState<string | null>(null);

  // Toggle
  const [enabled, setEnabled] = useState(false);

  // Provider
  const [provider, setProvider] = useState('openai');
  const [apiKey, setApiKey] = useState('');
  const [showApiKey, setShowApiKey] = useState(false);
  const [model, setModel] = useState('gpt-4');

  // Agent / personality
  const [agentName, setAgentName] = useState('Tamazirtino Assistant');
  const [welcomeEn, setWelcomeEn] = useState('Hello! How can I help you plan your trip?');
  const [welcomeAr, setWelcomeAr] = useState('مرحبا! كيف يمكنني مساعدتك في التخطيط لرحلتك؟');
  const [systemPrompt, setSystemPrompt] = useState('');

  // Appearance
  const [chatColor, setChatColor] = useState('#FF5533');
  const [position, setPosition] = useState<'left' | 'right'>('right');

  // ---------- Load ----------

  const fetchSettings = useCallback(async () => {
    if (!mountedRef.current) return;
    try {
      setLoading(true);
      const data = await getAdminSiteSettings();
      if (!mountedRef.current) return;
      setEnabled(data.chatbot_enabled === 'true' || data.chatbot_enabled === true);
      setProvider((data.chatbot_provider as string) || 'openai');
      setApiKey((data.chatbot_api_key as string) || '');
      setModel((data.chatbot_model as string) || 'gpt-4');
      setAgentName((data.chatbot_agent_name as string) || 'Tamazirtino Assistant');
      setWelcomeEn((data.chatbot_welcome_en as string) || 'Hello! How can I help you plan your trip?');
      setWelcomeAr((data.chatbot_welcome_ar as string) || 'مرحبا! كيف يمكنني مساعدتك في التخطيط لرحلتك؟');
      setSystemPrompt((data.chatbot_system_prompt as string) || '');
      setChatColor((data.chatbot_color as string) || '#FF5533');
      setPosition(data.chatbot_position === 'left' ? 'left' : 'right');
    } catch (err: unknown) {
      const e = err instanceof Error ? err : null;
      if (e?.name === 'AbortError' || e?.message?.includes('aborted')) return;
      if (!mountedRef.current) return;
      toast.error(t('Failed to load chatbot settings', 'فشل تحميل إعدادات الشات بوت', 'Échec du chargement des paramètres du chatbot'));
    } finally {
      if (mountedRef.current) setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  // ---------- Save helpers ----------

  const saveMultiple = async (section: string, pairs: [string, string | number | boolean | null][]) => {
    setSavingSection(section);
    try {
      for (const [key, value] of pairs) {
        await updateSiteSetting(key, value);
      }
      await refreshSettings();
      toast.success(t('Settings saved successfully', 'تم حفظ الإعدادات بنجاح', 'Paramètres enregistrés avec succès'));
    } catch {
      toast.error(t('Failed to save settings', 'فشل حفظ الإعدادات', 'Échec de l\'enregistrement des paramètres'));
    } finally {
      setSavingSection(null);
    }
  };

  // ---------- Section save handlers ----------

  const saveToggle = () => saveMultiple('toggle', [['chatbot_enabled', enabled ? 'true' : 'false']]);

  const saveProvider = () =>
    saveMultiple('provider', [
      ['chatbot_provider', provider],
      ['chatbot_api_key', apiKey],
      ['chatbot_model', model],
    ]);

  const saveAgent = () =>
    saveMultiple('agent', [
      ['chatbot_agent_name', agentName],
      ['chatbot_welcome_en', welcomeEn],
      ['chatbot_welcome_ar', welcomeAr],
      ['chatbot_system_prompt', systemPrompt],
    ]);

  const saveAppearance = () =>
    saveMultiple('appearance', [
      ['chatbot_color', chatColor],
      ['chatbot_position', position],
    ]);

  // ---------- Loading ----------

  if (loading) {
    return (
      <div style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <div style={{ width: 240, height: 32, backgroundColor: '#F3F4F6', borderRadius: 8 }} />
        </div>
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} style={{ height: 180, backgroundColor: '#F3F4F6', borderRadius: 16 }} />
        ))}
      </div>
    );
  }

  // ---------- Render ----------

  return (
    <div style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Header */}
      <div>
        <h2 style={{ fontSize: 22, fontWeight: 700, color: '#111827', margin: 0 }}>
          {t('Chat Bot Settings', 'إعدادات الشات بوت', 'Paramètres du chatbot')}
        </h2>
        <p style={{ fontSize: 14, color: '#6B7280', margin: '4px 0 0 0' }}>
          {t(
            'Configure your AI chatbot assistant for smart customer support.',
            'قم بإعداد مساعد الشات بوت الذكي لدعم العملاء.',
            'Configurez votre assistant chatbot IA pour un support client intelligent.',
          )}
        </p>
      </div>

      {/* Info notice */}
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-start',
          gap: 12,
          padding: 16,
          backgroundColor: '#EFF6FF',
          border: '1px solid #BFDBFE',
          borderRadius: 12,
        }}
      >
        <Info size={18} style={{ color: '#3B82F6', marginTop: 2, flexShrink: 0 }} />
        <p style={{ fontSize: 13, color: '#1E40AF', margin: 0, lineHeight: '1.5' }}>
          {t(
            'Configure your AI chatbot assistant. Connect your preferred AI provider to enable smart customer support on your website.',
            'قم بإعداد مساعد الشات بوت الذكي. قم بربط مزود الذكاء الاصطناعي المفضل لديك لتمكين دعم العملاء الذكي على موقعك.',
            'Configurez votre assistant chatbot IA. Connectez votre fournisseur d\'IA préféré pour activer le support client intelligent sur votre site web.',
          )}
        </p>
      </div>

      {/* 1. Enable/Disable */}
      <SectionCard
        icon={Bot}
        titleEn="Enable / Disable Chatbot"
        titleAr="تفعيل / تعطيل الشات بوت"
        onSave={saveToggle}
        saving={savingSection === 'toggle'}
        t={t}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <p style={{ fontSize: 14, fontWeight: 500, color: '#374151', margin: 0 }}>
              {t('Show chatbot widget on frontend', 'عرض أداة الشات بوت على الواجهة', 'Afficher le widget chatbot sur le site')}
            </p>
            <p style={{ fontSize: 12, color: '#9CA3AF', margin: '4px 0 0 0' }}>
              {t('When enabled, visitors will see the chat widget.', 'عند التفعيل، سيرى الزوار أداة المحادثة.', 'Lorsqu\'activé, les visiteurs verront le widget de chat.')}
            </p>
          </div>
          <button
            onClick={() => setEnabled(!enabled)}
            style={{
              width: 52,
              height: 28,
              borderRadius: 14,
              border: 'none',
              cursor: 'pointer',
              backgroundColor: enabled ? '#FF5533' : '#D1D5DB',
              position: 'relative',
              transition: 'background-color 0.2s',
            }}
          >
            <span
              style={{
                position: 'absolute',
                top: 3,
                left: enabled ? 27 : 3,
                width: 22,
                height: 22,
                borderRadius: '50%',
                backgroundColor: '#FFFFFF',
                boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
                transition: 'left 0.2s',
              }}
            />
          </button>
        </div>
      </SectionCard>

      {/* 2. AI Provider Configuration */}
      <SectionCard
        icon={Settings2}
        titleEn="AI Provider Configuration"
        titleAr="إعدادات مزود الذكاء الاصطناعي"
        onSave={saveProvider}
        saving={savingSection === 'provider'}
        t={t}
      >
        {/* Provider select */}
        <div>
          <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: '#374151', marginBottom: 6 }}>
            {t('AI Provider', 'مزود الذكاء الاصطناعي', 'Fournisseur d\'IA')}
          </label>
          <select
            value={provider}
            onChange={(e) => setProvider(e.target.value)}
            style={{
              width: '100%',
              padding: '8px 12px',
              border: '1px solid #E5E7EB',
              borderRadius: 8,
              fontSize: 14,
              outline: 'none',
              backgroundColor: '#FFFFFF',
              boxSizing: 'border-box',
            }}
            onFocus={inputFocusHandler}
            onBlur={inputBlurHandler}
          >
            {AI_PROVIDERS.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </select>
        </div>

        {/* API Key */}
        <div>
          <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: '#374151', marginBottom: 6 }}>
            {t('API Key', 'مفتاح API', 'Clé API')}
          </label>
          <div style={{ position: 'relative' }}>
            <input
              type={showApiKey ? 'text' : 'password'}
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder={t('Enter your API key...', 'أدخل مفتاح API الخاص بك...', 'Entrez votre clé API...')}
              style={{
                width: '100%',
                padding: '8px 40px 8px 12px',
                border: '1px solid #E5E7EB',
                borderRadius: 8,
                fontSize: 14,
                outline: 'none',
                boxSizing: 'border-box',
              }}
              onFocus={inputFocusHandler}
              onBlur={inputBlurHandler}
            />
            <button
              type="button"
              onClick={() => setShowApiKey(!showApiKey)}
              style={{
                position: 'absolute',
                right: 8,
                top: '50%',
                transform: 'translateY(-50%)',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                color: '#9CA3AF',
                padding: 4,
                display: 'flex',
              }}
            >
              {showApiKey ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>

        {/* Model */}
        <div>
          <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: '#374151', marginBottom: 6 }}>
            {t('Model Name', 'اسم النموذج', 'Nom du modèle')}
          </label>
          <input
            type="text"
            value={model}
            onChange={(e) => setModel(e.target.value)}
            placeholder={t('e.g. gpt-4, claude-3-sonnet', 'مثال: gpt-4, claude-3-sonnet', 'ex. gpt-4, claude-3-sonnet')}
            style={{
              width: '100%',
              padding: '8px 12px',
              border: '1px solid #E5E7EB',
              borderRadius: 8,
              fontSize: 14,
              outline: 'none',
              boxSizing: 'border-box',
            }}
            onFocus={inputFocusHandler}
            onBlur={inputBlurHandler}
          />
        </div>
      </SectionCard>

      {/* 3. Agent / Personality */}
      <SectionCard
        icon={Sparkles}
        titleEn="Agent / Personality Settings"
        titleAr="إعدادات الوكيل / الشخصية"
        onSave={saveAgent}
        saving={savingSection === 'agent'}
        t={t}
      >
        {/* Agent name */}
        <div>
          <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: '#374151', marginBottom: 6 }}>
            {t('Agent Name', 'اسم الوكيل', 'Nom de l\'agent')}
          </label>
          <input
            type="text"
            value={agentName}
            onChange={(e) => setAgentName(e.target.value)}
            placeholder="Tamazirtino Assistant"
            style={{
              width: '100%',
              padding: '8px 12px',
              border: '1px solid #E5E7EB',
              borderRadius: 8,
              fontSize: 14,
              outline: 'none',
              boxSizing: 'border-box',
            }}
            onFocus={inputFocusHandler}
            onBlur={inputBlurHandler}
          />
        </div>

        {/* Welcome messages EN + AR */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: '#374151', marginBottom: 6 }}>
              {t('Welcome Message (English)', 'رسالة الترحيب (إنجليزي)', 'Message d\'accueil (Anglais)')}
            </label>
            <textarea
              value={welcomeEn}
              onChange={(e) => setWelcomeEn(e.target.value)}
              rows={3}
              style={{
                width: '100%',
                padding: '8px 12px',
                border: '1px solid #E5E7EB',
                borderRadius: 8,
                fontSize: 14,
                resize: 'none',
                outline: 'none',
                boxSizing: 'border-box',
              }}
              onFocus={inputFocusHandler}
              onBlur={inputBlurHandler}
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: '#374151', marginBottom: 6 }}>
              {t('Welcome Message (Arabic)', 'رسالة الترحيب (عربي)', 'Message d\'accueil (Arabe)')}
            </label>
            <textarea
              value={welcomeAr}
              onChange={(e) => setWelcomeAr(e.target.value)}
              rows={3}
              dir="rtl"
              style={{
                width: '100%',
                padding: '8px 12px',
                border: '1px solid #E5E7EB',
                borderRadius: 8,
                fontSize: 14,
                resize: 'none',
                outline: 'none',
                boxSizing: 'border-box',
              }}
              onFocus={inputFocusHandler}
              onBlur={inputBlurHandler}
            />
          </div>
        </div>

        {/* System prompt */}
        <div>
          <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: '#374151', marginBottom: 6 }}>
            {t('System Prompt / Instructions', 'تعليمات النظام', 'Prompt système / Instructions')}
          </label>
          <p style={{ fontSize: 12, color: '#9CA3AF', marginBottom: 6 }}>
            {t('Define how the AI should behave and respond to customers.', 'حدد كيف يجب أن يتصرف الذكاء الاصطناعي ويستجيب للعملاء.', 'Définir comment l\'IA doit se comporter et répondre aux clients.')}
          </p>
          <textarea
            value={systemPrompt}
            onChange={(e) => setSystemPrompt(e.target.value)}
            rows={5}
            placeholder={t(
              'You are a helpful travel assistant for Tamazirtino. Help customers plan their trips, answer questions about tours, and provide booking information...',
              'أنت مساعد سفر مفيد لـ Tamazirtino. ساعد العملاء في التخطيط لرحلاتهم، وأجب عن أسئلة حول الجولات، وقدم معلومات الحجز...',
              'Vous êtes un assistant de voyage utile pour Tamazirtino. Aidez les clients à planifier leurs voyages, répondez aux questions sur les visites et fournissez des informations de réservation...',
            )}
            style={{
              width: '100%',
              padding: '8px 12px',
              border: '1px solid #E5E7EB',
              borderRadius: 8,
              fontSize: 14,
              resize: 'vertical',
              outline: 'none',
              boxSizing: 'border-box',
              minHeight: 100,
            }}
            onFocus={inputFocusHandler}
            onBlur={inputBlurHandler}
          />
        </div>
      </SectionCard>

      {/* 4. Appearance */}
      <SectionCard
        icon={Palette}
        titleEn="Appearance"
        titleAr="المظهر"
        onSave={saveAppearance}
        saving={savingSection === 'appearance'}
        t={t}
      >
        {/* Color */}
        <div>
          <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: '#374151', marginBottom: 8 }}>
            {t('Widget Color', 'لون الأداة', 'Couleur du widget')}
          </label>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            {/* Preset colors */}
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {PRESET_COLORS.map((color) => (
                <button
                  key={color}
                  onClick={() => setChatColor(color)}
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 8,
                    backgroundColor: color,
                    border: chatColor === color ? '3px solid #111827' : '2px solid #E5E7EB',
                    cursor: 'pointer',
                    transition: 'transform 0.15s, border-color 0.15s',
                    transform: chatColor === color ? 'scale(1.1)' : 'scale(1)',
                  }}
                  title={color}
                />
              ))}
            </div>
            {/* Custom color input */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <input
                type="color"
                value={chatColor}
                onChange={(e) => setChatColor(e.target.value)}
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 8,
                  border: '1px solid #E5E7EB',
                  cursor: 'pointer',
                  padding: 2,
                }}
              />
              <input
                type="text"
                value={chatColor}
                onChange={(e) => setChatColor(e.target.value)}
                style={{
                  width: 90,
                  padding: '6px 10px',
                  border: '1px solid #E5E7EB',
                  borderRadius: 8,
                  fontSize: 13,
                  fontFamily: 'monospace',
                  outline: 'none',
                  boxSizing: 'border-box',
                }}
                onFocus={inputFocusHandler}
                onBlur={inputBlurHandler}
              />
            </div>
          </div>
        </div>

        {/* Position */}
        <div>
          <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: '#374151', marginBottom: 8 }}>
            {t('Widget Position', 'موضع الأداة', 'Position du widget')}
          </label>
          <div style={{ display: 'flex', gap: 12 }}>
            {(['left', 'right'] as const).map((pos) => (
              <label
                key={pos}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '10px 20px',
                  border: position === pos ? '2px solid #FF5533' : '1px solid #E5E7EB',
                  borderRadius: 10,
                  cursor: 'pointer',
                  backgroundColor: position === pos ? '#FFF5F3' : '#FFFFFF',
                  transition: 'all 0.15s',
                }}
              >
                <input
                  type="radio"
                  name="chatbot_position"
                  value={pos}
                  checked={position === pos}
                  onChange={() => setPosition(pos)}
                  style={{ accentColor: '#FF5533' }}
                />
                <span style={{ fontSize: 14, fontWeight: 500, color: '#374151' }}>
                  {pos === 'left' ? t('Left', 'يسار', 'Gauche') : t('Right', 'يمين', 'Droite')}
                </span>
              </label>
            ))}
          </div>
        </div>

        {/* Preview */}
        <div>
          <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: '#374151', marginBottom: 8 }}>
            {t('Preview', 'معاينة', 'Aperçu')}
          </label>
          <div
            style={{
              position: 'relative',
              height: 120,
              backgroundColor: '#F9FAFB',
              border: '1px solid #E5E7EB',
              borderRadius: 12,
              overflow: 'hidden',
            }}
          >
            {/* Fake chat bubble */}
            <div
              style={{
                position: 'absolute',
                bottom: 16,
                ...(position === 'right' ? { right: 16 } : { left: 16 }),
                width: 52,
                height: 52,
                borderRadius: '50%',
                backgroundColor: chatColor,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                transition: 'all 0.3s',
              }}
            >
              <MessageSquare size={24} style={{ color: '#FFFFFF' }} />
            </div>
          </div>
        </div>
      </SectionCard>
    </div>
  );
}
