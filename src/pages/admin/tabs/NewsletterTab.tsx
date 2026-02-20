import { useState, useEffect, useCallback, useRef } from 'react';
import {
  Search, Trash2, Download, Users, UserCheck, Mail,
} from 'lucide-react';
import {
  getSubscribers, deleteSubscriber,
} from '../../../lib/supabase';
import { supabase } from '../../../lib/supabase';
import { formatDate } from '../../../lib/utils';
import type { NewsletterSubscriber } from '../../../types';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Skeleton } from '../../../components/ui/skeleton';
import { Badge } from '../../../components/ui/badge';
import { Switch } from '../../../components/ui/switch';
import { Checkbox } from '../../../components/ui/checkbox';
import {
  Table, TableHeader, TableBody, TableHead, TableRow, TableCell,
} from '../../../components/ui/table';
import {
  AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle,
  AlertDialogDescription, AlertDialogFooter, AlertDialogCancel, AlertDialogAction,
} from '../../../components/ui/alert-dialog';
import { useSettings } from '../../../contexts/SettingsContext';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const fmtDate = (iso: string) =>
  formatDate(iso, 'en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

function downloadCSV(subscribers: NewsletterSubscriber[]) {
  const header = 'Email,Name,Subscribed,Subscribed At\n';
  const rows = subscribers
    .map(
      (s) =>
        `"${s.email}","${s.name || ''}","${s.subscribed ? 'Yes' : 'No'}","${s.subscribed_at}"`,
    )
    .join('\n');
  const csv = header + rows;
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `newsletter_subscribers_${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

// ---------------------------------------------------------------------------

export default function NewsletterTab() {
  const { t } = useSettings();
  const mountedRef = useRef(true);
  const [subscribers, setSubscribers] = useState<NewsletterSubscriber[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  // Cleanup on unmount
  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; };
  }, []);

  // Bulk selection
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  // Delete dialog
  const [deleteTarget, setDeleteTarget] = useState<NewsletterSubscriber | null>(null);
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // ---------- data fetching ----------

  const fetchData = useCallback(async () => {
    if (!mountedRef.current) return;
    try {
      setLoading(true);
      setError(null);
      const data = await getSubscribers();
      if (!mountedRef.current) return;
      setSubscribers(data);
    } catch (err: unknown) {
      const e = err instanceof Error ? err : null;
      if (e?.name === 'AbortError' || e?.message?.includes('aborted')) return;
      if (!mountedRef.current) return;
      setError(e?.message || 'Failed to load subscribers');
    } finally {
      if (mountedRef.current) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // ---------- stats ----------

  const totalSubscribers = subscribers.length;
  const activeSubscribers = subscribers.filter((s) => s.subscribed).length;

  // ---------- filtering ----------

  const filtered = subscribers.filter(
    (s) =>
      s.email.toLowerCase().includes(search.toLowerCase()) ||
      (s.name || '').toLowerCase().includes(search.toLowerCase()),
  );

  // ---------- toggle subscribed ----------

  const toggleSubscribed = async (sub: NewsletterSubscriber) => {
    try {
      const newValue = !sub.subscribed;
      const update: Record<string, unknown> = { subscribed: newValue };
      if (!newValue) {
        update.unsubscribed_at = new Date().toISOString();
      } else {
        update.unsubscribed_at = null;
        update.subscribed_at = new Date().toISOString();
      }
      const { error: err } = await supabase
        .from('newsletter_subscribers')
        .update(update)
        .eq('id', sub.id);
      if (err) throw new Error(err.message);
      setSubscribers((prev) =>
        prev.map((s) => (s.id === sub.id ? { ...s, ...update } : s)),
      );
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      setError(message || 'Failed to update subscriber');
    }
  };

  // ---------- delete single ----------

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      await deleteSubscriber(deleteTarget.id);
      setDeleteTarget(null);
      setSelectedIds((prev) => {
        const next = new Set(prev);
        next.delete(deleteTarget.id);
        return next;
      });
      await fetchData();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      setError(message || 'Failed to delete subscriber');
    } finally {
      setDeleting(false);
    }
  };

  // ---------- bulk delete ----------

  const handleBulkDelete = async () => {
    try {
      setDeleting(true);
      for (const id of selectedIds) {
        await deleteSubscriber(id);
      }
      setSelectedIds(new Set());
      setBulkDeleteOpen(false);
      await fetchData();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      setError(message || 'Failed to delete subscribers');
    } finally {
      setDeleting(false);
    }
  };

  // ---------- selection helpers ----------

  const toggleSelectAll = () => {
    if (selectedIds.size === filtered.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filtered.map((s) => s.id)));
    }
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  // ---------- render ----------

  return (
    <div className="space-y-6 p-6">
      {/* Info Banner */}
      <div
        className="px-4 py-3 rounded-lg text-sm flex items-start gap-2"
        style={{ backgroundColor: '#EFF6FF', border: '1px solid #BFDBFE', color: '#1E40AF' }}
      >
        <svg className="h-5 w-5 mt-0.5 shrink-0" style={{ color: '#3B82F6' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <span>{t(
          'Manage newsletter subscribers. New subscriptions come from the Footer section on the homepage.',
          'إدارة المشتركين في النشرة البريدية. الاشتراكات الجديدة تأتي من قسم التذييل في الصفحة الرئيسية.',
          "Gérer les abonnés à la newsletter. Les nouveaux abonnements proviennent du pied de page de la page d'accueil."
        )}</span>
      </div>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold" style={{ color: '#111827' }}>
            {t('Newsletter & Subscribers', 'النشرة البريدية والمشتركين', 'Newsletter & Abonnés')}
          </h2>
          <p className="text-sm mt-1" style={{ color: '#6B7280' }}>
            {t('Manage newsletter subscribers', 'إدارة المشتركين في النشرة البريدية', 'Gérer les abonnés à la newsletter')}
          </p>
        </div>
        <Button
          variant="outline"
          className="gap-2"
          onClick={() => downloadCSV(subscribers)}
          disabled={subscribers.length === 0}
        >
          <Download className="h-4 w-4" />
          {t('Export CSV', 'تصدير CSV', 'Exporter CSV')}
        </Button>
      </div>

      {/* Error */}
      {error && (
        <div
          className="px-4 py-3 rounded-lg text-sm"
          style={{ backgroundColor: '#FEF2F2', border: '1px solid #FECACA', color: '#B91C1C' }}
        >
          {error}
          <button onClick={() => setError(null)} className="ml-2 underline">{t('Dismiss', 'إخفاء', 'Fermer')}</button>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="rounded-lg p-4 flex items-center gap-4" style={{ border: '1px solid #E5E7EB', backgroundColor: '#FFFFFF' }}>
          <div className="h-10 w-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: '#DBEAFE' }}>
            <Users className="h-5 w-5" style={{ color: '#2563EB' }} />
          </div>
          <div>
            <p className="text-sm" style={{ color: '#6B7280' }}>{t('Total Subscribers', 'إجمالي المشتركين', 'Total abonnés')}</p>
            <p className="text-2xl font-bold" style={{ color: '#111827' }}>{loading ? '-' : totalSubscribers}</p>
          </div>
        </div>
        <div className="rounded-lg p-4 flex items-center gap-4" style={{ border: '1px solid #E5E7EB', backgroundColor: '#FFFFFF' }}>
          <div className="h-10 w-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: '#D1FAE5' }}>
            <UserCheck className="h-5 w-5" style={{ color: '#059669' }} />
          </div>
          <div>
            <p className="text-sm" style={{ color: '#6B7280' }}>{t('Active Subscribers', 'المشتركين النشطين', 'Abonnés actifs')}</p>
            <p className="text-2xl font-bold" style={{ color: '#111827' }}>{loading ? '-' : activeSubscribers}</p>
          </div>
        </div>
        <div className="rounded-lg p-4 flex items-center gap-4" style={{ border: '1px solid #E5E7EB', backgroundColor: '#FFFFFF' }}>
          <div className="h-10 w-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: '#EDE9FE' }}>
            <Mail className="h-5 w-5" style={{ color: '#7C3AED' }} />
          </div>
          <div>
            <p className="text-sm" style={{ color: '#6B7280' }}>{t('Unsubscribed', 'غير مشتركين', 'Désabonnés')}</p>
            <p className="text-2xl font-bold" style={{ color: '#111827' }}>
              {loading ? '-' : totalSubscribers - activeSubscribers}
            </p>
          </div>
        </div>
      </div>

      {/* Search + bulk actions */}
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
        <div className="relative max-w-sm flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4" style={{ color: '#9CA3AF' }} />
          <Input
            placeholder={t('Search by email or name...', 'بحث بالبريد أو الاسم...', 'Rechercher par e-mail ou nom...')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
            onFocus={(e) => { e.currentTarget.style.borderColor = '#FF5533'; e.currentTarget.style.boxShadow = '0 0 0 2px rgba(255,85,51,0.15)'; }}
            onBlur={(e) => { e.currentTarget.style.borderColor = '#d1d5db'; e.currentTarget.style.boxShadow = 'none'; }}
          />
        </div>
        {selectedIds.size > 0 && (
          <Button
            variant="destructive"
            size="sm"
            className="gap-2"
            style={{ backgroundColor: '#EF4444', color: '#FFFFFF' }}
            onClick={() => setBulkDeleteOpen(true)}
          >
            <Trash2 className="h-4 w-4" />
            {t(`Delete ${selectedIds.size} selected`, `حذف ${selectedIds.size} محدد`, `Supprimer ${selectedIds.size} sélectionné(s)`)}
          </Button>
        )}
      </div>

      {/* Table */}
      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-14 w-full rounded-lg" />
          ))}
        </div>
      ) : (
        <div className="rounded-lg overflow-x-auto" style={{ border: '1px solid #E5E7EB' }}>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-10">
                  <Checkbox
                    checked={
                      filtered.length > 0 && selectedIds.size === filtered.length
                    }
                    onCheckedChange={toggleSelectAll}
                  />
                </TableHead>
                <TableHead>{t('Email', 'البريد الإلكتروني', 'E-mail')}</TableHead>
                <TableHead>{t('Name', 'الاسم', 'Nom')}</TableHead>
                <TableHead className="text-center">{t('Subscribed', 'مشترك', 'Abonné')}</TableHead>
                <TableHead>{t('Subscribed At', 'تاريخ الاشتراك', "Date d'abonnement")}</TableHead>
                <TableHead className="text-right">{t('Actions', 'إجراءات', 'Actions')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-10" style={{ color: '#6B7280' }}>
                    {search
                      ? t('No subscribers match your search.', 'لا يوجد مشتركين مطابقين للبحث.', 'Aucun abonné ne correspond à votre recherche.')
                      : t('No subscribers yet.', 'لا يوجد مشتركين بعد.', "Aucun abonné pour le moment.")}
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((sub) => (
                  <TableRow key={sub.id}>
                    <TableCell>
                      <Checkbox
                        checked={selectedIds.has(sub.id)}
                        onCheckedChange={() => toggleSelect(sub.id)}
                      />
                    </TableCell>
                    <TableCell className="font-medium">{sub.email}</TableCell>
                    <TableCell style={{ color: '#4B5563' }}>{sub.name || '-'}</TableCell>
                    <TableCell className="text-center">
                      <div className="flex items-center justify-center gap-2">
                        <Badge
                          variant={sub.subscribed ? 'default' : 'secondary'}
                          className="text-xs"
                          style={sub.subscribed
                            ? { backgroundColor: '#10B981', color: '#FFFFFF' }
                            : { backgroundColor: '#F3F4F6', color: '#6B7280' }}
                        >
                          {sub.subscribed ? t('Active', 'نشط', 'Actif') : t('Inactive', 'غير نشط', 'Inactif')}
                        </Badge>
                        <Switch
                          checked={sub.subscribed}
                          onCheckedChange={() => toggleSubscribed(sub)}
                        />
                      </div>
                    </TableCell>
                    <TableCell className="text-sm" style={{ color: '#6B7280' }}>
                      {fmtDate(sub.subscribed_at ?? '')}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        style={{ color: '#EF4444' }}
                        onClick={() => setDeleteTarget(sub)}
                        onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = '#FEF2F2'; }}
                        onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent'; }}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      )}

      {/* Delete single subscriber */}
      <AlertDialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('Delete Subscriber', 'حذف المشترك', "Supprimer l'abonné")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t('Are you sure you want to delete', 'هل أنت متأكد من حذف', 'Êtes-vous sûr de vouloir supprimer')} <strong>{deleteTarget?.email}</strong>{t('? This action cannot be undone.', '؟ لا يمكن التراجع عن هذا الإجراء.', ' ? Cette action est irréversible.')}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>{t('Cancel', 'إلغاء', 'Annuler')}</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={deleting}
              style={{ backgroundColor: '#EF4444', color: '#FFFFFF' }}
            >
              {deleting ? t('Deleting...', 'جاري الحذف...', 'Suppression...') : t('Delete', 'حذف', 'Supprimer')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Bulk delete confirm */}
      <AlertDialog open={bulkDeleteOpen} onOpenChange={setBulkDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('Delete Selected Subscribers', 'حذف المشتركين المحددين', 'Supprimer les abonnés sélectionnés')}</AlertDialogTitle>
            <AlertDialogDescription>
              {t('Are you sure you want to delete', 'هل أنت متأكد من حذف', 'Êtes-vous sûr de vouloir supprimer')} <strong>{selectedIds.size}</strong> {t('subscriber(s)? This action cannot be undone.', 'مشترك(ين)؟ لا يمكن التراجع عن هذا الإجراء.', 'abonné(s) ? Cette action est irréversible.')}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>{t('Cancel', 'إلغاء', 'Annuler')}</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleBulkDelete}
              disabled={deleting}
              style={{ backgroundColor: '#EF4444', color: '#FFFFFF' }}
            >
              {deleting
                ? t('Deleting...', 'جاري الحذف...', 'Suppression...')
                : t(`Delete ${selectedIds.size} Subscriber(s)`, `حذف ${selectedIds.size} مشترك(ين)`, `Supprimer ${selectedIds.size} abonné(s)`)}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
