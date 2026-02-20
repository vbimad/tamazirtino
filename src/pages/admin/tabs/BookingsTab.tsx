import { useState, useEffect, useMemo, useCallback, useRef, type FormEvent } from 'react';
import { Download, Eye, Filter } from 'lucide-react';
import { getBookings, getTours, updateBookingStatus } from '../../../lib/supabase';
import type { Booking, Tour, BookingStatus } from '../../../types';
import DataTable, { type Column } from '../components/DataTable';
import StatusBadge from '../components/StatusBadge';
import FormDialog from '../components/FormDialog';
import { useSettings } from '../../../contexts/SettingsContext';
import { toast } from 'sonner';

export default function BookingsTab() {
  const { t, currency } = useSettings();
  const mountedRef = useRef(true);

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [tours, setTours] = useState<Tour[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  // Filters
  const [statusFilter, setStatusFilter] = useState('');
  const [tourFilter, setTourFilter] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  // Detail dialog
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [adminNotes, setAdminNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const STATUS_OPTIONS: { value: string; label: string }[] = [
    { value: '', label: t('All Statuses', 'جميع الحالات', 'Tous les statuts') },
    { value: 'pending', label: t('Pending', 'قيد الانتظار', 'En attente') },
    { value: 'confirmed', label: t('Confirmed', 'مؤكد', 'Confirm\u00e9') },
    { value: 'cancelled', label: t('Cancelled', 'ملغى', 'Annul\u00e9') },
    { value: 'completed', label: t('Completed', 'مكتمل', 'Termin\u00e9') },
  ];

  const fetchData = useCallback(async () => {
    if (!mountedRef.current) return;
    setLoading(true);
    setError(null);
    try {
      const [bookingsData, toursData] = await Promise.all([
        getBookings({
          status: statusFilter || undefined,
          tour_id: tourFilter || undefined,
          date_from: dateFrom || undefined,
          date_to: dateTo || undefined,
        }),
        getTours(),
      ]);
      if (!mountedRef.current) return;
      setBookings(bookingsData);
      setTours(toursData);
    } catch (err: unknown) {
      const e = err instanceof Error ? err : null;
      if (e?.name === 'AbortError' || e?.message?.includes('aborted')) return;
      if (!mountedRef.current) return;
      setError(e?.message || t('Failed to load bookings', 'فشل تحميل الحجوزات', '\u00c9chec du chargement des r\u00e9servations'));
    } finally {
      if (mountedRef.current) {
        setLoading(false);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `t` only used for error message; re-fetches on filter change
  }, [statusFilter, tourFilter, dateFrom, dateTo]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Local search filter
  const filteredBookings = useMemo(() => {
    if (!searchQuery.trim()) return bookings;
    const q = searchQuery.toLowerCase();
    return bookings.filter(
      (b) =>
        b.customer_name.toLowerCase().includes(q) ||
        b.customer_email.toLowerCase().includes(q),
    );
  }, [bookings, searchQuery]);

  // Quick status change
  const handleStatusChange = async (bookingId: string, newStatus: BookingStatus) => {
    try {
      await updateBookingStatus(bookingId, newStatus);
      setBookings((prev) =>
        prev.map((b) =>
          b.id === bookingId ? { ...b, status: newStatus as BookingStatus } : b,
        ),
      );
      toast.success(t('Status updated successfully', 'تم تحديث الحالة بنجاح', 'Statut mis \u00e0 jour avec succ\u00e8s'));
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      toast.error(t('Failed to update status: ', 'فشل تحديث الحالة: ', '\u00c9chec de la mise \u00e0 jour du statut : ') + (message || t('Unknown error', 'خطأ غير معروف', 'Erreur inconnue')));
    }
  };

  // Open detail dialog
  const openDetail = (booking: Booking) => {
    setSelectedBooking(booking);
    setAdminNotes(booking.admin_notes || '');
    setDetailOpen(true);
  };

  // Save admin notes
  const handleSaveNotes = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedBooking) return;
    setSaving(true);
    try {
      await updateBookingStatus(selectedBooking.id, selectedBooking.status, adminNotes);
      setBookings((prev) =>
        prev.map((b) =>
          b.id === selectedBooking.id ? { ...b, admin_notes: adminNotes } : b,
        ),
      );
      toast.success(t('Notes saved successfully', 'تم حفظ الملاحظات بنجاح', 'Notes enregistr\u00e9es avec succ\u00e8s'));
      setDetailOpen(false);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      toast.error(t('Failed to save notes: ', 'فشل حفظ الملاحظات: ', '\u00c9chec de l\u2019enregistrement des notes : ') + (message || t('Unknown error', 'خطأ غير معروف', 'Erreur inconnue')));
    } finally {
      setSaving(false);
    }
  };

  // CSV export
  const exportCSV = () => {
    const headers = [
      'ID',
      'Customer Name',
      'Customer Email',
      'Customer Phone',
      'Tour',
      'Date',
      'Time Slot',
      'Adults',
      'Children',
      'Total Price',
      'Currency',
      'Status',
      'Payment Status',
      'Payment Method',
      'Coupon Code',
      'Discount',
      'Admin Notes',
      'Created At',
    ];

    const rows = filteredBookings.map((b) => [
      b.id,
      b.customer_name,
      b.customer_email,
      b.customer_phone,
      b.tour?.title_en || '',
      b.date,
      b.time_slot,
      b.adults,
      b.children,
      b.total_price,
      b.currency,
      b.status,
      b.payment_status,
      b.payment_method,
      b.coupon_code || '',
      b.discount_amount,
      b.admin_notes || '',
      b.created_at,
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map((row) =>
        row
          .map((cell) => {
            const str = String(cell ?? '');
            if (str.includes(',') || str.includes('\n') || str.includes('"')) {
              return `"${str.replace(/"/g, '""')}"`;
            }
            return str;
          })
          .join(','),
      ),
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `bookings_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  // Shared inline style for inputs/selects with focus behavior
  const inputBaseStyle: React.CSSProperties = {
    height: '36px',
    borderRadius: '6px',
    border: '1px solid #d1d5db',
    backgroundColor: '#FFFFFF',
    paddingLeft: '12px',
    paddingRight: '12px',
    fontSize: '14px',
    outline: 'none',
  };

  const handleInputFocus = (e: React.FocusEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    e.currentTarget.style.borderColor = '#FF5533';
    e.currentTarget.style.boxShadow = '0 0 0 2px rgba(255,85,51,0.15)';
  };

  const handleInputBlur = (e: React.FocusEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    e.currentTarget.style.borderColor = '#d1d5db';
    e.currentTarget.style.boxShadow = 'none';
  };

  const columns: Column<Booking>[] = [
    {
      key: 'id',
      header: 'ID',
      accessor: (row) => row.id,
      render: (val) => (
        <span className="font-mono text-xs" style={{ color: '#6B7280' }}>{String(val).slice(0, 8)}...</span>
      ),
      sortable: false,
      className: 'w-28',
    },
    {
      key: 'customer_name',
      header: t('Customer', 'العميل', 'Client'),
      accessor: (row) => row.customer_name,
      render: (_val, row) => (
        <div>
          <p className="font-medium" style={{ color: '#111827' }}>{row.customer_name}</p>
          <p className="text-xs" style={{ color: '#6B7280' }}>{row.customer_email}</p>
        </div>
      ),
    },
    {
      key: 'tour',
      header: t('Tour', 'الجولة', 'Excursion'),
      accessor: (row) => row.tour?.title_en || '',
      render: (val) => (
        <span className="max-w-[180px] truncate block" style={{ color: '#374151' }}>{val || t('N/A', 'غ/م', 'N/D')}</span>
      ),
    },
    {
      key: 'date',
      header: t('Date', 'التاريخ', 'Date'),
      accessor: (row) => row.date,
    },
    {
      key: 'guests',
      header: t('Guests', 'الضيوف', 'Invit\u00e9s'),
      accessor: (row) => row.adults + (row.children ?? 0),
      render: (_val, row) => (
        <span style={{ color: '#374151' }}>
          {row.adults}{t('A', 'ب', 'A')} / {row.children}{t('C', 'ط', 'E')}
        </span>
      ),
    },
    {
      key: 'total_price',
      header: t('Total', 'المجموع', 'Total'),
      accessor: (row) => row.total_price,
      render: (val, row) => (
        <span className="font-medium" style={{ color: '#111827' }}>
          {Number(val)?.toLocaleString()} {row.currency || currency}
        </span>
      ),
    },
    {
      key: 'capacity',
      header: t('Capacity', 'السعة', 'Capacit\u00e9'),
      accessor: (row) => {
        const tour = row.tour;
        if (!tour || !tour.max_capacity) return '';
        // Count bookings for same tour + same date
        const sameDateBookings = bookings.filter(
          (b) => b.tour_id === row.tour_id && b.date === row.date && b.status !== 'cancelled',
        );
        const totalGuests = sameDateBookings.reduce((sum, b) => sum + b.adults + (b.children ?? 0), 0);
        return `${totalGuests}/${tour.max_capacity}`;
      },
      render: (val, row) => {
        if (!val || !row.tour?.max_capacity) {
          return <span style={{ color: '#9CA3AF', fontSize: 12 }}>{t('N/A', 'غ/م', 'N/D')}</span>;
        }
        const sameDateBookings = bookings.filter(
          (b) => b.tour_id === row.tour_id && b.date === row.date && b.status !== 'cancelled',
        );
        const totalGuests = sameDateBookings.reduce((sum, b) => sum + b.adults + (b.children ?? 0), 0);
        const maxCap = row.tour.max_capacity;
        const pct = Math.min((totalGuests / maxCap) * 100, 100);
        const barColor = pct >= 90 ? '#EF4444' : pct >= 70 ? '#F59E0B' : '#10B981';
        return (
          <div style={{ minWidth: 70 }}>
            <span style={{ fontSize: 12, fontWeight: 600, color: '#374151' }}>
              {totalGuests}/{maxCap}
            </span>
            <div
              style={{
                marginTop: 4,
                height: 4,
                backgroundColor: '#F3F4F6',
                borderRadius: 2,
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  width: `${pct}%`,
                  height: '100%',
                  backgroundColor: barColor,
                  borderRadius: 2,
                  transition: 'width 0.3s',
                }}
              />
            </div>
          </div>
        );
      },
      sortable: false,
    },
    {
      key: 'status',
      header: t('Status', 'الحالة', 'Statut'),
      accessor: (row) => row.status,
      render: (_val, row) => (
        <select
          value={row.status}
          onChange={(e) => {
            e.stopPropagation();
            handleStatusChange(row.id, e.target.value as BookingStatus);
          }}
          onClick={(e) => e.stopPropagation()}
          className="rounded-md px-2 py-1 text-xs font-medium"
          style={{
            border: '1px solid #E5E7EB',
            backgroundColor: '#FFFFFF',
            outline: 'none',
          }}
          onFocus={(e) => handleInputFocus(e)}
          onBlur={(e) => handleInputBlur(e)}
        >
          <option value="pending">{t('Pending', 'قيد الانتظار', 'En attente')}</option>
          <option value="confirmed">{t('Confirmed', 'مؤكد', 'Confirm\u00e9')}</option>
          <option value="cancelled">{t('Cancelled', 'ملغى', 'Annul\u00e9')}</option>
          <option value="completed">{t('Completed', 'مكتمل', 'Termin\u00e9')}</option>
        </select>
      ),
      sortable: false,
    },
    {
      key: 'payment_status',
      header: t('Payment', 'الدفع', 'Paiement'),
      accessor: (row) => row.payment_status || '',
      render: (val) => <StatusBadge status={String(val)} />,
      sortable: false,
    },
  ];

  if (error) {
    return (
      <div className="p-6">
        <div
          className="rounded-lg p-4 text-sm"
          style={{
            border: '1px solid #fecaca',
            backgroundColor: '#fef2f2',
            color: '#b91c1c',
          }}
        >
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 p-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold" style={{ color: '#111827' }}>
            {t('Bookings', 'الحجوزات', 'R\u00e9servations')}
          </h2>
          <p className="text-sm" style={{ color: '#6B7280' }}>
            {filteredBookings.length} {t('booking', 'حجز', 'r\u00e9servation')}{filteredBookings.length !== 1 ? t('s', '', 's') : ''}
          </p>
        </div>
        <button
          onClick={exportCSV}
          className="inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors"
          style={{
            border: '1px solid #E5E7EB',
            backgroundColor: '#FFFFFF',
            color: '#374151',
          }}
          onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = '#F3F4F6'; }}
          onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = '#FFFFFF'; }}
        >
          <Download size={16} />
          {t('Export CSV', 'تصدير CSV', 'Exporter CSV')}
        </button>
      </div>

      {/* Filter Bar */}
      <div
        className="flex flex-wrap items-center gap-3 rounded-lg p-3"
        style={{ border: '1px solid #E5E7EB', backgroundColor: '#FFFFFF' }}
      >
        <Filter size={16} style={{ color: '#9CA3AF' }} />

        {/* Search */}
        <input
          type="text"
          placeholder={t('Search by name or email...', 'بحث بالاسم أو البريد...', 'Rechercher par nom ou e-mail...')}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-56"
          style={inputBaseStyle}
          onFocus={handleInputFocus}
          onBlur={handleInputBlur}
        />

        {/* Status filter */}
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          style={inputBaseStyle}
          onFocus={handleInputFocus}
          onBlur={handleInputBlur}
        >
          {STATUS_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        {/* Tour filter */}
        <select
          value={tourFilter}
          onChange={(e) => setTourFilter(e.target.value)}
          style={inputBaseStyle}
          onFocus={handleInputFocus}
          onBlur={handleInputBlur}
        >
          <option value="">{t('All Tours', 'جميع الجولات', 'Toutes les excursions')}</option>
          {tours.map((tour) => (
            <option key={tour.id} value={tour.id}>
              {tour.title_en}
            </option>
          ))}
        </select>

        {/* Date range */}
        <input
          type="date"
          value={dateFrom}
          onChange={(e) => setDateFrom(e.target.value)}
          style={inputBaseStyle}
          onFocus={handleInputFocus}
          onBlur={handleInputBlur}
        />
        <span className="text-xs" style={{ color: '#9CA3AF' }}>{t('to', 'إلى', '\u00e0')}</span>
        <input
          type="date"
          value={dateTo}
          onChange={(e) => setDateTo(e.target.value)}
          style={inputBaseStyle}
          onFocus={handleInputFocus}
          onBlur={handleInputBlur}
        />
      </div>

      {/* Data Table */}
      <DataTable<Booking>
        columns={columns}
        data={filteredBookings}
        loading={loading}
        pageSize={20}
        onRowClick={openDetail}
        emptyMessage={t('No bookings found.', 'لم يتم العثور على حجوزات.', 'Aucune r\u00e9servation trouv\u00e9e.')}
        keyExtractor={(row) => row.id}
        actions={(row) => (
          <button
            onClick={(e) => {
              e.stopPropagation();
              openDetail(row);
            }}
            className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium transition-colors"
            style={{ color: '#6B7280' }}
            onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = '#F3F4F6'; }}
            onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent'; }}
          >
            <Eye size={14} />
            {t('View', 'عرض', 'Voir')}
          </button>
        )}
      />

      {/* Detail / Admin Notes Dialog */}
      <FormDialog
        open={detailOpen}
        onClose={() => setDetailOpen(false)}
        title={t('Booking Details', 'تفاصيل الحجز', 'D\u00e9tails de la r\u00e9servation')}
        onSubmit={handleSaveNotes}
        loading={saving}
        submitText={t('Save Notes', 'حفظ الملاحظات', 'Enregistrer les notes')}
        size="lg"
      >
        {selectedBooking && (
          <div className="space-y-5">
            {/* Booking Info Grid */}
            <div className="grid gap-4" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))' }}>
              <InfoField label={t('Booking ID', 'رقم الحجز', 'N\u00b0 de r\u00e9servation')} value={selectedBooking.id} />
              <InfoField label={t('Created', 'تاريخ الإنشاء', 'Cr\u00e9\u00e9 le')} value={new Date(selectedBooking.created_at ?? '').toLocaleString()} />
              <InfoField label={t('Customer Name', 'اسم العميل', 'Nom du client')} value={selectedBooking.customer_name} />
              <InfoField label={t('Customer Email', 'بريد العميل', 'E-mail du client')} value={selectedBooking.customer_email} />
              <InfoField label={t('Customer Phone', 'هاتف العميل', 'T\u00e9l\u00e9phone du client')} value={selectedBooking.customer_phone ?? ''} />
              <InfoField label={t('Tour', 'الجولة', 'Excursion')} value={selectedBooking.tour?.title_en || t('N/A', 'غ/م', 'N/D')} />
              <InfoField label={t('Date', 'التاريخ', 'Date')} value={selectedBooking.date} />
              <InfoField label={t('Time Slot', 'الفترة الزمنية', 'Cr\u00e9neau horaire')} value={selectedBooking.time_slot ?? ''} />
              <InfoField label={t('Adults', 'البالغون', 'Adultes')} value={String(selectedBooking.adults)} />
              <InfoField label={t('Children', 'الأطفال', 'Enfants')} value={String(selectedBooking.children ?? 0)} />
              <InfoField
                label={t('Total Price', 'السعر الإجمالي', 'Prix total')}
                value={`${selectedBooking.total_price?.toLocaleString()} ${selectedBooking.currency || currency}`}
              />
              <InfoField label={t('Payment Method', 'طريقة الدفع', 'Mode de paiement')} value={selectedBooking.payment_method ?? ''} />
              <div>
                <span className="block text-xs font-medium mb-1" style={{ color: '#6B7280' }}>
                  {t('Status', 'الحالة', 'Statut')}
                </span>
                <StatusBadge status={selectedBooking.status} />
              </div>
              <div>
                <span className="block text-xs font-medium mb-1" style={{ color: '#6B7280' }}>
                  {t('Payment Status', 'حالة الدفع', 'Statut du paiement')}
                </span>
                <StatusBadge status={selectedBooking.payment_status ?? 'pending'} />
              </div>
              {selectedBooking.coupon_code && (
                <InfoField label={t('Coupon', 'القسيمة', 'Coupon')} value={selectedBooking.coupon_code} />
              )}
              {(selectedBooking.discount_amount ?? 0) > 0 && (
                <InfoField label={t('Discount', 'الخصم', 'Remise')} value={`${selectedBooking.discount_amount} ${selectedBooking.currency || currency}`} />
              )}
            </div>

            {/* Admin Notes */}
            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: '#374151' }}>
                {t('Admin Notes', 'ملاحظات المسؤول', 'Notes administrateur')}
              </label>
              <textarea
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
                rows={4}
                placeholder={t('Add internal notes about this booking...', 'أضف ملاحظات داخلية حول هذا الحجز...', 'Ajouter des notes internes sur cette r\u00e9servation...')}
                className="w-full rounded-lg px-3 py-2 text-sm resize-none"
                style={{
                  border: '1px solid #d1d5db',
                  outline: 'none',
                }}
                onFocus={(e) => {
                  e.currentTarget.style.borderColor = '#FF5533';
                  e.currentTarget.style.boxShadow = '0 0 0 2px rgba(255,85,51,0.15)';
                }}
                onBlur={(e) => {
                  e.currentTarget.style.borderColor = '#d1d5db';
                  e.currentTarget.style.boxShadow = 'none';
                }}
              />
            </div>
          </div>
        )}
      </FormDialog>
    </div>
  );
}

function InfoField({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <span className="block text-xs font-medium mb-0.5" style={{ color: '#6B7280' }}>{label}</span>
      <span className="text-sm" style={{ color: '#111827' }}>{value}</span>
    </div>
  );
}
