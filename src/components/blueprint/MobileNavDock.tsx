import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, X } from 'lucide-react';
import { GlassButton, GlassLayer, GlassLens, GlassTabs } from '@/components/liquid-glass';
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
  const [isMobileViewport, setIsMobileViewport] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [sheetMounted, setSheetMounted] = useState(false);
  const [sheetVisible, setSheetVisible] = useState(false);

  // Only mount the WebGL2 Liquid Glass mobile dock below `lg` (< 1024px) so desktop scroll has zero hidden WebGL2 overhead
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(max-width: 1023px)');
    const sync = () => {
      setIsMobileViewport(mq.matches);
      if (!mq.matches) {
        setMenuOpen(false);
      }
    };
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  // Live finger-tracked drag-to-dismiss state for the floating drawer
  const [sheetDragY, setSheetDragY] = useState(0);
  const [isDraggingSheet, setIsDraggingSheet] = useState(false);
  const sheetTouchStartYRef = useRef<number | null>(null);
  const sheetTouchStartTimeRef = useRef<number>(0);
  const sheetExitTimerRef = useRef<number>(0);

  useEffect(() => {
    window.clearTimeout(sheetExitTimerRef.current);
    if (menuOpen) {
      setSheetMounted(true);
      setSheetDragY(0);
      setIsDraggingSheet(false);
      let done = false;
      const reveal = () => {
        if (done) return;
        done = true;
        setSheetVisible(true);
      };
      const raf1 = window.requestAnimationFrame(reveal);
      const fallback = window.setTimeout(reveal, 32);
      return () => {
        window.cancelAnimationFrame(raf1);
        window.clearTimeout(fallback);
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
        key: 'home' as const,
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
        key: 'work' as const,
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
        key: 'projects' as const,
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
        key: 'menu' as const,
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

  const activeTabKey = useMemo(() => {
    const found = dockTabs.find((t) => t.active);
    return found ? found.key : 'home';
  }, [dockTabs]);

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

  if (!isMobileViewport) return null;

  const backdropProgress = sheetVisible
    ? Math.max(0, 1 - Math.max(0, sheetDragY) / 320)
    : 0;

  return (
    <>
      {/* Tactile Editorial Quick-Menu Bottom Sheet (< lg / < 1024px) */}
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

            {/* 2x2 Minimalist Monochrome Tactile Cards */}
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

            {/* Preferences: Liquid Glass Segmented Controls (GlassTabs) for Language & Theme */}
            <div className="mt-3 rounded-2xl bg-neutral-50/95 dark:bg-neutral-900/95 border border-neutral-200/90 dark:border-neutral-800 px-3.5 py-1">
              <div className="flex items-center justify-between py-2">
                <span className="text-[12.5px] font-semibold text-neutral-800 dark:text-neutral-100">
                  {lang === 'id' ? 'Bahasa' : 'Language'}
                </span>
                <GlassTabs
                  aria-label={lang === 'id' ? 'Pilih Bahasa' : 'Select Language'}
                  size="sm"
                  value={lang}
                  onValueChange={(next) => {
                    if (next !== lang) {
                      triggerHapticAndSound('switch');
                      onSetLang(next);
                    }
                  }}
                  highlightClassName="bg-white dark:bg-neutral-800 shadow-xs"
                  options={[
                    { value: 'id', label: 'ID' },
                    { value: 'en', label: 'EN' },
                  ]}
                />
              </div>

              <div className="h-[1px] w-full bg-neutral-200/80 dark:bg-neutral-800" />

              <div className="flex items-center justify-between py-2">
                <span className="text-[12.5px] font-semibold text-neutral-800 dark:text-neutral-100">
                  {lang === 'id' ? 'Tema' : 'Theme'}
                </span>
                <GlassTabs
                  aria-label={lang === 'id' ? 'Pilih Tema' : 'Select Theme'}
                  size="sm"
                  value={isDark ? 'dark' : 'light'}
                  onValueChange={(next) => {
                    const wantDark = next === 'dark';
                    if (wantDark !== isDark) {
                      triggerHapticAndSound('switch');
                      onSetTheme(wantDark);
                    }
                  }}
                  highlightClassName="bg-white dark:bg-neutral-800 shadow-xs"
                  options={[
                    {
                      value: 'light',
                      label: lang === 'id' ? 'Terang' : 'Light',
                      icon: <IconSun />,
                    },
                    {
                      value: 'dark',
                      label: lang === 'id' ? 'Gelap' : 'Dark',
                      icon: <IconMoon />,
                    },
                  ]}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Liquid Glass Split Floating Mobile Navbar: 48px Glass Bar + Travelling GlassLens + 48px GlassButton Orb (< lg / < 1024px) */}
      <div
        className={`fixed inset-x-0 bottom-3.5 z-40 flex justify-center px-3 pointer-events-none lg:hidden transition-all duration-300 ${
          menuOpen ? 'opacity-0 translate-y-3 scale-95' : 'opacity-100 translate-y-0 scale-100'
        }`}
        style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
      >
        <div className="w-full max-w-[368px] flex items-center gap-2.5">
          {/* Primary 4-Tab Liquid Glass Bar (WebGL2 GlassLayer shell + WebGL2 GlassLens selection) */}
          <div
            data-glass-host=""
            data-mobile-dock-liquid="true"
            className={`relative flex-1 h-12 rounded-full border border-black/10 bg-white/70 shadow-[0_10px_28px_-10px_rgba(0,0,0,0.22)] backdrop-blur-xl dark:border-white/15 dark:bg-neutral-900/75 ${
              menuOpen ? 'pointer-events-none' : 'pointer-events-auto'
            }`}
          >
            <GlassLayer
              material="clear"
              swell={false}
              pull={false}
              blur={8}
              tint={0.34}
              optics={{
                borderColor: '#ffffff',
                borderAlpha: 0.45,
                dark: { tint: 0.48, borderColor: '#ffffff', borderAlpha: 0.14 },
              }}
            />

            <nav
              role="radiogroup"
              aria-label={lang === 'id' ? 'Navigasi Utama' : 'Primary Navigation'}
              className="relative z-10 isolate grid h-full w-full grid-cols-4 p-1 select-none"
            >
              <GlassLens value={activeTabKey} />

              {dockTabs.map((tab) => {
                const Icon = tab.icon;
                const isSelected = tab.key === activeTabKey;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    data-mob-tab={tab.key}
                    data-active={isSelected ? 'true' : 'false'}
                    onClick={tab.onSelect}
                    aria-label={tab.label}
                    aria-expanded={tab.key === 'menu' ? menuOpen : undefined}
                    className={`relative flex h-10 flex-col items-center justify-center gap-[2px] rounded-full border-0 bg-transparent px-1 cursor-pointer outline-none select-none focus-visible:ring-2 focus-visible:ring-[#3291FF] ${
                      isSelected
                        ? 'text-neutral-950 dark:text-white font-semibold [[data-glass-traveling]_&]:text-neutral-500 dark:[[data-glass-traveling]_&]:text-neutral-400'
                        : 'text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white font-medium'
                    }`}
                  >
                    {isSelected && (
                      <span
                        aria-hidden="true"
                        data-glass-highlight=""
                        className="absolute inset-0 rounded-full bg-white shadow-[0_1px_5px_rgba(0,0,0,0.12)] dark:bg-neutral-800 [[data-glass-moving]_&]:opacity-0"
                      />
                    )}
                    <span className="relative z-20 flex items-center justify-center">
                      <Icon className="w-[17px] h-[17px] shrink-0" filled={isSelected} />
                    </span>
                    <span className="relative z-20 text-[9px] leading-none tracking-[0.01em] whitespace-nowrap">
                      {tab.label}
                    </span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Detached Circular 48px Liquid Glass Search Orb (matching 48px row height, 10px gap >= 8px) */}
          <GlassButton
            size="lg"
            material="clear"
            tint={0.34}
            data-mob-search-orb="true"
            aria-label={lang === 'id' ? 'Buka Pencarian Cepat' : 'Open Quick Search'}
            onClick={() => {
              triggerHapticAndSound('tap');
              closeSheet();
              onOpenSearch();
            }}
            icon={<IconSearch />}
            className={`w-12 !px-0 ${menuOpen ? 'pointer-events-none' : 'pointer-events-auto'}`}
          />
        </div>
      </div>
    </>
  );
}
