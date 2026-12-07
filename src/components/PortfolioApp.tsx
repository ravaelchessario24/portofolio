import React, { useState, useEffect, useCallback, useRef } from 'react';
import Lenis from 'lenis';
import {
  ArrowUpRight,
  ChevronDown,
  Download,
  ExternalLink,
  FileText,
  Moon,
  Play,
  Search,
  Sun,
  X,
} from 'lucide-react';
import { FaDiscord, FaInstagram, FaLinkedin } from 'react-icons/fa6';
import { triggerHapticAndSound } from '../lib/feedback';
import {
  dashedX,
  dashedY,
  BannerParticles,
  CurrentTime,
  FooterBackground,
  SoftPillButton,
  BlueprintLoader,
  PointText,
} from './blueprint/BlueprintHelpers';
import {
  type Lang,
  type ProjectCategory,
  blueprintExperiences,
  blueprintProjects,
  projectCategories,
  projectCategoryLabels,
  blueprintSkillGroups,
  blueprintCertifications,
  blueprintCoursework,
  blueprintHighlights,
  animeWithCovers,
  musicScenes,
  featuredArtists,
  allArtists,
  nowPlaying,
  techNames,
  iconMap,
  pick,
} from './blueprint/blueprintData';
import { ClosingQuery } from './blueprint/ClosingQuery';
import { Bookshelf3D } from './blueprint/Bookshelf3D';
import { MemoriesFolder } from './blueprint/MemoriesFolder';
import { ProfileCatPet } from './blueprint/ProfileCatPet';
import { MobileNavDock } from './blueprint/MobileNavDock';
import {
  type BlueprintView,
  ProjectDetailView,
  AllProjectsView,
  ExperienceTimelineView,
  AllHighlightsView,
  AllAnimeMusicView,
  ContactPageView,
  CommandMenuModal,
} from './blueprint/BlueprintSubViews';

interface PortfolioAppProps {
  baseUrl?: string;
}

const NAV_ITEMS = [
  { label: { id: 'Pengalaman', en: 'Experience' }, href: 'experience' },
  { label: { id: 'Proyek', en: 'Projects' }, href: 'projects' },
  { label: { id: 'Keahlian', en: 'Skills' }, href: 'skills' },
  { label: { id: 'Pendidikan', en: 'Education' }, href: 'education' },
  { label: { id: 'Highlights', en: 'Highlights' }, href: 'highlights' },
  { label: { id: 'Tentang Diriku', en: 'About Me' }, href: 'movies' },
];

const HERO_ROLES: Record<Lang, string[]> = {
  en: [
    'a Part-Timer',
    'a Freelancer',
    'a Vibe Coder',
    'Want to be a Data Analyst',
    'Want to be a Data Scientist',
    'Want to be an IT Staff',
  ],
  id: [
    'Part-Timer',
    'Freelancer',
    'Vibe Coder',
    'Ingin jadi Data Analyst',
    'Ingin jadi Data Scientist',
    'Ingin jadi Tenaga IT',
  ],
};

export default function PortfolioApp({ baseUrl = '/' }: PortfolioAppProps) {
  const [lang, setLang] = useState<Lang>('id');
  const [isDark, setIsDark] = useState<boolean>(false);
  const [view, setView] = useState<BlueprintView>('home');
  const [activeProjectSlug, setActiveProjectSlug] = useState<string>('mobile-jkn');
  const [projectCategory, setProjectCategory] = useState<ProjectCategory>('all');
  const [openExpIndex, setOpenExpIndex] = useState<number | null>(null);
  const [showAllMovies, setShowAllMovies] = useState(false);
  const [showAllMusicArtists, setShowAllMusicArtists] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('experience');
  const [isAtTop, setIsAtTop] = useState<boolean>(true);
  const [isAtBottom, setIsAtBottom] = useState<boolean>(false);
  const [roleAnim, setRoleAnim] = useState<{
    idx: number;
    prevIdx: number | null;
    tick: number;
  }>({ idx: 0, prevIdx: null, tick: 0 });
  const [lightbox, setLightbox] = useState<{
    src: string;
    title: string;
    caption?: string;
  } | null>(null);

  const scrollLockUntilRef = useRef<number>(0);
  const lenisRef = useRef<Lenis | null>(null);

  // Initialize Lenis smooth scrolling (respecting prefers-reduced-motion)
  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    ) {
      return;
    }

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 1.5,
    });

    lenisRef.current = lenis;

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const normalizedBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
  const withBase = useCallback(
    (p: string) => {
      if (!p) return normalizedBase;
      if (p.startsWith('http://') || p.startsWith('https://') || p.startsWith('data:')) {
        return p;
      }
      const clean = p.replace(/^\//, '');
      return `${normalizedBase}${clean}`;
    },
    [normalizedBase],
  );

  // Sync initial theme & language
  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem('theme');
      const prefersDark =
        window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
      const dark = savedTheme ? savedTheme === 'dark' : prefersDark;
      setIsDark(dark);
      document.documentElement.classList.toggle('dark', dark);
      document.documentElement.dataset.theme = dark ? 'dark' : 'light';

      const savedLang = localStorage.getItem('lang');
      if (savedLang === 'en' || savedLang === 'id') {
        setLang(savedLang);
        document.documentElement.lang = savedLang;
      }
    } catch {}
  }, []);

  // Smooth Scroll-Spy for RightNavbar INDEX (works seamlessly scrolling down & up)
  useEffect(() => {
    if (view !== 'home') return;
    const ids = NAV_ITEMS.map((item) => item.href);
    let rafId = 0;

    const computeActive = () => {
      const vh = window.innerHeight;
      const scrollY = window.scrollY;
      setIsAtTop(scrollY < 160);

      if (Date.now() < scrollLockUntilRef.current) return;

      const docHeight = document.documentElement.scrollHeight;

      if (scrollY < 80) {
        setActiveSection(ids[0]);
        return;
      }

      if (vh + scrollY >= docHeight - 100) {
        const lastEl = document.getElementById(ids[ids.length - 1]);
        if (lastEl && lastEl.getBoundingClientRect().top < vh * 0.8) {
          setActiveSection(ids[ids.length - 1]);
          return;
        }
      }

      const threshold = Math.max(160, vh * 0.34);
      let current: string = ids[0];
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= threshold) {
            current = id;
          }
        }
      }
      setActiveSection(current);
    };

    const onScrollOrResize = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(computeActive);
    };

    computeActive();
    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
    };
  }, [view]);

  // Hide progressive bottom blur when scrolled to the very bottom (all devices & subviews)
  useEffect(() => {
    let rafId = 0;

    const checkBottom = () => {
      const vh = window.visualViewport?.height || window.innerHeight;
      const scrollY = window.scrollY || document.documentElement.scrollTop || 0;
      const docHeight = Math.max(
        document.body.scrollHeight,
        document.documentElement.scrollHeight,
      );
      setIsAtBottom(docHeight - (scrollY + vh) <= 28);
    };

    const onUpdate = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(checkBottom);
    };

    checkBottom();
    window.addEventListener('scroll', onUpdate, { passive: true });
    window.addEventListener('resize', onUpdate);
    window.visualViewport?.addEventListener('resize', onUpdate);
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(onUpdate) : null;
    ro?.observe(document.body);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onUpdate);
      window.removeEventListener('resize', onUpdate);
      window.visualViewport?.removeEventListener('resize', onUpdate);
      ro?.disconnect();
    };
  }, [view]);

  // Global default interactive sound effects on every button / href / interactive element
  useEffect(() => {
    let lastHoveredEl: Element | null = null;

    const findInteractive = (target: EventTarget | null): HTMLElement | null => {
      if (!(target instanceof HTMLElement)) return null;
      return target.closest(
        'button, a[href], [role="button"], .cursor-pointer, .cursor-zoom-in',
      );
    };

    const onPointerDown = (e: PointerEvent) => {
      const el = findInteractive(e.target);
      if (el && !el.hasAttribute('data-cq-btn')) {
        triggerHapticAndSound('tap');
      }
    };

    const onMouseOver = (e: MouseEvent) => {
      const el = findInteractive(e.target);
      if (el && el !== lastHoveredEl) {
        lastHoveredEl = el;
        triggerHapticAndSound('hover');
      } else if (!el) {
        lastHoveredEl = null;
      }
    };

    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('mouseover', onMouseOver, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('mouseover', onMouseOver);
    };
  }, []);

  // Keyboard shortcut Ctrl+K / Cmd+K & Escape
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setCmdOpen(false);
        setLightbox(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Vertical swipe-up kinetic role rotation on Home hero
  const advanceHeroRole = useCallback(() => {
    setRoleAnim((prev) => ({
      idx: (prev.idx + 1) % HERO_ROLES.en.length,
      prevIdx: prev.idx,
      tick: prev.tick + 1,
    }));
  }, []);

  useEffect(() => {
    if (view !== 'home') return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        advanceHeroRole();
      }
    }, 2500);
    return () => window.clearInterval(timer);
  }, [view, advanceHeroRole]);

  const setThemeExplicit = useCallback((dark: boolean) => {
    setIsDark(dark);
    const nextTheme = dark ? 'dark' : 'light';
    document.documentElement.classList.toggle('dark', dark);
    document.documentElement.dataset.theme = nextTheme;
    try {
      localStorage.setItem('theme', nextTheme);
    } catch {}
  }, []);

  const toggleTheme = useCallback(() => {
    setIsDark((prev) => {
      const next = !prev;
      const nextTheme = next ? 'dark' : 'light';
      document.documentElement.classList.toggle('dark', next);
      document.documentElement.dataset.theme = nextTheme;
      try {
        localStorage.setItem('theme', nextTheme);
      } catch {}
      return next;
    });
  }, []);

  const setLangExplicit = useCallback((next: Lang) => {
    setLang(next);
    document.documentElement.lang = next;
    try {
      localStorage.setItem('lang', next);
    } catch {}
  }, []);

  const toggleLang = useCallback(() => {
    setLang((prev) => {
      const next: Lang = prev === 'id' ? 'en' : 'id';
      document.documentElement.lang = next;
      try {
        localStorage.setItem('lang', next);
      } catch {}
      return next;
    });
  }, []);

  const navigateToView = useCallback((nextView: BlueprintView) => {
    setView(nextView);
    setIsAtTop(true);
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { duration: 0.9 });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const openProjectDetail = useCallback((slug: string) => {
    setActiveProjectSlug(slug);
    setView('project-detail');
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { duration: 0.9 });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const scrollToSection = useCallback((sectionId: string) => {
    setActiveSection(sectionId);
    setIsAtTop(false);
    scrollLockUntilRef.current = Date.now() + 1100;
    setView('home');
    setTimeout(() => {
      const el = document.getElementById(sectionId);
      if (el) {
        if (lenisRef.current) {
          lenisRef.current.scrollTo(el, { offset: -16, duration: 1.1 });
        } else {
          const y = Math.max(0, el.getBoundingClientRect().top + window.scrollY - 16);
          window.scrollTo({ top: y, behavior: 'smooth' });
        }
      }
    }, 40);
  }, []);

  const openLightbox = useCallback((src: string, title: string, caption?: string) => {
    setLightbox({ src, title, caption });
  }, []);

  const activeProject =
    blueprintProjects.find((p) => p.slug === activeProjectSlug) || blueprintProjects[0];

  const displayedMovies = showAllMovies ? animeWithCovers : animeWithCovers.slice(0, 8);
  const visibleArtists = showAllMusicArtists ? allArtists : featuredArtists;
  const spotifyEmbedUrl = `https://open.spotify.com/embed/track/${nowPlaying.trackId}?utm_source=generator`;

  return (
    <div className="relative min-h-screen w-full overflow-x-clip bg-[var(--background)] text-[var(--foreground)]">
      {/* Architectural Blueprint Loading Overlay */}
      <BlueprintLoader />

      {/* Right Fixed Blueprint INDEX Navbar */}
      {view === 'home' && (
        <div className="fixed inset-0 z-40 pointer-events-none hidden lg:block">
          <nav
            data-bp="index"
            aria-label="Blueprint Section Index"
            className="absolute top-[22vh] left-[calc(82%+24px)] xl:left-[calc(74%+32px)] pointer-events-auto flex flex-col gap-3.5 mt-3"
          >
            <h3 className="text-[10px] font-bold tracking-[0.2em] text-zinc-500 dark:text-zinc-500 uppercase mb-1">
              INDEX
            </h3>
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.href;
              return (
                <button
                  key={item.href}
                  type="button"
                  data-bp="navitem"
                  aria-current={isActive ? 'location' : undefined}
                  onClick={() => scrollToSection(item.href)}
                  className={`group text-[12px] tracking-[0.04em] transition-colors duration-300 ease-out flex items-center text-left cursor-pointer bg-transparent border-0 p-0 ${
                    isActive
                      ? 'text-zinc-950 dark:text-zinc-50 font-semibold'
                      : 'text-zinc-500 dark:text-zinc-400 font-medium hover:text-zinc-800 dark:hover:text-zinc-200'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`inline-block h-[1.5px] rounded-full transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isActive
                        ? 'w-4 mr-2.5 bg-zinc-900 dark:bg-zinc-100 opacity-100'
                        : 'w-0 mr-0 bg-zinc-400 dark:bg-zinc-500 opacity-0 group-hover:w-2 group-hover:mr-2 group-hover:opacity-60'
                    }`}
                  />
                  <span className="transition-transform duration-300 ease-out">
                    {pick(item.label, lang)}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>
      )}

      {/* Architectural Micro-Dotted Vertical Lines */}
      <div
        className="absolute top-0 bottom-0 left-2.5 sm:left-4 md:left-[15%] lg:left-[18%] xl:left-[26%] w-[1px]"
        style={dashedY}
      />
      <div
        className="absolute top-0 bottom-0 right-2.5 sm:right-4 md:right-[15%] lg:right-[18%] xl:right-[26%] w-[1px]"
        style={dashedY}
      />

      {/* Center Architectural Column */}
      <div data-bp="column" className="mx-2.5 sm:mx-4 md:mx-[15%] lg:mx-[18%] xl:mx-[26%]">
        {/* Top Widescreen Banner with Particles, Floating Pill Clock & Frosted Glass Controls */}
        <div
          onClick={() => navigateToView('home')}
          data-bp="banner"
          className="relative h-[19vh] sm:h-[22vh] min-h-[168px] sm:min-h-[200px] w-full overflow-hidden cursor-pointer"
        >
          <img
            src={withBase('banner-light.jpg')}
            alt="Architectural Banner Light"
            className="w-full h-full object-cover object-center scale-105 blur-[0.8px] block dark:hidden"
          />
          <img
            src={withBase('banner-dark.jpg')}
            alt="Architectural Banner Dark"
            className="w-full h-full object-cover object-center scale-105 blur-[0.8px] hidden dark:block"
          />
          <BannerParticles />
          <div className="absolute inset-0 bg-gradient-to-b from-black/15 via-black/10 to-black/45" />

          {/* Floating Top Bar inside Banner: Dot-Matrix Pill Clock (Left) + Frosted Glass Controls (Right) */}
          <div className="absolute top-3 left-3 right-3 sm:top-3.5 sm:left-4 sm:right-4 z-[6] flex items-center justify-between gap-2 pointer-events-none">
            <CurrentTime variant="pill" />

            <div
              data-bp="controls"
              onClick={(e) => e.stopPropagation()}
              className="hero-glass-bar pointer-events-auto inline-flex items-center gap-0.5 p-1 rounded-full shrink-0"
            >
              {/* ID / EN Switcher */}
              <button
                type="button"
                onClick={toggleLang}
                aria-label="Switch Language ID / EN"
                className="inline-flex items-center gap-1 h-[26px] px-2.5 text-[10.5px] font-mono rounded-full text-neutral-900 dark:text-neutral-100 hover:bg-black/[0.06] dark:hover:bg-white/[0.1] transition cursor-pointer"
              >
                <span className={lang === 'id' ? 'font-bold' : 'opacity-45'}>ID</span>
                <span className="opacity-35">/</span>
                <span className={lang === 'en' ? 'font-bold' : 'opacity-45'}>EN</span>
              </button>

              {/* Circular Search / Command Menu Trigger */}
              <button
                type="button"
                onClick={() => setCmdOpen(true)}
                aria-label="Open Command Menu"
                title={lang === 'id' ? 'Cari / Menu Cepat (⌘K)' : 'Search / Command Menu (⌘K)'}
                className="w-[26px] h-[26px] rounded-full inline-flex items-center justify-center text-neutral-800 dark:text-neutral-100 hover:bg-black/[0.06] dark:hover:bg-white/[0.1] transition cursor-pointer"
              >
                <Search className="w-3.5 h-3.5" />
              </button>

              {/* Dark / Light Theme Toggle */}
              <button
                type="button"
                onClick={toggleTheme}
                aria-label="Toggle Theme"
                className="w-[26px] h-[26px] rounded-full inline-flex items-center justify-center text-neutral-800 dark:text-neutral-100 hover:bg-black/[0.06] dark:hover:bg-white/[0.1] transition cursor-pointer"
              >
                {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>
        </div>

        {/* In-Flow Full-Bleed Horizontal Blueprint Line 1 (Below Banner) */}
        <div className="relative w-full h-[1px] z-10">
          <div
            className="absolute top-0 left-1/2 -translate-x-1/2 w-screen h-[1px]"
            style={dashedX}
          />
          <div className="hidden md:block absolute left-0 top-0 w-[3px] h-[3px] -translate-x-[1px] -translate-y-[1px] bg-neutral-500/50 z-30" />
          <div className="hidden md:block absolute right-0 top-0 w-[3px] h-[3px] translate-x-[1px] -translate-y-[1px] bg-neutral-500/50 z-30" />
        </div>

        {/* Variant 2 Overlap Profile Row: Floating Pure-White Squircle Avatar + Tommy Roaming Balcony */}
        <div
          data-bp="profile"
          className="relative z-20 px-4 sm:px-5 flex items-end justify-between gap-3 sm:gap-4"
        >
          <div
            data-bp="avatar"
            className="-mt-[42px] sm:-mt-[48px] w-[84px] h-[84px] sm:w-[96px] sm:h-[96px] rounded-[22px] overflow-hidden shrink-0 bg-white border-[4px] border-[var(--background)] shadow-[0_14px_32px_-12px_rgba(0,0,0,0.28),0_0_0_1px_rgba(0,0,0,0.08)] dark:shadow-[0_14px_32px_-12px_rgba(0,0,0,0.72),0_0_0_1px_rgba(255,255,255,0.14)] select-none"
          >
            <img
              src={withBase('images/ravael-profile.webp')}
              alt="Ravael"
              draggable={false}
              className="w-full h-full object-cover bg-white"
            />
          </div>

          {/* Interactive Roaming Pixel Cat ("Tommy") on Dedicated Balcony Rail */}
          <div className="flex-1 min-w-0 pt-1">
            <ProfileCatPet lang={lang} />
          </div>
        </div>

        {view !== 'home' && (
          <div className="relative w-full h-[1px] mt-4 z-20">
            <div
              className="absolute top-0 left-1/2 -translate-x-1/2 w-screen h-[1px]"
              style={dashedX}
            />
          </div>
        )}

        {/* ====================================================================
           SUB-VIEWS OR MAIN HOME VIEW
           ==================================================================== */}
        {view === 'project-detail' && (
          <ProjectDetailView
            project={activeProject}
            lang={lang}
            withBase={withBase}
            onBack={() => navigateToView('home')}
            onOpenLightbox={openLightbox}
          />
        )}

        {view === 'projects' && (
          <AllProjectsView
            lang={lang}
            withBase={withBase}
            onBack={() => navigateToView('home')}
            onSelectProject={openProjectDetail}
          />
        )}

        {view === 'experience' && (
          <ExperienceTimelineView
            lang={lang}
            withBase={withBase}
            onBack={() => navigateToView('home')}
            onOpenLightbox={openLightbox}
          />
        )}

        {view === 'highlights' && (
          <AllHighlightsView
            lang={lang}
            withBase={withBase}
            onBack={() => navigateToView('home')}
            onOpenLightbox={openLightbox}
          />
        )}

        {view === 'anime' && (
          <AllAnimeMusicView
            lang={lang}
            withBase={withBase}
            onBack={() => navigateToView('home')}
          />
        )}

        {view === 'contact' && (
          <ContactPageView
            lang={lang}
            withBase={withBase}
            onBack={() => navigateToView('home')}
          />
        )}

        {view === 'home' && (
          <>
            {/* VARIANT 2 — TYPOGRAPHIC KINETIC POSTER HERO */}
            <div className="pt-4 sm:pt-5 px-4 sm:px-5 pb-6">
              {/* Minimalist Location Micro-Label (Full Name Intentionally Removed) */}
              <div className="flex items-center justify-between gap-2">
                <span
                  data-bp="loc"
                  className="text-[10.5px] sm:text-[11px] font-mono uppercase tracking-[0.12em] text-neutral-500 dark:text-neutral-400"
                >
                  Tangerang, Indonesia
                </span>
              </div>

              {/* Kinetic Editorial Headline with Vertical Swipe-Up Role Animation */}
              <h1
                data-bp="title"
                className="mt-2.5 sm:mt-3"
                aria-label={
                  lang === 'id'
                    ? `Fresh Graduate & ${HERO_ROLES.id[roleAnim.idx]}`
                    : `I'm a Fresh Graduate & ${HERO_ROLES.en[roleAnim.idx]}`
                }
              >
                <span className="block text-[23px] sm:text-[28px] md:text-[31px] font-semibold tracking-[-0.035em] leading-[1.14] text-neutral-950 dark:text-neutral-50">
                  {lang === 'id' ? 'Fresh Graduate &' : "I'm a Fresh Graduate &"}
                </span>

                <button
                  type="button"
                  data-bp="tagline"
                  data-hero-role-rotator="true"
                  onClick={advanceHeroRole}
                  title={
                    lang === 'id'
                      ? 'Klik untuk mengganti role berikutnya'
                      : 'Click to cycle to next role'
                  }
                  className="mt-0.5 block w-full text-left bg-transparent border-0 p-0 cursor-pointer focus:outline-none group"
                >
                  <span className="hero-role-viewport hero-editorial-role h-[38px] sm:h-[46px] md:h-[50px] text-[31px] sm:text-[38px] md:text-[42px] leading-[1.1] text-neutral-950 dark:text-neutral-50 max-w-full">
                    {roleAnim.prevIdx !== null && (
                      <span
                        key={`exit-${roleAnim.tick - 1}`}
                        aria-hidden="true"
                        className="hero-role-item hero-role-exit"
                      >
                        {HERO_ROLES[lang][roleAnim.prevIdx]}
                      </span>
                    )}
                    <span
                      key={`enter-${roleAnim.tick}`}
                      data-active-role={HERO_ROLES[lang][roleAnim.idx]}
                      className={`hero-role-item ${roleAnim.tick > 0 ? 'hero-role-enter' : ''}`}
                    >
                      {HERO_ROLES[lang][roleAnim.idx]}
                    </span>
                  </span>
                </button>
              </h1>

              {/* Editorial Split Row: Bio with Bold Instrument Serif "Ravael" + Stacked Pill CTAs */}
              <div className="mt-4 sm:mt-5 grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-4 sm:gap-6 items-end">
                <p
                  data-bp="bio"
                  className="text-[13px] sm:text-[13.5px] md:text-sm text-neutral-600 dark:text-neutral-400 leading-[1.7] max-w-[44ch]"
                >
                  {lang === 'id' ? (
                    <>
                      Halo, aku{' '}
                      <span className="hero-ravael-serif pr-[1.5px] text-[1.45em] leading-none text-neutral-950 dark:text-white">
                        Ravael
                      </span>
                      . Aku terbuka untuk kesempatan berkontribusi melalui posisi penuh waktu,
                      magang, maupun proyek yang memungkinkan aku berkembang sebagai Data Analyst,
                      Data Scientist, dan Tenaga IT.
                    </>
                  ) : (
                    <>
                      Hi, I&apos;m{' '}
                      <span className="hero-ravael-serif pr-[1.5px] text-[1.45em] leading-none text-neutral-950 dark:text-white">
                        Ravael
                      </span>
                      . I&apos;m open to contributing through full-time roles, internships, or
                      projects that allow me to grow as a Data Analyst, Data Scientist, and IT
                      Staff.
                    </>
                  )}
                </p>

                {/* Primary & Secondary Pill CTAs */}
                <div
                  data-bp="cta"
                  className="flex flex-row sm:flex-col gap-2 sm:min-w-[158px]"
                >
                  <button
                    type="button"
                    onClick={() => scrollToSection('projects')}
                    className="group inline-flex items-center justify-between gap-2.5 h-[38px] px-4 rounded-full text-xs sm:text-[12.5px] font-semibold bg-neutral-950 text-white dark:bg-neutral-100 dark:text-neutral-950 hover:opacity-90 transition cursor-pointer"
                  >
                    <span>{lang === 'id' ? 'Lihat Proyek' : 'View Projects'}</span>
                    <ArrowUpRight className="w-3.5 h-3.5 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => navigateToView('contact')}
                    className="group inline-flex items-center justify-between gap-2.5 h-[38px] px-4 rounded-full text-xs sm:text-[12.5px] font-medium bg-transparent text-neutral-900 dark:text-neutral-100 border border-neutral-300 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800/70 transition cursor-pointer"
                  >
                    <span>{lang === 'id' ? 'Hubungi Saya' : 'Get in Touch'}</span>
                    <ArrowUpRight className="w-3.5 h-3.5 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </button>
                </div>
              </div>

              {/* Hairline-Separated Social & Resume Footer Strip */}
              <div
                data-bp="pills"
                className="mt-5 pt-4 border-t border-neutral-200 dark:border-neutral-800 flex flex-wrap items-center justify-between gap-3"
              >
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                  <a
                    href="https://www.linkedin.com/in/ravaelchessario/"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="LinkedIn Ravael Chessario"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white transition"
                  >
                    <FaLinkedin className="w-3.5 h-3.5 shrink-0 text-neutral-800 dark:text-neutral-200" />
                    <span className="text-neutral-900 dark:text-neutral-100">Ravael Chessario</span>
                  </a>

                  <a
                    href="https://www.instagram.com/ravaelchessario/"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Instagram ravaelchessario"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white transition"
                  >
                    <FaInstagram className="w-3.5 h-3.5 shrink-0 text-neutral-800 dark:text-neutral-200" />
                    <span className="text-neutral-900 dark:text-neutral-100">ravaelchessario</span>
                  </a>

                  <a
                    href="https://discord.com/users/1181626131166802054"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Discord"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white transition"
                  >
                    <FaDiscord className="w-3.5 h-3.5 shrink-0 text-neutral-800 dark:text-neutral-200" />
                    <span className="text-neutral-900 dark:text-neutral-100">Discord</span>
                  </a>
                </div>

                <a
                  href={withBase('files/CV_Muhammad%20Ravael%20Chessario%20Ramdoni.pdf')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-full bg-neutral-50 dark:bg-neutral-800/90 border border-neutral-200 dark:border-neutral-700 text-neutral-800 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-700/70 transition"
                >
                  <FileText className="w-3.5 h-3.5 shrink-0" />
                  Resume
                </a>
              </div>
            </div>

            {/* Full-Bleed Horizontal Dotted Divider (Below Hero) */}
            <div className="relative w-full h-[1px] mb-4 z-20">
              <div
                className="absolute top-0 left-1/2 -translate-x-1/2 w-screen h-[1px]"
                style={dashedX}
              />
              <div className="hidden md:block absolute left-0 top-0 w-[3px] h-[3px] -translate-x-[1px] -translate-y-[1px] bg-neutral-500/50 z-30" />
              <div className="hidden md:block absolute right-0 top-0 w-[3px] h-[3px] translate-x-[1px] -translate-y-[1px] bg-neutral-500/50 z-30" />
            </div>

            {/* ================================================================
               1. EXPERIENCES SECTION
               ================================================================ */}
            <section id="experience" className="w-full py-2 scroll-mt-16">
              <div className="px-4">
                <h2 data-bp="section" className="text-xl md:text-2xl font-bold tracking-tight">
                  {lang === 'id' ? 'Pengalaman' : 'Experience'}
                </h2>

                <div className="mt-4 space-y-4">
                  {blueprintExperiences.map((exp, index) => {
                    const isOpen = openExpIndex === index;
                    return (
                      <div
                        key={exp.id}
                        data-bp="card"
                        onClick={() => setOpenExpIndex(isOpen ? null : index)}
                        className="p-3.5 rounded-lg border border-dashed border-neutral-300 dark:border-neutral-700 transition hover:border-neutral-400 dark:hover:border-neutral-600 cursor-pointer"
                      >
                        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-2">
                          <div className="flex gap-3">
                            {exp.srcDark ? (
                              <>
                                <img
                                  src={withBase(exp.src)}
                                  alt={pick(exp.title, lang)}
                                  className={`w-11 h-11 rounded-md border border-neutral-300 dark:border-neutral-700 shrink-0 block dark:hidden ${
                                    exp.imageFit === 'contain'
                                      ? 'object-contain p-1 bg-white'
                                      : 'object-cover bg-white'
                                  }`}
                                />
                                <img
                                  src={withBase(exp.srcDark)}
                                  alt={pick(exp.title, lang)}
                                  className={`w-11 h-11 rounded-md border border-neutral-300 dark:border-neutral-700 shrink-0 hidden dark:block ${
                                    exp.imageFit === 'contain'
                                      ? 'object-contain p-1 bg-neutral-900'
                                      : 'object-cover bg-neutral-900'
                                  }`}
                                />
                              </>
                            ) : (
                              <img
                                src={withBase(exp.src)}
                                alt={pick(exp.title, lang)}
                                className={`w-11 h-11 rounded-md border border-neutral-300 dark:border-neutral-700 shrink-0 ${
                                  exp.imageFit === 'contain'
                                    ? 'object-contain p-1 bg-white dark:bg-neutral-900'
                                    : 'object-cover bg-white'
                                }`}
                              />
                            )}
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <h3 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                                  {pick(exp.title, lang)}
                                </h3>
                                <span
                                  className={`inline-flex items-center gap-1.5 text-[11px] font-mono px-2 py-[2px] rounded border ${
                                    exp.isCurrent
                                      ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                                      : 'border-dashed border-neutral-400/40 text-neutral-600 dark:text-neutral-400'
                                  }`}
                                >
                                  {exp.isCurrent && (
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                  )}
                                  {pick(exp.type, lang)}
                                </span>
                              </div>
                              <p className="text-xs text-neutral-500 mt-0.5">
                                {pick(exp.role, lang)}
                              </p>
                            </div>
                          </div>

                          <div className="flex sm:flex-col items-center sm:items-end justify-between gap-1 text-xs text-neutral-500">
                            <div className="flex items-center gap-1 font-mono">
                              <span>{pick(exp.dates, lang)}</span>
                              <ChevronDown
                                className={`w-4 h-4 transition-transform duration-300 ${
                                  isOpen ? 'rotate-180' : ''
                                }`}
                              />
                            </div>
                            <p className="text-[11px]">{pick(exp.location, lang)}</p>
                          </div>
                        </div>

                        {/* Expandable Details + Photo Thumbnails */}
                        <div
                          className={`grid transition-all duration-300 ease-in-out ${
                            isOpen
                              ? 'grid-rows-[1fr] opacity-100 mt-3'
                              : 'grid-rows-[0fr] opacity-0'
                          }`}
                        >
                          <div className="overflow-hidden">
                            <ul className="text-xs text-neutral-600 dark:text-neutral-400 space-y-1.5 pl-4 list-disc">
                              {exp.points[lang].map((point, i) => (
                                <li key={i} className="leading-relaxed">
                                  <PointText text={point} />
                                </li>
                              ))}
                            </ul>

                            {exp.photos && exp.photos.length > 0 && (
                              <div
                                className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-2"
                                onClick={(e) => e.stopPropagation()}
                              >
                                {exp.photos.slice(0, 4).map((photo) => (
                                  <button
                                    key={photo.src}
                                    type="button"
                                    onClick={() =>
                                      openLightbox(
                                        withBase(photo.src),
                                        `${pick(exp.title, lang)} · ${pick(exp.role, lang)}`,
                                        pick(photo.caption, lang),
                                      )
                                    }
                                    className="group relative aspect-[16/10] rounded-md overflow-hidden border border-neutral-300 dark:border-neutral-700 bg-neutral-100 dark:bg-neutral-900 cursor-zoom-in"
                                  >
                                    <img
                                      src={withBase(photo.src)}
                                      alt={pick(photo.caption, lang)}
                                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                    />
                                  </button>
                                ))}
                              </div>
                            )}

                            <div className="mt-3 flex flex-wrap gap-1.5">
                              {exp.tech.map((t, idx) => {
                                const label = pick(t, lang);
                                return (
                                  <span
                                    key={`${label}-${idx}`}
                                    className="text-[11px] font-mono px-2 py-[2px] rounded bg-neutral-100 dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300"
                                  >
                                    {label}
                                  </span>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div data-bp="cta" className="mt-6 flex justify-center">
                  <SoftPillButton onClick={() => navigateToView('experience')}>
                    {lang === 'id' ? 'Lihat Dokumentasi Lengkap' : 'View Full Timeline'}
                  </SoftPillButton>
                </div>
              </div>
            </section>

            <div className="w-full h-[1px] my-4" style={dashedX} />

            {/* ================================================================
               2. PROJECTS SECTION (2-column blueprint cards + category filters)
               ================================================================ */}
            {(() => {
              const filteredProjects =
                projectCategory === 'all'
                  ? blueprintProjects
                  : blueprintProjects.filter((p) => p.category === projectCategory);
              const totalProjects = filteredProjects.length;
              return (
                <section id="projects" className="w-full py-2 scroll-mt-16">
                  <div className="px-4 pb-3.5 flex flex-col gap-3">
                    <h2 data-bp="section" className="text-xl md:text-2xl font-bold tracking-tight">
                      {lang === 'id' ? 'Proyek' : 'Projects'}
                    </h2>

                    {/* Category Filter Buttons */}
                    <div
                      role="tablist"
                      aria-label={lang === 'id' ? 'Filter Kategori Proyek' : 'Filter Project Categories'}
                      className="flex flex-wrap items-center gap-1.5"
                    >
                      {projectCategories.map((cat) => {
                        const isSelected = projectCategory === cat.key;
                        const count =
                          cat.key === 'all'
                            ? blueprintProjects.length
                            : blueprintProjects.filter((p) => p.category === cat.key).length;
                        return (
                          <button
                            key={cat.key}
                            type="button"
                            role="tab"
                            aria-selected={isSelected}
                            data-project-filter={cat.key}
                            onClick={() => {
                              if (projectCategory !== cat.key) {
                                triggerHapticAndSound('switch');
                                setProjectCategory(cat.key);
                              }
                            }}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11.5px] font-mono border transition-all duration-200 cursor-pointer ${
                              isSelected
                                ? 'bg-neutral-950 text-white border-neutral-950 dark:bg-white dark:text-neutral-950 dark:border-white font-semibold shadow-xs'
                                : 'bg-white/80 dark:bg-neutral-900/70 text-neutral-600 dark:text-neutral-400 border-neutral-300/80 dark:border-neutral-700/80 hover:border-neutral-500 dark:hover:border-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-100'
                            }`}
                          >
                            <span>{pick(cat.label, lang)}</span>
                            <span
                              className={`text-[10px] ${
                                isSelected
                                  ? 'text-white/75 dark:text-neutral-950/65'
                                  : 'text-neutral-400 dark:text-neutral-500'
                              }`}
                            >
                              {count}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="relative">
                    <div className="w-full h-[1px]" style={dashedX} />
                    {totalProjects > 1 && (
                      <div
                        className="hidden md:block absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-[1px] pointer-events-none z-10"
                        style={dashedY}
                      />
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2">
                      {filteredProjects.map((project, index) => {
                        const isComingSoon = Boolean(project.isComingSoon);
                        const notLastMobile = index < totalProjects - 1;
                        const lastRowStart =
                          totalProjects % 2 === 0 ? totalProjects - 2 : totalProjects - 1;
                        const notLastDesktopRow = index < lastRowStart;
                        const displayedTech = project.homeTech ?? project.tech.slice(0, 4);
                        const categoryLabel = pick(projectCategoryLabels[project.category], lang);
                        return (
                          <div
                            key={project.slug}
                            data-project-card={project.slug}
                            onClick={() => {
                              if (!isComingSoon) openProjectDetail(project.slug);
                            }}
                            className={`group p-4 transition-colors duration-300 hover:bg-neutral-100/40 dark:hover:bg-neutral-900/30 relative ${
                              isComingSoon ? 'cursor-default' : 'cursor-pointer'
                            } ${
                              notLastMobile
                                ? 'border-b border-dashed border-neutral-300/80 dark:border-neutral-800'
                                : ''
                            } ${notLastDesktopRow ? '' : 'md:border-b-0'}`}
                          >
                            {/* Framed Preview Container */}
                            <div
                              data-bp="card"
                              className="relative aspect-[15/10] w-full rounded-2xl border border-neutral-200 dark:border-neutral-800 p-1.5 bg-neutral-100/60 dark:bg-neutral-900/40"
                            >
                              <div className="relative w-full h-full rounded-xl overflow-hidden bg-neutral-100 dark:bg-neutral-950">
                                <img
                                  src={withBase('banner-light.jpg')}
                                  alt=""
                                  className="w-full h-full object-cover opacity-0 group-hover:opacity-100 transition-opacity duration-500 block dark:hidden"
                                />
                                <img
                                  src={withBase('banner-dark.jpg')}
                                  alt=""
                                  className="w-full h-full object-cover opacity-0 group-hover:opacity-100 transition-opacity duration-500 hidden dark:block"
                                />
                                <div className="absolute inset-0 bg-neutral-100 dark:bg-neutral-900 group-hover:bg-black/15 dark:group-hover:bg-black/30 transition-colors duration-300" />

                                {/* Category Pill (Top-Left) */}
                                <span className="absolute top-2.5 left-2.5 z-10 px-2 py-0.5 rounded-full text-[10px] font-mono bg-white/88 dark:bg-neutral-950/80 text-neutral-800 dark:text-neutral-200 border border-black/10 dark:border-white/15 backdrop-blur-sm">
                                  {categoryLabel}
                                </span>

                                {/* Video / Slide Count Pill (Top-Right) */}
                                <span className="absolute top-2.5 right-2.5 z-10 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono bg-black/75 text-white backdrop-blur-sm">
                                  {project.videoSrc ? (
                                    <>
                                      <Play className="w-2.5 h-2.5 fill-current" />
                                      <span>Video Demo</span>
                                    </>
                                  ) : (
                                    <>
                                      {project.gallery.length}{' '}
                                      {lang === 'id' ? 'Tangkapan Layar' : 'Screenshots'}
                                    </>
                                  )}
                                </span>

                                {/* Floating Bottom Preview Card (Video or Screenshot) */}
                                <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[84%] h-[80%] rounded-t-xl overflow-hidden shadow-2xl border border-white/15 transition-all duration-500 group-hover:scale-[1.03] bg-neutral-200 dark:bg-neutral-900">
                                  {project.videoSrc ? (
                                    <video
                                      src={withBase(project.videoSrc)}
                                      poster={withBase(project.src)}
                                      autoPlay
                                      muted
                                      loop
                                      playsInline
                                      preload="metadata"
                                      aria-label={pick(project.title, lang)}
                                      className="w-full h-full object-cover object-center"
                                    />
                                  ) : (
                                    <img
                                      src={withBase(project.src)}
                                      alt={pick(project.title, lang)}
                                      className="w-full h-full object-cover object-top"
                                    />
                                  )}
                                </div>
                              </div>
                            </div>

                            {/* Title + Action Icons */}
                            <div className="mt-3 px-1 flex items-start justify-between gap-2">
                              <h3 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100 leading-snug group-hover:underline">
                                {pick(project.title, lang)}
                              </h3>

                              <div
                                className="flex items-center gap-2 text-neutral-500 shrink-0"
                                onClick={(e) => e.stopPropagation()}
                              >
                                {project.live ? (
                                  <a
                                    href={project.live}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    title={
                                      project.liveLabel
                                        ? pick(project.liveLabel, lang)
                                        : lang === 'id'
                                          ? 'Buka Live Demo'
                                          : 'Open Live Demo'
                                    }
                                    className="hover:text-neutral-900 dark:hover:text-white transition"
                                  >
                                    <ExternalLink className="w-3.5 h-3.5" />
                                  </a>
                                ) : project.downloads?.[0] ? (
                                  <a
                                    href={withBase(project.downloads[0].file)}
                                    download
                                    title={pick(project.downloads[0].label, lang)}
                                    className="hover:text-neutral-900 dark:hover:text-white transition"
                                  >
                                    <Download className="w-3.5 h-3.5" />
                                  </a>
                                ) : null}
                                <ArrowUpRight className="w-4 h-4 text-neutral-400 group-hover:text-neutral-900 dark:group-hover:text-white transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                              </div>
                            </div>

                            {/* Short Description */}
                            <p className="mt-1 px-1 text-xs text-neutral-500 dark:text-neutral-400 line-clamp-2 leading-relaxed">
                              {pick(project.description, lang)}
                            </p>

                            {/* Tech Stack Pills */}
                            <div className="mt-2.5 px-1 flex flex-wrap gap-1">
                              {displayedTech.map((t) => {
                                const Icon = iconMap[t];
                                return (
                                  <span
                                    key={t}
                                    className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-mono rounded bg-neutral-100 dark:bg-neutral-800/90 text-neutral-600 dark:text-neutral-300 border border-neutral-300/60 dark:border-neutral-700"
                                  >
                                    {Icon && <Icon className="w-3 h-3" />}
                                    {techNames[t] || t}
                                  </span>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <div className="w-full h-[1px]" style={dashedX} />
                  </div>

                  <div data-bp="cta" className="mt-6 flex justify-center">
                    <SoftPillButton onClick={() => navigateToView('projects')}>
                      {lang === 'id' ? 'Lihat Semua Proyek' : 'View All Projects'}
                    </SoftPillButton>
                  </div>
                </section>
              );
            })()}

            <div className="w-full h-[1px] my-4" style={dashedX} />

            {/* ================================================================
               3. SKILLS & TECHNOLOGIES SECTION
               ================================================================ */}
            <section id="skills" className="w-full py-2 scroll-mt-16">
              <div className="px-4">
                <h2 data-bp="section" className="text-xl md:text-2xl font-bold tracking-tight">
                  {lang === 'id' ? 'Keahlian & Teknologi' : 'Skills & Technologies'}
                </h2>

                <div className="mt-4 space-y-4">
                  {blueprintSkillGroups.map((grp, idx) => (
                    <div key={idx}>
                      <h3 className="text-xs font-mono uppercase tracking-wider text-neutral-500 mb-2">
                        {pick(grp.group, lang)}
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        {grp.skills.map((skill) => {
                          const IconComp = skill.icon;
                          return (
                            <div
                              key={skill.name}
                              className="flex items-center gap-2 px-2.5 py-1 text-xs rounded-md bg-neutral-100 dark:bg-neutral-800/80 border border-dashed border-neutral-300 dark:border-neutral-700 hover:border-neutral-400 dark:hover:border-neutral-500 transition"
                            >
                              <IconComp className="w-3.5 h-3.5 shrink-0 text-neutral-700 dark:text-neutral-300" />
                              <span className="text-neutral-800 dark:text-neutral-200 font-medium">
                                {skill.name}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            <div className="w-full h-[1px] my-4" style={dashedX} />

            {/* ================================================================
               4. EDUCATION & CERTIFICATIONS SECTION (Text Credentials — Images in Highlights)
               ================================================================ */}
            <section id="education" className="w-full py-2 scroll-mt-16">
              <div className="px-4">
                <h2 className="text-xl md:text-2xl font-bold tracking-tight">
                  {lang === 'id' ? 'Pendidikan & Sertifikasi' : 'Education & Certifications'}
                </h2>

                <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Left Card: Education */}
                  <div className="p-4 rounded-lg border border-dashed border-neutral-300 dark:border-neutral-700 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                          {lang === 'id' ? 'Pendidikan Tinggi' : 'Higher Education'}
                        </h3>
                        <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20">
                          Cum Laude
                        </span>
                      </div>

                      <div className="mt-3 flex items-start gap-3">
                        <img
                          src={withBase('images/itb-ad-logo.webp')}
                          alt="ITB Ahmad Dahlan Jakarta"
                          className="w-10 h-10 rounded-md object-contain border border-neutral-300 dark:border-neutral-700 p-1 bg-white shrink-0"
                        />
                        <div className="text-xs text-neutral-600 dark:text-neutral-400 space-y-1">
                          <p className="font-semibold text-neutral-900 dark:text-neutral-100 leading-snug">
                            Institut Teknologi dan Bisnis Ahmad Dahlan Jakarta
                          </p>
                          <p>
                            {lang === 'id'
                              ? 'Sarjana Komputer (S.Kom), S1 Teknologi Informasi'
                              : 'Bachelor of Information Technology (B.Sc. IT)'}
                          </p>
                          <p className="text-neutral-500 font-mono">2022 – 2026</p>
                          <p className="text-neutral-500">
                            {lang === 'id' ? 'IPK:' : 'GPA:'}{' '}
                            <span className="text-neutral-900 dark:text-neutral-100 font-mono font-bold">
                              {lang === 'id' ? '3,77 / 4,00' : '3.77 / 4.00'}
                            </span>
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="mt-3 pt-3 border-t border-dashed border-neutral-200 dark:border-neutral-800">
                      <p className="text-[11px] font-mono uppercase tracking-wider text-neutral-500 mb-2">
                        {lang === 'id' ? 'Mata Kuliah Relevan' : 'Relevant Coursework'}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {blueprintCoursework.map((course) => {
                          const label = pick(course, lang);
                          return (
                            <span
                              key={label}
                              className="px-2 py-1 text-[11px] rounded-md bg-neutral-100 dark:bg-neutral-800/80 border border-dashed border-neutral-300 dark:border-neutral-700 text-neutral-800 dark:text-neutral-200 font-medium"
                            >
                              {label}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Right Card: Strictly 2 Professional Certifications (Text Only — No Duplicate Cert Image) */}
                  <div className="p-4 rounded-lg border border-dashed border-neutral-300 dark:border-neutral-700">
                    <h3 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                      {lang === 'id' ? 'Sertifikasi Pelatihan' : 'Training Certifications'}
                    </h3>

                    <div className="mt-3 space-y-3 text-xs text-neutral-600 dark:text-neutral-400">
                      {blueprintCertifications.map((cert, idx) => (
                        <div
                          key={cert.id}
                          className={
                            idx === 0
                              ? 'pb-3 border-b border-dashed border-neutral-200 dark:border-neutral-800'
                              : ''
                          }
                        >
                          <p className="font-semibold text-neutral-900 dark:text-neutral-100 leading-snug">
                            {cert.title}
                          </p>
                          <p className="text-neutral-500 mt-0.5">
                            {pick(cert.period, lang)} · {pick(cert.detail, lang)}
                          </p>
                          {cert.credentialId && (
                            <p className="text-[11px] text-neutral-500 font-mono mt-0.5">
                              ID: {cert.credentialId}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <div className="w-full h-[1px] my-4" style={dashedX} />

            {/* ================================================================
               5. HIGHLIGHTS SECTION (Strictly 2 Training Certifications)
               ================================================================ */}
            <section id="highlights" className="w-full py-2 scroll-mt-16">
              <div className="px-4">
                <h2 data-bp="section" className="text-xl md:text-2xl font-bold tracking-tight">
                  Highlights
                </h2>

                <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {blueprintHighlights.map((item) => (
                    <div
                      key={item.id}
                      onClick={() =>
                        openLightbox(withBase(item.image), pick(item.title, lang), item.badge)
                      }
                      className="group relative aspect-[16/11] rounded-xl overflow-hidden border border-neutral-300 dark:border-neutral-800 cursor-zoom-in bg-neutral-100 dark:bg-neutral-900"
                    >
                      <img
                        src={withBase(item.image)}
                        alt={pick(item.title, lang)}
                        className="w-full h-full object-cover grayscale group-hover:grayscale-0 scale-105 group-hover:scale-100 transition duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
                      <span className="absolute top-3 left-3 text-[10px] font-mono uppercase tracking-wider px-2.5 py-1 rounded bg-black/75 text-white backdrop-blur-sm">
                        {item.badge}
                      </span>
                      <div className="absolute bottom-3 left-3.5 right-3.5">
                        <h3 className="text-xs sm:text-sm font-semibold text-white leading-snug">
                          {pick(item.title, lang)}
                        </h3>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            <div className="w-full h-[1px] my-4" style={dashedX} />

            {/* ================================================================
               6. TENTANG DIRIKU SECTION (#movies — Films + Interactive 3D Bookshelf + Music)
               ================================================================ */}
            <section id="movies" className="relative w-full py-2 scroll-mt-16">
              <div className="px-4">
                <MemoriesFolder
                  lang={lang}
                  isDark={isDark}
                  withBase={withBase}
                  lenisRef={lenisRef}
                />
                <h2 data-bp="section" className="text-xl md:text-2xl font-bold tracking-tight">
                  {lang === 'id' ? 'Tentang Diriku' : 'About Me'}
                </h2>

                {/* 1. Movies Poster Grid (Top) */}
                <div className="mt-4">
                  <div className="flex items-center justify-between mb-2.5">
                    <h3 className="text-xs font-mono uppercase tracking-wider text-neutral-500">
                      {lang === 'id' ? 'Film & Serial Favorit' : 'Favorite Films & Series'}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setShowAllMovies((prev) => !prev)}
                      className="text-[11px] font-mono text-neutral-500 hover:text-neutral-900 dark:hover:text-white underline decoration-dotted cursor-pointer"
                    >
                      {showAllMovies
                        ? lang === 'id'
                          ? 'Ringkas (8 Film)'
                          : 'Show 8'
                        : lang === 'id'
                          ? `Tampilkan Semua (${animeWithCovers.length})`
                          : `Show All (${animeWithCovers.length})`}
                    </button>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {displayedMovies.map((movie) => (
                      <div
                        key={movie.title}
                        onClick={() => navigateToView('anime')}
                        className="group relative aspect-[3/4] rounded-xl overflow-hidden border border-neutral-300 dark:border-neutral-800 cursor-pointer bg-neutral-900"
                      >
                        <img
                          src={withBase((movie.cover || '').replace(/^\//, ''))}
                          alt={movie.title}
                          className="w-full h-full object-cover scale-105 group-hover:scale-100 transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
                        {movie.year && (
                          <span className="absolute top-2 right-2 px-1.5 py-0.5 rounded bg-black/70 text-[10px] font-mono text-white/90 backdrop-blur-sm">
                            {movie.year}
                          </span>
                        )}
                        <div className="absolute bottom-2.5 left-2.5 right-2.5">
                          <p className="text-xs font-semibold text-white leading-snug line-clamp-2">
                            {movie.title}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 2. Interactive 3D Bookshelf (Middle — Between Movies and Music) */}
                <Bookshelf3D lang={lang} withBase={withBase} />

                {/* 3. Music + Playable Spotify Embed (Bottom) */}
                <div className="mt-7">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-xs font-mono uppercase tracking-wider text-neutral-500">
                      {lang === 'id' ? 'Musik' : 'Music'}
                    </h3>
                  </div>

                  <div className="p-4 rounded-xl border border-dashed border-neutral-300 dark:border-neutral-700 space-y-3">
                    <div className="flex flex-wrap gap-1.5">
                      {musicScenes.map((s) => (
                        <span
                          key={s.scene}
                          className="text-[11px] font-mono px-2.5 py-0.5 rounded border border-dashed border-neutral-400/50 text-neutral-600 dark:text-neutral-300"
                        >
                          {s.scene}
                        </span>
                      ))}
                    </div>

                    <div className="flex flex-wrap gap-1.5 items-center">
                      {visibleArtists.map((artist) => (
                        <span
                          key={artist}
                          className="text-xs px-2.5 py-1 rounded-md bg-neutral-100 dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700"
                        >
                          {artist}
                        </span>
                      ))}
                      {allArtists.length > featuredArtists.length && (
                        <button
                          type="button"
                          onClick={() => setShowAllMusicArtists((prev) => !prev)}
                          className="text-xs px-2.5 py-1 rounded-md border border-dashed border-neutral-400/60 text-neutral-500 hover:text-neutral-900 dark:hover:text-white transition cursor-pointer"
                        >
                          {showAllMusicArtists
                            ? lang === 'id'
                              ? 'Sembunyikan'
                              : 'Show less'
                            : `+${allArtists.length - featuredArtists.length} ${
                                lang === 'id' ? 'artis lainnya' : 'more artists'
                              }`}
                        </button>
                      )}
                    </div>

                    <div className="pt-1">
                      <div className="rounded-xl overflow-hidden border border-neutral-300 dark:border-neutral-800">
                        <iframe
                          src={spotifyEmbedUrl}
                          width="100%"
                          height="152"
                          allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                          loading="lazy"
                          title={`${nowPlaying.title} · ${nowPlaying.artist}`}
                          className="block border-0"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-6 flex justify-center">
                  <SoftPillButton onClick={() => navigateToView('anime')}>
                    {lang === 'id'
                      ? 'Lihat Detail Film, Buku & Album'
                      : 'Explore Films, Books & Albums'}
                  </SoftPillButton>
                </div>
              </div>
            </section>

            <div className="w-full h-[1px] my-4" style={dashedX} />

            {/* ================================================================
               7. CLOSING QUERY SECTION (Replaces W. Edwards Deming Quote)
               ================================================================ */}
            <ClosingQuery lang={lang} />
          </>
        )}

        <div className="w-full h-[1px] mt-4" style={dashedX} />

        {/* Interactive Dot-Matrix Footer */}
        <FooterBackground>
          <footer className="w-full pt-10 pb-32 lg:pb-16 px-4 text-xs text-neutral-500">
            <div className="flex flex-col items-center text-center space-y-2.5">
              <p className="text-neutral-700 dark:text-neutral-300 font-medium">
                {lang === 'id'
                  ? 'Dirancang & dikembangkan oleh Muhammad Ravael Chessario Ramdoni'
                  : 'Designed & built by Muhammad Ravael Chessario Ramdoni'}
              </p>

              <div className="flex flex-wrap items-center justify-center gap-3 text-[11px] font-mono">
                <button
                  type="button"
                  onClick={() => navigateToView('home')}
                  className="hover:text-neutral-900 dark:hover:text-white cursor-pointer"
                >
                  {lang === 'id' ? 'Beranda' : 'Home'}
                </button>
                <span>·</span>
                <button
                  type="button"
                  onClick={() => navigateToView('projects')}
                  className="hover:text-neutral-900 dark:hover:text-white cursor-pointer"
                >
                  {lang === 'id' ? 'Proyek' : 'Projects'}
                </button>
                <span>·</span>
                <button
                  type="button"
                  onClick={() => navigateToView('highlights')}
                  className="hover:text-neutral-900 dark:hover:text-white cursor-pointer"
                >
                  Highlights
                </button>
                <span>·</span>
                <button
                  type="button"
                  onClick={() => navigateToView('anime')}
                  className="hover:text-neutral-900 dark:hover:text-white cursor-pointer"
                >
                  {lang === 'id' ? 'Tentang Diriku' : 'About Me'}
                </button>
                <span>·</span>
                <button
                  type="button"
                  onClick={() => navigateToView('contact')}
                  className="hover:text-neutral-900 dark:hover:text-white cursor-pointer"
                >
                  {lang === 'id' ? 'Kontak' : 'Contact'}
                </button>
              </div>

              <p className="text-[11px] text-neutral-400">
                © {new Date().getFullYear()} Muhammad Ravael Chessario Ramdoni. All rights reserved.
              </p>
            </div>
          </footer>
        </FooterBackground>
      </div>

      {/* Progressive Bottom Blur (Fixed Viewport Bottom Edge, Pointer-Events-None, Hides at Page Bottom) */}
      <div
        aria-hidden="true"
        data-hidden={isAtBottom ? 'true' : 'false'}
        className="bp-bottom-blur"
      >
        <div className="bp-bottom-blur-layer" data-step="1" />
        <div className="bp-bottom-blur-layer" data-step="2" />
        <div className="bp-bottom-blur-layer" data-step="3" />
        <div className="bp-bottom-blur-layer" data-step="4" />
      </div>

      {/* Mobile & Tablet 5-Tab Bottom Pill Navbar + "More" Bottom Sheet */}
      <MobileNavDock
        lang={lang}
        isDark={isDark}
        view={view}
        isAtTop={isAtTop}
        activeSection={activeSection}
        onSetLang={setLangExplicit}
        onSetTheme={setThemeExplicit}
        onNavigateView={navigateToView}
        onScrollToSection={scrollToSection}
        onSelectProject={openProjectDetail}
      />

      {/* Command Menu Modal (⌘K) */}
      <CommandMenuModal
        open={cmdOpen}
        onClose={() => setCmdOpen(false)}
        lang={lang}
        isDark={isDark}
        onToggleTheme={toggleTheme}
        onToggleLang={toggleLang}
        onNavigateView={navigateToView}
        onScrollToSection={scrollToSection}
        onSelectProject={openProjectDetail}
        withBase={withBase}
      />

      {/* Lightbox Modal for Certificates, Project Dashboards & Photos */}
      {lightbox && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setLightbox(null)}
        >
          <div
            className="max-w-4xl w-full rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-neutral-200 dark:border-neutral-800">
              <div className="min-w-0">
                <h3 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100 truncate">
                  {lightbox.title}
                </h3>
                {lightbox.caption && (
                  <p className="text-xs text-neutral-500 truncate">{lightbox.caption}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setLightbox(null)}
                className="p-1.5 rounded-lg bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 hover:text-neutral-950 dark:hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-3 bg-neutral-100 dark:bg-neutral-950 flex items-center justify-center max-h-[78vh] overflow-auto">
              <img
                src={lightbox.src}
                alt={lightbox.title}
                className="max-w-full max-h-[72vh] object-contain rounded-lg"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
