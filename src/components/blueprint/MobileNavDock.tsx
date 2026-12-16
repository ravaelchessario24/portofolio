import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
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

type DockTabKey = 'home' | 'experience' | 'work' | 'contact';

/**
 * Clean Apple-inspired floating bottom mobile pill navbar:
 * - Single GPU-composited spring-gliding active pill (translate3d + width) for 60fps buttery transitions
 * - Smoothly morphs Home <-> ↑ Top inside a stable width slot without dock jitter
 * - Ordered to match page flow: Home/Top -> Experience -> Projects -> Contact | Theme -> Search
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
  const trackRef = useRef<HTMLDivElement | null>(null);
  const tabRefs = useRef<Record<DockTabKey, HTMLButtonElement | null>>({
    home: null,
    experience: null,
    work: null,
    contact: null,
  });
  const [pillRect, setPillRect] = useState<{ left: number; width: number; visible: boolean }>({
    left: 0,
    width: 0,
    visible: false,
  });
  const hasMeasuredRef = useRef(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(max-width: 1023px)');
    const sync = () => setIsMobileViewport(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  const showTopAction = view === 'home' ? !isAtTop : true;

  const activeKey = useMemo<DockTabKey | 'none'>(() => {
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

  const measureActivePill = useCallback(() => {
    if (activeKey === 'none') {
      setPillRect((prev) => (prev.visible ? { ...prev, visible: false } : prev));
      return;
    }
    const btn = tabRefs.current[activeKey];
    const track = trackRef.current;
    if (!btn || !track) return;
    const nextLeft = btn.offsetLeft;
    const nextWidth = btn.offsetWidth;
    setPillRect((prev) => {
      if (prev.visible && prev.left === nextLeft && prev.width === nextWidth) {
        return prev;
      }
      return { left: nextLeft, width: nextWidth, visible: true };
    });
    hasMeasuredRef.current = true;
  }, [activeKey]);

  useLayoutEffect(() => {
    if (!isMobileViewport) return;
    measureActivePill();
  }, [isMobileViewport, activeKey, lang, showTopAction, measureActivePill]);

  useEffect(() => {
    if (!isMobileViewport) return;
    const track = trackRef.current;
    if (!track || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => measureActivePill());
    ro.observe(track);
    return () => ro.disconnect();
  }, [isMobileViewport, measureActivePill]);

  if (!isMobileViewport) return null;

  const navTabClass = (isActive: boolean) =>
    `relative z-10 inline-flex items-center justify-center gap-1 sm:gap-1.5 h-[32px] sm:h-[36px] px-2.5 sm:px-3.5 rounded-full text-[10.5px] sm:text-[12.5px] tracking-[-0.015em] whitespace-nowrap transition-colors duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] active:scale-[0.95] cursor-pointer shrink-0 select-none ${
      isActive
        ? 'text-white dark:text-neutral-950 font-semibold'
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
        className="pointer-events-auto inline-flex items-center gap-0.5 p-1 rounded-full bg-white/92 dark:bg-neutral-900/92 backdrop-blur-xl border border-black/[0.08] dark:border-white/[0.12] shadow-[0_12px_32px_-10px_rgba(0,0,0,0.22),0_2px_6px_-2px_rgba(0,0,0,0.06)] max-w-full"
      >
        {/* Gliding Spring Tab Group */}
        <div ref={trackRef} className="relative inline-flex items-center gap-[1px] sm:gap-0.5">
          {/* GPU-Composited Sliding Active Indicator Pill */}
          <span
            aria-hidden="true"
            data-mob-sliding-pill="true"
            style={{
              width: `${pillRect.width}px`,
              transform: `translate3d(${pillRect.left}px, 0, 0) scale(${pillRect.visible ? 1 : 0.92})`,
              opacity: pillRect.visible ? 1 : 0,
            }}
            className={`pointer-events-none absolute left-0 top-0 bottom-0 rounded-full bg-gradient-to-b from-neutral-800 to-neutral-950 dark:from-white dark:to-neutral-200 shadow-[0_3px_10px_-2px_rgba(0,0,0,0.28),inset_0_1px_0_rgba(255,255,255,0.2)] will-change-[transform,width,opacity] ${
              hasMeasuredRef.current
                ? 'transition-[transform,width,opacity] duration-[360ms] ease-[cubic-bezier(0.32,0.72,0,1)]'
                : ''
            }`}
          />

          {/* 1. Home (at top) -> ↑ Top (when scrolled down) inside stable width slot */}
          <button
            ref={(el) => {
              tabRefs.current.home = el;
            }}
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
            className={`${navTabClass(activeKey === 'home')} min-w-[60px] sm:min-w-[70px]`}
          >
            <span className="relative w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0 inline-flex items-center justify-center">
              <Home
                className={`w-3 h-3 sm:w-3.5 sm:h-3.5 stroke-[1.9] absolute transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] ${
                  showTopAction ? 'opacity-0 -translate-y-1.5 scale-75' : 'opacity-100 translate-y-0 scale-100'
                }`}
              />
              <ArrowUp
                className={`w-3 h-3 sm:w-3.5 sm:h-3.5 stroke-[2.1] absolute transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] ${
                  showTopAction ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-1.5 scale-75'
                }`}
              />
            </span>
            <span>{showTopAction ? 'Top' : 'Home'}</span>
          </button>

          {/* 2. Experience */}
          <button
            ref={(el) => {
              tabRefs.current.experience = el;
            }}
            type="button"
            data-mob-tab="experience"
            aria-current={activeKey === 'experience' ? 'page' : undefined}
            onClick={() => {
              triggerHapticAndSound('tap');
              onScrollToSection('experience');
            }}
            className={navTabClass(activeKey === 'experience')}
          >
            <SlidersHorizontal className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0 stroke-[1.8]" />
            <span>{lang === 'id' ? 'Kerja' : 'Experience'}</span>
          </button>

          {/* 3. Projects */}
          <button
            ref={(el) => {
              tabRefs.current.work = el;
            }}
            type="button"
            data-mob-tab="work"
            aria-current={activeKey === 'work' ? 'page' : undefined}
            onClick={() => {
              triggerHapticAndSound('tap');
              onScrollToSection('projects');
            }}
            className={navTabClass(activeKey === 'work')}
          >
            <Briefcase className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0 stroke-[1.8]" />
            <span>{lang === 'id' ? 'Proyek' : 'Projects'}</span>
          </button>

          {/* 4. Contact */}
          <button
            ref={(el) => {
              tabRefs.current.contact = el;
            }}
            type="button"
            data-mob-tab="contact"
            aria-current={activeKey === 'contact' ? 'page' : undefined}
            onClick={() => {
              triggerHapticAndSound('tap');
              onNavigateView('contact');
            }}
            className={navTabClass(activeKey === 'contact')}
          >
            <Mail className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0 stroke-[1.8]" />
            <span>{lang === 'id' ? 'Kontak' : 'Contact'}</span>
          </button>
        </div>

        {/* Hairline Vertical Divider */}
        <span
          aria-hidden="true"
          className="w-[1px] h-[16px] bg-neutral-200/90 dark:bg-neutral-700/80 mx-0.5 shrink-0"
        />

        {/* 5. Light / Dark Mode Toggle (Smooth Icon Cross-Spin) */}
        <button
          type="button"
          data-mob-theme-btn="true"
          onClick={() => {
            onSetTheme(!isDark);
          }}
          aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          className="relative w-[28px] h-[28px] sm:w-[32px] sm:h-[32px] rounded-full inline-flex items-center justify-center text-neutral-600 dark:text-neutral-300 hover:text-neutral-950 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors duration-200 active:scale-[0.92] cursor-pointer shrink-0"
        >
          <Sun
            className={`w-[14px] h-[14px] sm:w-[15px] sm:h-[15px] stroke-[1.9] absolute transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] ${
              isDark ? 'opacity-100 rotate-0 scale-100' : 'opacity-0 -rotate-45 scale-75'
            }`}
          />
          <Moon
            className={`w-[14px] h-[14px] sm:w-[15px] sm:h-[15px] stroke-[1.9] absolute transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] ${
              isDark ? 'opacity-0 rotate-45 scale-75' : 'opacity-100 rotate-0 scale-100'
            }`}
          />
        </button>

        {/* 6. Search Icon */}
        <button
          type="button"
          data-mob-search-btn="true"
          onClick={() => {
            triggerHapticAndSound('tap');
            onOpenSearch();
          }}
          aria-label={lang === 'id' ? 'Cari Cepat' : 'Quick Search'}
          className="w-[28px] h-[28px] sm:w-[32px] sm:h-[32px] rounded-full inline-flex items-center justify-center text-neutral-600 dark:text-neutral-300 hover:text-neutral-950 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors duration-200 active:scale-[0.92] cursor-pointer shrink-0"
        >
          <Search className="w-[14px] h-[14px] sm:w-[15px] sm:h-[15px] stroke-[1.9]" />
        </button>
      </nav>
    </div>
  );
}
