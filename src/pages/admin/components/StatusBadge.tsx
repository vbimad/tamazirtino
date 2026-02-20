import { useSettings } from '../../../contexts/SettingsContext';

interface StatusBadgeProps {
  status: string;
}

const statusStyles: Record<
  string,
  { bg: string; text: string; ring: string; label: string; labelAr: string }
> = {
  pending: {
    bg: 'bg-amber-50',
    text: 'text-amber-700',
    ring: 'ring-amber-600/20',
    label: 'Pending',
    labelAr: 'قيد الانتظار',
  },
  confirmed: {
    bg: 'bg-emerald-50',
    text: 'text-emerald-700',
    ring: 'ring-emerald-600/20',
    label: 'Confirmed',
    labelAr: 'مؤكد',
  },
  cancelled: {
    bg: 'bg-red-50',
    text: 'text-red-700',
    ring: 'ring-red-600/20',
    label: 'Cancelled',
    labelAr: 'ملغى',
  },
  completed: {
    bg: 'bg-blue-50',
    text: 'text-blue-700',
    ring: 'ring-blue-600/20',
    label: 'Completed',
    labelAr: 'مكتمل',
  },
  paid: {
    bg: 'bg-emerald-50',
    text: 'text-emerald-700',
    ring: 'ring-emerald-600/20',
    label: 'Paid',
    labelAr: 'مدفوع',
  },
  refunded: {
    bg: 'bg-orange-50',
    text: 'text-orange-700',
    ring: 'ring-orange-600/20',
    label: 'Refunded',
    labelAr: 'مسترد',
  },
  draft: {
    bg: 'bg-slate-50',
    text: 'text-slate-600',
    ring: 'ring-slate-500/20',
    label: 'Draft',
    labelAr: 'مسودة',
  },
  published: {
    bg: 'bg-violet-50',
    text: 'text-violet-700',
    ring: 'ring-violet-600/20',
    label: 'Published',
    labelAr: 'منشور',
  },
  active: {
    bg: 'bg-emerald-50',
    text: 'text-emerald-700',
    ring: 'ring-emerald-600/20',
    label: 'Active',
    labelAr: 'نشط',
  },
  inactive: {
    bg: 'bg-slate-50',
    text: 'text-slate-600',
    ring: 'ring-slate-500/20',
    label: 'Inactive',
    labelAr: 'غير نشط',
  },
  expired: {
    bg: 'bg-red-50',
    text: 'text-red-700',
    ring: 'ring-red-600/20',
    label: 'Expired',
    labelAr: 'منتهي الصلاحية',
  },
  featured: {
    bg: 'bg-amber-50',
    text: 'text-amber-700',
    ring: 'ring-amber-600/20',
    label: 'Featured',
    labelAr: 'مميز',
  },
};

const defaultStyle = {
  bg: 'bg-slate-50',
  text: 'text-slate-600',
  ring: 'ring-slate-500/20',
  label: '',
  labelAr: '',
};

export default function StatusBadge({ status }: StatusBadgeProps) {
  const { t, dir } = useSettings();
  const normalizedStatus = status.toLowerCase().replace(/\s+/g, '_');
  const style = statusStyles[normalizedStatus] || defaultStyle;

  const displayLabel = style.label
    ? t(style.label, style.labelAr)
    : status.charAt(0).toUpperCase() + status.slice(1).toLowerCase().replace(/_/g, ' ');

  return (
    <span
      dir={dir}
      className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold ring-1 ring-inset ${style.bg} ${style.text} ${style.ring}`}
    >
      {displayLabel}
    </span>
  );
}
