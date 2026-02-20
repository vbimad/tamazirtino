// ============================================================================
// Admin - Transport Bookings Tab
// Manage airport transfer bookings
// ============================================================================

import { useState, useEffect, useCallback, useRef } from 'react';
import {
  Search, Car, Calendar, Clock, MapPin, Users, Phone, Mail, Plane,
  CheckCircle2, XCircle, AlertCircle, Eye, Trash2, RefreshCcw,
  ChevronLeft, ChevronRight, Filter, Download,
} from 'lucide-react';
import {
  getTransportBookings,
  updateTransportBookingStatus,
  deleteTransportBooking,
} from '../../../lib/supabase';
import { formatDate } from '../../../lib/utils';
import type { TransportBooking, TransportBookingStatus } from '../../../types';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Skeleton } from '../../../components/ui/skeleton';
import { Badge } from '../../../components/ui/badge';
import {
  Table, TableHeader, TableBody, TableHead, TableRow, TableCell,
} from '../../../components/ui/table';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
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

// ─── Constants ───────────────────────────────────────────────────────────────

const STATUS_CONFIG: Record<TransportBookingStatus, { label: string; labelAr: string; color: string; icon: React.ElementType }> = {
  pending: { label: 'Pending', labelAr: 'قيد الانتظار', color: 'bg-yellow-100 text-yellow-700', icon: AlertCircle },
  confirmed: { label: 'Confirmed', labelAr: 'مؤكد', color: 'bg-green-100 text-green-700', icon: CheckCircle2 },
  cancelled: { label: 'Cancelled', labelAr: 'ملغي', color: 'bg-red-100 text-red-700', icon: XCircle },
  completed: { label: 'Completed', labelAr: 'مكتمل', color: 'bg-blue-100 text-blue-700', icon: CheckCircle2 },
};

const ITEMS_PER_PAGE = 10;

// ─── Component ───────────────────────────────────────────────────────────────

export default function TransportBookingsTab() {
  const { t, language } = useSettings();
  const mountedRef = useRef(true);

  const [bookings, setBookings] = useState<TransportBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [dateFilter, setDateFilter] = useState<string>('');
  const [currentPage, setCurrentPage] = useState(1);

  // View booking dialog
  const [viewBooking, setViewBooking] = useState<TransportBooking | null>(null);

  // Delete dialog
  const [deleteTarget, setDeleteTarget] = useState<TransportBooking | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Status update
  const [updatingStatus, setUpdatingStatus] = useState<string | null>(null);

  // Cleanup on unmount
  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; };
  }, []);

  // Fetch bookings
  const fetchData = useCallback(async () => {
    if (!mountedRef.current) return;
    try {
      setLoading(true);
      setError(null);
      const data = await getTransportBookings();
      if (!mountedRef.current) return;
      setBookings(data);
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

  // Filter bookings
  const filteredBookings = bookings.filter((b) => {
    const matchesSearch =
      b.booking_reference.toLowerCase().includes(search.toLowerCase()) ||
      b.customer_name.toLowerCase().includes(search.toLowerCase()) ||
      b.customer_email.toLowerCase().includes(search.toLowerCase()) ||
      b.pickup_location.toLowerCase().includes(search.toLowerCase()) ||
      b.dropoff_location.toLowerCase().includes(search.toLowerCase());

    const matchesStatus = statusFilter === 'all' || b.status === statusFilter;

    const matchesDate = !dateFilter || b.pickup_date === dateFilter;

    return matchesSearch && matchesStatus && matchesDate;
  });

  // Pagination
  const totalPages = Math.ceil(filteredBookings.length / ITEMS_PER_PAGE);
  const paginatedBookings = filteredBookings.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  // Reset page on filter change
  useEffect(() => {
    setCurrentPage(1);
  }, [search, statusFilter, dateFilter]);

  // Stats
  const stats = {
    total: bookings.length,
    pending: bookings.filter((b) => b.status === 'pending').length,
    confirmed: bookings.filter((b) => b.status === 'confirmed').length,
    completed: bookings.filter((b) => b.status === 'completed').length,
  };

  // Update status
  const handleStatusChange = async (booking: TransportBooking, newStatus: TransportBookingStatus) => {
    setUpdatingStatus(booking.id);
    try {
      await updateTransportBookingStatus(booking.id, newStatus);
      toast.success(t('Status updated', 'تم تحديث الحالة', 'Statut mis à jour'));
      fetchData();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      toast.error(message || 'Failed to update status');
    } finally {
      setUpdatingStatus(null);
    }
  };

  // Delete booking
  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteTransportBooking(deleteTarget.id);
      toast.success(t('Booking deleted', 'تم حذف الحجز', 'Réservation supprimée'));
      setDeleteTarget(null);
      fetchData();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      toast.error(message || 'Delete failed');
    } finally {
      setDeleting(false);
    }
  };

  // Format date
  const fmtDate = (dateStr: string) =>
    formatDate(dateStr, language === 'ar' ? 'ar-MA' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

  // Get status badge
  const getStatusBadge = (status: TransportBookingStatus) => {
    const config = STATUS_CONFIG[status];
    const Icon = config.icon;
    return (
      <Badge className={`${config.color} gap-1`}>
        <Icon className="w-3 h-3" />
        {language === 'ar' ? config.labelAr : config.label}
      </Badge>
    );
  };

  // Export to CSV
  const exportToCSV = () => {
    const headers = ['Reference', 'Customer', 'Email', 'Phone', 'Pickup', 'Dropoff', 'Date', 'Time', 'Passengers', 'Price', 'Status'];
    const rows = filteredBookings.map((b) => [
      b.booking_reference,
      b.customer_name,
      b.customer_email,
      b.customer_phone,
      b.pickup_location,
      b.dropoff_location,
      b.pickup_date,
      b.pickup_time,
      b.passengers,
      `${b.currency_paid === 'GBP' ? '£' : '€'}${b.total_paid}`,
      b.status,
    ]);

    const csv = [headers, ...rows].map((row) => row.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `transport-bookings-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Loading state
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

  // Error state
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
            {t('Transport Bookings', 'حجوزات النقل', 'Réservations de transport')}
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            {t('Manage airport transfer bookings', 'إدارة حجوزات نقل المطار', 'Gérer les réservations de transfert aéroport')}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={fetchData}>
            <RefreshCcw className="w-4 h-4 mr-2" />
            {t('Refresh', 'تحديث', 'Actualiser')}
          </Button>
          <Button variant="outline" onClick={exportToCSV}>
            <Download className="w-4 h-4 mr-2" />
            {t('Export', 'تصدير', 'Exporter')}
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: t('Total Bookings', 'إجمالي الحجوزات', 'Total des réservations'), value: stats.total, color: 'text-[#FF5533]', bg: 'bg-[#FF5533]/10', icon: Car },
          { label: t('Pending', 'قيد الانتظار', 'En attente'), value: stats.pending, color: 'text-yellow-600', bg: 'bg-yellow-50', icon: AlertCircle },
          { label: t('Confirmed', 'مؤكد', 'Confirmé'), value: stats.confirmed, color: 'text-green-600', bg: 'bg-green-50', icon: CheckCircle2 },
          { label: t('Completed', 'مكتمل', 'Terminé'), value: stats.completed, color: 'text-blue-600', bg: 'bg-blue-50', icon: CheckCircle2 },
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
            placeholder={t('Search bookings...', 'ابحث عن الحجوزات...', 'Rechercher des réservations...')}
            className="pl-10"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[160px]">
            <Filter className="w-4 h-4 mr-2" />
            <SelectValue placeholder={t('All Status', 'جميع الحالات', 'Tous les statuts')} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('All Status', 'جميع الحالات', 'Tous les statuts')}</SelectItem>
            <SelectItem value="pending">{t('Pending', 'قيد الانتظار', 'En attente')}</SelectItem>
            <SelectItem value="confirmed">{t('Confirmed', 'مؤكد', 'Confirmé')}</SelectItem>
            <SelectItem value="completed">{t('Completed', 'مكتمل', 'Terminé')}</SelectItem>
            <SelectItem value="cancelled">{t('Cancelled', 'ملغي', 'Annulé')}</SelectItem>
          </SelectContent>
        </Select>
        <Input
          type="date"
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
          className="w-[160px]"
        />
      </div>

      {/* Table */}
      {filteredBookings.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-xl border border-gray-100">
          <Car className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">{t('No transport bookings found.', 'لم يتم العثور على حجوزات نقل.', 'Aucune réservation de transport trouvée.')}</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t('Reference', 'المرجع', 'Référence')}</TableHead>
                <TableHead>{t('Customer', 'العميل', 'Client')}</TableHead>
                <TableHead>{t('Route', 'المسار', 'Itinéraire')}</TableHead>
                <TableHead>{t('Date & Time', 'التاريخ والوقت', 'Date et heure')}</TableHead>
                <TableHead>{t('Passengers', 'الركاب', 'Passagers')}</TableHead>
                <TableHead>{t('Price', 'السعر', 'Prix')}</TableHead>
                <TableHead>{t('Status', 'الحالة', 'Statut')}</TableHead>
                <TableHead className="text-right">{t('Actions', 'إجراءات', 'Actions')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedBookings.map((booking) => (
                <TableRow key={booking.id} className="hover:bg-gray-50/50">
                  <TableCell>
                    <span className="font-mono font-medium text-gray-900">
                      {booking.booking_reference}
                    </span>
                  </TableCell>
                  <TableCell>
                    <div>
                      <p className="font-medium text-gray-900 text-sm">{booking.customer_name}</p>
                      <p className="text-xs text-gray-500">{booking.customer_email}</p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm">
                      <p className="text-gray-700 truncate max-w-[150px]" title={booking.pickup_location}>
                        {booking.pickup_location}
                      </p>
                      <p className="text-gray-400">→</p>
                      <p className="text-gray-700 truncate max-w-[150px]" title={booking.dropoff_location}>
                        {booking.dropoff_location}
                      </p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm">
                      <p className="font-medium text-gray-900">{fmtDate(booking.pickup_date)}</p>
                      <p className="text-gray-500">{booking.pickup_time}</p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="inline-flex items-center gap-1 text-sm text-gray-700">
                      <Users className="w-4 h-4" />
                      {booking.passengers}
                    </span>
                  </TableCell>
                  <TableCell>
                    <span className="font-semibold text-gray-900">
                      {booking.currency_paid === 'GBP' ? '£' : '€'}{booking.total_paid}
                    </span>
                  </TableCell>
                  <TableCell>
                    <Select
                      value={booking.status}
                      onValueChange={(value) => handleStatusChange(booking, value as TransportBookingStatus)}
                      disabled={updatingStatus === booking.id}
                    >
                      <SelectTrigger className="w-[130px] h-8 text-xs">
                        {getStatusBadge(booking.status)}
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pending">{t('Pending', 'قيد الانتظار', 'En attente')}</SelectItem>
                        <SelectItem value="confirmed">{t('Confirmed', 'مؤكد', 'Confirmé')}</SelectItem>
                        <SelectItem value="completed">{t('Completed', 'مكتمل', 'Terminé')}</SelectItem>
                        <SelectItem value="cancelled">{t('Cancelled', 'ملغي', 'Annulé')}</SelectItem>
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button variant="ghost" size="icon" onClick={() => setViewBooking(booking)}>
                        <Eye className="w-4 h-4 text-gray-500" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => setDeleteTarget(booking)}>
                        <Trash2 className="w-4 h-4 text-red-500" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
              <p className="text-sm text-gray-500">
                {t(
                  `Showing ${(currentPage - 1) * ITEMS_PER_PAGE + 1}-${Math.min(currentPage * ITEMS_PER_PAGE, filteredBookings.length)} of ${filteredBookings.length}`,
                  `عرض ${(currentPage - 1) * ITEMS_PER_PAGE + 1}-${Math.min(currentPage * ITEMS_PER_PAGE, filteredBookings.length)} من ${filteredBookings.length}`,
                  `Affichage ${(currentPage - 1) * ITEMS_PER_PAGE + 1}-${Math.min(currentPage * ITEMS_PER_PAGE, filteredBookings.length)} sur ${filteredBookings.length}`
                )}
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                >
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <span className="text-sm text-gray-700">
                  {currentPage} / {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                >
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* View Booking Dialog */}
      <Dialog open={!!viewBooking} onOpenChange={(o) => !o && setViewBooking(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Car className="w-5 h-5 text-[#FF5533]" />
              {t('Booking Details', 'تفاصيل الحجز', 'Détails de la réservation')}
            </DialogTitle>
            <DialogDescription>
              {viewBooking?.booking_reference}
            </DialogDescription>
          </DialogHeader>

          {viewBooking && (
            <div className="space-y-4 py-4">
              {/* Status */}
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500">{t('Status', 'الحالة', 'Statut')}</span>
                {getStatusBadge(viewBooking.status)}
              </div>

              {/* Route */}
              <div className="bg-gray-50 rounded-xl p-4 space-y-3">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#FF5533] mt-0.5" />
                  <div>
                    <p className="text-xs text-gray-500">{t('Pickup', 'الاستلام', 'Prise en charge')}</p>
                    <p className="font-medium text-gray-900">{viewBooking.pickup_location}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-green-600 mt-0.5" />
                  <div>
                    <p className="text-xs text-gray-500">{t('Dropoff', 'التوصيل', 'Dépose')}</p>
                    <p className="font-medium text-gray-900">{viewBooking.dropoff_location}</p>
                  </div>
                </div>
              </div>

              {/* Date & Time */}
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-gray-400" />
                  <div>
                    <p className="text-xs text-gray-500">{t('Date', 'التاريخ', 'Date')}</p>
                    <p className="font-medium text-gray-900">{fmtDate(viewBooking.pickup_date)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-gray-400" />
                  <div>
                    <p className="text-xs text-gray-500">{t('Time', 'الوقت', 'Heure')}</p>
                    <p className="font-medium text-gray-900">{viewBooking.pickup_time}</p>
                  </div>
                </div>
              </div>

              {/* Passengers & Price */}
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-gray-400" />
                  <div>
                    <p className="text-xs text-gray-500">{t('Passengers', 'الركاب', 'Passagers')}</p>
                    <p className="font-medium text-gray-900">{viewBooking.passengers}</p>
                  </div>
                </div>
                <div>
                  <p className="text-xs text-gray-500">{t('Price', 'السعر', 'Prix')}</p>
                  <p className="font-bold text-[#FF5533] text-lg">
                    {viewBooking.currency_paid === 'GBP' ? '£' : '€'}{viewBooking.total_paid}
                  </p>
                </div>
              </div>

              {/* Customer Info */}
              <div className="bg-gray-50 rounded-xl p-4 space-y-2">
                <p className="text-sm font-medium text-gray-900">{viewBooking.customer_name}</p>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Mail className="w-4 h-4" />
                  {viewBooking.customer_email}
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Phone className="w-4 h-4" />
                  {viewBooking.customer_phone}
                </div>
                {viewBooking.flight_number && (
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Plane className="w-4 h-4" />
                    {viewBooking.flight_number}
                  </div>
                )}
              </div>

              {/* Special Requests */}
              {viewBooking.special_requests && (
                <div>
                  <p className="text-xs text-gray-500 mb-1">{t('Special Requests', 'طلبات خاصة', 'Demandes spéciales')}</p>
                  <p className="text-sm text-gray-700 bg-gray-50 rounded-lg p-3">
                    {viewBooking.special_requests}
                  </p>
                </div>
              )}

              {/* Timestamps */}
              <p className="text-xs text-gray-400 text-center">
                {t('Created', 'أنشئ', 'Créé')}: {new Date(viewBooking.created_at).toLocaleString()}
              </p>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirm Dialog */}
      <AlertDialog open={!!deleteTarget} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('Delete Booking', 'حذف الحجز', 'Supprimer la réservation')}</AlertDialogTitle>
            <AlertDialogDescription>
              {t(
                `Are you sure you want to delete booking "${deleteTarget?.booking_reference}"? This action cannot be undone.`,
                `هل أنت متأكد من حذف الحجز "${deleteTarget?.booking_reference}"؟ لا يمكن التراجع عن هذا الإجراء.`,
                `Êtes-vous sûr de vouloir supprimer la réservation "${deleteTarget?.booking_reference}" ? Cette action est irréversible.`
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
