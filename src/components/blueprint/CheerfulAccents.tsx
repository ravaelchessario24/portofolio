import React, { useCallback, useEffect, useRef, useState } from 'react';
import { triggerHapticAndSound } from '../../lib/feedback';
import { subscribeAudio, toggleTrackPreview } from '../../lib/audioPlayer';
import { type Lang } from './blueprintData';

export type BannerMood = 'sparkles' | 'fireflies' | 'confetti';

/* ==========================================================================
   1. BANNER MOOD PILL (Live WIB Greeting + Interactive Particle Switcher)
   ========================================================================== */
function getWibGreeting(lang: Lang): { label: string; icon: 'morning' | 'day' | 'sunset' | 'night' } {
  const now = new Date();
  // Convert to UTC+7 (WIB / Tangerang)
  const utcMs = now.getTime() + now.getTimezoneOffset() * 60000;
  const wibHour = new Date(utcMs + 7 * 3600000).getHours();

  if (wibHour >= 5 && wibHour < 11) {
    return {
      label: lang === 'id' ? 'Selamat pagi' : 'Good morning',
      icon: 'morning',
    };
  }
  if (wibHour >= 11 && wibHour < 15) {
    return {
      label: lang === 'id' ? 'Selamat siang' : 'Good afternoon',
      icon: 'day',
    };
  }
  if (wibHour >= 15 && wibHour < 18) {
    return {
      label: lang === 'id' ? 'Sore santai' : 'Golden hour',
      icon: 'sunset',
    };
  }
  return {
    label: lang === 'id' ? 'Mode malam' : 'Late night',
    icon: 'night',
  };
}

const MOOD_CYCLE: BannerMood[] = ['sparkles', 'fireflies', 'confetti'];

const MOOD_LABEL: Record<BannerMood, { id: string; en: string }> = {
  sparkles: { id: 'Bintang', en: 'Sparkles' },
  fireflies: { id: 'Kunang-kunang', en: 'Fireflies' },
  confetti: { id: 'Konfeti', en: 'Confetti' },
};

export function BannerMoodPill({
  lang,
  mood,
  onCycleMood,
}: {
  lang: Lang;
  mood: BannerMood;
  onCycleMood: (next: BannerMood) => void;
}) {
  const [greeting, setGreeting] = useState<{
    label: string;
    icon: 'morning' | 'day' | 'sunset' | 'night';
  } | null>(null);

  useEffect(() => {
    setGreeting(getWibGreeting(lang));
    const timer = window.setInterval(() => setGreeting(getWibGreeting(lang)), 60000);
    return () => window.clearInterval(timer);
  }, [lang]);

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    triggerHapticAndSound('switch');
    const nextIdx = (MOOD_CYCLE.indexOf(mood) + 1) % MOOD_CYCLE.length;
    onCycleMood(MOOD_CYCLE[nextIdx]);
  };

  return (
    <button
      type="button"
      data-banner-mood={mood}
      onClick={handleClick}
      title={
        lang === 'id'
          ? 'Klik untuk ganti efek partikel banner'
          : 'Click to switch banner particle mood'
      }
      className="group pointer-events-auto inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/32 hover:bg-black/48 backdrop-blur-md border border-white/20 text-[10.5px] font-mono text-white/95 shadow-[0_6px_18px_-8px_rgba(0,0,0,0.45)] transition-all duration-200 active:scale-[0.96] cursor-pointer"
    >
      <span className="inline-flex items-center justify-center w-3.5 h-3.5 text-amber-200 transition-transform duration-300 group-hover:rotate-12">
        {greeting?.icon === 'night' ? (
          <svg viewBox="0 0 16 16" fill="currentColor" className="w-3 h-3" aria-hidden="true">
            <path d="M12.7 10.6A5.6 5.6 0 0 1 5.4 3.3a5.8 5.8 0 1 0 7.3 7.3Z" />
          </svg>
        ) : (
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" className="w-3.5 h-3.5" aria-hidden="true">
            <circle cx="8" cy="8" r="2.7" fill="currentColor" stroke="none" />
            <path strokeLinecap="round" d="M8 1.8v1.4M8 12.8v1.4M1.8 8h1.4M12.8 8h1.4M3.6 3.6l1 1M11.4 11.4l1 1M12.4 3.6l-1 1M4.6 11.4l-1 1" />
          </svg>
        )}
      </span>
      <span className="hidden sm:inline">{greeting?.label ?? 'Tangerang WIB'}</span>
      <span className="hidden sm:inline opacity-45">·</span>
      <span className="text-white/85 group-hover:text-white transition-colors">
        {MOOD_LABEL[mood][lang]}
      </span>
    </button>
  );
}

/* ==========================================================================
   2. LEFT MARGIN COMPANION (Blueprint Scroll Ruler + 3 Personal Doodle Stickers)
   ========================================================================== */
interface StickerItem {
  id: 'coffee' | 'f1' | 'vinyl';
  note: { id: string; en: string };
  tilt: string;
  renderSvg: () => React.ReactNode;
}

const PERSONAL_STICKERS: StickerItem[] = [
  {
    id: 'coffee',
    note: { id: 'Bahan bakar ngoding', en: 'Iced coffee fueled' },
    tilt: '-rotate-[5deg]',
    renderSvg: () => (
      <svg viewBox="0 0 28 28" className="w-6 h-6" fill="none" aria-hidden="true">
        {/* Straw */}
        <path d="M16.5 3.5L14.5 11" stroke="#18181b" strokeWidth="1.8" strokeLinecap="round" className="dark:stroke-neutral-100" />
        {/* Cup lid */}
        <path d="M8 10.5C8 8.3 10.7 6.8 14 6.8C17.3 6.8 20 8.3 20 10.5H8Z" fill="#fafafa" stroke="#18181b" strokeWidth="1.5" className="dark:fill-neutral-800 dark:stroke-neutral-200" />
        {/* Cup body */}
        <path d="M8.5 10.5H19.5L18.1 23.2C18 24 17.3 24.5 16.5 24.5H11.5C10.7 24.5 10 24 9.9 23.2L8.5 10.5Z" fill="#fef3c7" stroke="#18181b" strokeWidth="1.5" strokeLinejoin="round" className="dark:fill-amber-950/60 dark:stroke-neutral-200" />
        {/* Coffee fill */}
        <path d="M9.5 15.5H18.5L17.8 22.8C17.7 23.3 17.2 23.6 16.6 23.6H11.4C10.8 23.6 10.3 23.3 10.2 22.8L9.5 15.5Z" fill="#92400e" />
        {/* Ice cubes */}
        <rect x="11" y="13" width="3" height="2.6" rx="0.6" transform="rotate(-8 11 13)" fill="#ffffff" fillOpacity="0.9" />
        <rect x="14.5" y="14.2" width="2.8" height="2.4" rx="0.6" transform="rotate(10 14.5 14.2)" fill="#ffffff" fillOpacity="0.85" />
      </svg>
    ),
  },
  {
    id: 'f1',
    note: { id: 'Max Verstappen #1 · Simply lovely!', en: 'Max Verstappen #1 · Simply lovely!' },
    tilt: 'rotate-[4deg]',
    renderSvg: () => (
      <svg viewBox="0 0 32 32" className="w-[26px] h-[26px]" fill="none" aria-hidden="true">
        {/* Crisp White Helmet Base Shell (Max Verstappen Signature White & Navy) */}
        <path
          d="M5.5 17.5C5.5 10.6 10.1 6 16.4 6C22.4 6 26.2 9.8 26.4 16L26.6 21C26.6 22.8 25.3 24 23.6 24H12.4C8.4 24 5.5 21.5 5.5 17.5Z"
          fill="#ffffff"
          stroke="#18181b"
          strokeWidth="1.5"
          strokeLinejoin="round"
          className="dark:stroke-neutral-200"
        />
        {/* Oracle Red Bull Deep Navy Crown & Rear Aero Fin */}
        <path
          d="M8.8 9.2C11.1 7.1 13.7 6.3 16.7 6.3C20.5 6.3 23.2 7.8 24.8 10.3L18.2 12.2L11.4 12.6L8.8 9.2Z"
          fill="#0f172a"
        />
        {/* Iconic Max Verstappen Dutch Orange Lion Crown Crest on Top */}
        <path
          d="M14.2 7.6L15.4 6.7L16.3 7.7L17.4 6.7L18.4 7.7L17.6 9.3H14.8L14.2 7.6Z"
          fill="#f97316"
        />
        {/* Dutch Orange & Racing Red Geometric Side Swooshes */}
        <path d="M7.2 14.4L14.6 13.4L13.1 16.2L6.6 17.1L7.2 14.4Z" fill="#f97316" />
        <path d="M6.8 17.6L13.4 16.8L15.2 19.3L8.2 20.1L6.8 17.6Z" fill="#ef4444" />
        {/* Red Bull Golden Sun Cheek Accent */}
        <circle cx="11.2" cy="21.3" r="1.45" fill="#facc15" />
        {/* Mirrored Orange-Gold Visor with Navy Trim */}
        <path
          d="M15.4 13.2H25.7C26.1 14.6 26.2 16 26 17.7H17C15.5 17.7 14.6 16.6 14.6 15.2V14.3C14.6 13.7 14.9 13.2 15.4 13.2Z"
          fill="#ea580c"
          stroke="#0f172a"
          strokeWidth="1.25"
        />
        {/* Visor Amber Highlight + Crisp Specular Glint */}
        <path d="M16.2 14.5H24.6L24.3 16.1H16.6L16.2 14.5Z" fill="#fbbf24" fillOpacity="0.82" />
        <path d="M17.2 14.6H21.6" stroke="#ffffff" strokeWidth="1.25" strokeLinecap="round" />
        {/* Chin Spoiler Accent */}
        <path d="M18.6 21.8H24.4" stroke="#0f172a" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 'vinyl',
    note: { id: 'Lagi muter LANY', en: 'On repeat: LANY' },
    tilt: '-rotate-[3deg]',
    renderSvg: () => (
      <svg viewBox="0 0 28 28" className="w-6 h-6" fill="none" aria-hidden="true">
        <circle cx="14" cy="14" r="9.5" fill="#18181b" stroke="#18181b" strokeWidth="1.4" className="dark:fill-neutral-900 dark:stroke-neutral-300" />
        <circle cx="14" cy="14" r="6.8" stroke="#ffffff" strokeOpacity="0.18" strokeWidth="0.9" />
        <circle cx="14" cy="14" r="4.8" stroke="#ffffff" strokeOpacity="0.14" strokeWidth="0.8" />
        <circle cx="14" cy="14" r="3.4" fill="#fb7185" />
        <circle cx="14" cy="14" r="1.1" fill="#ffffff" />
      </svg>
    ),
  },
];

export function LeftMarginCompanion({
  lang,
  withBase,
}: {
  lang: Lang;
  withBase: (p: string) => string;
}) {
  const [activeSticker, setActiveSticker] = useState<string | null>(null);
  const [poppedSticker, setPoppedSticker] = useState<string | null>(null);
  const [isVinylPlaying, setIsVinylPlaying] = useState(false);
  const [hideMusicHint, setHideMusicHint] = useState(false);
  const hideTimerRef = useRef<number>(0);
  const pctRef = useRef<HTMLSpanElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const vinylAnchorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    return subscribeAudio((state) => {
      setIsVinylPlaying(state.activeId === 'vibes-lany-stuck');
    });
  }, []);

  useEffect(() => {
    let rafId = 0;
    let lastPct = -1;
    let lastNearMemories = false;

    const update = () => {
      const scrollY = window.scrollY || document.documentElement.scrollTop || 0;
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      const pct = Math.max(0, Math.min(100, Math.round((scrollY / maxScroll) * 100)));

      if (pct !== lastPct) {
        lastPct = pct;
        if (pctRef.current) {
          pctRef.current.textContent = `${String(pct).padStart(2, '0')}%`;
        }
        if (barRef.current) {
          barRef.current.style.transform = `scaleY(${Math.max(0.08, pct / 100).toFixed(3)})`;
        }
      }

      // Fade out "maybe some music?" well before reaching the blue Memories folder to prevent any overlap
      const folderEl = document.querySelector<HTMLElement>('.mem-folder-anchor');
      const anchorEl = vinylAnchorRef.current;
      let nearMemories = false;
      if (folderEl && anchorEl) {
        const folderRect = folderEl.getBoundingClientRect();
        const anchorRect = anchorEl.getBoundingClientRect();
        if (folderRect.height > 0 && anchorRect.height > 0) {
          nearMemories = folderRect.top <= anchorRect.bottom + 140;
        }
      }
      if (nearMemories !== lastNearMemories) {
        lastNearMemories = nearMemories;
        setHideMusicHint(nearMemories);
      }
    };

    const onScroll = () => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        update();
      });
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      window.clearTimeout(hideTimerRef.current);
    };
  }, []);

  const handleStickerTap = (id: string) => {
    triggerHapticAndSound('tap');
    if (id === 'vinyl') {
      const fullStuckUrl = withBase('memories/audio/lany-ziva-stuck.mp3');
      toggleTrackPreview('vibes-lany-stuck', fullStuckUrl, { loop: true });
      setPoppedSticker(id);
      window.clearTimeout(hideTimerRef.current);
      hideTimerRef.current = window.setTimeout(() => {
        setPoppedSticker(null);
      }, 420);
      return;
    }
    setActiveSticker(id);
    setPoppedSticker(id);
    window.clearTimeout(hideTimerRef.current);
    hideTimerRef.current = window.setTimeout(() => {
      setPoppedSticker(null);
    }, 520);
  };

  const shouldHideMusicHint = hideMusicHint || isVinylPlaying;

  return (
    <div
      data-left-companion="true"
      className="fixed inset-0 z-30 pointer-events-none hidden lg:block"
    >
      <div
        data-bp="left-rail"
        className="absolute top-[22vh] right-[calc(82%+24px)] xl:right-[calc(74%+32px)] flex flex-col items-end gap-5 mt-3 pointer-events-auto"
      >
        {/* 1. Architectural Scroll Progress Ruler */}
        <div
          aria-label={lang === 'id' ? 'Progres gulir halaman' : 'Page scroll progress'}
          className="flex flex-col items-end gap-2 select-none"
        >
          <span
            ref={pctRef}
            className="text-[10px] font-mono font-semibold tracking-[0.16em] text-zinc-500 dark:text-zinc-500 tabular-nums"
          >
            00%
          </span>

          <div className="relative flex items-center gap-1.5 pr-0.5">
            {/* Subtle Architect Ruler Ticks */}
            <div className="flex flex-col justify-between h-[76px] py-[1px] items-end opacity-45">
              {[0, 1, 2, 3, 4, 5, 6].map((t) => (
                <span
                  key={t}
                  className={`block h-[1px] bg-zinc-400 dark:bg-zinc-600 ${
                    t % 3 === 0 ? 'w-2.5' : 'w-1.5'
                  }`}
                />
              ))}
            </div>

            {/* Vertical Track + GPU-Composited Progress Fill */}
            <div className="relative w-[3px] h-[76px] rounded-full bg-neutral-200 dark:bg-neutral-800 overflow-hidden">
              <div
                ref={barRef}
                className="absolute inset-0 rounded-full bg-neutral-900 dark:bg-neutral-100 origin-top will-change-transform"
                style={{ transform: 'scaleY(0.08)' }}
              />
            </div>
          </div>
        </div>

        {/* 2. Cheerful Mini Personal Doodle Stickers */}
        <div className="flex flex-col items-end gap-2.5 pt-2">
          <span className="text-[9.5px] font-mono uppercase tracking-[0.16em] text-zinc-400 dark:text-zinc-600 select-none">
            {lang === 'id' ? 'VIBE' : 'VIBES'}
          </span>

          <div className="flex flex-col items-end gap-2">
            {PERSONAL_STICKERS.map((sticker) => {
              const isVinyl = sticker.id === 'vinyl';
              const isOpen = !isVinyl && activeSticker === sticker.id;
              const isPop = poppedSticker === sticker.id;
              return (
                <div
                  key={sticker.id}
                  ref={isVinyl ? vinylAnchorRef : undefined}
                  className="relative flex items-center justify-end"
                  onMouseEnter={() => {
                    if (!isVinyl) setActiveSticker(sticker.id);
                  }}
                  onMouseLeave={() => {
                    if (!isVinyl) setActiveSticker(null);
                  }}
                >
                  {/* Floating Note Chip on Left (Suppressed for Vinyl — click vinyl directly plays LANY ft. Ziva Magnolya - Stuck) */}
                  {!isVinyl && (
                    <span
                      className={`pointer-events-none absolute right-full top-1/2 -translate-y-1/2 mr-2 px-2 py-1 rounded-md text-[10px] font-mono whitespace-nowrap bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-200 shadow-xs transition-all duration-200 ${
                        isOpen
                          ? 'opacity-100 translate-x-0'
                          : 'opacity-0 translate-x-1.5'
                      }`}
                    >
                      {sticker.note[lang]}
                    </span>
                  )}

                  {/* Handwritten "maybe some music?" + Looped Arrow (Matches "hey, that's me!", auto-hides before Memories folder) */}
                  {isVinyl && (
                    <div
                      aria-hidden="true"
                      data-music-hint="true"
                      data-music-hint-hidden={shouldHideMusicHint ? 'true' : 'false'}
                      className={`pointer-events-none select-none hidden xl:inline-flex items-end gap-1.5 absolute right-full top-1/2 -translate-y-[36%] mr-2.5 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        shouldHideMusicHint
                          ? 'opacity-0 -translate-x-2 scale-[0.96]'
                          : 'opacity-100 translate-x-0 scale-100'
                      }`}
                    >
                      <span className="hey-caption-reveal font-handwritten text-[16.5px] font-medium leading-none text-neutral-500 dark:text-neutral-400 whitespace-nowrap pb-0.5">
                        {lang === 'id' ? 'dengerin lagu dulu?' : 'maybe some music?'}
                      </span>
                      <svg
                        viewBox="0 0 68 28"
                        fill="none"
                        className="w-[46px] h-[20px] text-neutral-500/80 dark:text-neutral-400/80 shrink-0 -translate-y-[1px]"
                      >
                        <g transform="translate(68 0) scale(-1 1)">
                          <path
                            className="hey-arrow-path"
                            d="M64 21C49 23 36 18 35 10.5C34.3 5.5 39.5 4.2 42 7.5C44.8 11.2 39.5 18 28 17.5C18.5 17 11 12.5 5 7.5"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                          <path
                            className="hey-arrow-head"
                            d="M11.5 6.8L4.5 7.2L6.6 13.8"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </g>
                      </svg>
                    </div>
                  )}

                  {/* Compact Stacked Variant for Medium Desktop (lg: 1024px-1279px) */}
                  {isVinyl && (
                    <div
                      aria-hidden="true"
                      className={`pointer-events-none select-none flex xl:hidden flex-col items-end gap-0.5 absolute top-full right-0.5 mt-1.5 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        shouldHideMusicHint
                          ? 'opacity-0 translate-y-1 scale-[0.96]'
                          : 'opacity-100 translate-y-0 scale-100'
                      }`}
                    >
                      <svg
                        viewBox="0 0 28 32"
                        fill="none"
                        className="w-[20px] h-[22px] text-neutral-500/80 dark:text-neutral-400/80 mr-2"
                      >
                        <path
                          className="hey-arrow-path"
                          d="M6 29C8 21 15 19 18 14C20 10.5 16 8.5 14 11C12 13.5 16 17 20 12C22 9.5 22 6 20 3"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <path
                          className="hey-arrow-head"
                          d="M16 5.5L20.5 2.5L23 7"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                      <span className="hey-caption-reveal font-handwritten text-[14.5px] font-medium leading-none text-neutral-500 dark:text-neutral-400 whitespace-nowrap">
                        {lang === 'id' ? 'dengerin lagu dulu?' : 'maybe some music?'}
                      </span>
                    </div>
                  )}

                  <button
                    type="button"
                    data-sticker={sticker.id}
                    data-vinyl-playing={isVinyl && isVinylPlaying ? 'true' : undefined}
                    onClick={() => handleStickerTap(sticker.id)}
                    aria-label={
                      isVinyl
                        ? isVinylPlaying
                          ? 'Pause LANY ft. Ziva Magnolya - Stuck'
                          : 'Play LANY ft. Ziva Magnolya - Stuck'
                        : sticker.note[lang]
                    }
                    className={`cheerful-sticker w-10 h-10 rounded-xl bg-white dark:bg-neutral-900 border shadow-[0_6px_16px_-8px_rgba(0,0,0,0.22)] flex items-center justify-center cursor-pointer transition-all duration-300 hover:scale-110 hover:rotate-0 active:scale-95 ${
                      isVinyl && isVinylPlaying
                        ? 'border-neutral-900 dark:border-neutral-100 ring-2 ring-neutral-900/12 dark:ring-white/18 rotate-0'
                        : `border-neutral-200/90 dark:border-neutral-800 ${sticker.tilt}`
                    } ${isPop ? 'cheerful-sticker-pop' : ''}`}
                  >
                    <span
                      className={
                        isVinyl && isVinylPlaying
                          ? 'inline-flex animate-[spin_4s_linear_infinite]'
                          : 'inline-flex'
                      }
                    >
                      {sticker.renderSvg()}
                    </span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ==========================================================================
   3. RIGHT MARGIN WAVE / HIGH-FIVE COUNTER (Beneath INDEX Navbar)
   ========================================================================== */
const WAVE_REPLIES = {
  id: ['Halo juga!', 'Makasih udah mampir!', 'High-five!', 'Semangat hari ini!'],
  en: ['Hi right back!', 'Thanks for visiting!', 'High-five!', 'Have a great day!'],
};

const CONFETTI_ANGLES = [
  { tx: '-26px', ty: '-22px', color: '#f59e0b' },
  { tx: '24px', ty: '-24px', color: '#38bdf8' },
  { tx: '-30px', ty: '4px', color: '#fb7185' },
  { tx: '30px', ty: '6px', color: '#10b981' },
  { tx: '-14px', ty: '-30px', color: '#18181b' },
  { tx: '14px', ty: '-28px', color: '#facc15' },
  { tx: '-18px', ty: '20px', color: '#60a5fa' },
  { tx: '20px', ty: '18px', color: '#f97316' },
];

export function RightWaveWidget({ lang }: { lang: Lang }) {
  const [count, setCount] = useState<number>(24);
  const [burstKey, setBurstKey] = useState<number>(0);
  const [reply, setReply] = useState<string | null>(null);
  const replyTimerRef = useRef<number>(0);
  const burstTimerRef = useRef<number>(0);

  useEffect(() => {
    try {
      const saved = Number(localStorage.getItem('ravael_wave_count') || '24');
      if (Number.isFinite(saved) && saved >= 24) setCount(saved);
    } catch {}
    return () => {
      window.clearTimeout(replyTimerRef.current);
      window.clearTimeout(burstTimerRef.current);
    };
  }, []);

  const handleWave = useCallback(() => {
    triggerHapticAndSound('tap');
    setCount((prev) => {
      const next = prev + 1;
      try {
        localStorage.setItem('ravael_wave_count', String(next));
      } catch {}
      const list = WAVE_REPLIES[lang];
      setReply(list[next % list.length]);
      return next;
    });
    setBurstKey((k) => k + 1);
    window.clearTimeout(burstTimerRef.current);
    burstTimerRef.current = window.setTimeout(() => setBurstKey(0), 720);
    window.clearTimeout(replyTimerRef.current);
    replyTimerRef.current = window.setTimeout(() => setReply(null), 2200);
  }, [lang]);

  return (
    <div className="mt-5 pt-4 border-t border-neutral-200/90 dark:border-neutral-800 flex flex-col items-start gap-2">
      <div className="relative">
        <button
          type="button"
          data-bp="wave"
          data-wave-btn="true"
          onClick={handleWave}
          className="group relative inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-neutral-50 hover:bg-neutral-100 dark:bg-neutral-900 dark:hover:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-[11.5px] font-medium text-neutral-800 dark:text-neutral-200 shadow-2xs transition-all duration-200 active:scale-[0.94] cursor-pointer"
        >
          <svg
            viewBox="0 0 20 20"
            className="w-3.5 h-3.5 text-amber-500 transition-transform duration-300 group-hover:rotate-[18deg] origin-bottom-right shrink-0"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M12.5 5.5V3.8a1.2 1.2 0 1 1 2.4 0v5.7" />
            <path d="M10.1 5V2.8a1.2 1.2 0 1 1 2.4 0v4.2" />
            <path d="M7.7 6V4.2a1.2 1.2 0 1 1 2.4 0v3.3" />
            <path d="M7.7 9.5V7.8a1.2 1.2 0 1 0-2.4 0v4.1c0 3 2.3 5.3 5.2 5.3 2.8 0 4.8-2.1 4.8-5.1V8.4a1.2 1.2 0 1 0-2.4 0" />
          </svg>
          <span>{lang === 'id' ? 'Sapa' : 'Say Hi'}</span>
          <span
            data-wave-count={count}
            className="font-mono text-[10.5px] px-1.5 py-[1px] rounded-full bg-neutral-200/80 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 tabular-nums"
          >
            {count}
          </span>
        </button>

        {/* Micro Pixel Confetti Burst on Click */}
        {burstKey > 0 && (
          <span
            key={burstKey}
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2"
          >
            {CONFETTI_ANGLES.map((dot, i) => (
              <span
                key={i}
                className="wave-confetti-dot"
                style={
                  {
                    backgroundColor: dot.color,
                    '--tx': dot.tx,
                    '--ty': dot.ty,
                  } as React.CSSProperties
                }
              />
            ))}
          </span>
        )}
      </div>

      {/* Cheerful Micro-Reply Toast */}
      <span
        aria-live="polite"
        className={`text-[10.5px] font-mono text-neutral-500 dark:text-neutral-400 transition-all duration-200 ${
          reply ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-1 pointer-events-none'
        }`}
      >
        {reply || ' '}
      </span>
    </div>
  );
}

/* ==========================================================================
   4. CHEERFUL HAND-DRAWN UNDERLINE KEYWORD (Hero Bio Micro-Highlight)
   ========================================================================== */
export function CheerfulKeyword({
  children,
  tone = 'amber',
}: {
  children: React.ReactNode;
  tone?: 'amber' | 'sky' | 'emerald';
}) {
  const strokeClass =
    tone === 'amber'
      ? 'text-amber-400/85 dark:text-amber-400/75'
      : tone === 'sky'
        ? 'text-sky-400/85 dark:text-sky-400/75'
        : 'text-emerald-400/85 dark:text-emerald-400/75';

  return (
    <span className="cheerful-kw group/kw relative inline-block font-medium text-neutral-900 dark:text-neutral-100 whitespace-nowrap">
      <span className="relative z-10">{children}</span>
      <svg
        aria-hidden="true"
        viewBox="0 0 120 10"
        preserveAspectRatio="none"
        className={`cheerful-kw-line pointer-events-none absolute left-0 -bottom-[2px] w-full h-[6px] ${strokeClass}`}
      >
        <path
          d="M2 7.2C26 3.6 58 2.4 86 5.4C100 6.8 111 6.4 118 4.4"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}

/* ==========================================================================
   5. ANIMATED PIXEL GLOBE INDONESIA + WAVING PIXEL MERAH PUTIH FLAG (Footer)
   ========================================================================== */
// 36x18 simplified equirectangular world bitmap (10deg/cell, lon -180..+170, lat +85..-85)
// 0 = ocean, 1 = continent, 2 = Indonesian Archipelago (Sumatra, Java, Kalimantan, Sulawesi, Papua), 3 = Tangerang/Java beacon
const PIXEL_WORLD_MAP: string[] = [
  '000000000000000000000000000000000000',
  '000011111000000110001111111111110000',
  '001111111100001110011111111111111100',
  '000111111100000001111111111111111000',
  '000011111000000001111111111111100000',
  '000001110000000011111111111111000000',
  '000000110000000011111111111110000000',
  '000000011000000011111100111100000000',
  '000000001100000001111100012020200000',
  '000000001110000000111100002222222000',
  '000000001111000000111000000232202200',
  '000000000111000000011000000000111100',
  '000000000110000000010000000001111100',
  '000000000100000000000000000000111000',
  '000000000100000000000000000000000000',
  '000000000000000000000000000000000000',
  '000000000000000000000000000000000000',
  '000000000000000000000000000000000000',
];

function PixelGlobeIndonesia({ isDark }: { isDark: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const hoveredRef = useRef(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const SIZE = 24;
    const CX = 11.5;
    const CY = 11.5;
    const R = 9.8;
    const INDONESIA_LON = 113; // Centers Indonesian archipelago dead-center!

    let rotDeg = INDONESIA_LON;
    let tick = 0;
    let rafId = 0;
    let lastDraw = 0;

    const drawGlobe = (lonCenter: number, pulseOn: boolean) => {
      ctx.clearRect(0, 0, SIZE, SIZE);

      for (let py = 0; py < SIZE; py++) {
        for (let px = 0; px < SIZE; px++) {
          const dx = px - CX;
          const dy = py - CY;
          const dist = Math.sqrt(dx * dx + dy * dy);

          // Crisp 1-pixel circular rim border
          if (dist > R + 0.9) continue;
          if (dist >= R - 0.15) {
            ctx.fillStyle = isDark ? '#52525b' : '#27272a';
            ctx.fillRect(px, py, 1, 1);
            continue;
          }

          const nx = dx / R;
          const ny = dy / R;
          const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));

          // Subtle upper-left Lambertian pixel shading
          const light = Math.max(0, nx * -0.45 + ny * -0.45 + nz * 0.82);

          // Project pixel onto world equirectangular grid
          const lon = ((lonCenter + (Math.atan2(nx, nz) * 180) / Math.PI) % 360 + 540) % 360 - 180;
          const lat = -(Math.asin(Math.max(-1, Math.min(1, ny))) * 180) / Math.PI;

          const gx = Math.floor(((lon + 180) / 360) * 36) % 36;
          const gy = Math.max(0, Math.min(17, Math.floor(((90 - lat) / 180) * 18)));
          const cell = PIXEL_WORLD_MAP[gy]?.[gx] ?? '0';

          let color: string;
          if (cell === '3') {
            // Tangerang / Java pulsing Indonesian Red beacon
            color = pulseOn ? '#ef4444' : '#fca5a5';
          } else if (cell === '2') {
            // Indonesian archipelago highlighted bright emerald
            color = light > 0.55 ? '#34d399' : '#10b981';
          } else if (cell === '1') {
            // Rest of world landmasses in architectural muted sage/green
            color = isDark
              ? light > 0.5
                ? '#4ade80'
                : '#15803d'
              : light > 0.5
                ? '#86efac'
                : '#4ade80';
          } else {
            // Ocean with spherical day/shadow bands
            if (isDark) {
              color = light > 0.7 ? '#2563eb' : light > 0.4 ? '#1e3a8a' : '#172554';
            } else {
              color = light > 0.72 ? '#dbeafe' : light > 0.42 ? '#93c5fd' : '#60a5fa';
            }
          }

          ctx.fillStyle = color;
          ctx.fillRect(px, py, 1, 1);
        }
      }
    };

    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    drawGlobe(INDONESIA_LON, true);
    if (prefersReduced) return;

    const loop = (ts: number) => {
      rafId = requestAnimationFrame(loop);
      if (ts - lastDraw < 110) return; // Crisp retro ~9fps pixel rotation
      lastDraw = ts;
      tick += 1;
      if (hoveredRef.current) {
        // Gently ease back toward Indonesia when hovered
        const diff = ((INDONESIA_LON - rotDeg + 540) % 360) - 180;
        rotDeg += diff * 0.22;
      } else {
        rotDeg = (rotDeg + 2.4) % 360;
      }
      drawGlobe(rotDeg, tick % 6 < 4);
    };
    rafId = requestAnimationFrame(loop);

    return () => cancelAnimationFrame(rafId);
  }, [isDark]);

  return (
    <canvas
      ref={canvasRef}
      width={24}
      height={24}
      data-pixel-globe="indonesia"
      onMouseEnter={() => {
        hoveredRef.current = true;
      }}
      onMouseLeave={() => {
        hoveredRef.current = false;
      }}
      aria-label="Animated Pixel Globe centered on Indonesia"
      className="w-10 h-10 shrink-0 block"
      style={{ imageRendering: 'pixelated' }}
    />
  );
}

function PixelIndonesiaFlag() {
  const columns = [0, 1, 2, 3, 4, 5, 6, 7];
  return (
    <svg
      viewBox="0 0 22 18"
      width="32"
      height="26"
      shapeRendering="crispEdges"
      data-pixel-flag="indonesia"
      aria-label="Waving Pixel Indonesian Flag"
      className="shrink-0 overflow-visible block"
    >
      {/* Sleek Pixel Flagpole */}
      <rect x="2" y="1" width="2" height="2" fill="#f59e0b" />
      <rect x="2" y="3" width="2" height="14" className="fill-neutral-500 dark:fill-neutral-400" />
      <rect x="1" y="16" width="4" height="1" className="fill-neutral-700 dark:fill-neutral-300" />

      {/* Waving 8-column Merah Putih Pixel Cloth */}
      {columns.map((col) => {
        const x = 4 + col * 2;
        return (
          <g
            key={col}
            className="pixel-flag-col"
            style={{ animationDelay: `${col * 95}ms` }}
          >
            {/* Top Border Shadow */}
            <rect x={x} y="3" width="2" height="1" fill="#b91c1c" />
            {/* Merah (Red Top Half) */}
            <rect x={x} y="4" width="2" height="4" fill={col % 3 === 1 ? '#dc2626' : '#ef4444'} />
            {/* Putih (White Bottom Half) */}
            <rect x={x} y="8" width="2" height="4" fill={col % 3 === 1 ? '#f1f5f9' : '#ffffff'} />
            {/* Subtle Bottom Outline for Light Mode Contrast */}
            <rect x={x} y="12" width="2" height="1" className="fill-neutral-300 dark:fill-neutral-600" />
          </g>
        );
      })}
    </svg>
  );
}

export function IndonesiaPixelSignature({
  lang,
  isDark,
}: {
  lang: Lang;
  isDark: boolean;
}) {
  return (
    <div
      data-indonesia-signature="true"
      className="mt-5 inline-flex items-center gap-3 px-3.5 py-2 rounded-2xl bg-white/85 dark:bg-neutral-900/85 border border-neutral-200/90 dark:border-neutral-800 shadow-[0_6px_20px_-10px_rgba(0,0,0,0.18)]"
    >
      <PixelGlobeIndonesia isDark={isDark} />

      <div className="h-7 w-[1px] bg-neutral-200 dark:bg-neutral-800" />

      <div className="flex flex-col items-start text-left">
        <div className="flex items-center gap-2">
          <PixelIndonesiaFlag />
          <div className="leading-tight">
            <span className="block text-[10.5px] font-mono font-semibold tracking-[0.12em] uppercase text-neutral-900 dark:text-neutral-100">
              Indonesia
            </span>
            <span className="inline-flex items-center gap-1.5 text-[10px] font-mono text-neutral-500 dark:text-neutral-400">
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500" />
              {lang === 'id' ? 'Tangerang · WIB' : 'Tangerang · UTC+7'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

