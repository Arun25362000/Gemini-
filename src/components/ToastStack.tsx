import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  CheckCircle2,
  AlertCircle,
  Clock,
  Bell,
  Megaphone,
  Info,
  MessageSquare,
  ArrowRight,
  X,
} from 'lucide-react';
import { Browser } from '@capacitor/browser';
import { AppLauncher } from '@capacitor/app-launcher';
import { cn } from '../lib/utils';

export type UnifiedToastVariant =
  | 'success'
  | 'error'
  | 'info'
  | 'warning'
  | 'notice'
  | 'alert';

export interface UnifiedToastAction {
  label: string;
  url?: string;
  onClick?: () => void;
  icon?: 'whatsapp' | 'view';
}

export interface UnifiedToastItem {
  id: string;
  variant: UnifiedToastVariant;
  title?: string;
  message: string;
  meta?: string;
  durationMs: number;
  action?: UnifiedToastAction;
}

interface UnifiedToastStackProps {
  toasts: UnifiedToastItem[];
  onDismiss: (id: string) => void;
  isMobileApp?: boolean;
}

const VARIANT_STYLES: Record<
  UnifiedToastVariant,
  {
    container: string;
    iconWrap: string;
    bar: string;
    actionBtn: string;
    Icon: React.ComponentType<{ className?: string }>;
  }
> = {
  success: {
    container:
      'bg-white/95 dark:bg-slate-900/95 border-emerald-200 dark:border-emerald-800/80 text-slate-900 dark:text-slate-100',
    iconWrap: 'bg-emerald-50 dark:bg-emerald-950/70 text-emerald-600 dark:text-emerald-400',
    bar: 'bg-emerald-500',
    actionBtn: 'bg-emerald-600 hover:bg-emerald-700 text-white',
    Icon: CheckCircle2,
  },
  error: {
    container:
      'bg-white/95 dark:bg-slate-900/95 border-red-200 dark:border-red-800/80 text-slate-900 dark:text-slate-100',
    iconWrap: 'bg-red-50 dark:bg-red-950/70 text-red-600 dark:text-red-400',
    bar: 'bg-red-500',
    actionBtn: 'bg-red-600 hover:bg-red-700 text-white',
    Icon: AlertCircle,
  },
  warning: {
    container:
      'bg-white/95 dark:bg-slate-900/95 border-amber-300 dark:border-amber-700/80 text-slate-900 dark:text-slate-100',
    iconWrap: 'bg-amber-50 dark:bg-amber-950/70 text-amber-600 dark:text-amber-400',
    bar: 'bg-amber-500',
    actionBtn: 'bg-amber-600 hover:bg-amber-700 text-white',
    Icon: Clock,
  },
  notice: {
    container:
      'bg-white/95 dark:bg-slate-900/95 border-indigo-200 dark:border-indigo-800/80 text-slate-900 dark:text-slate-100',
    iconWrap: 'bg-indigo-50 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-400',
    bar: 'bg-indigo-500',
    actionBtn: 'bg-indigo-600 hover:bg-indigo-700 text-white',
    Icon: Megaphone,
  },
  alert: {
    container:
      'bg-white/95 dark:bg-slate-900/95 border-amber-200 dark:border-amber-800/80 text-slate-900 dark:text-slate-100',
    iconWrap: 'bg-amber-50 dark:bg-amber-950/70 text-amber-600 dark:text-amber-400',
    bar: 'bg-amber-500',
    actionBtn: 'bg-amber-600 hover:bg-amber-700 text-white',
    Icon: Bell,
  },
  info: {
    container:
      'bg-white/95 dark:bg-slate-900/95 border-indigo-200 dark:border-indigo-800/80 text-slate-900 dark:text-slate-100',
    iconWrap: 'bg-indigo-50 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-400',
    bar: 'bg-indigo-500',
    actionBtn: 'bg-indigo-600 hover:bg-indigo-700 text-white',
    Icon: Info,
  },
};

export const UnifiedToastStack: React.FC<UnifiedToastStackProps> = ({
  toasts,
  onDismiss,
  isMobileApp = false,
}) => {
  const handleActionClick = (toast: UnifiedToastItem, e: React.MouseEvent) => {
    e.preventDefault();
    if (toast.action?.url) {
      const actionUrl = toast.action.url;
      if (isMobileApp) {
        if (actionUrl.startsWith('whatsapp://')) {
          AppLauncher.openUrl({ url: actionUrl }).catch(() => {
            Browser.open({
              url: actionUrl.replace('whatsapp://send', 'https://api.whatsapp.com/send'),
              windowName: '_system',
            }).catch(() => {});
          });
        } else {
          Browser.open({ url: actionUrl, windowName: '_system' }).catch(() => {});
        }
      } else {
        window.open(actionUrl, '_blank', 'noopener,noreferrer');
      }
    } else {
      toast.action?.onClick?.();
    }
    onDismiss(toast.id);
  };

  return (
    <div
      aria-live="polite"
      className="fixed bottom-4 sm:bottom-6 left-3 right-3 sm:left-auto sm:right-6 sm:w-[400px] z-[250] flex flex-col gap-2.5 pointer-events-none"
    >
      <AnimatePresence initial={false}>
        {toasts.map((toast) => {
          const style = VARIANT_STYLES[toast.variant] || VARIANT_STYLES.info;
          const Icon = style.Icon;
          const durationSec = Math.max(1, (toast.durationMs || 5000) / 1000);

          return (
            <motion.div
              key={toast.id}
              layout
              initial={{ opacity: 0, y: 20, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.96 }}
              transition={{ duration: 0.2 }}
              className={cn(
                'pointer-events-auto relative overflow-hidden rounded-2xl shadow-xl border backdrop-blur-md p-3.5 sm:p-4 flex items-start gap-3',
                style.container
              )}
            >
              <div className={cn('p-2 rounded-xl shrink-0 mt-0.5', style.iconWrap)}>
                <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>

              <div className="flex-1 min-w-0">
                {toast.title && (
                  <p className="text-xs sm:text-sm font-black text-slate-900 dark:text-white leading-tight mb-0.5 truncate">
                    {toast.title}
                  </p>
                )}
                <p
                  className={cn(
                    'text-xs sm:text-[13px] leading-snug text-slate-700 dark:text-slate-200',
                    toast.title ? 'font-medium line-clamp-2' : 'font-bold'
                  )}
                >
                  {toast.message}
                </p>
                {(toast.meta || toast.action) && (
                  <div className="mt-2 flex items-center justify-between gap-2 flex-wrap">
                    {toast.meta ? (
                      <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider truncate">
                        {toast.meta}
                      </span>
                    ) : (
                      <span />
                    )}
                    {toast.action && (
                      <button
                        type="button"
                        onClick={(e) => handleActionClick(toast, e)}
                        className={cn(
                          'px-2.5 py-1 rounded-lg font-bold text-[11px] shadow-2xs active:scale-95 transition-all flex items-center gap-1 shrink-0 cursor-pointer',
                          style.actionBtn
                        )}
                      >
                        {toast.action.icon === 'whatsapp' ? (
                          <MessageSquare className="w-3 h-3" />
                        ) : (
                          <ArrowRight className="w-3 h-3" />
                        )}
                        <span>{toast.action.label}</span>
                      </button>
                    )}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => onDismiss(toast.id)}
                className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors shrink-0 cursor-pointer"
                aria-label="Dismiss notification"
              >
                <X className="w-4 h-4" />
              </button>

              <motion.div
                initial={{ width: '100%' }}
                animate={{ width: '0%' }}
                transition={{ duration: durationSec, ease: 'linear' }}
                className={cn('absolute bottom-0 left-0 h-0.5 opacity-80', style.bar)}
              />
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
};
