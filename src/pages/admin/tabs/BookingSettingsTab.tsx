import { useState, useEffect, useCallback, useRef } from 'react';
import { Save, Loader2, Plus, X, Clock, CalendarOff } from 'lucide-react';
import { getBookingSettings, updateBookingSetting } from '../../../lib/supabase';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Label } from '../../../components/ui/label';
import { Skeleton } from '../../../components/ui/skeleton';
import { Switch } from '../../../components/ui/switch';
import { Badge } from '../../../components/ui/badge';
import { useSettings } from '../../../contexts/SettingsContext';

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export default function BookingSettingsTab() {
  const { t } = useSettings();
  const mountedRef = useRef(true);

  const [settings, setSettings] = useState<Record<string, unknown>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // Cleanup on unmount
  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; };
  }, []);

  // Local inputs for adding time slots and blackout dates
  const [newTimeSlot, setNewTimeSlot] = useState('');
  const [newBlackoutDate, setNewBlackoutDate] = useState('');

  // ---------- fetch ----------

  const fetchData = useCallback(async () => {
    if (!mountedRef.current) return;
    try {
      setLoading(true);
      setError(null);
      const data = await getBookingSettings();
      if (!mountedRef.current) return;
      setSettings({
        open_time: data.open_time ?? '08:00',
        close_time: data.close_time ?? '18:00',
        time_slots: data.time_slots ?? [],
        default_capacity: data.default_capacity ?? 20,
        advance_booking_hours: data.advance_booking_hours ?? 24,
        blackout_dates: data.blackout_dates ?? [],
        cancellation_policy_hours: data.cancellation_policy_hours ?? 48,
        auto_confirmation: data.auto_confirmation ?? false,
      });
    } catch (err: unknown) {
      const e = err instanceof Error ? err : null;
      if (e?.name === 'AbortError' || e?.message?.includes('aborted')) return;
      if (!mountedRef.current) return;
      setError(e?.message || t('Failed to load booking settings', 'فشل تحميل إعدادات الحجز', 'Échec du chargement des paramètres de réservation'));
    } finally {
      if (mountedRef.current) {
        setLoading(false);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- mount-only fetch; `t` only used for error message
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // ---------- helpers ----------

  const updateLocal = (key: string, value: unknown) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  const addTimeSlot = () => {
    if (!newTimeSlot) return;
    const slots = (settings.time_slots as string[]) || [];
    if (slots.includes(newTimeSlot)) return;
    updateLocal('time_slots', [...slots, newTimeSlot].sort());
    setNewTimeSlot('');
  };

  const removeTimeSlot = (slot: string) => {
    updateLocal('time_slots', ((settings.time_slots as string[]) || []).filter((s: string) => s !== slot));
  };

  const addBlackoutDate = () => {
    if (!newBlackoutDate) return;
    const dates = (settings.blackout_dates as string[]) || [];
    if (dates.includes(newBlackoutDate)) return;
    updateLocal('blackout_dates', [...dates, newBlackoutDate].sort());
    setNewBlackoutDate('');
  };

  const removeBlackoutDate = (date: string) => {
    updateLocal('blackout_dates', ((settings.blackout_dates as string[]) || []).filter((d: string) => d !== date));
  };

  // ---------- save ----------

  const handleSave = async () => {
    try {
      setSaving(true);
      setError(null);
      setSuccess(false);

      const keys = [
        'open_time',
        'close_time',
        'time_slots',
        'default_capacity',
        'advance_booking_hours',
        'blackout_dates',
        'cancellation_policy_hours',
        'auto_confirmation',
      ];

      await Promise.all(
        keys.map((key) => updateBookingSetting(key, settings[key] as string | number | boolean | null)),
      );

      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      setError(message || t('Failed to save settings', 'فشل حفظ الإعدادات', 'Échec de l\'enregistrement des paramètres'));
    } finally {
      setSaving(false);
    }
  };

  // ---------- render ----------

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-32 w-full rounded-lg" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold" style={{ color: '#111827' }}>
            {t('Booking Settings', 'إعدادات الحجز', 'Paramètres de réservation')}
          </h2>
          <p className="text-sm mt-1" style={{ color: '#6B7280' }}>
            {t(
              'Configure booking behavior, time slots, and policies.',
              'تكوين سلوك الحجز والفترات الزمنية والسياسات.',
              'Configurer le comportement des réservations, les créneaux horaires et les politiques.',
            )}
          </p>
        </div>
        <Button
          onClick={handleSave}
          disabled={saving}
          className="gap-2"
          style={{ backgroundColor: '#FF5533', color: '#FFFFFF' }}
          onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = '#e64a2b'; }}
          onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = '#FF5533'; }}
        >
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          {saving ? t('Saving...', 'جارٍ الحفظ...', 'Enregistrement...') : t('Save All Settings', 'حفظ جميع الإعدادات', 'Enregistrer tous les paramètres')}
        </Button>
      </div>

      {/* Error / Success */}
      {error && (
        <div
          className="px-4 py-3 rounded-lg text-sm"
          style={{ backgroundColor: '#fef2f2', border: '1px solid #fecaca', color: '#b91c1c' }}
        >
          {error}
          <button
            onClick={() => setError(null)}
            className="ml-2 underline"
          >
            {t('Dismiss', 'إغلاق', 'Fermer')}
          </button>
        </div>
      )}
      {success && (
        <div
          className="px-4 py-3 rounded-lg text-sm"
          style={{ backgroundColor: '#f0fdf4', border: '1px solid #bbf7d0', color: '#15803d' }}
        >
          {t('Booking settings saved successfully.', 'تم حفظ إعدادات الحجز بنجاح.', 'Paramètres de réservation enregistrés avec succès.')}
        </div>
      )}

      {/* Operating Hours */}
      <div className="rounded-lg p-6" style={{ backgroundColor: '#FFFFFF', border: '1px solid #E5E7EB' }}>
        <div className="flex items-center gap-2 mb-4">
          <Clock className="h-5 w-5" style={{ color: '#6B7280' }} />
          <h3 className="text-lg font-semibold" style={{ color: '#111827' }}>
            {t('Operating Hours', 'ساعات العمل', 'Heures d\'ouverture')}
          </h3>
        </div>
        <div className="grid gap-4" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))' }}>
          <div className="grid gap-2">
            <Label htmlFor="bs-open">{t('Opening Time', 'وقت الفتح', 'Heure d\'ouverture')}</Label>
            <Input
              id="bs-open"
              type="time"
              value={(settings.open_time as string) || ''}
              onChange={(e) => updateLocal('open_time', e.target.value)}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="bs-close">{t('Closing Time', 'وقت الإغلاق', 'Heure de fermeture')}</Label>
            <Input
              id="bs-close"
              type="time"
              value={(settings.close_time as string) || ''}
              onChange={(e) => updateLocal('close_time', e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Time Slots */}
      <div className="rounded-lg p-6" style={{ backgroundColor: '#FFFFFF', border: '1px solid #E5E7EB' }}>
        <h3 className="text-lg font-semibold mb-4" style={{ color: '#111827' }}>
          {t('Time Slots', 'الفترات الزمنية', 'Créneaux horaires')}
        </h3>
        <p className="text-sm mb-3" style={{ color: '#6B7280' }}>
          {t(
            'Define available booking time slots. Visitors will select from these options.',
            'حدد الفترات الزمنية المتاحة للحجز. سيختار الزوار من هذه الخيارات.',
            'Définir les créneaux horaires disponibles. Les visiteurs choisiront parmi ces options.',
          )}
        </p>

        <div className="flex flex-wrap gap-2 mb-4">
          {((settings.time_slots as string[]) || []).length === 0 ? (
            <p className="text-sm" style={{ color: '#9CA3AF' }}>
              {t('No time slots configured.', 'لم يتم تكوين فترات زمنية.', 'Aucun créneau horaire configuré.')}
            </p>
          ) : (
            ((settings.time_slots as string[]) || []).map((slot) => (
              <Badge key={slot} variant="secondary" className="gap-1 text-sm py-1 px-3">
                {slot}
                <button
                  onClick={() => removeTimeSlot(slot)}
                  className="ml-1"
                  style={{ color: '#6B7280' }}
                  onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.color = '#dc2626'; }}
                  onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.color = '#6B7280'; }}
                >
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            ))
          )}
        </div>

        <div className="flex gap-2 max-w-sm">
          <Input
            type="time"
            value={newTimeSlot}
            onChange={(e) => setNewTimeSlot(e.target.value)}
            placeholder={t('Select time', 'اختر الوقت', 'Sélectionner l\'heure')}
          />
          <Button
            variant="outline"
            size="sm"
            onClick={addTimeSlot}
            disabled={!newTimeSlot}
            className="gap-1"
            style={{ borderColor: '#E5E7EB' }}
          >
            <Plus className="h-4 w-4" />
            {t('Add', 'إضافة', 'Ajouter')}
          </Button>
        </div>
      </div>

      {/* Capacity & Advance Booking */}
      <div className="rounded-lg p-6" style={{ backgroundColor: '#FFFFFF', border: '1px solid #E5E7EB' }}>
        <h3 className="text-lg font-semibold mb-4" style={{ color: '#111827' }}>
          {t('Capacity & Booking Rules', 'السعة وقواعد الحجز', 'Capacité et règles de réservation')}
        </h3>
        <div className="grid gap-4" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))' }}>
          <div className="grid gap-2">
            <Label htmlFor="bs-capacity">{t('Default Capacity per Slot', 'السعة الافتراضية لكل فترة', 'Capacité par défaut par créneau')}</Label>
            <Input
              id="bs-capacity"
              type="number"
              min={1}
              value={(settings.default_capacity as number) ?? ''}
              onChange={(e) => updateLocal('default_capacity', parseInt(e.target.value) || 1)}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="bs-advance">{t('Advance Booking (hours)', 'الحجز المسبق (ساعات)', 'Réservation anticipée (heures)')}</Label>
            <Input
              id="bs-advance"
              type="number"
              min={0}
              value={(settings.advance_booking_hours as number) ?? ''}
              onChange={(e) => updateLocal('advance_booking_hours', parseInt(e.target.value) || 0)}
            />
            <p className="text-xs" style={{ color: '#9CA3AF' }}>
              {t(
                'Minimum hours before a tour that a booking can be made.',
                'الحد الأدنى من الساعات قبل الجولة لإمكانية الحجز.',
                'Nombre minimum d\'heures avant une visite pour effectuer une réservation.',
              )}
            </p>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="bs-cancel">{t('Cancellation Policy (hours)', 'سياسة الإلغاء (ساعات)', 'Politique d\'annulation (heures)')}</Label>
            <Input
              id="bs-cancel"
              type="number"
              min={0}
              value={(settings.cancellation_policy_hours as number) ?? ''}
              onChange={(e) => updateLocal('cancellation_policy_hours', parseInt(e.target.value) || 0)}
            />
            <p className="text-xs" style={{ color: '#9CA3AF' }}>
              {t(
                'Hours before tour start when cancellation is allowed.',
                'الساعات قبل بدء الجولة التي يُسمح فيها بالإلغاء.',
                'Heures avant le début de la visite pendant lesquelles l\'annulation est autorisée.',
              )}
            </p>
          </div>
        </div>
      </div>

      {/* Auto-confirmation */}
      <div className="rounded-lg p-6" style={{ backgroundColor: '#FFFFFF', border: '1px solid #E5E7EB' }}>
        <h3 className="text-lg font-semibold mb-4" style={{ color: '#111827' }}>
          {t('Auto-confirmation', 'التأكيد التلقائي', 'Confirmation automatique')}
        </h3>
        <div className="flex items-center gap-3">
          <Switch
            id="bs-auto-confirm"
            checked={!!settings.auto_confirmation}
            onCheckedChange={(checked) => updateLocal('auto_confirmation', checked)}
          />
          <div>
            <Label htmlFor="bs-auto-confirm" className="cursor-pointer">
              {t('Automatically confirm bookings', 'تأكيد الحجوزات تلقائيًا', 'Confirmer automatiquement les réservations')}
            </Label>
            <p className="text-xs mt-0.5" style={{ color: '#9CA3AF' }}>
              {t(
                'When enabled, new bookings are confirmed immediately without manual review.',
                'عند التمكين، يتم تأكيد الحجوزات الجديدة فورًا دون مراجعة يدوية.',
                'Lorsqu\'activé, les nouvelles réservations sont confirmées immédiatement sans examen manuel.',
              )}
            </p>
          </div>
        </div>
      </div>

      {/* Blackout Dates */}
      <div className="rounded-lg p-6" style={{ backgroundColor: '#FFFFFF', border: '1px solid #E5E7EB' }}>
        <div className="flex items-center gap-2 mb-4">
          <CalendarOff className="h-5 w-5" style={{ color: '#6B7280' }} />
          <h3 className="text-lg font-semibold" style={{ color: '#111827' }}>
            {t('Blackout Dates', 'تواريخ الحظر', 'Dates bloquées')}
          </h3>
        </div>
        <p className="text-sm mb-3" style={{ color: '#6B7280' }}>
          {t(
            'Days when no bookings are accepted (holidays, maintenance, etc.).',
            'الأيام التي لا تُقبل فيها الحجوزات (العطل، الصيانة، إلخ).',
            'Jours où aucune réservation n\'est acceptée (jours fériés, maintenance, etc.).',
          )}
        </p>

        <div className="flex flex-wrap gap-2 mb-4">
          {((settings.blackout_dates as string[]) || []).length === 0 ? (
            <p className="text-sm" style={{ color: '#9CA3AF' }}>
              {t('No blackout dates configured.', 'لم يتم تكوين تواريخ حظر.', 'Aucune date bloquée configurée.')}
            </p>
          ) : (
            ((settings.blackout_dates as string[]) || []).map((date) => (
              <Badge key={date} variant="secondary" className="gap-1 text-sm py-1 px-3">
                {date}
                <button
                  onClick={() => removeBlackoutDate(date)}
                  className="ml-1"
                  style={{ color: '#6B7280' }}
                  onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.color = '#dc2626'; }}
                  onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.color = '#6B7280'; }}
                >
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            ))
          )}
        </div>

        <div className="flex gap-2 max-w-sm">
          <Input
            type="date"
            value={newBlackoutDate}
            onChange={(e) => setNewBlackoutDate(e.target.value)}
          />
          <Button
            variant="outline"
            size="sm"
            onClick={addBlackoutDate}
            disabled={!newBlackoutDate}
            className="gap-1"
            style={{ borderColor: '#E5E7EB' }}
          >
            <Plus className="h-4 w-4" />
            {t('Add', 'إضافة', 'Ajouter')}
          </Button>
        </div>
      </div>
    </div>
  );
}
