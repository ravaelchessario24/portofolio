import React, { useEffect, useMemo, useState } from 'react';
import { ArrowUp, Briefcase, Home, Mail, Moon, Search, SlidersHorizontal, Sun } from 'lucide-react';
import { triggerHapticAndSound } from '../../lib/feedback';
import type { Lang } from './blueprintData';
import type { BlueprintView } from './BlueprintSubViews';

interface MobileNavDockProps {
  lang: Lang;
  isDark: boolean;
  view: BlueprintView;
  isAtTop: boolean;
  activeSection: string;
  onSetLang: (next: Lang) => void;
  onSetTheme: (dark: boolean) => void;
  onNavigateView: (view: BlueprintView) => void;
  onScrollToSection: (sectionId: string) => void;
  onScrollToTop: () => void;
  onOpenSearch: () => void;
  withBase: (p: string) => string;
}

/**
 * Clean Apple-inspired floating bottom mobile pill navbar:
 * - Adapts Home -> ↑ Top when scrolled down so returning to top is one tap
 * - Ordered to match page flow: Home/Top -> Experience -> Work -> Contact | Theme -> Search
 * - Solid tactile dark pill highlights the active tab cleanly in both Light & Dark mode
 */
export function MobileNavDock({
  lang,
  isDark,
  view,
  isAtTop,
  activeSection,
  onSetTheme,
  onNavigateView,
  onScrollToSection,
  onScrollToTop,
  onOpenSearch,
}: MobileNavDockProps) {
  const [isMobileViewport, setIsMobileViewport] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(max-width: 1023px)');
    const sync = () => setIsMobileViewport(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  const showTopAction = view === 'home' ? !isAtTop : true;

  const activeKey = useMemo(() => {
    if (view === 'contact') return 'contact';
    if (view === 'projects' || view === 'project-detail') return 'work';
    if (view === 'experience') return 'experience';
    if (view === 'home') {
      if (isAtTop) return 'home';
      if (activeSection === 'experience') return 'experience';
      if (activeSection === 'projects') return 'work';
      return 'none';
    }
    return 'none';
  }, [view, isAtTop, activeSection]);

  if (!isMobileViewport) return null;

  const navPillClass = (isActive: boolean) =>
    `inline-flex items-center justify-center gap-1 sm:gap-1.5 h-[32px] sm:h-[36px] px-2 sm:px-3.5 rounded-full text-[10.5px] sm:text-[12.5px] tracking-[-0.015em] whitespace-nowrap transition-all duration-200 active:scale-[0.96] cursor-pointer shrink-0 ${
      isActive
        ? 'bg-gradient-to-b from-neutral-800 to-neutral-950 text-white dark:from-white dark:to-neutral-200 dark:text-neutral-950 font-semibold shadow-[0_3px_10px_-2px_rgba(0,0,0,0.28),inset_0_1px_0_rgba(255,255,255,0.2)]'
        : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white font-medium'
    }`;

  return (
    <div
      data-mobile-dock="true"
      className="fixed bottom-0 inset-x-0 z-50 lg:hidden flex justify-center px-2 pointer-events-none"
      style={{ paddingBottom: 'max(14px, env(safe-area-inset-bottom))' }}
    >
      <nav
        aria-label={lang === 'id' ? 'Navigasi Mobile' : 'Mobile Navigation'}
        className="pointer-events-auto inline-flex items-center gap-[1px] sm:gap-0.5 p-1 rounded-full bg-white/94 dark:bg-neutral-900/94 backdrop-blur-xl border border-black/[0.08] dark:border-white/[0.12] shadow-[0_12px_32px_-10px_rgba(0,0,0,0.22),0_2px_6px_-2px_rgba(0,0,0,0.06)] max-w-full"
      >
        {/* 1. Home (at top) -> ↑ Top (when scrolled down) */}
        <button
          type="button"
          data-mob-tab={showTopAction ? 'top' : 'home'}
          aria-current={activeKey === 'home' ? 'page' : undefined}
          onClick={() => {
            triggerHapticAndSound('tap');
            if (view !== 'home') {
              onNavigateView('home');
            } else if (showTopAction) {
              onScrollToTop();
            } else {
              onNavigateView('home');
            }
          }}
          className={navPillClass(activeKey === 'home')}
        >
          {showTopAction ? (
            <>
              <ArrowUp className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0 stroke-[2.1]" />
              <span>Top</span>
            </>
          ) : (
            <>
              <Home className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0 stroke-[1.9]" />
              <span>Home</span>
            </>
          )}
        </button>

        {/* 2. Experience (Matches Page Section Order: Experience first, then Work/Projects) */}
        <button
          type="button"
          data-mob-tab="experience"
          aria-current={activeKey === 'experience' ? 'page' : undefined}
          onClick={() => {
            triggerHapticAndSound('tap');
            onScrollToSection('experience');
          }}
          className={navPillClass(activeKey === 'experience')}
        >
          <SlidersHorizontal className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0 stroke-[1.8]" />
          <span>{lang === 'id' ? 'Kerja' : 'Experience'}</span>
        </button>

        {/* 3. Projects */}
        <button
          type="button"
          data-mob-tab="work"
          aria-current={activeKey === 'work' ? 'page' : undefined}
          onClick={() => {
            triggerHapticAndSound('tap');
            onScrollToSection('projects');
          }}
          className={navPillClass(activeKey === 'work')}
        >
          <Briefcase className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0 stroke-[1.8]" />
          <span>{lang === 'id' ? 'Proyek' : 'Projects'}</span>
        </button>

        {/* 4. Contact */}
        <button
          type="button"
          data-mob-tab="contact"
          aria-current={activeKey === 'contact' ? 'page' : undefined}
          onClick={() => {
            triggerHapticAndSound('tap');
            onNavigateView('contact');
          }}
          className={navPillClass(activeKey === 'contact')}
        >
          <Mail className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0 stroke-[1.8]" />
          <span>{lang === 'id' ? 'Kontak' : 'Contact'}</span>
        </button>

        {/* Hairline Vertical Divider */}
        <span
          aria-hidden="true"
          className="w-[1px] h-[16px] bg-neutral-200/90 dark:bg-neutral-700/80 mx-0.5 shrink-0"
        />

        {/* 5. Light / Dark Mode Toggle */}
        <button
          type="button"
          data-mob-theme-btn="true"
          onClick={() => {
            onSetTheme(!isDark);
          }}
          aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          className="w-[28px] h-[28px] sm:w-[32px] sm:h-[32px] rounded-full inline-flex items-center justify-center text-neutral-600 dark:text-neutral-300 hover:text-neutral-950 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition active:scale-[0.94] cursor-pointer shrink-0"
        >
          {isDark ? (
            <Sun className="w-[14px] h-[14px] sm:w-[15px] sm:h-[15px] stroke-[1.9]" />
          ) : (
            <Moon className="w-[14px] h-[14px] sm:w-[15px] sm:h-[15px] stroke-[1.9]" />
          )}
        </button>

        {/* 6. Search Icon (Directly right of Light/Dark toggle) */}
        <button
          type="button"
          data-mob-search-btn="true"
          onClick={() => {
            triggerHapticAndSound('tap');
            onOpenSearch();
          }}
          aria-label={lang === 'id' ? 'Cari Cepat' : 'Quick Search'}
          className="w-[28px] h-[28px] sm:w-[32px] sm:h-[32px] rounded-full inline-flex items-center justify-center text-neutral-600 dark:text-neutral-300 hover:text-neutral-950 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition active:scale-[0.94] cursor-pointer shrink-0"
        >
          <Search className="w-[14px] h-[14px] sm:w-[15px] sm:h-[15px] stroke-[1.9]" />
        </button>
      </nav>
    </div>
  );
}
