import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, X } from 'lucide-react';
import { triggerHapticAndSound } from '../../lib/feedback';
import type { Lang } from './blueprintData';
import type { BlueprintView } from './BlueprintSubViews';
import {
  IconAbout,
  IconContact,
  IconEducation,
  IconHome,
  IconMenu,
  IconMoon,
  IconProjects,
  IconResume,
  IconSearch,
  IconSkills,
  IconSun,
  IconWork,
} from './BlueprintIcons';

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
  onOpenSearch: () => void;
  withBase: (p: string) => string;
}

const SHEET_EXIT_MS = 260;

export function MobileNavDock({
  lang,
  isDark,
  view,
  isAtTop,
  activeSection,
  onSetLang,
  onSetTheme,
  onNavigateView,
  onScrollToSection,
  onOpenSearch,
  withBase,
}: MobileNavDockProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [sheetMounted, setSheetMounted] = useState(false);
  const [sheetVisible, setSheetVisible] = useState(false);

  // Live finger-tracked drag-to-dismiss state for the floating drawer
  const [sheetDragY, setSheetDragY] = useState(0);
  const [isDraggingSheet, setIsDraggingSheet] = useState(false);
  const sheetTouchStartYRef = useRef<number | null>(null);
  const sheetTouchStartTimeRef = useRef<number>(0);
  const sheetExitTimerRef = useRef<number>(0);

  // Continuous horizontal finger-scrubbing across the 4 primary pill tabs
  const navRef = useRef<HTMLElement>(null);
  const [scrubIndex, setScrubIndex] = useState<number | null>(null);
  const [scrubOffsetPct, setScrubOffsetPct] = useState<number | null>(null);
  const [isScrubbing, setIsScrubbing] = useState(false);
  const suppressClickUntilRef = useRef<number>(0);
  const dockPointerRef = useRef<{
    pointerId: number | null;
    startX: number;
    startY: number;
    moved: boolean;
    lastHoverIdx: number;
  }>({
    pointerId: null,
    startX: 0,
    startY: 0,
    moved: false,
    lastHoverIdx: -1,
  });

  useEffect(() => {
    window.clearTimeout(sheetExitTimerRef.current);
    if (menuOpen) {
      setSheetMounted(true);
      setSheetDragY(0);
      setIsDraggingSheet(false);
      let raf2 = 0;
      const raf1 = window.requestAnimationFrame(() => {
        raf2 = window.requestAnimationFrame(() => {
          setSheetVisible(true);
        });
      });
      return () => {
        window.cancelAnimationFrame(raf1);
        window.cancelAnimationFrame(raf2);
      };
    }

    setSheetVisible(false);
    sheetExitTimerRef.current = window.setTimeout(() => {
      setSheetMounted(false);
      setSheetDragY(0);
      setIsDraggingSheet(false);
    }, SHEET_EXIT_MS);

    return () => window.clearTimeout(sheetExitTimerRef.current);
  }, [menuOpen]);

  const closeSheet = useCallback(() => {
    setMenuOpen(false);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        closeSheet();
      }
    };
    const onResize = () => {
      if (window.innerWidth >= 1024) closeSheet();
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
    };
  }, [menuOpen, closeSheet]);

  const isMenuSectionActive =
    (view === 'home' &&
      !isAtTop &&
      (activeSection === 'skills' ||
        activeSection === 'education' ||
        activeSection === 'highlights' ||
        activeSection === 'movies')) ||
    view === 'highlights' ||
    view === 'anime' ||
    view === 'contact';

  const dockTabs = useMemo(
    () => [
      {
        key: 'home',
        label: lang === 'id' ? 'Beranda' : 'Home',
        icon: IconHome,
        active: !menuOpen && view === 'home' && isAtTop,
        onSelect: () => {
          triggerHapticAndSound('tap');
          closeSheet();
          onNavigateView('home');
        },
      },
      {
        key: 'work',
        label: lang === 'id' ? 'Kerja' : 'Work',
        icon: IconWork,
        active:
          !menuOpen &&
          ((view === 'home' && !isAtTop && activeSection === 'experience') ||
            view === 'experience'),
        onSelect: () => {
          triggerHapticAndSound('tap');
          closeSheet();
          onScrollToSection('experience');
        },
      },
      {
        key: 'projects',
        label: lang === 'id' ? 'Proyek' : 'Projects',
        icon: IconProjects,
        active:
          !menuOpen &&
          ((view === 'home' && !isAtTop && activeSection === 'projects') ||
            view === 'projects' ||
            view === 'project-detail'),
        onSelect: () => {
          triggerHapticAndSound('tap');
          closeSheet();
          onScrollToSection('projects');
        },
      },
      {
        key: 'menu',
        label: 'Menu',
        icon: IconMenu,
        active: menuOpen || isMenuSectionActive,
        onSelect: () => {
          triggerHapticAndSound(menuOpen ? 'collapse' : 'expand');
          setMenuOpen((prev) => !prev);
        },
      },
    ],
    [
      lang,
      menuOpen,
      view,
      isAtTop,
      activeSection,
      isMenuSectionActive,
      closeSheet,
      onNavigateView,
      onScrollToSection,
    ],
  );

  const activeTabIndex = useMemo(() => {
    const found = dockTabs.findIndex((t) => t.active);
    return found >= 0 ? found : 0;
  }, [dockTabs]);

  const computeScrubFromClientX = useCallback((clientX: number) => {
    const nav = navRef.current;
    if (!nav) return { idx: 0, pct: 0 };
    const rect = nav.getBoundingClientRect();
    const innerPad = 5;
    const innerW = Math.max(1, rect.width - innerPad * 2);
    const slotW = innerW / 4;
    const relX = clientX - rect.left - innerPad;
    const clampedCenter = Math.max(slotW / 2, Math.min(innerW - slotW / 2, relX));
    const idx = Math.max(0, Math.min(3, Math.floor(relX / slotW)));
    const pct = ((clampedCenter - slotW / 2) / slotW) * 100;
    return { idx, pct };
  }, []);

  const handleDockPointerDown = (e: React.PointerEvent<HTMLElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const { idx } = computeScrubFromClientX(e.clientX);
    dockPointerRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      moved: false,
      lastHoverIdx: idx,
    };
  };

  const handleDockPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const meta = dockPointerRef.current;
    if (meta.pointerId !== e.pointerId) return;

    const dx = Math.abs(e.clientX - meta.startX);
    const dy = Math.abs(e.clientY - meta.startY);
    if (!meta.moved) {
      if (dx > 8 && dx > dy * 1.15) {
        meta.moved = true;
        setIsScrubbing(true);
        try {
          navRef.current?.setPointerCapture(e.pointerId);
        } catch {}
      } else {
        return;
      }
    }

    const { idx, pct } = computeScrubFromClientX(e.clientX);
    setScrubOffsetPct(pct);
    if (idx !== meta.lastHoverIdx) {
      meta.lastHoverIdx = idx;
      setScrubIndex(idx);
      triggerHapticAndSound('hover');
    }
  };

  const finishDockScrub = (e: React.PointerEvent<HTMLElement>, canceled = false) => {
    const meta = dockPointerRef.current;
    if (meta.pointerId !== e.pointerId) return;
    const wasScrubbing = meta.moved;
    const targetIdx = meta.lastHoverIdx;

    meta.pointerId = null;
    meta.moved = false;
    setIsScrubbing(false);
    setScrubIndex(null);
    setScrubOffsetPct(null);

    if (wasScrubbing) {
      suppressClickUntilRef.current = performance.now() + 260;
      if (!canceled && targetIdx >= 0 && dockTabs[targetIdx]) {
        dockTabs[targetIdx].onSelect();
      }
    }
  };

  const menuBentoCards = [
    {
      key: 'skills',
      label: lang === 'id' ? 'Keahlian' : 'Skills',
      sub: lang === 'id' ? 'Stack & AI' : 'Stack & AI',
      icon: IconSkills,
      active: view === 'home' && !isAtTop && activeSection === 'skills',
      onClick: () => {
        triggerHapticAndSound('tap');
        closeSheet();
        onScrollToSection('skills');
      },
    },
    {
      key: 'education',
      label: lang === 'id' ? 'Pendidikan' : 'Education',
      sub: lang === 'id' ? 'S.Kom & Sertifikat' : 'Degree & Certs',
      icon: IconEducation,
      active:
        (view === 'home' &&
          !isAtTop &&
          (activeSection === 'education' || activeSection === 'highlights')) ||
        view === 'highlights',
      onClick: () => {
        triggerHapticAndSound('tap');
        closeSheet();
        onScrollToSection('education');
      },
    },
    {
      key: 'about',
      label: lang === 'id' ? 'Tentangku' : 'About Me',
      sub: lang === 'id' ? 'Film, Buku & Musik' : 'Films & Music',
      icon: IconAbout,
      active: (view === 'home' && !isAtTop && activeSection === 'movies') || view === 'anime',
      onClick: () => {
        triggerHapticAndSound('tap');
        closeSheet();
        onScrollToSection('movies');
      },
    },
    {
      key: 'contact',
      label: lang === 'id' ? 'Kontak' : 'Contact',
      sub: lang === 'id' ? 'Hubungi Ravael' : 'Get in Touch',
      icon: IconContact,
      active: view === 'contact',
      onClick: () => {
        triggerHapticAndSound('tap');
        closeSheet();
        onNavigateView('contact');
      },
    },
  ];

  // Live drag-to-dismiss handlers for the floating drawer
  const handleSheetTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    sheetTouchStartYRef.current = e.touches[0]?.clientY ?? null;
    sheetTouchStartTimeRef.current = performance.now();
    setIsDraggingSheet(true);
  };

  const handleSheetTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    const startY = sheetTouchStartYRef.current;
    const curY = e.touches[0]?.clientY ?? null;
    if (startY === null || curY === null) return;
    const delta = curY - startY;
    setSheetDragY(delta >= 0 ? delta : -Math.pow(Math.abs(delta), 0.6));
  };

  const handleSheetTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    const startY = sheetTouchStartYRef.current;
    const endY = e.changedTouches[0]?.clientY ?? null;
    sheetTouchStartYRef.current = null;
    setIsDraggingSheet(false);

    if (startY !== null && endY !== null) {
      const delta = endY - startY;
      const elapsed = Math.max(16, performance.now() - sheetTouchStartTimeRef.current);
      if (delta > 84 || (delta > 36 && delta / elapsed > 0.45)) {
        triggerHapticAndSound('collapse');
        closeSheet();
        return;
      }
    }
    setSheetDragY(0);
  };

  const displayedIndex = isScrubbing && scrubIndex !== null ? scrubIndex : activeTabIndex;
  const lensTranslatePct =
    isScrubbing && scrubOffsetPct !== null ? scrubOffsetPct : activeTabIndex * 100;

  const backdropProgress = sheetVisible
    ? Math.max(0, 1 - Math.max(0, sheetDragY) / 320)
    : 0;

  return (
    <>
      {/* Redesigned Tactile Editorial Quick-Menu Bottom Sheet (< lg / < 1024px) */}
      {sheetMounted && (
        <div
          role="dialog"
          aria-modal="true"
          data-mobile-menu-sheet="true"
          aria-label={lang === 'id' ? 'Menu Navigasi Cepat' : 'Quick Navigation Menu'}
          className="fixed inset-0 z-50 flex flex-col justify-end lg:hidden"
        >
          <div
            aria-hidden="true"
            onClick={() => {
              triggerHapticAndSound('collapse');
              closeSheet();
            }}
            style={{
              opacity: backdropProgress,
              transition: isDraggingSheet ? 'none' : 'opacity 0.28s cubic-bezier(0.32, 0.72, 0, 1)',
            }}
            className="absolute inset-0 bg-black/38 dark:bg-black/68 backdrop-blur-[5px]"
          />

          <div
            onTouchStart={handleSheetTouchStart}
            onTouchMove={handleSheetTouchMove}
            onTouchEnd={handleSheetTouchEnd}
            onTouchCancel={() => {
              sheetTouchStartYRef.current = null;
              setIsDraggingSheet(false);
              setSheetDragY(0);
            }}
            style={{
              transform: sheetVisible
                ? `translate3d(0, ${sheetDragY}px, 0) scale(1)`
                : 'translate3d(0, calc(100% + 28px), 0) scale(0.96)',
              opacity: sheetVisible ? 1 : 0,
              transition: isDraggingSheet
                ? 'none'
                : sheetVisible
                  ? 'transform 0.42s cubic-bezier(0.22, 1.04, 0.36, 1), opacity 0.26s ease'
                  : 'transform 0.24s cubic-bezier(0.32, 0.72, 0, 1), opacity 0.2s ease',
              marginBottom: 'calc(12px + env(safe-area-inset-bottom, 0px))',
            }}
            className="mob-editorial-sheet relative z-10 w-[calc(100%-24px)] max-w-[412px] mx-auto px-4 pt-2.5 pb-4 text-neutral-900 dark:text-neutral-100"
          >
            {/* Top Drag Handle */}
            <div className="w-full py-1 flex justify-center">
              <span className="w-9 h-[4px] rounded-full bg-neutral-300 dark:bg-neutral-700" />
            </div>

            {/* Header */}
            <div className="mt-1.5 flex items-center justify-between">
              <div>
                <p className="text-[10px] font-mono uppercase tracking-[0.15em] text-neutral-400 dark:text-neutral-500">
                  {lang === 'id' ? 'NAVIGASI CEPAT' : 'QUICK MENU'}
                </p>
                <p className="text-[15px] font-semibold tracking-tight text-neutral-950 dark:text-white">
                  {lang === 'id' ? 'Jelajahi Portofolio' : 'Explore Portfolio'}
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  triggerHapticAndSound('collapse');
                  closeSheet();
                }}
                aria-label={lang === 'id' ? 'Tutup menu' : 'Close menu'}
                className="w-8 h-8 rounded-full inline-flex items-center justify-center bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-neutral-600 dark:text-neutral-300 transition cursor-pointer border-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* 2x2 Tactile Bento Cards with Bespoke Tinted Icon Badges */}
            <div className="mt-3.5 grid grid-cols-2 gap-2.5">
              {menuBentoCards.map((card) => {
                const CardIcon = card.icon;
                return (
                  <button
                    key={card.key}
                    type="button"
                    onClick={card.onClick}
                    className={`group rounded-2xl p-3 flex items-center gap-3 text-left border transition-all duration-200 active:scale-[0.96] cursor-pointer ${
                      card.active
                        ? 'bg-neutral-950 text-white border-neutral-950 dark:bg-white dark:text-neutral-950 dark:border-white shadow-sm'
                        : 'bg-neutral-50/90 hover:bg-neutral-100 border-neutral-200/90 text-neutral-900 dark:bg-neutral-900/90 dark:hover:bg-neutral-800/90 dark:border-neutral-800 dark:text-neutral-100'
                    }`}
                  >
                    <span
                      className={`w-9 h-9 rounded-xl inline-flex items-center justify-center shrink-0 border ${
                        card.active
                          ? 'bg-white/15 border-white/15 dark:bg-black/10 dark:border-black/10 text-white dark:text-neutral-950'
                          : 'bg-white border-neutral-200/80 text-neutral-800 dark:bg-neutral-800/90 dark:border-neutral-700/80 dark:text-neutral-200'
                      }`}
                    >
                      <CardIcon className="w-[18px] h-[18px]" filled={card.active} />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[12.5px] font-semibold leading-tight truncate">
                        {card.label}
                      </span>
                      <span
                        className={`block mt-0.5 text-[10px] font-mono truncate ${
                          card.active
                            ? 'text-white/70 dark:text-neutral-950/65'
                            : 'text-neutral-500 dark:text-neutral-400'
                        }`}
                      >
                        {card.sub}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Quick Action Strip: Search Palette + Open Resume */}
            <div className="mt-2.5 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  triggerHapticAndSound('tap');
                  closeSheet();
                  window.setTimeout(onOpenSearch, 140);
                }}
                className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-2xl bg-neutral-100/90 hover:bg-neutral-200/80 dark:bg-neutral-800/90 dark:hover:bg-neutral-800 border border-neutral-200/80 dark:border-neutral-700/80 text-xs font-medium text-neutral-800 dark:text-neutral-200 transition active:scale-[0.97] cursor-pointer"
              >
                <span className="inline-flex items-center gap-2">
                  <IconSearch className="w-4 h-4 text-neutral-500 dark:text-neutral-400" />
                  <span>{lang === 'id' ? 'Cari Cepat' : 'Spotlight'}</span>
                </span>
                <span className="text-[9.5px] font-mono px-1.5 py-0.5 rounded bg-white/90 dark:bg-neutral-900 text-neutral-500">
                  ⌘K
                </span>
              </button>

              <a
                href={withBase('files/CV_Muhammad%20Ravael%20Chessario%20Ramdoni.pdf')}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  triggerHapticAndSound('tap');
                  closeSheet();
                }}
                className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-2xl bg-neutral-100/90 hover:bg-neutral-200/80 dark:bg-neutral-800/90 dark:hover:bg-neutral-800 border border-neutral-200/80 dark:border-neutral-700/80 text-xs font-medium text-neutral-800 dark:text-neutral-200 transition active:scale-[0.97]"
              >
                <span className="inline-flex items-center gap-2">
                  <IconResume className="w-4 h-4 text-neutral-500 dark:text-neutral-400" />
                  <span>Resume</span>
                </span>
                <ArrowUpRight className="w-3.5 h-3.5 text-neutral-400" />
              </a>
            </div>

            {/* Preferences: Compact Unified Language + Theme Bar */}
            <div className="mt-3 rounded-2xl bg-neutral-50/95 dark:bg-neutral-900/95 border border-neutral-200/90 dark:border-neutral-800 px-3.5 py-1">
              <div className="flex items-center justify-between py-2.5">
                <span className="text-[12.5px] font-semibold text-neutral-800 dark:text-neutral-100">
                  {lang === 'id' ? 'Bahasa' : 'Language'}
                </span>
                <div
                  role="group"
                  aria-label={lang === 'id' ? 'Pilih Bahasa' : 'Select Language'}
                  className="ios-seg-track w-[112px]"
                >
                  <span
                    aria-hidden="true"
                    className="ios-seg-thumb"
                    style={{
                      transform: `translate3d(${lang === 'id' ? '0%' : '100%'}, 0, 0)`,
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (lang !== 'id') {
                        triggerHapticAndSound('switch');
                        onSetLang('id');
                      }
                    }}
                    aria-pressed={lang === 'id'}
                    className={`relative z-10 py-1.5 rounded-full text-[11px] font-mono font-semibold leading-none transition-colors duration-200 cursor-pointer border-0 bg-transparent ${
                      lang === 'id'
                        ? 'text-neutral-950 dark:text-white'
                        : 'text-neutral-500 dark:text-neutral-400'
                    }`}
                  >
                    ID
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (lang !== 'en') {
                        triggerHapticAndSound('switch');
                        onSetLang('en');
                      }
                    }}
                    aria-pressed={lang === 'en'}
                    className={`relative z-10 py-1.5 rounded-full text-[11px] font-mono font-semibold leading-none transition-colors duration-200 cursor-pointer border-0 bg-transparent ${
                      lang === 'en'
                        ? 'text-neutral-950 dark:text-white'
                        : 'text-neutral-500 dark:text-neutral-400'
                    }`}
                  >
                    EN
                  </button>
                </div>
              </div>

              <div className="h-[1px] w-full bg-neutral-200/80 dark:bg-neutral-800" />

              <div className="flex items-center justify-between py-2.5">
                <span className="text-[12.5px] font-semibold text-neutral-800 dark:text-neutral-100">
                  {lang === 'id' ? 'Tema' : 'Theme'}
                </span>
                <div
                  role="group"
                  aria-label={lang === 'id' ? 'Pilih Tema' : 'Select Theme'}
                  className="ios-seg-track w-[144px]"
                >
                  <span
                    aria-hidden="true"
                    className="ios-seg-thumb"
                    style={{
                      transform: `translate3d(${isDark ? '100%' : '0%'}, 0, 0)`,
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (isDark) {
                        triggerHapticAndSound('switch');
                        onSetTheme(false);
                      }
                    }}
                    aria-pressed={!isDark}
                    className={`relative z-10 inline-flex items-center justify-center gap-1 py-1.5 rounded-full text-[11px] font-semibold leading-none transition-colors duration-200 cursor-pointer border-0 bg-transparent ${
                      !isDark
                        ? 'text-neutral-950 dark:text-white'
                        : 'text-neutral-500 dark:text-neutral-400'
                    }`}
                  >
                    <IconSun className="w-3.5 h-3.5" />
                    {lang === 'id' ? 'Terang' : 'Light'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (!isDark) {
                        triggerHapticAndSound('switch');
                        onSetTheme(true);
                      }
                    }}
                    aria-pressed={isDark}
                    className={`relative z-10 inline-flex items-center justify-center gap-1 py-1.5 rounded-full text-[11px] font-semibold leading-none transition-colors duration-200 cursor-pointer border-0 bg-transparent ${
                      isDark
                        ? 'text-neutral-950 dark:text-white'
                        : 'text-neutral-500 dark:text-neutral-400'
                    }`}
                  >
                    <IconMoon className="w-3.5 h-3.5" />
                    {lang === 'id' ? 'Gelap' : 'Dark'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Redesigned Split Floating Mobile Dock: 4-Tab Editorial Pill + Detached Search Action Orb (< lg / < 1024px) */}
      <div
        className={`fixed inset-x-0 bottom-3.5 z-40 flex justify-center px-3 pointer-events-none lg:hidden transition-all duration-300 ${
          menuOpen ? 'opacity-0 translate-y-3 scale-95' : 'opacity-100 translate-y-0 scale-100'
        }`}
        style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
      >
        <div className="w-full max-w-[368px] flex items-center gap-2.5">
          {/* Primary 4-Tab Tactile Sliding Ink Pill */}
          <nav
            ref={navRef}
            data-bp="mobilenav"
            data-mobile-dock-v2="true"
            data-ios-active-index={activeTabIndex}
            data-ios-scrubbing={isScrubbing ? 'true' : 'false'}
            aria-label={lang === 'id' ? 'Navigasi Utama' : 'Primary Navigation'}
            onPointerDown={handleDockPointerDown}
            onPointerMove={handleDockPointerMove}
            onPointerUp={(e) => finishDockScrub(e, false)}
            onPointerCancel={(e) => finishDockScrub(e, true)}
            className={`mob-dock-pill ${
              menuOpen ? 'pointer-events-none' : 'pointer-events-auto'
            } flex-1 grid grid-cols-4 p-[5px] select-none`}
          >
            {/* High-Contrast Sliding Editorial Ink Pill */}
            <span
              aria-hidden="true"
              data-scrubbing={isScrubbing ? 'true' : 'false'}
              className="mob-dock-indicator"
              style={{
                width: 'calc((100% - 10px) / 4)',
                transform: `translate3d(${lensTranslatePct.toFixed(2)}%, 0, 0) scale(${
                  isScrubbing ? '1.04, 1.06' : '1, 1'
                })`,
              }}
            />

            {dockTabs.map((tab, idx) => {
              const Icon = tab.icon;
              const isHighlighted = idx === displayedIndex;
              return (
                <button
                  key={tab.key}
                  type="button"
                  data-mob-tab={tab.key}
                  data-active={isHighlighted ? 'true' : 'false'}
                  onClick={() => {
                    if (performance.now() < suppressClickUntilRef.current) return;
                    tab.onSelect();
                  }}
                  aria-label={tab.label}
                  aria-current={tab.active && tab.key !== 'menu' ? 'location' : undefined}
                  aria-expanded={tab.key === 'menu' ? menuOpen : undefined}
                  className={`ios-dock-tab h-[46px] rounded-[23px] flex flex-col items-center justify-center gap-[3px] cursor-pointer border-0 bg-transparent px-1 focus:outline-none ${
                    isHighlighted
                      ? 'text-white dark:text-neutral-950 font-semibold'
                      : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white font-medium'
                  }`}
                >
                  <Icon
                    className="ios-dock-tab-icon w-[18px] h-[18px] shrink-0"
                    filled={isHighlighted}
                  />
                  <span className="text-[9.5px] leading-none tracking-[0.01em] whitespace-nowrap">
                    {tab.label}
                  </span>
                </button>
              );
            })}
          </nav>

          {/* Detached Circular Floating Search Orb */}
          <button
            type="button"
            data-bp="searchorb"
            data-mob-search-orb="true"
            onClick={() => {
              triggerHapticAndSound('tap');
              closeSheet();
              onOpenSearch();
            }}
            aria-label={lang === 'id' ? 'Buka Pencarian Cepat' : 'Open Quick Search'}
            className={`mob-search-orb ${
              menuOpen ? 'pointer-events-none' : 'pointer-events-auto'
            } w-[56px] h-[56px] rounded-full shrink-0 inline-flex items-center justify-center text-neutral-900 dark:text-neutral-100 active:scale-90 transition-transform duration-200 cursor-pointer`}
          >
            <IconSearch className="w-[20px] h-[20px]" />
          </button>
        </div>
      </div>
    </>
  );
}
