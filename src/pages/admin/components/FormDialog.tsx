import { type FormEvent } from 'react';
import { Loader2, X } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '../../../components/ui/dialog';
import { useSettings } from '../../../contexts/SettingsContext';

interface FormDialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  onSubmit: (e: FormEvent) => void;
  loading?: boolean;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  submitText?: string;
}

const sizeClasses: Record<string, string> = {
  sm: 'sm:max-w-sm',
  md: 'sm:max-w-lg',
  lg: 'sm:max-w-2xl',
  xl: 'sm:max-w-4xl',
};

export default function FormDialog({
  open,
  onClose,
  title,
  children,
  onSubmit,
  loading = false,
  size = 'md',
  submitText = 'Save',
}: FormDialogProps) {
  const { t, dir } = useSettings();

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit(e);
  };

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent
        dir={dir}
        className={`${sizeClasses[size]} max-h-[90vh] flex flex-col gap-0 p-0 rounded-2xl overflow-hidden`}
      >
        {/* Header */}
        <DialogHeader className="px-6 py-5 border-b border-slate-100 shrink-0">
          <div className="flex items-center justify-between">
            <DialogTitle className="text-lg font-semibold text-slate-900">
              {title}
            </DialogTitle>
            <DialogDescription className="sr-only">{title}</DialogDescription>
            <button
              type="button"
              onClick={onClose}
              aria-label={t('Close', 'إغلاق', 'Fermer')}
              className="flex items-center justify-center w-8 h-8 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
            >
              <X size={18} />
            </button>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0">
          {/* Scrollable content area */}
          <div className="flex-1 overflow-y-auto px-6 py-5">
            {children}
          </div>

          {/* Footer with actions */}
          <DialogFooter className="px-6 py-4 border-t border-slate-100 shrink-0 bg-slate-50/50">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-5 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 hover:border-slate-300 transition-colors disabled:opacity-50"
            >
              {t('Cancel', 'إلغاء', 'Annuler')}
            </button>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#FF5533] rounded-xl hover:bg-[#E6442A] shadow-sm shadow-[#FF5533]/20 transition-colors disabled:opacity-60"
            >
              {loading && <Loader2 size={16} className="animate-spin" />}
              {submitText}
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
