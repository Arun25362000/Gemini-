import React, { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'motion/react';
import { ChevronDown } from 'lucide-react';
import { cn } from '../lib/utils';

export type DropdownItemTone = 'default' | 'blue' | 'emerald' | 'indigo' | 'amber' | 'rose' | 'purple';

export interface CompactDropdownItem {
  id: string;
  label: string;
  sublabel?: string;
  icon?: React.ReactNode;
  badge?: string | number;
  onClick: () => void | Promise<void>;
  disabled?: boolean;
  tone?: DropdownItemTone;
  hidden?: boolean;
  dividerBefore?: boolean;
}

interface CompactDropdownMenuProps {
  label: string;
  icon?: React.ReactNode;
  badge?: string | number;
  items: CompactDropdownItem[];
  variant?: 'blue' | 'emerald' | 'indigo' | 'neutral';
  size?: 'xs' | 'sm';
  align?: 'left' | 'right';
  menuWidthClass?: string;
  disabled?: boolean;
  loading?: boolean;
  stopPropagation?: boolean;
  title?: string;
  ariaLabel?: string;
  className?: string;
  triggerId?: string;
}

const TONE_CLASSES: Record<DropdownItemTone, { iconBg: string; hoverText: string; badge: string }> = {
  default: {
    iconBg: 'bg-slate-100 text-slate-600 group-hover:bg-slate-800 group-hover:text-white dark:bg-slate-800 dark:text-slate-300 dark:group-hover:bg-slate-600',
    hoverText: 'hover:bg-slate-50 dark:hover:bg-slate-800/80 group-hover:text-slate-900 dark:group-hover:text-white',
    badge: 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
  },
  blue: {
    iconBg: 'bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white dark:bg-blue-950/80 dark:text-blue-300',
    hoverText: 'hover:bg-blue-50/90 dark:hover:bg-blue-950/60 group-hover:text-blue-700 dark:group-hover:text-blue-300',
    badge: 'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-950 dark:text-blue-200 dark:border-blue-800',
  },
  emerald: {
    iconBg: 'bg-emerald-50 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white dark:bg-emerald-950/80 dark:text-emerald-300',
    hoverText: 'hover:bg-emerald-50/90 dark:hover:bg-emerald-950/60 group-hover:text-emerald-700 dark:group-hover:text-emerald-300',
    badge: 'bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-200 dark:border-emerald-800',
  },
  indigo: {
    iconBg: 'bg-indigo-50 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white dark:bg-indigo-950/80 dark:text-indigo-300',
    hoverText: 'hover:bg-indigo-50/90 dark:hover:bg-indigo-950/60 group-hover:text-indigo-700 dark:group-hover:text-indigo-300',
    badge: 'bg-indigo-100 text-indigo-800 border-indigo-200 dark:bg-indigo-950 dark:text-indigo-200 dark:border-indigo-800',
  },
  amber: {
    iconBg: 'bg-amber-50 text-amber-600 group-hover:bg-amber-600 group-hover:text-white dark:bg-amber-950/80 dark:text-amber-300',
    hoverText: 'hover:bg-amber-50/90 dark:hover:bg-amber-950/60 group-hover:text-amber-700 dark:group-hover:text-amber-300',
    badge: 'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-950 dark:text-amber-200 dark:border-amber-800',
  },
  rose: {
    iconBg: 'bg-rose-50 text-rose-600 group-hover:bg-rose-600 group-hover:text-white dark:bg-rose-950/80 dark:text-rose-300',
    hoverText: 'hover:bg-rose-50/90 dark:hover:bg-rose-950/60 group-hover:text-rose-700 dark:group-hover:text-rose-300',
    badge: 'bg-rose-100 text-rose-800 border-rose-200 dark:bg-rose-950 dark:text-rose-200 dark:border-rose-800',
  },
  purple: {
    iconBg: 'bg-purple-50 text-purple-600 group-hover:bg-purple-600 group-hover:text-white dark:bg-purple-950/80 dark:text-purple-300',
    hoverText: 'hover:bg-purple-50/90 dark:hover:bg-purple-950/60 group-hover:text-purple-700 dark:group-hover:text-purple-300',
    badge: 'bg-purple-100 text-purple-800 border-purple-200 dark:bg-purple-950 dark:text-purple-200 dark:border-purple-800',
  },
};

export const CompactDropdownMenu: React.FC<CompactDropdownMenuProps> = ({
  label,
  icon,
  badge,
  items,
  variant = 'neutral',
  size = 'xs',
  align = 'right',
  menuWidthClass = 'w-56',
  disabled = false,
  loading = false,
  stopPropagation = false,
  title,
  ariaLabel,
  className,
  triggerId,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isMeasured, setIsMeasured] = useState(false);
  const [position, setPosition] = useState<{
    top: number;
    left: number;
    openUpwards: boolean;
  } | null>(null);

  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuId = useId();

  const visibleItems = items.filter((item) => !item.hidden);

  const computeMenuPosition = useCallback(
    (menuWidth?: number, menuHeight?: number) => {
      const btn = buttonRef.current;
      if (!btn) return null;
      const rect = btn.getBoundingClientRect();
      const estimatedWidth = menuWidth || 224;
      const estimatedHeight = menuHeight || Math.max(96, visibleItems.length * 46 + 16);

      const spaceBelow = window.innerHeight - rect.bottom;
      const openUpwards = spaceBelow < estimatedHeight + 16 && rect.top > estimatedHeight + 16;

      const preferredLeft = align === 'right' ? rect.right - estimatedWidth : rect.left;
      const clampedLeft = Math.max(12, Math.min(window.innerWidth - estimatedWidth - 12, preferredLeft));
      const rawTop = openUpwards ? rect.top - estimatedHeight - 6 : rect.bottom + 6;
      const clampedTop = Math.max(12, Math.min(window.innerHeight - estimatedHeight - 12, rawTop));

      return {
        top: clampedTop,
        left: clampedLeft,
        openUpwards,
      };
    },
    [align, visibleItems.length]
  );

  const closeMenu = useCallback(() => {
    setIsOpen(false);
    setIsMeasured(false);
  }, []);

  useLayoutEffect(() => {
    if (!isOpen) return;
    const menuEl = menuRef.current;
    const measuredPos = computeMenuPosition(menuEl?.offsetWidth, menuEl?.offsetHeight);
    if (measuredPos) {
      setPosition(measuredPos);
    }
    setIsMeasured(true);
  }, [isOpen, computeMenuPosition]);

  useEffect(() => {
    if (!isOpen) return;

    const handleOutsideClick = (e: MouseEvent | TouchEvent) => {
      const target = e.target as Node | null;
      if (!target) return;
      if (buttonRef.current?.contains(target)) return;
      if (menuRef.current?.contains(target)) return;
      closeMenu();
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeMenu();
    };

    const handleScrollOrResize = (e: Event) => {
      if (e.type === 'scroll' && menuRef.current && e.target instanceof Node && menuRef.current.contains(e.target)) {
        return;
      }
      closeMenu();
    };

    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('touchstart', handleOutsideClick, { passive: true });
    document.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleScrollOrResize);
    window.addEventListener('scroll', handleScrollOrResize, true);

    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('touchstart', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleScrollOrResize);
      window.removeEventListener('scroll', handleScrollOrResize, true);
    };
  }, [isOpen, closeMenu]);

  const variantClasses =
    variant === 'blue'
      ? 'bg-blue-600 hover:bg-blue-700 text-white border border-blue-600 shadow-2xs'
      : variant === 'emerald'
      ? 'bg-emerald-600 hover:bg-emerald-700 text-white border border-emerald-600 shadow-2xs'
      : variant === 'indigo'
      ? 'bg-indigo-600 hover:bg-indigo-700 text-white border border-indigo-600 shadow-2xs'
      : 'bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200/90 dark:border-slate-700 shadow-2xs';

  const sizeClasses =
    size === 'sm' ? 'px-3 py-2 text-xs sm:text-sm rounded-xl' : 'px-2.5 py-1.5 text-xs rounded-lg';

  const badgeClasses =
    variant === 'neutral'
      ? 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-700 dark:text-slate-200 dark:border-slate-600'
      : variant === 'emerald'
      ? 'bg-emerald-700 text-emerald-100 border-emerald-500/50'
      : variant === 'blue'
      ? 'bg-blue-700 text-blue-100 border-blue-500/50'
      : 'bg-indigo-700 text-indigo-100 border-indigo-500/50';

  if (visibleItems.length === 0) return null;

  const transformOriginClass = position?.openUpwards
    ? align === 'right'
      ? 'origin-bottom-right'
      : 'origin-bottom-left'
    : align === 'right'
    ? 'origin-top-right'
    : 'origin-top-left';

  return (
    <div
      className={cn('relative inline-flex shrink-0', className)}
      onClick={stopPropagation ? (e) => e.stopPropagation() : undefined}
    >
      <button
        ref={buttonRef}
        id={triggerId}
        type="button"
        disabled={disabled || loading}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-controls={isOpen ? menuId : undefined}
        title={title}
        aria-label={ariaLabel || label}
        onClick={(e) => {
          if (stopPropagation) e.stopPropagation();
          if (isOpen) {
            closeMenu();
          } else {
            const initialPos = computeMenuPosition();
            if (initialPos) setPosition(initialPos);
            setIsMeasured(false);
            setIsOpen(true);
          }
        }}
        className={cn(
          'inline-flex items-center justify-center gap-1.5 font-semibold transition-all active:scale-95 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap select-none',
          sizeClasses,
          variantClasses,
          isOpen && variant === 'neutral' && 'ring-2 ring-indigo-100 dark:ring-indigo-900 border-indigo-300 dark:border-indigo-600'
        )}
      >
        {loading ? (
          <span
            className={cn(
              'w-3.5 h-3.5 border-2 rounded-full animate-spin shrink-0',
              variant === 'neutral'
                ? 'border-slate-300 border-t-slate-700'
                : 'border-white/35 border-t-white'
            )}
          />
        ) : (
          icon && <span className="shrink-0 flex items-center">{icon}</span>
        )}
        <span>{label}</span>
        {badge !== undefined && (
          <span
            className={cn(
              'px-1.5 py-0.5 rounded-md text-[10px] font-bold tabular-nums leading-none border',
              badgeClasses
            )}
          >
            {badge}
          </span>
        )}
        <ChevronDown
          className={cn(
            'w-3.5 h-3.5 shrink-0 transition-transform duration-150',
            variant === 'neutral' ? 'text-slate-400' : 'text-white/85',
            isOpen && 'rotate-180'
          )}
        />
      </button>

      {isOpen &&
        position &&
        createPortal(
          <div
            ref={menuRef}
            id={menuId}
            role="menu"
            style={{
              top: `${position.top}px`,
              left: `${position.left}px`,
              visibility: isMeasured ? 'visible' : 'hidden',
            }}
            onClick={(e) => e.stopPropagation()}
            className={cn('fixed z-[260]', menuWidthClass)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={isMeasured ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.11, ease: 'easeOut' }}
              className={cn(
                'bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200/90 dark:border-slate-700 py-1.5 overflow-hidden',
                transformOriginClass
              )}
            >
              {visibleItems.map((item) => {
                const tone = TONE_CLASSES[item.tone || 'default'];
                return (
                  <React.Fragment key={item.id}>
                    {item.dividerBefore && (
                      <div className="my-1 border-t border-slate-100 dark:border-slate-800" />
                    )}
                    <button
                      type="button"
                      role="menuitem"
                      disabled={item.disabled}
                      onClick={async (e) => {
                        e.stopPropagation();
                        if (item.disabled) return;
                        closeMenu();
                        await item.onClick();
                      }}
                      className={cn(
                        'w-full flex items-center justify-between gap-2.5 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors text-left',
                        item.disabled
                          ? 'opacity-45 cursor-not-allowed'
                          : cn('group cursor-pointer', tone.hoverText)
                      )}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        {item.icon && (
                          <div
                            className={cn(
                              'w-7 h-7 rounded-lg transition-colors flex items-center justify-center shrink-0',
                              item.disabled
                                ? 'bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500'
                                : tone.iconBg
                            )}
                          >
                            {item.icon}
                          </div>
                        )}
                        <div className="flex flex-col min-w-0">
                          <span className={cn(
                            'font-bold truncate',
                            item.disabled ? 'text-slate-500 dark:text-slate-400' : 'text-slate-900 dark:text-slate-100'
                          )}>
                            {item.label}
                          </span>
                          {item.sublabel && (
                            <span className="text-[10px] text-slate-400 dark:text-slate-400 font-normal leading-tight break-words">
                              {item.sublabel}
                            </span>
                          )}
                        </div>
                      </div>
                      {item.badge !== undefined && (
                        <span
                          className={cn(
                            'px-1.5 py-0.5 rounded-full text-[10px] font-bold tabular-nums border shrink-0',
                            tone.badge
                          )}
                        >
                          {item.badge}
                        </span>
                      )}
                    </button>
                  </React.Fragment>
                );
              })}
            </motion.div>
          </div>,
          document.body
        )}
    </div>
  );
};
