import React from 'react';
import { Globe } from 'lucide-react';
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

  const isMin = fontSize <= FONT_MIN;
  const isMax = fontSize >= FONT_MAX;
  const isDefault = fontSize === FONT_DEFAULT;

  return (
    <div
      data-a11y-toolbar="true"
      className={`flex items-center flex-wrap gap-1.5 sm:gap-2 ${compact ? 'shrink-0' : ''}`}
    >
      {/* Font Size Controls: A- / current px (click to reset) / A+ */}
      <div
        role="group"
        aria-label="Font size controls"
        className="flex items-center bg-slate-100 dark:bg-slate-800 p-0.5 rounded-xl border border-slate-200/90 dark:border-slate-700 shadow-2xs shrink-0"
      >
        <button
          type="button"
          onClick={decreaseFont}
          disabled={isMin}
          title={t('decreaseFont')}
          aria-label={t('decreaseFont')}
          className={`${compact ? 'px-1.5' : 'px-2'} py-1 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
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
          className={`px-1.5 py-1 rounded-lg text-[11px] font-mono tabular-nums font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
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
          className={`${compact ? 'px-1.5' : 'px-2'} py-1 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
            isMax
              ? 'text-slate-300 dark:text-slate-600 cursor-not-allowed'
              : 'text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-700 cursor-pointer'
          }`}
        >
          A+
        </button>
      </div>

      {/* Language Selector Dropdown: English / Kannada */}
      <label className={`relative flex items-center bg-slate-100 dark:bg-slate-800 border border-slate-200/90 dark:border-slate-700 rounded-xl ${compact ? 'pl-2 pr-1' : 'pl-2.5 pr-1.5'} py-0.5 shadow-2xs shrink-0`}>
        <Globe className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0 mr-1 pointer-events-none" />
        <span className="sr-only">{t('languageLabel')}</span>
        <select
          aria-label={t('languageLabel')}
          value={language}
          onChange={(e) => setLanguage(e.target.value as AppLanguage)}
          className={`bg-transparent text-slate-800 dark:text-slate-100 font-semibold ${compact ? 'text-xs sm:text-sm' : 'text-sm'} leading-tight py-0.5 pr-1 focus:outline-none cursor-pointer`}
        >
          <option value="en">English</option>
          <option value="kn">ಕನ್ನಡ</option>
        </select>
      </label>
    </div>
  );
};
