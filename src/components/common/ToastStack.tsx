import React from 'react';
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { ToastItem } from '../../types/ide';

interface ToastStackProps {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}

export const ToastStack: React.FC<ToastStackProps> = ({ toasts, onDismiss }) => {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed bottom-5 right-5 z-[140] flex max-w-sm flex-col gap-2.5 sm:bottom-6 sm:right-6"
    >
      {toasts.map((toast) => {
        const iconMap = {
          success: <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />,
          info: <Info className="h-4 w-4 shrink-0 text-blue-400" />,
          warning: <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400" />,
          error: <XCircle className="h-4 w-4 shrink-0 text-rose-400" />
        };

        const borderMap = {
          success: 'border-emerald-500/35',
          info: 'border-blue-500/35',
          warning: 'border-amber-500/35',
          error: 'border-rose-500/35'
        };

        return (
          <div
            key={toast.id}
            role="status"
            className={`pointer-events-auto flex items-center gap-3 rounded-xl border ${borderMap[toast.type]} bg-[#0b0f1d]/95 px-4 py-3 text-sm font-medium text-slate-100 shadow-[0_14px_38px_rgba(0,0,0,0.55)] backdrop-blur-xl aq-animate-fade-up`}
          >
            {iconMap[toast.type]}
            <span className="flex-1 leading-snug">{toast.message}</span>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Dismiss notification"
              className="rounded-md p-1 text-slate-400 transition hover:bg-white/10 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
