import { useState, useEffect, useMemo, useCallback, CSSProperties } from 'react';
import {
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  format,
  addMonths,
  subMonths,
  isSameDay,
  isSameMonth,
  isToday,
  getDay,
} from 'date-fns';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { getBookings } from '../../../lib/supabase';
import type { Booking } from '../../../types';
import StatusBadge from '../components/StatusBadge';
import { useSettings } from '../../../contexts/SettingsContext';

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const WEEKDAYS_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const WEEKDAYS_AR = [
  '\u0627\u0644\u0623\u062D\u062F',
  '\u0627\u0644\u0627\u062B\u0646\u064A\u0646',
  '\u0627\u0644\u062B\u0644\u0627\u062B\u0627\u0621',
  '\u0627\u0644\u0623\u0631\u0628\u0639\u0627\u0621',
  '\u0627\u0644\u062E\u0645\u064A\u0633',
  '\u0627\u0644\u062C\u0645\u0639\u0629',
  '\u0627\u0644\u0633\u0628\u062A',
];

// Colors
const ORANGE = '#FF5533';
const HEADING = '#111827';
const SECONDARY = '#6B7280';
const BORDER = '#E5E7EB';
const CARD_BG = '#FFFFFF';

const STATUS_COLORS: Record<string, { dot: string; text: string }> = {
  confirmed: { dot: '#10B981', text: '#047857' },
  pending: { dot: '#F59E0B', text: '#B45309' },
  cancelled: { dot: '#EF4444', text: '#B91C1C' },
  completed: { dot: '#3B82F6', text: '#1D4ED8' },
};

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface DayBookingCounts {
  confirmed: number;
  pending: number;
  cancelled: number;
  completed: number;
  total: number;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export default function CalendarTab() {
  const { t, currency } = useSettings();

  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [hoveredBtn, setHoveredBtn] = useState<string | null>(null);

  const WEEKDAYS = t(WEEKDAYS_EN.join(','), WEEKDAYS_AR.join(','), 'Dim,Lun,Mar,Mer,Jeu,Ven,Sam').split(',');

  // -----------------------------------------------------------------------
  // Data fetching
  // -----------------------------------------------------------------------

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const data = await getBookings();
        if (!cancelled) setBookings(data);
      } catch (err: unknown) {
        const e = err instanceof Error ? err : null;
        if (e?.name === 'AbortError' || e?.message?.includes('aborted')) return;
        if (!cancelled) setError(e?.message || t('Failed to load bookings', '\u0641\u0634\u0644 \u0641\u064A \u062A\u062D\u0645\u064A\u0644 \u0627\u0644\u062D\u062C\u0648\u0632\u0627\u062A', '\u00c9chec du chargement des r\u00e9servations'));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- mount-only fetch; `t` only used for error message
  }, []);

  // -----------------------------------------------------------------------
  // Calendar day cells
  // -----------------------------------------------------------------------

  const calendarDays = useMemo(() => {
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(currentMonth);
    const days = eachDayOfInterval({ start: monthStart, end: monthEnd });

    // Pad the start with empty cells for alignment
    const startDayOfWeek = getDay(monthStart);
    const paddedDays: (Date | null)[] = Array.from({ length: startDayOfWeek }, () => null);
    paddedDays.push(...days);

    // Pad the end to complete the grid row
    while (paddedDays.length % 7 !== 0) {
      paddedDays.push(null);
    }

    return paddedDays;
  }, [currentMonth]);

  // -----------------------------------------------------------------------
  // Booking counts by date
  // -----------------------------------------------------------------------

  const bookingsByDate = useMemo(() => {
    const map = new Map<string, DayBookingCounts>();
    for (const booking of bookings) {
      const dateKey = booking.date;
      if (!map.has(dateKey)) {
        map.set(dateKey, { confirmed: 0, pending: 0, cancelled: 0, completed: 0, total: 0 });
      }
      const counts = map.get(dateKey)!;
      counts.total += 1;
      if (booking.status === 'confirmed') counts.confirmed += 1;
      else if (booking.status === 'pending') counts.pending += 1;
      else if (booking.status === 'cancelled') counts.cancelled += 1;
      else if (booking.status === 'completed') counts.completed += 1;
    }
    return map;
  }, [bookings]);

  // -----------------------------------------------------------------------
  // Selected date bookings
  // -----------------------------------------------------------------------

  const selectedDateBookings = useMemo(() => {
    if (!selectedDate) return [];
    const dateStr = format(selectedDate, 'yyyy-MM-dd');
    return bookings.filter((b) => b.date === dateStr);
  }, [bookings, selectedDate]);

  // -----------------------------------------------------------------------
  // Navigation
  // -----------------------------------------------------------------------

  const prevMonth = useCallback(() => setCurrentMonth((m) => subMonths(m, 1)), []);
  const nextMonth = useCallback(() => setCurrentMonth((m) => addMonths(m, 1)), []);

  // -----------------------------------------------------------------------
  // Styles
  // -----------------------------------------------------------------------

  const gridStyle: CSSProperties = {
    display: 'grid',
    gridTemplateColumns: 'repeat(7, 1fr)',
    gap: '1px',
  };

  const navBtnBase: CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    height: 36,
    width: 36,
    borderRadius: 8,
    border: `1px solid ${BORDER}`,
    backgroundColor: CARD_BG,
    color: SECONDARY,
    cursor: 'pointer',
    transition: 'background-color 0.15s',
  };

  const navBtnHover: CSSProperties = {
    ...navBtnBase,
    backgroundColor: '#F9FAFB',
  };

  const todayBtnBase: CSSProperties = {
    borderRadius: 8,
    border: `1px solid ${BORDER}`,
    backgroundColor: CARD_BG,
    padding: '6px 12px',
    fontSize: 14,
    fontWeight: 500,
    color: SECONDARY,
    cursor: 'pointer',
    transition: 'background-color 0.15s',
  };

  const todayBtnHover: CSSProperties = {
    ...todayBtnBase,
    backgroundColor: '#F9FAFB',
  };

  // -----------------------------------------------------------------------
  // Error state
  // -----------------------------------------------------------------------

  if (error) {
    return (
      <div style={{ padding: 24 }}>
        <div
          style={{
            borderRadius: 8,
            border: '1px solid #FECACA',
            backgroundColor: '#FEF2F2',
            padding: 16,
            fontSize: 14,
            color: '#B91C1C',
          }}
        >
          {error}
        </div>
      </div>
    );
  }

  // -----------------------------------------------------------------------
  // Loading state
  // -----------------------------------------------------------------------

  if (loading) {
    return (
      <div style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div
          style={{
            height: 40,
            width: 256,
            borderRadius: 8,
            backgroundColor: '#F3F4F6',
            animation: 'pulse 2s cubic-bezier(0.4,0,0.6,1) infinite',
          }}
        />
        <div
          style={{
            height: 500,
            borderRadius: 12,
            border: `1px solid ${BORDER}`,
            backgroundColor: '#F3F4F6',
            animation: 'pulse 2s cubic-bezier(0.4,0,0.6,1) infinite',
          }}
        />
      </div>
    );
  }

  // -----------------------------------------------------------------------
  // Render
  // -----------------------------------------------------------------------

  return (
    <div style={{ padding: 24 }}>
      <div
        style={{
          display: 'flex',
          flexDirection: 'row',
          gap: 24,
          flexWrap: 'wrap',
        }}
      >
        {/* ===== Calendar Grid ===== */}
        <div style={{ flex: 1, minWidth: 320 }}>
          {/* Month navigation */}
          <div
            style={{
              marginBottom: 16,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <h2 style={{ fontSize: 20, fontWeight: 700, color: HEADING, margin: 0 }}>
              {format(currentMonth, 'MMMM yyyy')}
            </h2>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <button
                onClick={prevMonth}
                style={hoveredBtn === 'prev' ? navBtnHover : navBtnBase}
                onMouseEnter={() => setHoveredBtn('prev')}
                onMouseLeave={() => setHoveredBtn(null)}
              >
                <ChevronLeft size={18} />
              </button>
              <button
                onClick={() => setCurrentMonth(new Date())}
                style={hoveredBtn === 'today' ? todayBtnHover : todayBtnBase}
                onMouseEnter={() => setHoveredBtn('today')}
                onMouseLeave={() => setHoveredBtn(null)}
              >
                {t('Today', '\u0627\u0644\u064A\u0648\u0645', "Aujourd'hui")}
              </button>
              <button
                onClick={nextMonth}
                style={hoveredBtn === 'next' ? navBtnHover : navBtnBase}
                onMouseEnter={() => setHoveredBtn('next')}
                onMouseLeave={() => setHoveredBtn(null)}
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>

          {/* Weekday headers - 7 columns */}
          <div
            style={{
              ...gridStyle,
              borderTopLeftRadius: 12,
              borderTopRightRadius: 12,
              border: `1px solid ${BORDER}`,
              backgroundColor: BORDER,
              overflow: 'hidden',
            }}
          >
            {WEEKDAYS.map((day) => (
              <div
                key={day}
                style={{
                  backgroundColor: '#F9FAFB',
                  padding: '8px',
                  textAlign: 'center',
                  fontSize: 11,
                  fontWeight: 600,
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  color: SECONDARY,
                }}
              >
                {day}
              </div>
            ))}
          </div>

          {/* Day cells - 7 columns */}
          <div
            style={{
              ...gridStyle,
              borderLeft: `1px solid ${BORDER}`,
              borderRight: `1px solid ${BORDER}`,
              borderBottom: `1px solid ${BORDER}`,
              borderBottomLeftRadius: 12,
              borderBottomRightRadius: 12,
              backgroundColor: BORDER,
              overflow: 'hidden',
            }}
          >
            {calendarDays.map((day, idx) => {
              if (!day) {
                return (
                  <div
                    key={`empty-${idx}`}
                    style={{
                      minHeight: 80,
                      backgroundColor: 'rgba(249,250,251,0.5)',
                    }}
                  />
                );
              }

              const dateKey = format(day, 'yyyy-MM-dd');
              const counts = bookingsByDate.get(dateKey);
              const isCurrentMonth = isSameMonth(day, currentMonth);
              const isTodayDate = isToday(day);
              const isSelected = selectedDate !== null && isSameDay(day, selectedDate);
              const isHovered = hoveredIdx === idx;

              const cellBg = isHovered
                ? '#F3F4F6'
                : isCurrentMonth
                  ? CARD_BG
                  : 'rgba(249,250,251,0.5)';

              const cellStyle: CSSProperties = {
                minHeight: 80,
                padding: 6,
                textAlign: 'left',
                backgroundColor: cellBg,
                cursor: 'pointer',
                transition: 'background-color 0.15s',
                border: 'none',
                outline: isSelected ? `2px solid ${ORANGE}` : 'none',
                outlineOffset: isSelected ? -2 : 0,
                display: 'flex',
                flexDirection: 'column',
                fontFamily: 'inherit',
              };

              const dayNumberStyle: CSSProperties = {
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                height: 24,
                width: 24,
                borderRadius: '50%',
                fontSize: 12,
                fontWeight: 500,
                backgroundColor: isTodayDate ? ORANGE : 'transparent',
                color: isTodayDate ? '#FFFFFF' : isCurrentMonth ? HEADING : '#9CA3AF',
              };

              return (
                <button
                  key={dateKey}
                  onClick={() => setSelectedDate(day)}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  style={cellStyle}
                >
                  <span style={dayNumberStyle}>{format(day, 'd')}</span>

                  {counts && counts.total > 0 && (
                    <div style={{ marginTop: 4, display: 'flex', flexDirection: 'column', gap: 2 }}>
                      {counts.confirmed > 0 && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                          <span
                            style={{
                              height: 6,
                              width: 6,
                              borderRadius: '50%',
                              backgroundColor: STATUS_COLORS.confirmed.dot,
                              flexShrink: 0,
                            }}
                          />
                          <span style={{ fontSize: 10, color: STATUS_COLORS.confirmed.text }}>
                            {counts.confirmed}
                          </span>
                        </div>
                      )}
                      {counts.pending > 0 && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                          <span
                            style={{
                              height: 6,
                              width: 6,
                              borderRadius: '50%',
                              backgroundColor: STATUS_COLORS.pending.dot,
                              flexShrink: 0,
                            }}
                          />
                          <span style={{ fontSize: 10, color: STATUS_COLORS.pending.text }}>
                            {counts.pending}
                          </span>
                        </div>
                      )}
                      {counts.cancelled > 0 && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                          <span
                            style={{
                              height: 6,
                              width: 6,
                              borderRadius: '50%',
                              backgroundColor: STATUS_COLORS.cancelled.dot,
                              flexShrink: 0,
                            }}
                          />
                          <span style={{ fontSize: 10, color: STATUS_COLORS.cancelled.text }}>
                            {counts.cancelled}
                          </span>
                        </div>
                      )}
                      {counts.completed > 0 && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                          <span
                            style={{
                              height: 6,
                              width: 6,
                              borderRadius: '50%',
                              backgroundColor: STATUS_COLORS.completed.dot,
                              flexShrink: 0,
                            }}
                          />
                          <span style={{ fontSize: 10, color: STATUS_COLORS.completed.text }}>
                            {counts.completed}
                          </span>
                        </div>
                      )}
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Legend */}
          <div
            style={{
              marginTop: 12,
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              gap: 16,
              fontSize: 12,
              color: SECONDARY,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span
                style={{
                  height: 10,
                  width: 10,
                  borderRadius: '50%',
                  backgroundColor: STATUS_COLORS.confirmed.dot,
                }}
              />
              {t('Confirmed', '\u0645\u0624\u0643\u062F', 'Confirm\u00e9')}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span
                style={{
                  height: 10,
                  width: 10,
                  borderRadius: '50%',
                  backgroundColor: STATUS_COLORS.pending.dot,
                }}
              />
              {t('Pending', '\u0642\u064A\u062F \u0627\u0644\u0627\u0646\u062A\u0638\u0627\u0631', 'En attente')}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span
                style={{
                  height: 10,
                  width: 10,
                  borderRadius: '50%',
                  backgroundColor: STATUS_COLORS.cancelled.dot,
                }}
              />
              {t('Cancelled', '\u0645\u0644\u063A\u0649', 'Annul\u00e9')}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span
                style={{
                  height: 10,
                  width: 10,
                  borderRadius: '50%',
                  backgroundColor: STATUS_COLORS.completed.dot,
                }}
              />
              {t('Completed', '\u0645\u0643\u062A\u0645\u0644', 'Termin\u00e9')}
            </div>
          </div>
        </div>

        {/* ===== Side Panel - Bookings for selected date ===== */}
        {selectedDate && (
          <div style={{ width: 384, flexShrink: 0, maxWidth: '100%' }}>
            <div
              style={{
                borderRadius: 12,
                border: `1px solid ${BORDER}`,
                backgroundColor: CARD_BG,
                overflow: 'hidden',
              }}
            >
              {/* Panel header */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  borderBottom: `1px solid ${BORDER}`,
                  padding: '12px 16px',
                }}
              >
                <div>
                  <h3 style={{ fontSize: 14, fontWeight: 600, color: HEADING, margin: 0 }}>
                    {format(selectedDate, 'EEEE, MMM d, yyyy')}
                  </h3>
                  <p style={{ fontSize: 12, color: SECONDARY, margin: '2px 0 0' }}>
                    {selectedDateBookings.length}{' '}
                    {t(
                      selectedDateBookings.length !== 1 ? 'bookings' : 'booking',
                      selectedDateBookings.length !== 1 ? '\u062D\u062C\u0648\u0632\u0627\u062A' : '\u062D\u062C\u0632',
                      selectedDateBookings.length !== 1 ? 'r\u00e9servations' : 'r\u00e9servation',
                    )}
                  </p>
                </div>
                <button
                  onClick={() => setSelectedDate(null)}
                  style={{
                    borderRadius: 8,
                    padding: 6,
                    color: '#9CA3AF',
                    backgroundColor: 'transparent',
                    border: 'none',
                    cursor: 'pointer',
                    transition: 'background-color 0.15s, color 0.15s',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = '#F3F4F6';
                    e.currentTarget.style.color = SECONDARY;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'transparent';
                    e.currentTarget.style.color = '#9CA3AF';
                  }}
                >
                  <X size={16} />
                </button>
              </div>

              {/* Panel content */}
              <div style={{ maxHeight: 500, overflowY: 'auto' }}>
                {selectedDateBookings.length === 0 ? (
                  <div
                    style={{
                      padding: '32px 16px',
                      textAlign: 'center',
                      fontSize: 14,
                      color: SECONDARY,
                    }}
                  >
                    {t('No bookings for this date.', '\u0644\u0627 \u062A\u0648\u062C\u062F \u062D\u062C\u0648\u0632\u0627\u062A \u0644\u0647\u0630\u0627 \u0627\u0644\u062A\u0627\u0631\u064A\u062E.', 'Aucune r\u00e9servation pour cette date.')}
                  </div>
                ) : (
                  selectedDateBookings.map((booking, bIdx) => (
                    <div
                      key={booking.id}
                      style={{
                        padding: '12px 16px',
                        borderTop: bIdx > 0 ? '1px solid #F3F4F6' : 'none',
                        transition: 'background-color 0.15s',
                        cursor: 'default',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = '#F9FAFB';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = 'transparent';
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'flex-start',
                          justifyContent: 'space-between',
                          gap: 8,
                        }}
                      >
                        <div style={{ minWidth: 0 }}>
                          <p
                            style={{
                              fontSize: 14,
                              fontWeight: 500,
                              color: HEADING,
                              margin: 0,
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {booking.customer_name}
                          </p>
                          <p
                            style={{
                              fontSize: 12,
                              color: SECONDARY,
                              margin: '2px 0 0',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {booking.tour?.title_en || t('Unknown Tour', '\u062C\u0648\u0644\u0629 \u063A\u064A\u0631 \u0645\u0639\u0631\u0648\u0641\u0629', 'Excursion inconnue')}
                          </p>
                          <p style={{ fontSize: 12, color: '#9CA3AF', margin: '2px 0 0' }}>
                            {booking.time_slot} &middot; {booking.adults}A / {booking.children}C
                          </p>
                        </div>
                        <div style={{ flexShrink: 0, textAlign: 'right' }}>
                          <StatusBadge status={booking.status} />
                          <p
                            style={{
                              marginTop: 4,
                              fontSize: 12,
                              fontWeight: 500,
                              color: HEADING,
                            }}
                          >
                            {booking.total_price?.toLocaleString()} {booking.currency || currency}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
