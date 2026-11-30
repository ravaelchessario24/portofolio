import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  Briefcase,
  FolderGit2,
  Home,
  Layers,
  LayoutGrid,
  Mail,
  MousePointerClick,
  Search,
  Sparkles,
  Tv,
  X,
} from 'lucide-react';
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
  const [moreOpen, setMoreOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const touchStartYRef = useRef<number | null>(null);

  // Close sheet on Escape or viewport resize to desktop
  useEffect(() => {
    if (!moreOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setMoreOpen(false);
      }
    };

    const onResize = () => {
      if (window.innerWidth >= 1024) {
        setMoreOpen(false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
    };
  }, [moreOpen]);

  useEffect(() => {
    if (!moreOpen) {
      setSearchQuery('');
    }
  }, [moreOpen]);

  const searchableEntries = useMemo<SearchResultEntry[]>(() => {
    const entries: SearchResultEntry[] = [];

    // Live & Coming Soon Projects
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
          setMoreOpen(false);
          if (isSoon) {
            onScrollToSection('projects');
          } else {
            onSelectProject(proj.slug);
          }
        },
      });
    }

    // Skills
    for (const grp of blueprintSkillGroups) {
      const groupName = pick(grp.group, lang);
      for (const sk of grp.skills) {
        entries.push({
          key: `skill-${sk.name}`,
          title: sk.name,
          subtitle: `${lang === 'id' ? 'Keahlian' : 'Skill'} · ${groupName}`,
          icon: <Sparkles className="w-4 h-4 shrink-0" />,
          onSelect: () => {
            setMoreOpen(false);
            onScrollToSection('skills');
          },
        });
      }
    }

    // Experiences
    for (const exp of blueprintExperiences) {
      entries.push({
        key: `exp-${exp.id}`,
        title: pick(exp.title, lang),
        subtitle: `${pick(exp.role, lang)} · ${pick(exp.dates, lang)}`,
        icon: <Briefcase className="w-4 h-4 shrink-0" />,
        onSelect: () => {
          setMoreOpen(false);
          onScrollToSection('experience');
        },
      });
    }

    // Certifications
    for (const cert of blueprintCertifications) {
      entries.push({
        key: `cert-${cert.id}`,
        title: cert.title,
        subtitle: `${cert.issuer} · ${pick(cert.period, lang)}`,
        icon: <Award className="w-4 h-4 shrink-0" />,
        onSelect: () => {
          setMoreOpen(false);
          onScrollToSection('education');
        },
      });
    }

    return entries;
  }, [lang, onScrollToSection, onSelectProject]);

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

  const dockTabs = [
    {
      key: 'top',
      label: lang === 'id' ? 'Atas' : 'Top',
      icon: Home,
      active: !moreOpen && view === 'home' && isAtTop,
      onClick: () => {
        setMoreOpen(false);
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
      onClick: () => {
        setMoreOpen(false);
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
      onClick: () => {
        setMoreOpen(false);
        onScrollToSection('projects');
      },
    },
    {
      key: 'contact',
      label: lang === 'id' ? 'Kontak' : 'Contact',
      icon: Mail,
      active: !moreOpen && view === 'contact',
      onClick: () => {
        setMoreOpen(false);
        onNavigateView('contact');
      },
    },
    {
      key: 'more',
      label: lang === 'id' ? 'Lainnya' : 'More',
      icon: LayoutGrid,
      active: moreOpen || isMoreSectionActive,
      onClick: () => setMoreOpen((prev) => !prev),
    },
  ];

  const moreTiles = [
    {
      key: 'skills',
      label: lang === 'id' ? 'Keahlian' : 'Skills',
      icon: Layers,
      active: view === 'home' && !isAtTop && activeSection === 'skills',
      onClick: () => {
        setMoreOpen(false);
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
        setMoreOpen(false);
        onScrollToSection('education');
      },
    },
    {
      key: 'about',
      label: lang === 'id' ? 'Tentangku' : 'About Me',
      icon: Tv,
      active: (view === 'home' && !isAtTop && activeSection === 'movies') || view === 'anime',
      onClick: () => {
        setMoreOpen(false);
        onScrollToSection('movies');
      },
    },
  ];

  return (
    <>
      {/* "More" Bottom Sheet Overlay (Phones & Tablets < lg) */}
      {moreOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lang === 'id' ? 'Menu Lainnya & Preferensi' : 'More Sections & Preferences'}
          className="fixed inset-0 z-50 flex flex-col justify-end lg:hidden"
        >
          {/* Dimmed Backdrop */}
          <div
            aria-hidden="true"
            onClick={() => setMoreOpen(false)}
            className="absolute inset-0 bg-black/40 dark:bg-black/65 backdrop-blur-[2px] transition-opacity"
          />

          {/* Bottom Sheet Card */}
          <div
            onTouchStart={(e) => {
              touchStartYRef.current = e.touches[0]?.clientY ?? null;
            }}
            onTouchEnd={(e) => {
              const startY = touchStartYRef.current;
              const endY = e.changedTouches[0]?.clientY ?? null;
              if (startY !== null && endY !== null && endY - startY > 64) {
                setMoreOpen(false);
              }
              touchStartYRef.current = null;
            }}
            style={{
              paddingBottom: 'calc(18px + env(safe-area-inset-bottom, 0px))',
            }}
            className="relative z-10 w-full max-w-lg mx-auto rounded-t-[26px] bg-white dark:bg-[#0b0b0d] border-t border-x border-neutral-200/90 dark:border-neutral-800/95 px-4 pt-2.5 text-neutral-900 dark:text-neutral-100 shadow-[0_-16px_44px_rgba(0,0,0,0.16)] dark:shadow-[0_-20px_54px_rgba(0,0,0,0.82)]"
          >
            {/* Top Drag Handle Pill */}
            <button
              type="button"
              onClick={() => setMoreOpen(false)}
              aria-label={lang === 'id' ? 'Tutup menu' : 'Close sheet'}
              className="w-full py-1.5 flex justify-center cursor-pointer bg-transparent border-0"
            >
              <span className="w-10 h-1 rounded-full bg-neutral-300 dark:bg-neutral-700" />
            </button>

            {/* Search Input Bar */}
            <div className="mt-1.5 relative flex items-center rounded-2xl bg-neutral-100 dark:bg-[#17171a] border border-neutral-200/80 dark:border-neutral-800/90 px-3.5 h-11">
              <Search className="w-4 h-4 text-neutral-400 dark:text-neutral-500 shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  lang === 'id' ? 'Cari proyek, keahlian...' : 'Search projects, skills...'
                }
                className="w-full pl-2.5 pr-6 text-[13px] bg-transparent text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 dark:placeholder:text-neutral-500 focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="p-1 rounded-full text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 cursor-pointer bg-transparent border-0"
                >
                  <X className="w-3.5 h-3.5" />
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
                      className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left bg-neutral-50 hover:bg-neutral-100 dark:bg-[#151518] dark:hover:bg-[#1d1d22] border border-neutral-200/70 dark:border-neutral-800/80 transition cursor-pointer"
                    >
                      <span className="text-neutral-600 dark:text-neutral-300">{res.icon}</span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-xs font-semibold text-neutral-900 dark:text-neutral-100 truncate">
                          {res.title}
                        </span>
                        <span className="block text-[10.5px] font-mono text-neutral-500 dark:text-neutral-400 truncate">
                          {res.subtitle}
                        </span>
                      </span>
                    </button>
                  ))
                ) : (
                  <p className="py-6 text-center text-xs text-neutral-500">
                    {lang === 'id' ? 'Tidak ada hasil yang cocok.' : 'No matching items found.'}
                  </p>
                )}
              </div>
            ) : (
              <>
                {/* MORE SECTIONS */}
                <div className="mt-4">
                  <p className="text-[10px] font-mono font-semibold uppercase tracking-[0.14em] text-neutral-400 dark:text-neutral-500 mb-2.5">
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
                          className={`rounded-2xl py-3.5 px-2 flex flex-col items-center justify-center gap-2 border transition cursor-pointer ${
                            tile.active
                              ? 'bg-neutral-900 text-white border-neutral-900 dark:bg-white dark:text-neutral-950 dark:border-white'
                              : 'bg-neutral-100/90 hover:bg-neutral-200/70 border-neutral-200/80 text-neutral-800 dark:bg-[#161619] dark:hover:bg-[#202025] dark:border-neutral-800/90 dark:text-neutral-100'
                          }`}
                        >
                          <TileIcon className="w-[18px] h-[18px]" strokeWidth={1.85} />
                          <span className="text-[11.5px] font-semibold tracking-tight leading-none">
                            {tile.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* PREFERENCES */}
                <div className="mt-5">
                  <p className="text-[10px] font-mono font-semibold uppercase tracking-[0.14em] text-neutral-400 dark:text-neutral-500 mb-1.5">
                    {lang === 'id' ? 'PREFERENSI' : 'PREFERENCES'}
                  </p>

                  {/* Language Row */}
                  <div className="flex items-center justify-between py-2.5">
                    <span className="text-[13.5px] font-semibold text-neutral-900 dark:text-neutral-100">
                      {lang === 'id' ? 'Bahasa' : 'Language'}
                    </span>
                    <div
                      role="group"
                      aria-label={lang === 'id' ? 'Pilih Bahasa' : 'Select Language'}
                      className="inline-flex items-center p-1 rounded-full bg-neutral-100 dark:bg-[#17171b] border border-neutral-200/85 dark:border-neutral-800"
                    >
                      <button
                        type="button"
                        onClick={() => onSetLang('id')}
                        aria-pressed={lang === 'id'}
                        className={`px-3 py-1 rounded-full text-[11px] font-semibold leading-none transition cursor-pointer border-0 ${
                          lang === 'id'
                            ? 'bg-neutral-950 text-white dark:bg-white dark:text-neutral-950 shadow-xs'
                            : 'bg-transparent text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200'
                        }`}
                      >
                        ID
                      </button>
                      <button
                        type="button"
                        onClick={() => onSetLang('en')}
                        aria-pressed={lang === 'en'}
                        className={`px-3 py-1 rounded-full text-[11px] font-semibold leading-none transition cursor-pointer border-0 ${
                          lang === 'en'
                            ? 'bg-neutral-950 text-white dark:bg-white dark:text-neutral-950 shadow-xs'
                            : 'bg-transparent text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200'
                        }`}
                      >
                        EN
                      </button>
                    </div>
                  </div>

                  <div className="h-[1px] w-full bg-neutral-200/80 dark:bg-neutral-800/80" />

                  {/* Theme Row */}
                  <div className="flex items-center justify-between py-2.5">
                    <span className="text-[13.5px] font-semibold text-neutral-900 dark:text-neutral-100">
                      {lang === 'id' ? 'Tema' : 'Theme'}
                    </span>
                    <div
                      role="group"
                      aria-label={lang === 'id' ? 'Pilih Tema' : 'Select Theme'}
                      className="inline-flex items-center p-1 rounded-full bg-neutral-100 dark:bg-[#17171b] border border-neutral-200/85 dark:border-neutral-800"
                    >
                      <button
                        type="button"
                        onClick={() => onSetTheme(false)}
                        aria-pressed={!isDark}
                        className={`px-3 py-1 rounded-full text-[11px] font-semibold leading-none transition cursor-pointer border-0 ${
                          !isDark
                            ? 'bg-neutral-950 text-white dark:bg-white dark:text-neutral-950 shadow-xs'
                            : 'bg-transparent text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200'
                        }`}
                      >
                        {lang === 'id' ? 'Terang' : 'Light'}
                      </button>
                      <button
                        type="button"
                        onClick={() => onSetTheme(true)}
                        aria-pressed={isDark}
                        className={`px-3 py-1 rounded-full text-[11px] font-semibold leading-none transition cursor-pointer border-0 ${
                          isDark
                            ? 'bg-neutral-950 text-white dark:bg-white dark:text-neutral-950 shadow-xs'
                            : 'bg-transparent text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200'
                        }`}
                      >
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

      {/* Floating 5-Tab Bottom Pill Navbar (< lg / < 1024px) */}
      <div
        className="fixed inset-x-0 bottom-3 z-40 flex justify-center px-3 pointer-events-none lg:hidden"
        style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
      >
        <nav
          data-bp="mobilenav"
          aria-label={lang === 'id' ? 'Navigasi Utama' : 'Primary Navigation'}
          className="pointer-events-auto w-full max-w-[392px] grid grid-cols-5 gap-1 p-1.5 rounded-[28px] bg-white/95 dark:bg-[#151518]/95 backdrop-blur-xl backdrop-saturate-150 border border-neutral-200/95 dark:border-neutral-800 shadow-[0_10px_30px_-8px_rgba(0,0,0,0.18)] dark:shadow-[0_14px_34px_-8px_rgba(0,0,0,0.72)]"
        >
          {dockTabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={tab.onClick}
                aria-label={tab.label}
                aria-current={tab.active && tab.key !== 'more' ? 'location' : undefined}
                aria-expanded={tab.key === 'more' ? moreOpen : undefined}
                className={`h-[50px] rounded-[22px] flex flex-col items-center justify-center gap-1 transition-all duration-200 cursor-pointer border-0 px-1 ${
                  tab.active
                    ? 'bg-[#0f0f11] text-white dark:bg-white dark:text-[#0f0f11] font-semibold shadow-xs'
                    : 'bg-transparent text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-neutral-100 hover:bg-neutral-100/80 dark:hover:bg-neutral-800/60 font-medium'
                }`}
              >
                <Icon
                  className="w-[18px] h-[18px] shrink-0"
                  strokeWidth={tab.active ? 2.1 : 1.85}
                />
                <span className="text-[10.5px] leading-none tracking-tight whitespace-nowrap">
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
