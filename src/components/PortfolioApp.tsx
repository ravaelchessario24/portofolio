import React, { useState, useEffect, useCallback, useRef } from 'react';
import Lenis from 'lenis';
import {
  ArrowUp,
  ArrowUpRight,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  ExternalLink,
  X,
} from 'lucide-react';
import { FaDiscord, FaInstagram, FaLinkedin, FaTiktok, FaXTwitter } from 'react-icons/fa6';
import { triggerHapticAndSound } from '../lib/feedback';
import {
  dashedX,
  dashedY,
  CurrentTime,
  FooterBackground,
  LazyLoopVideo,
  SoftPillButton,
  PointText,
} from './blueprint/BlueprintHelpers';
import { LiquidGlassIntro } from './blueprint/LiquidGlassIntro';
import { MobileCurtainBlock, MobileCurtainReveal } from './blueprint/MobileCurtainReveal';
import {
  FooterTommyBadge,
  LeftMarginCompanion,
  RightWaveWidget,
} from './blueprint/CheerfulAccents';
import { WebGLSkyBanner } from './blueprint/WebGLSkyBanner';
import { InteractiveFooterGrass } from './blueprint/InteractiveFooterGrass';
import { AppleMusicCard } from './blueprint/AppleMusicCard';
import {
  IconMoon,
  IconSearch,
  IconSun,
} from './blueprint/BlueprintIcons';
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
import { TommyContributionGraph } from './blueprint/TommyContributionGraph';
import { ProfileCatPet, SmilingTommyBadge } from './blueprint/ProfileCatPet';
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
  { label: { id: 'GitHub', en: 'GitHub' }, href: 'activity' },
  { label: { id: 'Keahlian', en: 'Skills' }, href: 'skills' },
  { label: { id: 'Pendidikan', en: 'Education' }, href: 'education' },
  { label: { id: 'Highlights', en: 'Highlights' }, href: 'highlights' },
  { label: { id: 'Tentang Diriku', en: 'About Me' }, href: 'movies' },
];

const HERO_ROLES: Record<Lang, string[]> = {
  en: [
    'Fresh Graduate',
    'Data Analyst',
    'Data Scientist',
    'Administration & Operations',
    'IT Support',
    'Developer',
    'Freelancer',
    'Part-Timer',
  ],
  id: [
    'Fresh Graduate',
    'Data Analyst',
    'Data Scientist',
    'Administrasi & Operasional',
    'IT Support',
    'Developer',
    'Freelancer',
    'Part-Timer',
  ],
};

const OPEN_TO_WORDS: Record<Lang, string[]> = {
  en: ['work', 'internship', 'freelance', 'part-time'],
  id: ['kerja', 'magang', 'freelance', 'paruh waktu'],
};

export default function PortfolioApp({ baseUrl = '/' }: PortfolioAppProps) {
  const [lang, setLang] = useState<Lang>('en');
  const [isDark, setIsDark] = useState<boolean>(false);
  const [introPhase, setIntroPhase] = useState<'locked' | 'revealing' | 'done'>('locked');
  const [view, setView] = useState<BlueprintView>('home');
  const [activeProjectSlug, setActiveProjectSlug] = useState<string>('mobile-jkn');
  const [projectCategory, setProjectCategory] = useState<ProjectCategory>('all');
  const [openExpIndex, setOpenExpIndex] = useState<number | null>(null);
  const [showAllMovies, setShowAllMovies] = useState(false);
  const [showAllMusicArtists, setShowAllMusicArtists] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('experience');
  const [isAtTop, setIsAtTop] = useState<boolean>(true);
  const [hasScrolledTop, setHasScrolledTop] = useState<boolean>(false);
  const [isAtBottom, setIsAtBottom] = useState<boolean>(false);
  const [roleAnim, setRoleAnim] = useState<{
    idx: number;
    prevIdx: number | null;
    tick: number;
  }>({ idx: 0, prevIdx: null, tick: 0 });
  const [openToAnim, setOpenToAnim] = useState<{
    idx: number;
    prevIdx: number | null;
    tick: number;
  }>({ idx: 0, prevIdx: null, tick: 0 });
  const [copiedFooterEmail, setCopiedFooterEmail] = useState(false);
  const [lightbox, setLightbox] = useState<{
    src: string;
    title: string;
    caption?: string;
  } | null>(null);

  const scrollLockUntilRef = useRef<number>(0);
  const lenisRef = useRef<Lenis | null>(null);
  const openToMeasureRef = useRef<HTMLSpanElement | null>(null);
  const [openToWordWidth, setOpenToWordWidth] = useState<number | null>(null);
  const projectsCarouselRef = useRef<HTMLDivElement | null>(null);
  const [projectCarouselIdx, setProjectCarouselIdx] = useState<number>(0);
  const [headerMode, setHeaderMode] = useState<'painting' | 'sky'>('painting');

  const toggleHeaderBanner = useCallback(() => {
    triggerHapticAndSound('tap');
    setHeaderMode((prev) => (prev === 'painting' ? 'sky' : 'painting'));
  }, []);

  // Initialize Lenis smooth scrolling with crisp, frame-rate-independent lerp for high-FPS desktop smoothness
  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    ) {
      return;
    }

    const lenis = new Lenis({
      lerp: 0.12,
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

  // Always start every fresh entry in Light Mode (white background) + English on desktop & mobile
  useEffect(() => {
    setIsDark(false);
    document.documentElement.classList.remove('dark');
    document.documentElement.dataset.theme = 'light';
    setLang('en');
    document.documentElement.lang = 'en';
    try {
      localStorage.removeItem('theme');
      localStorage.removeItem('lang');
    } catch {}
  }, []);

  // Unified passive scroll listener (RightNavbar INDEX scroll-spy + top/bottom edge detection in a single RAF)
  useEffect(() => {
    const ids = NAV_ITEMS.map((item) => item.href);
    const sectionPairs =
      view === 'home'
        ? ids
            .map((id) => ({ id, el: document.getElementById(id) }))
            .filter((pair): pair is { id: string; el: HTMLElement } => Boolean(pair.el))
        : [];
    let rafId = 0;

    const computeScrollState = () => {
      const vh = window.visualViewport?.height || window.innerHeight;
      const scrollY = window.scrollY || document.documentElement.scrollTop || 0;
      const docHeight = Math.max(
        document.body.scrollHeight,
        document.documentElement.scrollHeight,
      );
      const isLocked = Date.now() < scrollLockUntilRef.current;

      const nextTop = scrollY < 160;
      const nextScrolledTop = scrollY > 6;
      const nextBottom = docHeight - (scrollY + vh) <= 28;
      if (!isLocked) {
        setIsAtTop((prev) => (prev === nextTop ? prev : nextTop));
      }
      setHasScrolledTop((prev) => (prev === nextScrolledTop ? prev : nextScrolledTop));
      setIsAtBottom((prev) => (prev === nextBottom ? prev : nextBottom));

      if (view !== 'home' || sectionPairs.length === 0) return;
      if (isLocked) return;

      if (scrollY < 80) {
        const firstId = ids[0];
        setActiveSection((prev) => (prev === firstId ? prev : firstId));
        return;
      }

      if (vh + scrollY >= docHeight - 100) {
        const lastPair = sectionPairs[sectionPairs.length - 1];
        if (lastPair && lastPair.el.getBoundingClientRect().top < vh * 0.8) {
          setActiveSection((prev) => (prev === lastPair.id ? prev : lastPair.id));
          return;
        }
      }

      const threshold = Math.max(160, vh * 0.34);
      let current: string = ids[0];
      for (let i = 0; i < sectionPairs.length; i++) {
        const pair = sectionPairs[i];
        if (pair.el.getBoundingClientRect().top <= threshold) {
          current = pair.id;
        }
      }
      setActiveSection((prev) => (prev === current ? prev : current));
    };

    const onScrollOrResize = () => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        computeScrollState();
      });
    };

    const onManualScrollIntent = () => {
      if (scrollLockUntilRef.current > Date.now()) {
        scrollLockUntilRef.current = 0;
      }
    };

    computeScrollState();
    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });
    window.addEventListener('wheel', onManualScrollIntent, { passive: true });
    window.addEventListener('touchmove', onManualScrollIntent, { passive: true });
    window.visualViewport?.addEventListener('resize', onScrollOrResize);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
      window.removeEventListener('wheel', onManualScrollIntent);
      window.removeEventListener('touchmove', onManualScrollIntent);
      window.visualViewport?.removeEventListener('resize', onScrollOrResize);
    };
  }, [view]);

  // Subtle editorial scroll-reveal for home sections
  useEffect(() => {
    if (view !== 'home') return;
    const nodes = Array.from(document.querySelectorAll<HTMLElement>('.bp-reveal'));
    if (!nodes.length) return;

    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || typeof IntersectionObserver === 'undefined') {
      nodes.forEach((n) => n.setAttribute('data-visible', 'true'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.setAttribute('data-visible', 'true');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -32px 0px' },
    );

    nodes.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.92) {
        el.setAttribute('data-visible', 'true');
      } else {
        observer.observe(el);
      }
    });

    return () => observer.disconnect();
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

  // Keyboard shortcut Ctrl+K / Cmd+K, '/' (when outside inputs) & Escape
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((prev) => !prev);
      } else if (
        e.key === '/' &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey &&
        !(
          e.target instanceof HTMLInputElement ||
          e.target instanceof HTMLTextAreaElement ||
          (e.target instanceof HTMLElement && e.target.isContentEditable)
        )
      ) {
        e.preventDefault();
        setCmdOpen(true);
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

  const copyFooterEmail = useCallback(() => {
    triggerHapticAndSound('tap');
    navigator.clipboard?.writeText('ravaelchessario@gmail.com').catch(() => {});
    setCopiedFooterEmail(true);
    window.setTimeout(() => setCopiedFooterEmail(false), 2000);
  }, []);

  useEffect(() => {
    if (view !== 'home' || introPhase !== 'done') return;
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
    return () => {
      window.clearInterval(timer);
    };
  }, [view, introPhase, advanceHeroRole]);

  // Keep "Open to work / internship" rolling smoothly across ALL pages (Home, Projects, Experience, About Me, Highlights, Contact)
  useEffect(() => {
    if (introPhase !== 'done') return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    const openToTimer = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        setOpenToAnim((prev) => ({
          idx: (prev.idx + 1) % OPEN_TO_WORDS.en.length,
          prevIdx: prev.idx,
          tick: prev.tick + 1,
        }));
      }
    }, 2900);
    return () => {
      window.clearInterval(openToTimer);
    };
  }, [introPhase]);

  useEffect(() => {
    const measure = () => {
      const el = openToMeasureRef.current;
      if (el) {
        const w = Math.ceil(el.getBoundingClientRect().width) + 1;
        if (w > 1) setOpenToWordWidth(w);
      }
    };
    measure();
    window.addEventListener('resize', measure, { passive: true });
    let cancelled = false;
    if (typeof document !== 'undefined' && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) measure();
      });
    }
    return () => {
      cancelled = true;
      window.removeEventListener('resize', measure);
    };
  }, [openToAnim.idx, lang, introPhase]);

  const scrollProjectsCarousel = useCallback((direction: -1 | 1, total: number) => {
    const track = projectsCarouselRef.current;
    if (!track || total <= 1) return;
    triggerHapticAndSound('tap');
    const cards = Array.from(track.querySelectorAll<HTMLElement>('[data-carousel-card="true"]'));
    if (cards.length === 0) return;
    setProjectCarouselIdx((prev) => {
      const next = (prev + direction + cards.length) % cards.length;
      const target = cards[next];
      if (target) {
        track.scrollTo({
          left: Math.max(0, target.offsetLeft - 16),
          behavior: 'smooth',
        });
      }
      return next;
    });
  }, []);

  const setThemeExplicit = useCallback((dark: boolean) => {
    triggerHapticAndSound(dark ? 'theme-dark' : 'theme-light');
    setIsDark(dark);
    const nextTheme = dark ? 'dark' : 'light';
    document.documentElement.classList.toggle('dark', dark);
    document.documentElement.dataset.theme = nextTheme;
  }, []);

  const toggleTheme = useCallback(() => {
    setIsDark((prev) => {
      const next = !prev;
      triggerHapticAndSound(next ? 'theme-dark' : 'theme-light');
      const nextTheme = next ? 'dark' : 'light';
      document.documentElement.classList.toggle('dark', next);
      document.documentElement.dataset.theme = nextTheme;
      return next;
    });
  }, []);

  const setLangExplicit = useCallback((next: Lang) => {
    setLang(next);
    document.documentElement.lang = next;
  }, []);

  const toggleLang = useCallback(() => {
    setLang((prev) => {
      const next: Lang = prev === 'id' ? 'en' : 'id';
      document.documentElement.lang = next;
      return next;
    });
  }, []);

  const scrollToTop = useCallback(() => {
    scrollLockUntilRef.current = Date.now() + 850;
    setIsAtTop(true);
    setHasScrolledTop(false);
    setActiveSection('experience');
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { duration: 0.6 });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const navigateToView = useCallback((nextView: BlueprintView) => {
    scrollLockUntilRef.current = Date.now() + 650;
    setView(nextView);
    setIsAtTop(true);
    setHasScrolledTop(false);
    setActiveSection('experience');
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
  }, []);

  const openProjectDetail = useCallback((slug: string) => {
    scrollLockUntilRef.current = Date.now() + 500;
    setActiveProjectSlug(slug);
    setView('project-detail');
    setIsAtTop(true);
    setHasScrolledTop(false);
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
  }, []);

  const scrollToSection = useCallback((sectionId: string) => {
    scrollLockUntilRef.current = Date.now() + 850;
    setActiveSection(sectionId);
    setIsAtTop(false);
    setView('home');
    requestAnimationFrame(() => {
      const el = document.getElementById(sectionId);
      if (el) {
        if (lenisRef.current) {
          lenisRef.current.scrollTo(el, { offset: -16, duration: 0.6 });
        } else {
          const y = Math.max(0, el.getBoundingClientRect().top + window.scrollY - 16);
          window.scrollTo({ top: y, behavior: 'smooth' });
        }
      }
    });
  }, []);

  const openLightbox = useCallback((src: string, title: string, caption?: string) => {
    setLightbox({ src, title, caption });
  }, []);

  const activeProject =
    blueprintProjects.find((p) => p.slug === activeProjectSlug) || blueprintProjects[0];

  const displayedMovies = showAllMovies ? animeWithCovers : animeWithCovers.slice(0, 8);
  const visibleArtists = showAllMusicArtists ? allArtists : featuredArtists;

  return (
    <div
      data-intro-phase={introPhase}
      className="relative min-h-screen w-full overflow-x-clip bg-[var(--background)] text-[var(--foreground)]"
    >
      {/* Liquid Glass Slide-to-Explore + Apple Hello + Editorial Curtain Lift Opening Sequence */}
      <LiquidGlassIntro
        lang={lang}
        onRevealStart={() => setIntroPhase('revealing')}
        onComplete={() => setIntroPhase('done')}
      />

      {/* Left Fixed Blueprint Companion: Scroll Ruler + Personal Doodle Stickers (stays mounted across ALL views so LANY Stuck plays seamlessly) */}
      <LeftMarginCompanion lang={lang} withBase={withBase} />

      {/* Right Fixed Blueprint INDEX Navbar + Cheerful Say-Hi Counter */}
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

            <RightWaveWidget lang={lang} />
          </nav>
        </div>
      )}

      {/* Center Architectural Column (Borderless Apple Margins for Left VIBES & Right INDEX/Say Hi) */}
      <div data-bp="column" className="mx-2.5 sm:mx-4 md:mx-[15%] lg:mx-[18%] xl:mx-[26%] pt-2.5 sm:pt-3">
        {/* Top Utility Bar -> Smoothly becomes a Frosted Floating Navbar at Top When Scrolling Down */}
        <div
          data-step="1"
          data-floating-topbar={hasScrolledTop ? 'true' : 'false'}
          className="hero-stagger sticky top-2.5 sm:top-3 z-40 px-2 sm:px-3"
        >
          <div
            className={`flex items-center justify-between gap-2 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              hasScrolledTop
                ? 'px-3 sm:px-4 py-1.5 rounded-full bg-white/88 dark:bg-neutral-900/88 backdrop-blur-xl border border-black/[0.08] dark:border-white/[0.12] shadow-[0_12px_30px_-12px_rgba(0,0,0,0.22)]'
                : 'px-2 sm:px-2 py-1 rounded-full bg-transparent border border-transparent'
            }`}
          >
            {/* Left: Language Switch + Desktop Search Icon (Clean, No ⌘K Badge) */}
            <div className="inline-flex items-center gap-1">
              <button
                type="button"
                onClick={toggleLang}
                aria-label="Switch Language ID / EN"
                className="inline-flex items-center gap-1 h-[26px] px-2 rounded-full text-[11px] font-mono text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800/80 transition cursor-pointer"
              >
                <span className={lang === 'id' ? 'font-bold text-neutral-950 dark:text-white' : 'opacity-50'}>
                  ID
                </span>
                <span className="opacity-30">/</span>
                <span className={lang === 'en' ? 'font-bold text-neutral-950 dark:text-white' : 'opacity-50'}>
                  EN
                </span>
              </button>

              <button
                type="button"
                data-desktop-search-icon="true"
                onClick={() => {
                  triggerHapticAndSound('tap');
                  setCmdOpen(true);
                }}
                aria-label={lang === 'id' ? 'Pencarian Cepat' : 'Quick Search'}
                title={lang === 'id' ? 'Pencarian Cepat' : 'Quick Search'}
                className="hidden lg:inline-flex items-center justify-center w-[26px] h-[26px] rounded-full text-neutral-500 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800/80 transition cursor-pointer"
              >
                <IconSearch className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Right: Location · Live WIB Clock + Day/Night Capsule Switch */}
            <div data-bp="controls" className="inline-flex items-center gap-2 sm:gap-2.5 min-w-0">
              <div
                data-bp="clock"
                className="inline-flex items-center gap-1.5 text-[11.5px] sm:text-[12px] text-neutral-500 dark:text-neutral-400 truncate"
              >
                <span data-bp="loc" className="hidden sm:inline font-medium text-neutral-600 dark:text-neutral-300">
                  Tangerang, Indonesia
                </span>
                <span className="sm:hidden font-medium text-neutral-600 dark:text-neutral-300">
                  Tangerang, ID
                </span>
                <span className="opacity-40">·</span>
                <CurrentTime variant="inline" />
              </div>

              {/* Day / Night Pill Switch (Desktop only; mobile uses bottom floating dock theme toggle) */}
              <button
                type="button"
                data-topbar-theme-toggle="true"
                onClick={toggleTheme}
                aria-label={isDark ? 'Switch to Light Mode (Daytime)' : 'Switch to Dark Mode (Nighttime)'}
                title={
                  isDark
                    ? lang === 'id'
                      ? 'Ubah ke Siang (Light Mode)'
                      : 'Switch to Daytime (Light Mode)'
                    : lang === 'id'
                      ? 'Ubah ke Malam (Dark Mode)'
                      : 'Switch to Nighttime (Dark Mode)'
                }
                className="relative hidden lg:inline-flex items-center p-[2.5px] rounded-full bg-neutral-100/95 dark:bg-neutral-800/95 border border-neutral-200/90 dark:border-neutral-700/90 shadow-2xs transition cursor-pointer shrink-0"
              >
                <span
                  className={`relative z-10 w-[21px] h-[21px] rounded-full inline-flex items-center justify-center transition-all duration-300 ${
                    !isDark
                      ? 'bg-white text-neutral-900 shadow-xs'
                      : 'text-neutral-400 hover:text-neutral-200'
                  }`}
                >
                  <IconSun className="w-3 h-3" />
                </span>
                <span
                  className={`relative z-10 w-[21px] h-[21px] rounded-full inline-flex items-center justify-center transition-all duration-300 ${
                    isDark
                      ? 'bg-neutral-950 text-amber-200 shadow-xs'
                      : 'text-neutral-400 hover:text-neutral-700'
                  }`}
                >
                  <IconMoon className="w-3 h-3" />
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Header Banner: Default Painting Artwork -> Click/Tap to Crossfade into Dynamic WebGL2 Day/Night Sky */}
        <div className="px-4 sm:px-5 mt-3 sm:mt-4">
          <div
            role="button"
            tabIndex={0}
            onClick={toggleHeaderBanner}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                toggleHeaderBanner();
              }
            }}
            data-bp="banner"
            data-header-mode={headerMode}
            data-step="1"
            aria-label={
              headerMode === 'painting'
                ? lang === 'id'
                  ? 'Ketuk untuk beralih ke header langit dinamis'
                  : 'Click or tap to switch to dynamic sky header'
                : lang === 'id'
                  ? 'Ketuk untuk kembali ke lukisan header'
                  : 'Click or tap to switch back to painting header'
            }
            title={
              headerMode === 'painting'
                ? lang === 'id'
                  ? 'Klik untuk beralih ke langit dinamis'
                  : 'Click to reveal dynamic sky'
                : lang === 'id'
                  ? 'Klik untuk kembali ke lukisan'
                  : 'Click to return to painting'
            }
            className="hero-stagger group relative h-[182px] sm:h-[224px] w-full overflow-hidden rounded-[20px] cursor-pointer select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400/60"
          >
            {/* Preserved Dynamic WebGL2 Day/Night Sky Shader */}
            <WebGLSkyBanner isDark={isDark} />

            {/* Default Impressionist Painting Header Layer (Crossfades out when toggled to Sky) */}
            <img
              src={withBase('images/header-painting.webp')}
              alt="Indonesian harvest landscape painting header"
              draggable={false}
              className={`absolute inset-0 z-10 w-full h-full object-cover object-[50%_40%] dark:brightness-[0.9] transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                headerMode === 'painting'
                  ? 'opacity-100 scale-100 group-hover:scale-[1.015]'
                  : 'opacity-0 scale-[1.03] pointer-events-none'
              }`}
            />
          </div>
        </div>

        {/* Overlap Profile Row: Enlarged Squircle Avatar + Tommy Resting Above Open to Work/Internship Pill */}
        <div
          data-bp="profile"
          data-step="2"
          className="hero-stagger relative z-20 px-4 sm:px-5 flex items-end justify-between gap-2 sm:gap-4"
        >
          <div className="flex items-end min-w-0">
            <div
              data-bp="avatar"
              className="-mt-[52px] sm:-mt-[62px] ml-2 sm:ml-4 w-[96px] h-[96px] sm:w-[116px] sm:h-[116px] rounded-[24px] overflow-hidden shrink-0 bg-neutral-100 dark:bg-neutral-900 border-[4px] border-[var(--background)] shadow-[0_14px_30px_-10px_rgba(0,0,0,0.3),0_0_0_1px_rgba(0,0,0,0.08)] dark:shadow-[0_16px_32px_-10px_rgba(0,0,0,0.78),0_0_0_1px_rgba(255,255,255,0.14)] select-none"
            >
              <img
                src={withBase('images/ravael-profile.webp')}
                alt="Ravael Chessario"
                draggable={false}
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          {/* Right Stack: Tommy Resting Directly Above Open to Work / Internship Pill */}
          <div className="relative flex flex-col items-end shrink-0 mb-0.5">
            <div className="w-full -mb-[1px] z-20">
              <ProfileCatPet lang={lang} introReady={introPhase === 'done'} variant="pill-top" />
            </div>

            <button
              type="button"
              data-open-to-pill="true"
              onClick={() => navigateToView('contact')}
              className="inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-[10px] border border-neutral-200/90 dark:border-neutral-800 bg-white/95 dark:bg-neutral-900/90 hover:border-neutral-300 dark:hover:border-neutral-700 text-[11px] sm:text-[12.5px] font-medium text-neutral-700 dark:text-neutral-200 shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span className="w-[7px] h-[7px] rounded-full bg-emerald-500 shrink-0" />
              <span className="inline-flex items-baseline gap-[3.5px]">
                <span>{lang === 'id' ? 'Siap' : 'Open to'}</span>
                <span
                  style={openToWordWidth ? { width: `${openToWordWidth}px` } : undefined}
                  className="relative inline-flex items-center overflow-hidden h-[16px] sm:h-[18px] leading-[16px] sm:leading-[18px] text-left align-bottom transition-[width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                >
                  {/* Exact active-word width measurer so pill border hugs work vs internship */}
                  <span
                    ref={openToMeasureRef}
                    aria-hidden="true"
                    className="invisible pointer-events-none whitespace-nowrap shrink-0"
                  >
                    {OPEN_TO_WORDS[lang][openToAnim.idx]}
                  </span>
                  {openToAnim.prevIdx !== null && (
                    <span
                      key={`ot-exit-${openToAnim.tick - 1}`}
                      aria-hidden="true"
                      className="hero-role-exit whitespace-nowrap"
                    >
                      {OPEN_TO_WORDS[lang][openToAnim.prevIdx]}
                    </span>
                  )}
                  <span
                    key={`ot-enter-${openToAnim.tick}`}
                    data-active-open-to={OPEN_TO_WORDS[lang][openToAnim.idx]}
                    className={`absolute left-0 top-0 whitespace-nowrap ${openToAnim.tick > 0 ? 'hero-role-enter' : ''}`}
                  >
                    {OPEN_TO_WORDS[lang][openToAnim.idx]}
                  </span>
                </span>
              </span>
            </button>
          </div>
        </div>

        {view !== 'home' && (
          <div className="relative w-full h-[1px] mt-4 z-20">
            <div
              className="w-full h-[1px]"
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
            isDark={isDark}
            lenisRef={lenisRef}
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
            {/* EDITORIAL PROFILE IDENTITY + CLEAN APPLE BIO HERO */}
            <div className="pt-3.5 sm:pt-4 px-4 sm:px-5 pb-6">
              {/* Name + Authentic Verified Badge + Upward-Scrolling Role Subtitle (Stagger Beat 2) */}
              <div data-step="2" className="hero-stagger">
                <h1
                  data-bp="title"
                  className="inline-flex items-center gap-1.5 sm:gap-2 text-[20px] sm:text-[22px] font-bold tracking-[0.025em] leading-none text-neutral-950 dark:text-neutral-50 uppercase"
                >
                  <span>RAVAEL CHESSARIO</span>
                  {/* Authentic Scalloped Blue Verified Badge */}
                  <svg
                    viewBox="0 0 22 22"
                    aria-label="Verified"
                    className="w-[18px] h-[18px] sm:w-[20px] sm:h-[20px] shrink-0 text-[#1D9BF0]"
                    fill="currentColor"
                  >
                    <path d="M20.396 11c-.018-.646-.215-1.275-.57-1.816-.354-.54-.852-.972-1.438-1.246.223-.607.27-1.264.14-1.897-.131-.634-.437-1.218-.882-1.687-.47-.445-1.053-.75-1.687-.882-.633-.13-1.29-.083-1.897.14-.273-.587-.704-1.086-1.245-1.44S11.647 1.62 11 1.604c-.646.017-1.273.213-1.813.568s-.969.854-1.24 1.44c-.608-.223-1.267-.272-1.902-.14-.635.13-1.22.436-1.69.882-.445.47-.749 1.055-.878 1.688-.13.633-.08 1.29.144 1.896-.587.274-1.087.705-1.443 1.245-.356.54-.555 1.17-.574 1.817.02.647.218 1.276.574 1.817.356.54.856.972 1.443 1.245-.224.606-.274 1.263-.144 1.896.13.634.433 1.218.877 1.688.47.443 1.054.747 1.687.878.633.132 1.29.084 1.897-.136.274.586.705 1.084 1.246 1.439.54.354 1.17.551 1.816.569.647-.016 1.276-.213 1.817-.567s.972-.854 1.245-1.44c.604.239 1.266.296 1.903.164.636-.132 1.22-.447 1.68-.907.46-.46.776-1.044.908-1.681s.075-1.299-.165-1.903c.586-.274 1.084-.705 1.439-1.246.354-.54.551-1.17.569-1.816z" />
                    <path
                      d="M9.662 14.85l-3.429-3.428 1.293-1.302 2.072 2.072 4.4-4.794 1.347 1.246z"
                      fill="#ffffff"
                    />
                  </svg>
                </h1>

                {/* Upward-Scrolling Kinetic Role Slot (Starts with "Fresh Graduate" -> Data Analyst ... IT Support & Roles) */}
                <div className="mt-1">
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
                    className="inline-flex items-center text-left bg-transparent border-0 p-0 cursor-pointer focus:outline-none group"
                  >
                    <span className="hero-role-viewport h-[24px] sm:h-[26px] text-[14px] sm:text-[15px] font-medium tracking-[-0.01em] leading-[24px] sm:leading-[26px] text-neutral-500 dark:text-neutral-400 group-hover:text-neutral-800 dark:group-hover:text-neutral-200 transition-colors max-w-full">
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
                </div>
              </div>

              {/* Clean Apple-Minimalist Bio Statement (Zero Colored Underlines/Highlights) (Stagger Beat 3) */}
              <div data-step="3" className="hero-stagger mt-4 sm:mt-5">
                <p
                  data-bp="bio"
                  className="text-[14px] sm:text-[15px] text-neutral-600 dark:text-neutral-400 leading-[1.8] max-w-[58ch]"
                >
                  {lang === 'id' ? (
                    <>
                      Hai, aku terbuka untuk kesempatan berkontribusi melalui posisi penuh waktu,
                      magang, maupun proyek yang memungkinkan aku berkembang sebagai{' '}
                      <span className="font-medium text-neutral-950 dark:text-neutral-100">
                        Data Analyst
                      </span>
                      ,{' '}
                      <span className="font-medium text-neutral-950 dark:text-neutral-100">
                        Data Scientist
                      </span>
                      ,{' '}
                      <span className="font-medium text-neutral-950 dark:text-neutral-100">
                        Administrasi &amp; Operasional
                      </span>
                      , dan{' '}
                      <span className="font-medium text-neutral-950 dark:text-neutral-100">
                        IT Support
                      </span>
                      .
                    </>
                  ) : (
                    <>
                      Hi, I&apos;m open to contributing through full-time roles, internships, or
                      projects that allow me to grow as a{' '}
                      <span className="font-medium text-neutral-950 dark:text-neutral-100">
                        Data Analyst
                      </span>
                      ,{' '}
                      <span className="font-medium text-neutral-950 dark:text-neutral-100">
                        Data Scientist
                      </span>
                      ,{' '}
                      <span className="font-medium text-neutral-950 dark:text-neutral-100">
                        Administration &amp; Operations
                      </span>
                      , and{' '}
                      <span className="font-medium text-neutral-950 dark:text-neutral-100">
                        IT Support
                      </span>
                      .
                    </>
                  )}
                </p>

                {/* Inline Formal Resume Link (Only 'here.' highlighted in matching role ink, medium weight) */}
                <p className="mt-2 text-[14px] sm:text-[15px] text-neutral-600 dark:text-neutral-400 leading-[1.7]">
                  {lang === 'id' ? (
                    <>
                      Lihat resume formal saya di{' '}
                      <a
                        data-hero-resume-link="true"
                        href={withBase('files/CV_Ravael_Chessario.pdf')}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-neutral-950 dark:text-neutral-100 underline decoration-neutral-300 dark:decoration-neutral-700 underline-offset-4 hover:decoration-neutral-900 dark:hover:decoration-neutral-200 transition"
                      >
                        sini.
                      </a>
                    </>
                  ) : (
                    <>
                      Get my formal resume{' '}
                      <a
                        data-hero-resume-link="true"
                        href={withBase('files/CV_Ravael_Chessario.pdf')}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-neutral-950 dark:text-neutral-100 underline decoration-neutral-300 dark:decoration-neutral-700 underline-offset-4 hover:decoration-neutral-900 dark:hover:decoration-neutral-200 transition"
                      >
                        here.
                      </a>
                    </>
                  )}
                </p>

                {/* Primary & Secondary Pill CTAs */}
                <div data-bp="cta" className="mt-4 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => scrollToSection('projects')}
                    className="group inline-flex items-center gap-2 h-[36px] px-4 rounded-full text-xs sm:text-[12.5px] font-semibold bg-neutral-950 text-white dark:bg-neutral-100 dark:text-neutral-950 hover:opacity-90 transition cursor-pointer"
                  >
                    <span>{lang === 'id' ? 'Lihat Proyek' : 'View Projects'}</span>
                    <ArrowUpRight className="w-3.5 h-3.5 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </button>
                  <button
                    type="button"
                    data-hero-about-btn="true"
                    onClick={() => navigateToView('anime')}
                    className="group inline-flex items-center gap-2 h-[36px] px-4 rounded-full text-xs sm:text-[12.5px] font-medium bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 border border-neutral-300 dark:border-neutral-700 hover:bg-neutral-50 dark:hover:bg-neutral-800/80 shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition cursor-pointer"
                  >
                    <SmilingTommyBadge />
                    <span>{lang === 'id' ? 'Tentangku' : 'About Me'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => navigateToView('contact')}
                    className="group inline-flex items-center gap-2 h-[36px] px-4 rounded-full text-xs sm:text-[12.5px] font-medium bg-transparent text-neutral-900 dark:text-neutral-100 border border-neutral-300 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800/70 transition cursor-pointer"
                  >
                    <span>{lang === 'id' ? 'Hubungi Saya' : 'Get in Touch'}</span>
                    <ArrowUpRight className="w-3.5 h-3.5 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </button>
                </div>
              </div>

              {/* Hairline-Separated Social Footer Strip (Stagger Beat 4) */}
              <div
                data-bp="pills"
                data-step="4"
                className="hero-stagger mt-5 pt-4 border-t border-neutral-200 dark:border-neutral-800 flex flex-wrap items-center justify-between gap-3"
              >
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                  <a
                    href="https://www.linkedin.com/in/ravaelchessario/"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="LinkedIn Ravael Chessario"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white transition"
                  >
                    <FaLinkedin className="w-3.5 h-3.5 shrink-0 text-[#0A66C2]" />
                    <span className="text-neutral-900 dark:text-neutral-100">Ravael Chessario</span>
                  </a>

                  <a
                    href="https://www.instagram.com/ravaelchessario/"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Instagram ravaelchessario"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white transition"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                      className="w-3.5 h-3.5 shrink-0"
                    >
                      <defs>
                        <radialGradient id="ig-official-grad" cx="30%" cy="107%" r="150%">
                          <stop offset="0%" stopColor="#fdf497" />
                          <stop offset="5%" stopColor="#fdf497" />
                          <stop offset="45%" stopColor="#fd5949" />
                          <stop offset="60%" stopColor="#d6249f" />
                          <stop offset="90%" stopColor="#285AEB" />
                        </radialGradient>
                      </defs>
                      <rect x="2" y="2" width="20" height="20" rx="5.5" fill="url(#ig-official-grad)" />
                      <circle cx="12" cy="12" r="4.1" fill="none" stroke="#ffffff" strokeWidth="1.9" />
                      <circle cx="17.1" cy="6.9" r="1.15" fill="#ffffff" />
                    </svg>
                    <span className="text-neutral-900 dark:text-neutral-100">ravaelchessario</span>
                  </a>

                  <a
                    href="https://x.com/youknwmynameis"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="X youknwmynameis"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white transition"
                  >
                    <FaXTwitter className="w-3.5 h-3.5 shrink-0 text-neutral-950 dark:text-white" />
                    <span className="text-neutral-900 dark:text-neutral-100">youknwmynameis</span>
                  </a>

                  <a
                    href="https://www.tiktok.com/@youknwmynameis"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="TikTok youknwmynameis"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white transition"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                      className="w-3.5 h-3.5 shrink-0"
                    >
                      <path
                        fill="#25F4EE"
                        transform="translate(-0.85, -0.65)"
                        d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"
                      />
                      <path
                        fill="#FE2C55"
                        transform="translate(0.85, 0.65)"
                        d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"
                      />
                      <path
                        className="fill-neutral-950 dark:fill-white"
                        d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"
                      />
                    </svg>
                    <span className="text-neutral-900 dark:text-neutral-100">youknwmynameis</span>
                  </a>

                  <a
                    href="https://discord.com/users/1181626131166802054"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Discord"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white transition"
                  >
                    <FaDiscord className="w-3.5 h-3.5 shrink-0 text-[#5865F2]" />
                    <span className="text-neutral-900 dark:text-neutral-100">Discord</span>
                  </a>
                </div>
              </div>
            </div>

            {/* Full-Bleed Horizontal Hairline Divider (Below Hero) */}
            <div data-bp="hero-end" className="relative w-full h-[1px] mb-4 z-20">
              <div
                className="w-full h-[1px]"
                style={dashedX}
              />
            </div>

            {/* ================================================================
               1. EXPERIENCES SECTION
               ================================================================ */}
            <section id="experience" data-step="4" className="hero-stagger w-full py-2 scroll-mt-16">
              <div className="px-4">
                <h2 data-bp="section" className="text-xl md:text-2xl font-bold tracking-tight">
                  <MobileCurtainReveal text={lang === 'id' ? 'Pengalaman' : 'Experience'} />
                </h2>

                <div className="mt-4 space-y-4">
                  {blueprintExperiences.map((exp, index) => {
                    const isOpen = openExpIndex === index;
                    return (
                      <MobileCurtainBlock key={exp.id} delayMs={index * 60}>
                        <div
                          data-bp="card"
                          onClick={() => setOpenExpIndex(isOpen ? null : index)}
                          className="p-3.5 rounded-lg border border-neutral-200/90 dark:border-neutral-800 transition hover:border-neutral-400 dark:hover:border-neutral-600 cursor-pointer"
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
                                      : 'border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400'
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
                      </MobileCurtainBlock>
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
                <section id="projects" className="bp-reveal w-full py-2 scroll-mt-16">
                  <div className="px-4 pb-3.5 flex flex-col gap-3">
                    <h2 data-bp="section" className="text-xl md:text-2xl font-bold tracking-tight">
                      <MobileCurtainReveal text={lang === 'id' ? 'Proyek' : 'Projects'} />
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

                  <MobileCurtainBlock>
                  <div className="relative">
                    <div className="w-full h-[1px]" style={dashedX} />

                    {projectCategory === 'all' && totalProjects > 1 ? (
                      <div className="relative py-5">
                        {/* Subtle Right Edge Peek Fade (Hints Horizontal Scroll like Apple/Reference) */}
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute top-0 bottom-14 right-0 w-10 sm:w-14 z-20 bg-gradient-to-l from-[var(--background)] via-[var(--background)]/70 to-transparent"
                        />

                        {/* Horizontal Swipeable Project Cards Track */}
                        <div
                          ref={projectsCarouselRef}
                          data-projects-carousel="true"
                          onScroll={() => {
                            const track = projectsCarouselRef.current;
                            if (!track) return;
                            const cards = Array.from(
                              track.querySelectorAll<HTMLElement>('[data-carousel-card="true"]'),
                            );
                            if (!cards.length) return;
                            const scrollLeft = track.scrollLeft + 24;
                            let nearest = 0;
                            let minDist = Infinity;
                            cards.forEach((card, i) => {
                              const d = Math.abs(card.offsetLeft - scrollLeft);
                              if (d < minDist) {
                                minDist = d;
                                nearest = i;
                              }
                            });
                            if (nearest !== projectCarouselIdx) {
                              setProjectCarouselIdx(nearest);
                            }
                          }}
                          className="flex gap-4 overflow-x-auto snap-x snap-mandatory scroll-smooth no-scrollbar px-4 pr-10 sm:pr-14"
                        >
                          {filteredProjects.map((project) => {
                            const isComingSoon = Boolean(project.isComingSoon);
                            const displayedTech = project.homeTech ?? project.tech.slice(0, 4);
                            const categoryLabel = pick(projectCategoryLabels[project.category], lang);
                            return (
                              <div
                                key={project.slug}
                                data-carousel-card="true"
                                data-project-card={project.slug}
                                onClick={() => {
                                  if (!isComingSoon) openProjectDetail(project.slug);
                                }}
                                className={`group shrink-0 snap-start w-[85%] sm:w-[78%] rounded-2xl border border-neutral-200/90 dark:border-neutral-800 bg-neutral-50/65 dark:bg-neutral-900/40 p-3 sm:p-3.5 transition-colors duration-300 hover:border-neutral-300 dark:hover:border-neutral-700 hover:bg-neutral-100/50 dark:hover:bg-neutral-900/65 relative ${
                                  isComingSoon ? 'cursor-default' : 'cursor-pointer'
                                }`}
                              >
                                {/* Framed Preview Container */}
                                <div
                                  data-bp="card"
                                  className="relative aspect-[16/10] w-full rounded-xl border border-neutral-200/90 dark:border-neutral-800 p-1.5 bg-white/80 dark:bg-neutral-950/60"
                                >
                                  <div className="relative w-full h-full rounded-lg overflow-hidden bg-neutral-100 dark:bg-neutral-950 transition-colors duration-300 group-hover:bg-neutral-200/70 dark:group-hover:bg-neutral-900">
                                    {/* Category Pill (Top-Left) */}
                                    <span className="absolute top-2.5 left-2.5 z-10 px-2 py-0.5 rounded-full text-[10px] font-mono bg-white/92 dark:bg-neutral-950/88 text-neutral-800 dark:text-neutral-200 border border-black/10 dark:border-white/15">
                                      {categoryLabel}
                                    </span>

                                    {/* Completion Year Pill (Top-Right) */}
                                    <span
                                      data-project-year={project.year}
                                      className="absolute top-2.5 right-2.5 z-10 inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-mono tabular-nums bg-neutral-900/85 dark:bg-neutral-100/90 text-white dark:text-neutral-950"
                                    >
                                      {project.year}
                                    </span>

                                    {/* Floating Bottom Preview Card (Video or Screenshot) */}
                                    <div
                                      style={
                                        project.previewBg
                                          ? { backgroundColor: project.previewBg }
                                          : undefined
                                      }
                                      className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[84%] h-[80%] rounded-t-xl overflow-hidden shadow-2xl border border-white/15 transition-transform duration-500 group-hover:scale-[1.03] bg-neutral-200 dark:bg-neutral-900"
                                    >
                                      {project.videoSrc ? (
                                        <LazyLoopVideo
                                          src={withBase(project.videoSrc)}
                                          poster={withBase(project.src)}
                                          ariaLabel={pick(project.title, lang)}
                                          className="w-full h-full object-cover object-center"
                                        />
                                      ) : (
                                        <img
                                          src={withBase(project.src)}
                                          alt={pick(project.title, lang)}
                                          loading="lazy"
                                          decoding="async"
                                          className={`w-full h-full ${
                                            project.previewFit === 'contain'
                                              ? 'object-contain object-center px-1.5 py-2'
                                              : 'object-cover object-top'
                                          }`}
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
                                        className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-mono rounded bg-white/90 dark:bg-neutral-800/90 text-neutral-600 dark:text-neutral-300 border border-neutral-200/80 dark:border-neutral-700"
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

                        {/* Centered Floating Pill Controls (< >) Matching Reference Style */}
                        <div className="mt-4 flex items-center justify-center">
                          <div
                            data-carousel-controls="true"
                            className="inline-flex items-center gap-1 px-1.5 py-1 rounded-full bg-white dark:bg-neutral-900 border border-black/[0.08] dark:border-white/[0.12] shadow-[0_8px_24px_-8px_rgba(0,0,0,0.2)]"
                          >
                            <button
                              type="button"
                              data-carousel-prev="true"
                              onClick={() => scrollProjectsCarousel(-1, totalProjects)}
                              aria-label={lang === 'id' ? 'Proyek sebelumnya' : 'Previous project'}
                              className="w-8 h-7 rounded-full inline-flex items-center justify-center text-neutral-600 dark:text-neutral-300 hover:text-neutral-950 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition active:scale-[0.94] cursor-pointer"
                            >
                              <ChevronLeft className="w-4 h-4 stroke-[1.9]" />
                            </button>
                            <button
                              type="button"
                              data-carousel-next="true"
                              onClick={() => scrollProjectsCarousel(1, totalProjects)}
                              aria-label={lang === 'id' ? 'Proyek berikutnya' : 'Next project'}
                              className="w-8 h-7 rounded-full inline-flex items-center justify-center text-neutral-600 dark:text-neutral-300 hover:text-neutral-950 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition active:scale-[0.94] cursor-pointer"
                            >
                              <ChevronRight className="w-4 h-4 stroke-[1.9]" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <>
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
                                    ? 'border-b border-neutral-200/90 dark:border-neutral-800'
                                    : ''
                                } ${notLastDesktopRow ? '' : 'md:border-b-0'}`}
                              >
                                {/* Framed Preview Container */}
                                <div
                                  data-bp="card"
                                  className="relative aspect-[15/10] w-full rounded-2xl border border-neutral-200 dark:border-neutral-800 p-1.5 bg-neutral-100/60 dark:bg-neutral-900/40"
                                >
                                  <div className="relative w-full h-full rounded-xl overflow-hidden bg-neutral-100 dark:bg-neutral-950 transition-colors duration-300 group-hover:bg-neutral-200/70 dark:group-hover:bg-neutral-900">
                                    {/* Category Pill (Top-Left) */}
                                    <span className="absolute top-2.5 left-2.5 z-10 px-2 py-0.5 rounded-full text-[10px] font-mono bg-white/92 dark:bg-neutral-950/88 text-neutral-800 dark:text-neutral-200 border border-black/10 dark:border-white/15">
                                      {categoryLabel}
                                    </span>

                                    {/* Completion Year Pill (Top-Right) */}
                                    <span
                                      data-project-year={project.year}
                                      className="absolute top-2.5 right-2.5 z-10 inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-mono tabular-nums bg-neutral-900/85 dark:bg-neutral-100/90 text-white dark:text-neutral-950"
                                    >
                                      {project.year}
                                    </span>

                                    {/* Floating Bottom Preview Card (Video or Screenshot) */}
                                    <div
                                      style={
                                        project.previewBg
                                          ? { backgroundColor: project.previewBg }
                                          : undefined
                                      }
                                      className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[84%] h-[80%] rounded-t-xl overflow-hidden shadow-2xl border border-white/15 transition-transform duration-500 group-hover:scale-[1.03] bg-neutral-200 dark:bg-neutral-900"
                                    >
                                      {project.videoSrc ? (
                                        <LazyLoopVideo
                                          src={withBase(project.videoSrc)}
                                          poster={withBase(project.src)}
                                          ariaLabel={pick(project.title, lang)}
                                          className="w-full h-full object-cover object-center"
                                        />
                                      ) : (
                                        <img
                                          src={withBase(project.src)}
                                          alt={pick(project.title, lang)}
                                          loading="lazy"
                                          decoding="async"
                                          className={`w-full h-full ${
                                            project.previewFit === 'contain'
                                              ? 'object-contain object-center px-1.5 py-2'
                                              : 'object-cover object-top'
                                          }`}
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
                      </>
                    )}

                    <div className="w-full h-[1px]" style={dashedX} />
                  </div>
                  </MobileCurtainBlock>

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
               2B. GITHUB CONTRIBUTIONS SECTION (Tommy Edition — Real GitHub Calendar)
               ================================================================ */}
            <section id="activity" className="bp-reveal w-full py-2 scroll-mt-16">
              <div className="px-4">
                <h2 data-bp="section" className="text-xl md:text-2xl font-bold tracking-tight">
                  <MobileCurtainReveal
                    text={lang === 'id' ? 'Kontribusi GitHub' : 'GitHub Contributions'}
                  />
                </h2>

                <MobileCurtainBlock className="mt-4">
                  <TommyContributionGraph lang={lang} />
                </MobileCurtainBlock>
              </div>
            </section>

            <div className="w-full h-[1px] my-4" style={dashedX} />

            {/* ================================================================
               3. SKILLS & TECHNOLOGIES SECTION
               ================================================================ */}
            <section id="skills" className="bp-reveal w-full py-2 scroll-mt-16">
              <div className="px-4">
                <h2 data-bp="section" className="text-xl md:text-2xl font-bold tracking-tight">
                  <MobileCurtainReveal
                    text={lang === 'id' ? 'Keahlian & Teknologi' : 'Skills & Technologies'}
                  />
                </h2>

                <div className="mt-4 space-y-4">
                  {blueprintSkillGroups.map((grp, idx) => (
                    <MobileCurtainBlock key={idx} delayMs={idx * 55}>
                      <h3 className="text-xs font-mono uppercase tracking-wider text-neutral-500 mb-2">
                        <MobileCurtainReveal text={pick(grp.group, lang)} />
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        {grp.skills.map((skill) => {
                          const IconComp = skill.icon;
                          return (
                            <div
                              key={skill.name}
                              className="flex items-center gap-2 px-2.5 py-1 text-xs rounded-md bg-neutral-100 dark:bg-neutral-800/80 border border-neutral-200/90 dark:border-neutral-800 hover:border-neutral-400 dark:hover:border-neutral-500 transition"
                            >
                              <IconComp className="w-3.5 h-3.5 shrink-0 text-neutral-700 dark:text-neutral-300" />
                              <span className="text-neutral-800 dark:text-neutral-200 font-medium">
                                {skill.name}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </MobileCurtainBlock>
                  ))}
                </div>
              </div>
            </section>

            <div className="w-full h-[1px] my-4" style={dashedX} />

            {/* ================================================================
               4. EDUCATION & CERTIFICATIONS SECTION (Text Credentials — Images in Highlights)
               ================================================================ */}
            <section id="education" className="bp-reveal w-full py-2 scroll-mt-16">
              <div className="px-4">
                <h2 className="text-xl md:text-2xl font-bold tracking-tight">
                  <MobileCurtainReveal
                    text={lang === 'id' ? 'Pendidikan & Sertifikasi' : 'Education & Certifications'}
                  />
                </h2>

                <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Left Card: Education */}
                  <MobileCurtainBlock className="h-full">
                    <div className="h-full p-4 rounded-lg border border-neutral-200/90 dark:border-neutral-800 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                            <MobileCurtainReveal
                              text={lang === 'id' ? 'Pendidikan Tinggi' : 'Higher Education'}
                            />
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

                      <div className="mt-3 pt-3 border-t border-neutral-200 dark:border-neutral-800">
                        <p className="text-[11px] font-mono uppercase tracking-wider text-neutral-500 mb-2">
                          {lang === 'id' ? 'Mata Kuliah Relevan' : 'Relevant Coursework'}
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {blueprintCoursework.map((course) => {
                            const label = pick(course, lang);
                            return (
                              <span
                                key={label}
                                className="px-2 py-1 text-[11px] rounded-md bg-neutral-100 dark:bg-neutral-800/80 border border-neutral-200/90 dark:border-neutral-800 text-neutral-800 dark:text-neutral-200 font-medium"
                              >
                                {label}
                              </span>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </MobileCurtainBlock>

                  {/* Right Card: Strictly 2 Professional Certifications (Text Only — No Duplicate Cert Image) */}
                  <MobileCurtainBlock className="h-full" delayMs={75}>
                    <div className="h-full p-4 rounded-lg border border-neutral-200/90 dark:border-neutral-800">
                      <h3 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                        <MobileCurtainReveal
                          text={lang === 'id' ? 'Sertifikasi Pelatihan' : 'Training Certifications'}
                        />
                      </h3>

                      <div className="mt-3 space-y-3 text-xs text-neutral-600 dark:text-neutral-400">
                        {blueprintCertifications.map((cert, idx) => (
                          <div
                            key={cert.id}
                            className={
                              idx === 0
                                ? 'pb-3 border-b border-neutral-200 dark:border-neutral-800'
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
                  </MobileCurtainBlock>
                </div>
              </div>
            </section>

            <div className="w-full h-[1px] my-4" style={dashedX} />

            {/* ================================================================
               5. HIGHLIGHTS SECTION (Continuous Left-Sliding Showcase Marquee)
               ================================================================ */}
            <section id="highlights" className="bp-reveal w-full py-2 scroll-mt-16">
              <div className="px-4 flex items-center justify-between gap-2">
                <h2 data-bp="section" className="text-xl md:text-2xl font-bold tracking-tight">
                  <MobileCurtainReveal text="Highlights" />
                </h2>
                <button
                  type="button"
                  onClick={() => navigateToView('highlights')}
                  className="inline-flex items-center gap-1 text-[11px] font-mono text-neutral-500 hover:text-neutral-900 dark:hover:text-white transition cursor-pointer"
                >
                  <span>{lang === 'id' ? 'Lihat Semua' : 'View All'}</span>
                  <ArrowUpRight className="w-3 h-3 shrink-0" />
                </button>
              </div>

              <MobileCurtainBlock>
                <div
                  data-highlights-marquee="true"
                  className="highlights-marquee-wrap relative mt-4 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_4%,black_96%,transparent)] sm:[mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]"
                >
                  <div className="highlights-marquee-track py-0.5">
                    {[0, 1].map((dupIndex) => (
                      <div
                        key={dupIndex}
                        aria-hidden={dupIndex === 1 ? 'true' : undefined}
                        className="flex items-stretch gap-3.5 sm:gap-4 pr-3.5 sm:pr-4 shrink-0"
                      >
                        {blueprintHighlights.map((item) => (
                          <div
                            key={`${dupIndex}-${item.id}`}
                            data-highlight-card={item.id}
                            onClick={() =>
                              openLightbox(withBase(item.image), pick(item.title, lang), item.badge)
                            }
                            className="group relative w-[258px] sm:w-[324px] shrink-0 aspect-[16/10] rounded-xl overflow-hidden border border-neutral-200/90 dark:border-neutral-800 cursor-zoom-in bg-neutral-100 dark:bg-neutral-900 shadow-[0_6px_20px_-14px_rgba(0,0,0,0.28)]"
                          >
                            <img
                              src={withBase(item.image)}
                              alt={pick(item.title, lang)}
                              draggable={false}
                              className="w-full h-full object-cover scale-[1.03] group-hover:scale-100 transition-transform duration-500 ease-out"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
                            <span className="absolute top-2.5 left-2.5 text-[9.5px] sm:text-[10px] font-mono uppercase tracking-wider px-2 sm:px-2.5 py-0.5 sm:py-1 rounded bg-black/75 text-white backdrop-blur-sm">
                              {item.badge}
                            </span>
                            <div className="absolute bottom-2.5 sm:bottom-3 left-3 sm:left-3.5 right-3 sm:right-3.5">
                              <h3 className="text-[11.5px] sm:text-[13px] font-semibold text-white leading-snug line-clamp-2">
                                {pick(item.title, lang)}
                              </h3>
                            </div>
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                </div>
              </MobileCurtainBlock>
            </section>

            <div className="w-full h-[1px] my-4" style={dashedX} />

            {/* ================================================================
               6. TENTANG DIRIKU SECTION (#movies — Films + Interactive 3D Bookshelf + Music)
               ================================================================ */}
            <section id="movies" className="bp-reveal relative w-full py-2 scroll-mt-16">
              <div className="px-4">
                <MemoriesFolder
                  lang={lang}
                  isDark={isDark}
                  withBase={withBase}
                  lenisRef={lenisRef}
                />
                <h2 data-bp="section" className="text-xl md:text-2xl font-bold tracking-tight">
                  <MobileCurtainReveal text={lang === 'id' ? 'Tentang Diriku' : 'About Me'} />
                </h2>

                {/* 1. Movies Poster Grid (Top) */}
                <div className="mt-4">
                  <div className="flex items-center justify-between mb-2.5">
                    <h3 className="text-xs font-mono uppercase tracking-wider text-neutral-500">
                      <MobileCurtainReveal
                        text={lang === 'id' ? 'Film & Serial Favorit' : 'Favorite Films & Series'}
                        delayMs={80}
                      />
                    </h3>
                    <button
                      type="button"
                      onClick={() => setShowAllMovies((prev) => !prev)}
                      className="text-[11px] font-mono text-neutral-500 hover:text-neutral-900 dark:hover:text-white hover:underline underline-offset-4 cursor-pointer"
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

                  <MobileCurtainBlock>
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
                  </MobileCurtainBlock>
                </div>

                {/* 2. Interactive 3D Bookshelf (Middle — Between Movies and Music) */}
                <Bookshelf3D lang={lang} withBase={withBase} />

                {/* 3. Music + Playable Apple Music Embed (Bottom) */}
                <div className="mt-7">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-xs font-mono uppercase tracking-wider text-neutral-500">
                      <MobileCurtainReveal text={lang === 'id' ? 'Musik' : 'Music'} />
                    </h3>
                    <a
                      href={nowPlaying.appleMusicUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] font-mono text-neutral-500 hover:text-neutral-900 dark:hover:text-white transition"
                    >
                      Apple Music <ArrowUpRight className="w-3 h-3" />
                    </a>
                  </div>

                  <MobileCurtainBlock>
                    <div className="p-4 rounded-2xl border border-neutral-200/90 dark:border-neutral-800 space-y-3">
                      <div className="flex flex-wrap gap-1.5">
                        {musicScenes.map((s) => (
                          <span
                            key={s.scene}
                            className="text-[11px] font-mono px-2.5 py-0.5 rounded-full border border-neutral-200/90 dark:border-neutral-800 text-neutral-600 dark:text-neutral-300"
                          >
                            {s.scene}
                          </span>
                        ))}
                      </div>

                      <div className="flex flex-wrap gap-1.5 items-center">
                        {visibleArtists.map((artist) => (
                          <span
                            key={artist}
                            className="text-xs px-2.5 py-1 rounded-md bg-neutral-100 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700"
                          >
                            {artist}
                          </span>
                        ))}
                        {allArtists.length > featuredArtists.length && (
                          <button
                            type="button"
                            onClick={() => setShowAllMusicArtists((prev) => !prev)}
                            className="text-xs px-2.5 py-1 rounded-md border border-neutral-200/90 dark:border-neutral-800 text-neutral-500 hover:text-neutral-900 dark:hover:text-white transition cursor-pointer"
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
                        <AppleMusicCard
                          trackId="home-sekian-terima-kasih"
                          title={nowPlaying.title}
                          artist={nowPlaying.artist}
                          coverSrc={withBase(nowPlaying.cover.replace(/^\//, ''))}
                          appleMusicUrl={nowPlaying.appleMusicUrl}
                          previewUrl={nowPlaying.previewUrl}
                          lang={lang}
                        />
                      </div>
                    </div>
                  </MobileCurtainBlock>
                </div>

                <div className="mt-6 flex justify-center">
                  <SoftPillButton onClick={() => navigateToView('anime')}>
                    {lang === 'id' ? 'Lebih tentangku' : 'More about me'}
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

        {/* Editorial Signature Footer (Full-Bleed Interactive Meadow Grass sits directly beneath column) */}
        <FooterBackground>
          <footer
            data-footer-upgraded="true"
            data-footer-view={view}
            className="footer-wave-trigger w-full pt-12 pb-6 sm:pb-8 text-xs text-neutral-500"
          >
            {(() => {
              const footerCopy = {
                home: {
                  kicker: lang === 'id' ? 'AKHIR HALAMAN' : 'END OF PAGE',
                  line1: lang === 'id' ? 'Makasih udah mampir,' : 'Thanks for scrolling,',
                  line2: lang === 'id' ? 'yuk bikin sesuatu yang seru.' : "let's build something fun.",
                  dot: false,
                },
                projects: {
                  kicker: lang === 'id' ? 'ARSIP PROYEK' : 'PROJECT ARCHIVE',
                  line1: lang === 'id' ? 'Tertarik sama proyeknya?' : 'Liked what you saw?',
                  line2:
                    lang === 'id'
                      ? 'yuk wujudkan proyek berikutnya.'
                      : "let's turn ideas into impact.",
                  dot: true,
                },
                'project-detail': {
                  kicker: lang === 'id' ? 'STUDI KASUS' : 'CASE STUDY',
                  line1: lang === 'id' ? 'Punya ide serupa?' : 'Got a similar challenge?',
                  line2:
                    lang === 'id'
                      ? 'mari diskusikan solusinya bersama.'
                      : "let's craft the solution together.",
                  dot: true,
                },
                experience: {
                  kicker: lang === 'id' ? 'PERJALANAN KARIER' : 'CAREER JOURNEY',
                  line1: lang === 'id' ? 'Siap untuk langkah berikutnya,' : 'Ready for the next chapter,',
                  line2:
                    lang === 'id'
                      ? 'mari bertumbuh dan berkarya bersama.'
                      : "let's grow and create together.",
                  dot: true,
                },
                highlights: {
                  kicker: lang === 'id' ? 'PENCAPAIAN & DAMPAK' : 'MILESTONES & IMPACT',
                  line1:
                    lang === 'id'
                      ? 'Setiap pencapaian jadi pijakan,'
                      : 'Every milestone is a stepping stone,',
                  line2: lang === 'id' ? 'masih banyak cerita ke depan.' : 'more chapters ahead.',
                  dot: true,
                },
                anime: {
                  kicker: lang === 'id' ? 'DI BALIK LAYAR' : 'BEHIND THE SCREEN',
                  line1:
                    lang === 'id'
                      ? 'Makasih udah kenal lebih dekat,'
                      : 'Thanks for getting to know me,',
                  line2:
                    lang === 'id'
                      ? 'selalu terbuka untuk ngobrol santai.'
                      : 'always down for a good chat.',
                  dot: true,
                },
                contact: {
                  kicker: lang === 'id' ? 'TERBUKA UNTUK PELUANG' : 'OPEN FOR OPPORTUNITIES',
                  line1:
                    lang === 'id'
                      ? 'Senang bisa terhubung,'
                      : 'Looking forward to hearing from you,',
                  line2:
                    lang === 'id'
                      ? 'mari mulai obrolan yang seru.'
                      : "let's start a conversation.",
                  dot: true,
                },
              }[view];

              return (
                <div className="px-4 sm:px-6 flex flex-col items-center text-center">
                  {/* Context-Aware Kicker */}
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-neutral-100/80 dark:bg-neutral-900/80 border border-neutral-200 dark:border-neutral-800 text-[10.5px] font-mono uppercase tracking-[0.14em] text-neutral-600 dark:text-neutral-400">
                    {footerCopy.dot ? (
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    ) : (
                      <FooterTommyBadge />
                    )}
                    <span>{footerCopy.kicker}</span>
                  </div>

                  {/* Editorial Display Closing Statement */}
                  <p className="mt-4 text-[24px] sm:text-[32px] font-semibold tracking-[-0.03em] leading-[1.15] text-neutral-950 dark:text-neutral-50">
                    {view === 'home' ? (
                      <>
                        <MobileCurtainReveal text={footerCopy.line1} />
                        <br />
                        <span className="hero-editorial-role font-normal text-[1.18em] text-neutral-800 dark:text-neutral-200">
                          <MobileCurtainReveal text={footerCopy.line2} delayMs={140} />
                        </span>
                      </>
                    ) : (
                      <>
                        {footerCopy.line1}
                        <br />
                        <span className="hero-editorial-role font-normal text-[1.18em] text-neutral-800 dark:text-neutral-200">
                          {footerCopy.line2}
                        </span>
                      </>
                    )}
                  </p>

                  {/* Interactive Utility Row (Context-Aware Per Page) */}
                  <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
                    {view === 'home' ? (
                      <>
                        <button
                          type="button"
                          data-footer-copy-email="true"
                          onClick={copyFooterEmail}
                          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 text-xs font-mono text-neutral-800 dark:text-neutral-200 hover:border-neutral-400 dark:hover:border-neutral-500 transition active:scale-[0.97] cursor-pointer shadow-2xs"
                        >
                          {copiedFooterEmail ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                              <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                                {lang === 'id' ? 'Email tersalin!' : 'Email copied!'}
                              </span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
                              <span>ravaelchessario@gmail.com</span>
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          data-back-to-top="true"
                          onClick={() => {
                            triggerHapticAndSound('tap');
                            scrollToTop();
                          }}
                          className="group inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-neutral-950 text-white dark:bg-neutral-100 dark:text-neutral-950 text-xs font-medium hover:opacity-90 transition active:scale-[0.96] cursor-pointer"
                        >
                          <ArrowUp className="w-3.5 h-3.5 shrink-0 transition-transform duration-300 group-hover:-translate-y-0.5" />
                          <span>{lang === 'id' ? 'Ke atas' : 'Back to top'}</span>
                        </button>
                      </>
                    ) : view === 'contact' ? (
                      <>
                        <button
                          type="button"
                          data-contact-footer-projects="true"
                          onClick={() => navigateToView('projects')}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 text-xs font-medium text-neutral-800 dark:text-neutral-200 hover:border-neutral-400 dark:hover:border-neutral-500 transition active:scale-[0.97] cursor-pointer shadow-2xs"
                        >
                          <span>{lang === 'id' ? 'Lihat Proyek' : 'View Projects'}</span>
                          <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                        </button>
                        <button
                          type="button"
                          data-contact-footer-home="true"
                          onClick={() => navigateToView('home')}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-neutral-950 text-white dark:bg-neutral-100 dark:text-neutral-950 text-xs font-medium hover:opacity-90 transition active:scale-[0.96] cursor-pointer"
                        >
                          <span>{lang === 'id' ? 'Kembali ke Beranda' : 'Back to Home'}</span>
                        </button>
                      </>
                    ) : view === 'projects' || view === 'project-detail' ? (
                      <>
                        <button
                          type="button"
                          onClick={() => navigateToView('contact')}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 text-xs font-medium text-neutral-800 dark:text-neutral-200 hover:border-neutral-400 dark:hover:border-neutral-500 transition active:scale-[0.97] cursor-pointer shadow-2xs"
                        >
                          <span>{lang === 'id' ? 'Hubungi Saya' : 'Get in Touch'}</span>
                          <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            navigateToView(view === 'project-detail' ? 'projects' : 'home')
                          }
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-neutral-950 text-white dark:bg-neutral-100 dark:text-neutral-950 text-xs font-medium hover:opacity-90 transition active:scale-[0.96] cursor-pointer"
                        >
                          <span>
                            {view === 'project-detail'
                              ? lang === 'id'
                                ? 'Semua Proyek'
                                : 'All Projects'
                              : lang === 'id'
                                ? 'Kembali ke Beranda'
                                : 'Back to Home'}
                          </span>
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => navigateToView('projects')}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 text-xs font-medium text-neutral-800 dark:text-neutral-200 hover:border-neutral-400 dark:hover:border-neutral-500 transition active:scale-[0.97] cursor-pointer shadow-2xs"
                        >
                          <span>{lang === 'id' ? 'Lihat Proyek' : 'View Projects'}</span>
                          <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                        </button>
                        <button
                          type="button"
                          onClick={() => navigateToView('contact')}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-neutral-950 text-white dark:bg-neutral-100 dark:text-neutral-950 text-xs font-medium hover:opacity-90 transition active:scale-[0.96] cursor-pointer"
                        >
                          <span>{lang === 'id' ? 'Hubungi Saya' : 'Get in Touch'}</span>
                        </button>
                      </>
                    )}
                  </div>

              {/* Divider */}
              <div className="w-full max-w-md h-[1px] my-6" style={dashedX} />

              {/* Navigation & Social Icons */}
              <div className="flex flex-wrap items-center justify-center gap-x-2 sm:gap-x-3 gap-y-2 text-[10.5px] sm:text-[11px] font-mono">
                <button
                  type="button"
                  onClick={() => navigateToView('home')}
                  className="hover:text-neutral-900 dark:hover:text-white cursor-pointer"
                >
                  {lang === 'id' ? 'Beranda' : 'Home'}
                </button>
                <span className="opacity-40">·</span>
                <button
                  type="button"
                  onClick={() => navigateToView('projects')}
                  className="hover:text-neutral-900 dark:hover:text-white cursor-pointer"
                >
                  {lang === 'id' ? 'Proyek' : 'Projects'}
                </button>
                <span className="opacity-40">·</span>
                <button
                  type="button"
                  onClick={() => navigateToView('highlights')}
                  className="hover:text-neutral-900 dark:hover:text-white cursor-pointer"
                >
                  Highlights
                </button>
                <span className="opacity-40">·</span>
                <button
                  type="button"
                  onClick={() => navigateToView('anime')}
                  className="hover:text-neutral-900 dark:hover:text-white cursor-pointer"
                >
                  {lang === 'id' ? 'Tentang Diriku' : 'About Me'}
                </button>
                <span className="opacity-40">·</span>
                <button
                  type="button"
                  onClick={() => navigateToView('contact')}
                  className="hover:text-neutral-900 dark:hover:text-white cursor-pointer"
                >
                  {lang === 'id' ? 'Kontak' : 'Contact'}
                </button>
              </div>

              <div className="mt-3.5 flex items-center justify-center gap-2">
                <a
                  href="https://www.linkedin.com/in/ravaelchessario/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn"
                  className="w-7 h-7 rounded-full inline-flex items-center justify-center bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white hover:border-neutral-400 dark:hover:border-neutral-600 transition"
                >
                  <FaLinkedin className="w-3.5 h-3.5" />
                </a>
                <a
                  href="https://www.instagram.com/ravaelchessario/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="w-7 h-7 rounded-full inline-flex items-center justify-center bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white hover:border-neutral-400 dark:hover:border-neutral-600 transition"
                >
                  <FaInstagram className="w-3.5 h-3.5" />
                </a>
                <a
                  href="https://x.com/youknwmynameis"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="X"
                  className="w-7 h-7 rounded-full inline-flex items-center justify-center bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white hover:border-neutral-400 dark:hover:border-neutral-600 transition"
                >
                  <FaXTwitter className="w-3.5 h-3.5" />
                </a>
                <a
                  href="https://www.tiktok.com/@youknwmynameis"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="TikTok"
                  className="w-7 h-7 rounded-full inline-flex items-center justify-center bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white hover:border-neutral-400 dark:hover:border-neutral-600 transition"
                >
                  <FaTiktok className="w-3.5 h-3.5" />
                </a>
                <a
                  href="https://discord.com/users/1181626131166802054"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Discord"
                  className="w-7 h-7 rounded-full inline-flex items-center justify-center bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white hover:border-neutral-400 dark:hover:border-neutral-600 transition"
                >
                  <FaDiscord className="w-3.5 h-3.5" />
                </a>
              </div>

              <div
                data-footer-copyright="true"
                className="mt-5 text-[11px] leading-relaxed text-neutral-500 dark:text-neutral-400"
              >
                <p>
                  Design &amp; Developed by{' '}
                  <a
                    href="https://github.com/ravaelchessario24"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-bold text-neutral-900 dark:text-neutral-100 hover:underline underline-offset-4 transition"
                  >
                    Ravael Chessario
                  </a>
                </p>
                <p className="mt-0.5 text-[10.5px] text-neutral-400 dark:text-neutral-500">
                  © 2026. All rights reserved
                </p>
              </div>

            </div>
              );
            })()}
          </footer>
        </FooterBackground>
      </div>

      {/* Full-Bleed Edge-to-Edge Interactive Meadow Grass (Far-Left to Far-Right Screen Edge) */}
      <InteractiveFooterGrass isDark={isDark} />

      {/* Soft Top Viewport Blur/Fade (Appears Smoothly When Scrolling Down, Hides at Top) */}
      <div
        aria-hidden="true"
        data-top-blur="true"
        data-hidden={!hasScrolledTop ? 'true' : 'false'}
        className="bp-top-blur"
      />

      {/* Soft Bottom Viewport Fade (Fixed Viewport Bottom Edge, Pointer-Events-None, Hides at Page Bottom) */}
      <div
        aria-hidden="true"
        data-bottom-blur="true"
        data-hidden={isAtBottom ? 'true' : 'false'}
        className="bp-bottom-blur"
      />

      {/* Redesigned Clean Apple Floating Mobile Pill Navbar */}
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
        onScrollToTop={scrollToTop}
        onOpenSearch={() => setCmdOpen(true)}
        withBase={withBase}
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
