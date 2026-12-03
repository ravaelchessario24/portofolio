import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  Briefcase,
  FolderGit2,
  Home,
  Layers,
  LayoutGrid,
  Mail,
  Moon,
  MousePointerClick,
  Search,
  Sparkles,
  Sun,
  Tv,
  X,
} from 'lucide-react';
import { triggerHapticAndSound } from '../../lib/feedback';
import {
  type Lang,
  blueprintCertifications,
  blueprintExperiences,
  blueprintProjects,
  blueprintSkillGroups,
  pick,
} from './blueprintData';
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
  onSelectProject: (slug: string) => void;
}

interface SearchResultEntry {
  key: string;
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  onSelect: () => void;
}

const SHEET_EXIT_MS = 280;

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
  onSelectProject,
}: MobileNavDockProps) {
  // Smooth animated mount/unmount state for the iOS 27 Liquid Glass floating sheet
  const [moreOpen, setMoreOpen] = useState(false);
  const [sheetMounted, setSheetMounted] = useState(false);
  const [sheetVisible, setSheetVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Live finger-tracked drag-to-dismiss state for the bottom sheet
  const [sheetDragY, setSheetDragY] = useState(0);
  const [isDraggingSheet, setIsDraggingSheet] = useState(false);
  const sheetTouchStartYRef = useRef<number | null>(null);
  const sheetTouchStartTimeRef = useRef<number>(0);
  const sheetExitTimerRef = useRef<number>(0);

  // Interactive iOS 27 Liquid Glass finger-scrubbing across the 5 dock tabs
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

  // Coordinate smooth spring enter & exit animation for the floating bottom sheet
  useEffect(() => {
    window.clearTimeout(sheetExitTimerRef.current);
    if (moreOpen) {
      setSheetMounted(true);
      setSheetDragY(0);
      setIsDraggingSheet(false);
      // Double RAF ensures initial translated-down state paints before springing upward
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
      setSearchQuery('');
    }, SHEET_EXIT_MS);

    return () => window.clearTimeout(sheetExitTimerRef.current);
  }, [moreOpen]);

  const closeSheet = useCallback(() => {
    setMoreOpen(false);
  }, []);

  // Close sheet on Escape or viewport resize to desktop
  useEffect(() => {
    if (!moreOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        closeSheet();
      }
    };

    const onResize = () => {
      if (window.innerWidth >= 1024) {
        closeSheet();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
    };
  }, [moreOpen, closeSheet]);

  const searchableEntries = useMemo<SearchResultEntry[]>(() => {
    const entries: SearchResultEntry[] = [];

    for (const proj of blueprintProjects) {
      const title = pick(proj.title, lang);
      const isSoon = Boolean(proj.isComingSoon);
      entries.push({
        key: `proj-${proj.slug}`,
        title,
        subtitle: isSoon
          ? 'Coming Soon'
          : lang === 'id'
            ? 'Studi Kasus Proyek'
            : 'Project Case Study',
        icon: <FolderGit2 className="w-4 h-4 shrink-0" />,
        onSelect: () => {
          triggerHapticAndSound('tap');
          closeSheet();
          if (isSoon) {
            onScrollToSection('projects');
          } else {
            onSelectProject(proj.slug);
          }
        },
      });
    }

    for (const grp of blueprintSkillGroups) {
      const groupName = pick(grp.group, lang);
      for (const sk of grp.skills) {
        entries.push({
          key: `skill-${sk.name}`,
          title: sk.name,
          subtitle: `${lang === 'id' ? 'Keahlian' : 'Skill'} · ${groupName}`,
          icon: <Sparkles className="w-4 h-4 shrink-0" />,
          onSelect: () => {
            triggerHapticAndSound('tap');
            closeSheet();
            onScrollToSection('skills');
          },
        });
      }
    }

    for (const exp of blueprintExperiences) {
      entries.push({
        key: `exp-${exp.id}`,
        title: pick(exp.title, lang),
        subtitle: `${pick(exp.role, lang)} · ${pick(exp.dates, lang)}`,
        icon: <Briefcase className="w-4 h-4 shrink-0" />,
        onSelect: () => {
          triggerHapticAndSound('tap');
          closeSheet();
          onScrollToSection('experience');
        },
      });
    }

    for (const cert of blueprintCertifications) {
      entries.push({
        key: `cert-${cert.id}`,
        title: cert.title,
        subtitle: `${cert.issuer} · ${pick(cert.period, lang)}`,
        icon: <Award className="w-4 h-4 shrink-0" />,
        onSelect: () => {
          triggerHapticAndSound('tap');
          closeSheet();
          onScrollToSection('education');
        },
      });
    }

    return entries;
  }, [lang, closeSheet, onScrollToSection, onSelectProject]);

  const filteredSearch = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return searchableEntries
      .filter(
        (item) =>
          item.title.toLowerCase().includes(q) || item.subtitle.toLowerCase().includes(q),
      )
      .slice(0, 7);
  }, [searchQuery, searchableEntries]);

  const isMoreSectionActive =
    (view === 'home' &&
      !isAtTop &&
      (activeSection === 'skills' ||
        activeSection === 'education' ||
        activeSection === 'highlights' ||
        activeSection === 'movies')) ||
    view === 'highlights' ||
    view === 'anime';

  const dockTabs = useMemo(
    () => [
      {
        key: 'top',
        label: lang === 'id' ? 'Atas' : 'Top',
        icon: Home,
        active: !moreOpen && view === 'home' && isAtTop,
        onSelect: () => {
          triggerHapticAndSound('tap');
          closeSheet();
          onNavigateView('home');
        },
      },
      {
        key: 'work',
        label: lang === 'id' ? 'Kerja' : 'Work',
        icon: Briefcase,
        active:
          !moreOpen &&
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
        icon: MousePointerClick,
        active:
          !moreOpen &&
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
        key: 'contact',
        label: lang === 'id' ? 'Kontak' : 'Contact',
        icon: Mail,
        active: !moreOpen && view === 'contact',
        onSelect: () => {
          triggerHapticAndSound('tap');
          closeSheet();
          onNavigateView('contact');
        },
      },
      {
        key: 'more',
        label: lang === 'id' ? 'Lainnya' : 'More',
        icon: LayoutGrid,
        active: moreOpen || isMoreSectionActive,
        onSelect: () => {
          triggerHapticAndSound(moreOpen ? 'collapse' : 'expand');
          setMoreOpen((prev) => !prev);
        },
      },
    ],
    [
      lang,
      moreOpen,
      view,
      isAtTop,
      activeSection,
      isMoreSectionActive,
      closeSheet,
      onNavigateView,
      onScrollToSection,
    ],
  );

  const activeTabIndex = useMemo(() => {
    const found = dockTabs.findIndex((t) => t.active);
    return found >= 0 ? found : 0;
  }, [dockTabs]);

  // Continuous horizontal finger-scrubbing across the iOS 27 Liquid Glass dock
  const computeScrubFromClientX = useCallback((clientX: number) => {
    const nav = navRef.current;
    if (!nav) return { idx: 0, pct: 0 };
    const rect = nav.getBoundingClientRect();
    const innerPad = 5;
    const innerW = Math.max(1, rect.width - innerPad * 2);
    const slotW = innerW / 5;
    const relX = clientX - rect.left - innerPad;
    const clampedCenter = Math.max(slotW / 2, Math.min(innerW - slotW / 2, relX));
    const idx = Math.max(0, Math.min(4, Math.floor(relX / slotW)));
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

  const moreTiles = [
    {
      key: 'skills',
      label: lang === 'id' ? 'Keahlian' : 'Skills',
      icon: Layers,
      active: view === 'home' && !isAtTop && activeSection === 'skills',
      onClick: () => {
        triggerHapticAndSound('tap');
        closeSheet();
        onScrollToSection('skills');
      },
    },
    {
      key: 'certificates',
      label: lang === 'id' ? 'Sertifikat' : 'Certificates',
      icon: Award,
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
      icon: Tv,
      active: (view === 'home' && !isAtTop && activeSection === 'movies') || view === 'anime',
      onClick: () => {
        triggerHapticAndSound('tap');
        closeSheet();
        onScrollToSection('movies');
      },
    },
  ];

  // Live rubber-band drag handlers for the iOS 27 floating sheet
  const handleSheetTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement | null;
    // Allow scrolling inside search results list without hijacking touch
    if (target?.closest('[data-lenis-prevent]')) return;
    sheetTouchStartYRef.current = e.touches[0]?.clientY ?? null;
    sheetTouchStartTimeRef.current = performance.now();
    setIsDraggingSheet(true);
  };

  const handleSheetTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    const startY = sheetTouchStartYRef.current;
    const curY = e.touches[0]?.clientY ?? null;
    if (startY === null || curY === null) return;
    const delta = curY - startY;
    if (delta >= 0) {
      setSheetDragY(delta);
    } else {
      // Subtle Apple-style rubber-band resistance when pulling upward
      setSheetDragY(-Math.pow(Math.abs(delta), 0.62));
    }
  };

  const handleSheetTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    const startY = sheetTouchStartYRef.current;
    const endY = e.changedTouches[0]?.clientY ?? null;
    sheetTouchStartYRef.current = null;
    setIsDraggingSheet(false);

    if (startY !== null && endY !== null) {
      const delta = endY - startY;
      const elapsed = Math.max(16, performance.now() - sheetTouchStartTimeRef.current);
      const velocity = delta / elapsed; // px per ms
      if (delta > 84 || (delta > 36 && velocity > 0.45)) {
        triggerHapticAndSound('collapse');
        closeSheet();
        return;
      }
    }
    setSheetDragY(0);
  };

  // Compute exact continuous lens transform (either live finger scrub or spring snap to active tab)
  const displayedIndex = isScrubbing && scrubIndex !== null ? scrubIndex : activeTabIndex;
  const lensTranslatePct =
    isScrubbing && scrubOffsetPct !== null ? scrubOffsetPct : activeTabIndex * 100;

  const backdropProgress = sheetVisible
    ? Math.max(0, 1 - Math.max(0, sheetDragY) / 320)
    : 0;

  return (
    <>
      {/* iPhone / iOS 27 Floating Liquid Glass "More" Sheet (< lg / < 1024px) */}
      {sheetMounted && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lang === 'id' ? 'Menu Lainnya & Preferensi' : 'More Sections & Preferences'}
          className="fixed inset-0 z-50 flex flex-col justify-end lg:hidden"
        >
          {/* Dimmed Soft-Blur Backdrop */}
          <div
            aria-hidden="true"
            onClick={() => {
              triggerHapticAndSound('collapse');
              closeSheet();
            }}
            style={{
              opacity: backdropProgress,
              transition: isDraggingSheet ? 'none' : 'opacity 0.3s cubic-bezier(0.32, 0.72, 0, 1)',
            }}
            className="absolute inset-0 bg-black/32 dark:bg-black/62 backdrop-blur-[4px]"
          />

          {/* Detached Floating iOS 27 Liquid Glass Sheet */}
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
                  ? 'transform 0.44s cubic-bezier(0.22, 1.04, 0.36, 1), opacity 0.28s ease'
                  : 'transform 0.26s cubic-bezier(0.32, 0.72, 0, 1), opacity 0.22s ease',
              marginBottom: 'calc(10px + env(safe-area-inset-bottom, 0px))',
            }}
            className="ios-glass-sheet relative z-10 w-[calc(100%-20px)] max-w-[430px] mx-auto px-4 pt-2.5 pb-4 text-neutral-900 dark:text-neutral-100"
          >
            {/* Top iOS Grabber Pill */}
            <button
              type="button"
              onClick={() => {
                triggerHapticAndSound('collapse');
                closeSheet();
              }}
              aria-label={lang === 'id' ? 'Tutup menu' : 'Close sheet'}
              className="w-full py-1.5 flex justify-center cursor-pointer bg-transparent border-0"
            >
              <span className="w-9 h-[4.5px] rounded-full bg-neutral-400/60 dark:bg-white/25" />
            </button>

            {/* iOS 27 Capsule Search Input */}
            <div className="mt-1.5 relative flex items-center rounded-full bg-black/[0.045] dark:bg-white/[0.075] border border-black/[0.05] dark:border-white/[0.08] px-3.5 h-11 transition-colors focus-within:bg-white/85 dark:focus-within:bg-white/[0.11] focus-within:border-black/15 dark:focus-within:border-white/20">
              <Search className="w-4 h-4 text-neutral-500 dark:text-neutral-400 shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  lang === 'id' ? 'Cari proyek, keahlian...' : 'Search projects, skills...'
                }
                className="w-full pl-2.5 pr-6 text-[13.5px] bg-transparent text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-500/80 dark:placeholder:text-neutral-400/80 focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="p-1 rounded-full bg-black/[0.08] dark:bg-white/[0.14] text-neutral-600 dark:text-neutral-200 hover:bg-black/15 dark:hover:bg-white/25 transition cursor-pointer border-0"
                >
                  <X className="w-3 h-3" strokeWidth={2.4} />
                </button>
              )}
            </div>

            {/* Live Search Results (when typing) */}
            {searchQuery.trim().length > 0 ? (
              <div
                data-lenis-prevent
                className="mt-3 max-h-56 overflow-y-auto space-y-1.5 pr-0.5"
              >
                {filteredSearch.length > 0 ? (
                  filteredSearch.map((res) => (
                    <button
                      key={res.key}
                      type="button"
                      onClick={res.onSelect}
                      className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-left bg-white/65 hover:bg-white/95 active:scale-[0.985] dark:bg-white/[0.055] dark:hover:bg-white/[0.11] border border-black/[0.05] dark:border-white/[0.08] transition-all duration-200 cursor-pointer"
                    >
                      <span className="text-neutral-600 dark:text-neutral-300">{res.icon}</span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[12.5px] font-semibold text-neutral-900 dark:text-neutral-100 truncate">
                          {res.title}
                        </span>
                        <span className="block text-[10.5px] font-mono text-neutral-500 dark:text-neutral-400 truncate">
                          {res.subtitle}
                        </span>
                      </span>
                    </button>
                  ))
                ) : (
                  <p className="py-6 text-center text-xs text-neutral-500 dark:text-neutral-400">
                    {lang === 'id' ? 'Tidak ada hasil yang cocok.' : 'No matching items found.'}
                  </p>
                )}
              </div>
            ) : (
              <>
                {/* MORE SECTIONS */}
                <div className="mt-4">
                  <p className="px-1 text-[10px] font-mono font-semibold uppercase tracking-[0.14em] text-neutral-500/80 dark:text-neutral-400/75 mb-2.5">
                    {lang === 'id' ? 'BAGIAN LAINNYA' : 'MORE SECTIONS'}
                  </p>
                  <div className="grid grid-cols-3 gap-2.5">
                    {moreTiles.map((tile) => {
                      const TileIcon = tile.icon;
                      return (
                        <button
                          key={tile.key}
                          type="button"
                          onClick={tile.onClick}
                          className={`rounded-[22px] py-3.5 px-2 flex flex-col items-center justify-center gap-2 border transition-all duration-200 active:scale-[0.94] cursor-pointer ${
                            tile.active
                              ? 'bg-neutral-950 text-white border-neutral-950 dark:bg-white dark:text-neutral-950 dark:border-white shadow-[0_6px_16px_-4px_rgba(0,0,0,0.28)]'
                              : 'bg-white/65 hover:bg-white/95 border-black/[0.06] text-neutral-800 dark:bg-white/[0.065] dark:hover:bg-white/[0.12] dark:border-white/[0.09] dark:text-neutral-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.75)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]'
                          }`}
                        >
                          <TileIcon className="w-[18px] h-[18px]" strokeWidth={1.95} />
                          <span className="text-[11.5px] font-semibold tracking-tight leading-none">
                            {tile.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* PREFERENCES (iOS 27 Sliding Glass Segmented Controls) */}
                <div className="mt-4 rounded-[24px] bg-white/55 dark:bg-white/[0.045] border border-black/[0.055] dark:border-white/[0.08] px-3.5 py-1">
                  {/* Language Row */}
                  <div className="flex items-center justify-between py-2.5">
                    <span className="text-[13px] font-semibold text-neutral-900 dark:text-neutral-100">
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
                        className={`relative z-10 py-1.5 rounded-full text-[11px] font-semibold leading-none transition-colors duration-200 cursor-pointer border-0 bg-transparent ${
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
                        className={`relative z-10 py-1.5 rounded-full text-[11px] font-semibold leading-none transition-colors duration-200 cursor-pointer border-0 bg-transparent ${
                          lang === 'en'
                            ? 'text-neutral-950 dark:text-white'
                            : 'text-neutral-500 dark:text-neutral-400'
                        }`}
                      >
                        EN
                      </button>
                    </div>
                  </div>

                  <div className="h-[1px] w-full bg-black/[0.06] dark:bg-white/[0.07]" />

                  {/* Theme Row */}
                  <div className="flex items-center justify-between py-2.5">
                    <span className="text-[13px] font-semibold text-neutral-900 dark:text-neutral-100">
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
                        <Sun className="w-3 h-3" strokeWidth={2.2} />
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
                        <Moon className="w-3 h-3" strokeWidth={2.2} />
                        {lang === 'id' ? 'Gelap' : 'Dark'}
                      </button>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* iPhone / iOS 27 Floating Liquid Glass 5-Tab Pill Dock (< lg / < 1024px) */}
      <div
        className={`fixed inset-x-0 bottom-3 z-40 flex justify-center px-3 pointer-events-none lg:hidden transition-all duration-300 ${
          moreOpen ? 'opacity-0 translate-y-3 scale-95' : 'opacity-100 translate-y-0 scale-100'
        }`}
        style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
      >
        <nav
          ref={navRef}
          data-bp="mobilenav"
          data-ios-active-index={activeTabIndex}
          data-ios-scrubbing={isScrubbing ? 'true' : 'false'}
          aria-label={lang === 'id' ? 'Navigasi Utama' : 'Primary Navigation'}
          onPointerDown={handleDockPointerDown}
          onPointerMove={handleDockPointerMove}
          onPointerUp={(e) => finishDockScrub(e, false)}
          onPointerCancel={(e) => finishDockScrub(e, true)}
          className={`ios-glass-dock ${
            moreOpen ? 'pointer-events-none' : 'pointer-events-auto'
          } w-full max-w-[392px] grid grid-cols-5 p-[5px] select-none`}
        >
          {/* Continuous Sliding Optical Liquid Glass Lens */}
          <span
            aria-hidden="true"
            data-scrubbing={isScrubbing ? 'true' : 'false'}
            className="ios-glass-lens"
            style={{
              width: 'calc((100% - 10px) / 5)',
              transform: `translate3d(${lensTranslatePct.toFixed(2)}%, 0, 0) scale(${
                isScrubbing ? '1.06, 1.09' : '1, 1'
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
                data-active={isHighlighted ? 'true' : 'false'}
                onClick={() => {
                  if (performance.now() < suppressClickUntilRef.current) return;
                  tab.onSelect();
                }}
                aria-label={tab.label}
                aria-current={tab.active && tab.key !== 'more' ? 'location' : undefined}
                aria-expanded={tab.key === 'more' ? moreOpen : undefined}
                className={`ios-dock-tab h-[48px] rounded-[24px] flex flex-col items-center justify-center gap-[3px] cursor-pointer border-0 bg-transparent px-1 focus:outline-none ${
                  isHighlighted
                    ? 'text-neutral-950 dark:text-white font-semibold'
                    : 'text-neutral-600/80 dark:text-neutral-300/65 hover:text-neutral-950 dark:hover:text-white font-medium'
                }`}
              >
                <Icon
                  className="ios-dock-tab-icon w-[18px] h-[18px] shrink-0"
                  strokeWidth={isHighlighted ? 2.2 : 1.75}
                />
                <span className="text-[10px] leading-none tracking-[-0.01em] whitespace-nowrap">
                  {tab.label}
                </span>
              </button>
            );
          })}
        </nav>
      </div>
    </>
  );
}
