import { AlertTriangle, AlertCircle, Info, Loader2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '../../../components/ui/dialog';
import { useSettings } from '../../../contexts/SettingsContext';

interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  variant?: 'danger' | 'warning' | 'info';
  loading?: boolean;
}

const variantConfig = {
  danger: {
    icon: AlertTriangle,
    iconBg: 'bg-red-50',
    iconColor: 'text-red-600',
    buttonBg: 'bg-red-600 hover:bg-red-700 shadow-red-600/20',
  },
  warning: {
    icon: AlertCircle,
    iconBg: 'bg-amber-50',
    iconColor: 'text-amber-600',
    buttonBg: 'bg-amber-600 hover:bg-amber-700 shadow-amber-600/20',
  },
  info: {
    icon: Info,
    iconBg: 'bg-blue-50',
    iconColor: 'text-blue-600',
    buttonBg: 'bg-blue-600 hover:bg-blue-700 shadow-blue-600/20',
  },
};

export default function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = 'Confirm',
  variant = 'danger',
  loading = false,
}: ConfirmDialogProps) {
  const { t, dir } = useSettings();
  const config = variantConfig[variant];
  const Icon = config.icon;

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent dir={dir} className="sm:max-w-md rounded-2xl p-0 overflow-hidden">
        <div className="px-6 py-6">
          <DialogHeader>
            <div className="flex items-start gap-4">
              <div
                className={`shrink-0 w-12 h-12 rounded-2xl ${config.iconBg} flex items-center justify-center`}
              >
                <Icon size={22} className={config.iconColor} />
              </div>
              <div className="min-w-0 pt-0.5">
                <DialogTitle className="text-lg font-semibold text-slate-900">
                  {title}
                </DialogTitle>
                <DialogDescription className="mt-1.5 text-sm text-slate-500 leading-relaxed">
                  {message}
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>
        </div>

        <DialogFooter className="px-6 py-4 border-t border-slate-100 bg-slate-50/50">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="px-5 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 hover:border-slate-300 transition-colors disabled:opacity-50"
          >
            {t('Cancel', 'إلغاء', 'Annuler')}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className={`inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white rounded-xl shadow-sm transition-colors disabled:opacity-60 ${config.buttonBg}`}
          >
            {loading && <Loader2 size={16} className="animate-spin" />}
            {confirmText}
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
