import React, { useEffect, useRef, useState } from 'react';
import { Globe, Settings, Type } from 'lucide-react';
import {
  FONT_DEFAULT,
  FONT_MAX,
  FONT_MIN,
  type AppLanguage,
  useAppPreferences,
} from '../lib/i18n';

interface DisplayControlsProps {
  compact?: boolean;
}

export const DisplayControls: React.FC<DisplayControlsProps> = ({ compact = false }) => {
  const {
    language,
    setLanguage,
    t,
    fontSize,
    increaseFont,
    decreaseFont,
    resetFont,
  } = useAppPreferences();

  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const isMin = fontSize <= FONT_MIN;
  const isMax = fontSize >= FONT_MAX;
  const isDefault = fontSize === FONT_DEFAULT;

  useEffect(() => {
    if (!isOpen) return;
    const handlePointerDown = (e: MouseEvent | TouchEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  return (
    <div
      ref={containerRef}
      data-a11y-toolbar="true"
      className="relative shrink-0"
    >
      <button
        type="button"
        onClick={() => setIsOpen(prev => !prev)}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        aria-label={t('preferences')}
        title={t('preferences')}
        className={`flex items-center gap-1.5 rounded-xl border transition-all cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
          compact ? 'p-1.5 sm:px-2 sm:py-1.5' : 'px-2.5 py-1.5'
        } ${
          isOpen
            ? 'bg-indigo-50 dark:bg-indigo-950/60 border-indigo-300 dark:border-indigo-700 text-indigo-700 dark:text-indigo-300 ring-2 ring-indigo-100 dark:ring-indigo-900'
            : 'bg-slate-100 dark:bg-slate-800 border-slate-200/90 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-700 shadow-2xs'
        }`}
      >
        <Settings className={`w-4 h-4 shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-45 text-indigo-600 dark:text-indigo-400' : ''}`} />
        <span className="hidden xl:inline text-xs font-bold whitespace-nowrap">
          {language === 'kn' ? 'ಕನ್ನಡ' : 'EN'} · {fontSize}px
        </span>
      </button>

      {isOpen && (
        <div
          role="dialog"
          aria-label={t('preferences')}
          className="absolute right-0 top-full mt-2 w-64 max-w-[calc(100vw-24px)] bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-200/90 dark:border-slate-700 p-3.5 z-[80] space-y-3.5 animate-in fade-in zoom-in-95 duration-150"
        >
          {/* Language Switcher */}
          <div className="space-y-1.5">
            <div className="flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <Globe className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
              <span>{t('languageLabel')}</span>
            </div>
            <div className="grid grid-cols-2 gap-1.5 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200/80 dark:border-slate-700">
              {([
                { code: 'en', label: 'English' },
                { code: 'kn', label: 'ಕನ್ನಡ' },
              ] as Array<{ code: AppLanguage; label: string }>).map(opt => {
                const active = language === opt.code;
                return (
                  <button
                    key={opt.code}
                    type="button"
                    onClick={() => setLanguage(opt.code)}
                    className={`py-1.5 px-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      active
                        ? 'bg-white dark:bg-slate-700 text-indigo-700 dark:text-indigo-300 shadow-xs border border-indigo-200/80 dark:border-indigo-500/40'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Font Size Controls */}
          <div className="space-y-1.5 pt-2.5 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between text-[11px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <span className="flex items-center gap-1.5">
                <Type className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                <span>{t('textSizeLabel')}</span>
              </span>
              {!isDefault && (
                <button
                  type="button"
                  onClick={resetFont}
                  className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline normal-case tracking-normal cursor-pointer"
                >
                  Reset
                </button>
              )}
            </div>
            <div
              role="group"
              aria-label="Font size controls"
              className="grid grid-cols-3 gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200/80 dark:border-slate-700"
            >
              <button
                type="button"
                onClick={decreaseFont}
                disabled={isMin}
                title={t('decreaseFont')}
                aria-label={t('decreaseFont')}
                className={`py-1.5 rounded-lg text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                  isMin
                    ? 'text-slate-300 dark:text-slate-600 cursor-not-allowed'
                    : 'text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-700 cursor-pointer'
                }`}
              >
                A-
              </button>

              <button
                type="button"
                onClick={resetFont}
                title={t('resetFont')}
                aria-label={t('resetFont')}
                className={`py-1.5 rounded-lg text-[11px] font-mono tabular-nums font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                  isDefault
                    ? 'text-slate-500 dark:text-slate-400'
                    : 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300'
                }`}
              >
                {fontSize}px
              </button>

              <button
                type="button"
                onClick={increaseFont}
                disabled={isMax}
                title={t('increaseFont')}
                aria-label={t('increaseFont')}
                className={`py-1.5 rounded-lg text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                  isMax
                    ? 'text-slate-300 dark:text-slate-600 cursor-not-allowed'
                    : 'text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-700 cursor-pointer'
                }`}
              >
                A+
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
