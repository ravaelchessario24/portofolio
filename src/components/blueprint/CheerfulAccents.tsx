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
   2. LEFT MARGIN COMPANION (Blueprint Scroll Ruler + Redesigned Vinyl Player with Default Tommy)
   ========================================================================== */
const VINYL_FOLLOWUP_LINES: Record<Lang, string[]> = {
  en: ['Hi, maybe some music?', 'Hi, want some tunes?', 'Hi, press play anytime~'],
  id: ['Hai, dengerin lagu?', 'Hai, mau ditemenin musik?', 'Hai, klik piringannya yuk~'],
};

/** Exact 1:1 pixel sprite matching default PeekingTommySvg in ProfileCatPet.tsx */
function DefaultTommyPixels({ happy = false, wavingPaw = false }: { happy?: boolean; wavingPaw?: boolean }) {
  return (
    <>
      {/* Ear Tips */}
      <rect x="1" y="0" width="3" height="2" fill="#3a2a1f" />
      <rect x="14" y="0" width="3" height="2" fill="#3a2a1f" />

      {/* Pink Inner Ears */}
      <rect x="1" y="2" width="1" height="2" fill="#3a2a1f" />
      <rect x="2" y="2" width="2" height="2" fill="#f4a6b8" />
      <rect x="4" y="2" width="1" height="2" fill="#3a2a1f" />

      <rect x="13" y="2" width="1" height="2" fill="#3a2a1f" />
      <rect x="14" y="2" width="2" height="2" fill="#f4a6b8" />
      <rect x="16" y="2" width="1" height="2" fill="#3a2a1f" />

      {/* Top Head Outline (with exact pink ear edge pixels) */}
      <rect x="1" y="4" width="1" height="1" fill="#3a2a1f" />
      <rect x="2" y="4" width="2" height="1" fill="#f2a65a" />
      <rect x="4" y="4" width="1" height="1" fill="#f4a6b8" />
      <rect x="5" y="4" width="8" height="1" fill="#3a2a1f" />
      <rect x="13" y="4" width="1" height="1" fill="#f4a6b8" />
      <rect x="14" y="4" width="2" height="1" fill="#f2a65a" />
      <rect x="16" y="4" width="1" height="1" fill="#3a2a1f" />

      {/* Forehead + Tabby Stripes + Cream Blaze */}
      <rect x="1" y="5" width="1" height="2" fill="#3a2a1f" />
      <rect x="2" y="5" width="4" height="2" fill="#f2a65a" />
      <rect x="6" y="5" width="1" height="2" fill="#d98334" />
      <rect x="7" y="5" width="4" height="2" fill="#fffaf2" />
      <rect x="11" y="5" width="1" height="2" fill="#d98334" />
      <rect x="12" y="5" width="4" height="2" fill="#f2a65a" />
      <rect x="16" y="5" width="1" height="2" fill="#3a2a1f" />

      {/* Eye Band */}
      <rect x="1" y="7" width="1" height="2" fill="#3a2a1f" />
      <rect x="2" y="7" width="2" height="2" fill="#f2a65a" />
      <rect x="7" y="7" width="4" height="2" fill="#fffaf2" />
      <rect x="14" y="7" width="2" height="2" fill="#f2a65a" />
      <rect x="16" y="7" width="1" height="2" fill="#3a2a1f" />

      {happy ? (
        <>
          <rect x="4" y="7" width="3" height="2" fill="#f2a65a" />
          <rect x="5" y="7" width="1" height="1" fill="#3a2a1f" />
          <rect x="4" y="8" width="1" height="1" fill="#3a2a1f" />
          <rect x="6" y="8" width="1" height="1" fill="#3a2a1f" />

          <rect x="11" y="7" width="3" height="2" fill="#f2a65a" />
          <rect x="12" y="7" width="1" height="1" fill="#3a2a1f" />
          <rect x="11" y="8" width="1" height="1" fill="#3a2a1f" />
          <rect x="13" y="8" width="1" height="1" fill="#3a2a1f" />
        </>
      ) : (
        <>
          <rect x="4" y="7" width="3" height="2" fill="#e9a23b" />
          <rect x="5" y="7" width="1" height="2" fill="#3a2a1f" />
          <rect x="11" y="7" width="3" height="2" fill="#e9a23b" />
          <rect x="12" y="7" width="1" height="2" fill="#3a2a1f" />
        </>
      )}

      {/* Cheeks + Full Pink Nose + Little White Paws */}
      <rect x="1" y="9" width="1" height="2" fill="#3a2a1f" />
      <rect x="2" y="9" width="2" height="1" fill="#f2a65a" />
      <rect x="2" y="10" width="2" height="1" fill="#fffaf2" />
      <rect x="4" y="9" width="3" height="2" fill={happy ? '#fda4af' : '#fbe1c7'} />
      <rect x="7" y="9" width="1" height="2" fill="#fffaf2" />
      <rect x="8" y="9" width="2" height="2" fill="#f4a6b8" />
      <rect x="10" y="9" width="1" height="2" fill="#fffaf2" />
      <rect x="11" y="9" width="3" height="2" fill={happy ? '#fda4af' : '#fbe1c7'} />
      <rect x="14" y="9" width="2" height="1" fill="#f2a65a" />
      <rect x="14" y="10" width="2" height="1" fill="#fffaf2" />
      <rect x="16" y="9" width="1" height="2" fill="#3a2a1f" />

      {wavingPaw && (
        <>
          <rect x="-1" y="6" width="2" height="3" fill="#fffaf2" />
          <rect x="-2" y="6" width="1" height="3" fill="#3a2a1f" />
          <rect x="-1" y="5" width="2" height="1" fill="#3a2a1f" />
          <rect x="-1" y="7" width="1" height="1" fill="#f4a6b8" />
        </>
      )}
    </>
  );
}

function VinylTommyCenterSvg() {
  return (
    <g>
      {/* Spinning miniature Default Tommy pixel disc replacing the terracotta vinyl center while playing */}
      <circle cx="24" cy="24" r="7.2" fill="#fffaf2" />
      <g transform="translate(18.6, 20.5) scale(0.6)" shapeRendering="crispEdges">
        <DefaultTommyPixels happy />
      </g>
    </g>
  );
}

function VinylPerchedTommySvg({ happy }: { happy: boolean }) {
  return (
    <svg
      viewBox="0 0 18 11"
      width="32"
      height="20"
      shapeRendering="crispEdges"
      className="block overflow-visible tommy-smile-bob"
      aria-hidden="true"
    >
      <DefaultTommyPixels happy={happy} />
    </svg>
  );
}

export function LeftMarginCompanion({
  lang,
  withBase,
}: {
  lang: Lang;
  withBase: (p: string) => string;
}) {
  const [poppedVinyl, setPoppedVinyl] = useState(false);
  const [isVinylPlaying, setIsVinylPlaying] = useState(false);
  const [audioProgress, setAudioProgress] = useState(0);
  const [hideTommyBubble, setHideTommyBubble] = useState(false);
  const [isVinylHovered, setIsVinylHovered] = useState(false);
  const [promptVisible, setPromptVisible] = useState(false);
  const [promptIdx, setPromptIdx] = useState(0);
  const hideTimerRef = useRef<number>(0);
  const pctRef = useRef<HTMLSpanElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const vinylAnchorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    return subscribeAudio((state) => {
      const playing = state.activeId === 'vibes-lany-stuck';
      setIsVinylPlaying(playing);
      setAudioProgress(playing ? state.progress : 0);
    });
  }, []);

  // Periodic gentle follow-up cadence for "Hi, maybe some music?" with calm silent pauses in between
  useEffect(() => {
    if (isVinylPlaying) {
      setPromptVisible(false);
      return;
    }

    let showTimer = 0;
    let hideTimer = 0;
    let cancelled = false;

    const runCycle = (delayBeforeShow: number, isFirst: boolean) => {
      showTimer = window.setTimeout(() => {
        if (cancelled) return;
        if (!isFirst) {
          setPromptIdx((prev) => (prev + 1) % VINYL_FOLLOWUP_LINES.en.length);
        }
        setPromptVisible(true);
        hideTimer = window.setTimeout(() => {
          if (cancelled) return;
          setPromptVisible(false);
          runCycle(15000, false);
        }, 4200);
      }, delayBeforeShow);
    };

    // Wait briefly after intro/mount, greet with "Hi, maybe some music?", pause 15s, then follow up gently
    runCycle(1400, true);

    return () => {
      cancelled = true;
      window.clearTimeout(showTimer);
      window.clearTimeout(hideTimer);
    };
  }, [isVinylPlaying]);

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

      // Hide Tommy's speech bubble well before approaching the blue Memories folder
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
        setHideTommyBubble(nearMemories);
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

  const handleVinylTap = () => {
    triggerHapticAndSound('tap');
    const fullStuckUrl = withBase('memories/audio/lany-ziva-stuck.mp3');
    toggleTrackPreview('vibes-lany-stuck', fullStuckUrl, { loop: true });
    setPoppedVinyl(true);
    window.clearTimeout(hideTimerRef.current);
    hideTimerRef.current = window.setTimeout(() => {
      setPoppedVinyl(false);
    }, 380);
  };

  // Outer progress ring geometry (radius 21.5 -> circumference ~135.09)
  const ringRadius = 21.5;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const displayProgress = isVinylPlaying ? Math.max(0.14, audioProgress) : 0;
  const ringDashOffset = ringCircumference * (1 - displayProgress);
  const showBubbleNow = !isVinylPlaying && !hideTommyBubble && (promptVisible || isVinylHovered);
  const activePromptText = isVinylHovered
    ? VINYL_FOLLOWUP_LINES[lang][0]
    : VINYL_FOLLOWUP_LINES[lang][promptIdx % VINYL_FOLLOWUP_LINES[lang].length];

  return (
    <div
      data-left-companion="true"
      className="fixed inset-0 z-30 pointer-events-none hidden lg:block"
    >
      <div
        data-bp="left-rail"
        className="absolute top-[22vh] right-[calc(82%+24px)] xl:right-[calc(74%+32px)] flex flex-col items-end gap-8 mt-3 pointer-events-auto"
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

        {/* 2. Standalone Redesigned Vinyl Player (Idle: Default Tommy + Follow-up Bubble -> Playing: Default Tommy Spinning Center Disc!) */}
        <div
          ref={vinylAnchorRef}
          onMouseEnter={() => setIsVinylHovered(true)}
          onMouseLeave={() => setIsVinylHovered(false)}
          className="relative flex flex-col items-center mt-5"
        >
          {/* Perched Default Tommy + Periodic Follow-Up Speech Bubble Above Vinyl */}
          <div
            data-vinyl-tommy-perch="true"
            data-visible={!isVinylPlaying ? 'true' : 'false'}
            aria-hidden="true"
            className={`pointer-events-none select-none absolute bottom-[calc(100%-2px)] left-1/2 -translate-x-1/2 z-20 flex flex-col items-center transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              isVinylPlaying
                ? 'opacity-0 translate-y-3 scale-75'
                : 'opacity-100 translate-y-0 scale-100'
            }`}
          >
            {/* Tommy Default-Style Follow-Up Speech Bubble (Pauses calmly between prompts) */}
            <span
              data-vinyl-tommy-bubble="true"
              data-hidden={!showBubbleNow ? 'true' : 'false'}
              className={`relative mb-1.5 -translate-x-3 xl:translate-x-0 px-2 py-[2.5px] rounded-[7px] bg-white/96 dark:bg-neutral-900/96 border border-[#b8b2ac] dark:border-neutral-600 shadow-[0_3px_10px_rgba(0,0,0,0.16)] text-[9.5px] font-mono font-medium leading-tight text-neutral-700 dark:text-neutral-200 whitespace-nowrap transition-all duration-300 ${
                !showBubbleNow
                  ? 'opacity-0 -translate-y-1 scale-90'
                  : 'opacity-100 translate-y-0 scale-100'
              }`}
            >
              {activePromptText}
              <span
                aria-hidden="true"
                className="absolute -bottom-[4px] left-[calc(50%+12px)] xl:left-1/2 -translate-x-1/2 w-[6px] h-[6px] bg-white/96 dark:bg-neutral-900/96 border-r border-b border-[#b8b2ac] dark:border-neutral-600 rotate-45"
              />
            </span>
            <VinylPerchedTommySvg happy={showBubbleNow} />
          </div>

          {/* Vinyl Turntable Card Button (Groove · Sheen · Live Progress Ring · Tonearm) */}
          <button
            type="button"
            data-sticker="vinyl"
            data-vinyl-playing={isVinylPlaying ? 'true' : 'false'}
            onClick={handleVinylTap}
            aria-label={
              isVinylPlaying
                ? 'Pause LANY ft. Ziva Magnolya - Stuck'
                : 'Play LANY ft. Ziva Magnolya - Stuck'
            }
            className={`group relative w-[50px] h-[50px] rounded-[15px] bg-white dark:bg-neutral-900 border shadow-[0_10px_24px_-10px_rgba(0,0,0,0.24)] dark:shadow-[0_10px_24px_-10px_rgba(0,0,0,0.72)] flex items-center justify-center cursor-pointer transition-all duration-300 hover:scale-[1.06] active:scale-95 ${
              isVinylPlaying
                ? 'border-neutral-300 dark:border-neutral-700'
                : 'border-neutral-200/90 dark:border-neutral-800'
            } ${poppedVinyl ? 'cheerful-sticker-pop' : ''}`}
          >
            <svg
              viewBox="0 0 48 48"
              className="w-[42px] h-[42px] overflow-visible"
              fill="none"
              aria-hidden="true"
            >
              {/* Outer Track & Live Playback Progress Ring (Visible when playing) */}
              <circle
                cx="24"
                cy="24"
                r={ringRadius}
                stroke="currentColor"
                strokeWidth="1.6"
                className={`text-neutral-200 dark:text-neutral-800 transition-opacity duration-300 ${
                  isVinylPlaying ? 'opacity-100' : 'opacity-0'
                }`}
              />
              <circle
                cx="24"
                cy="24"
                r={ringRadius}
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeDasharray={ringCircumference}
                strokeDashoffset={ringDashOffset}
                transform="rotate(-90 24 24)"
                className={`text-neutral-900 dark:text-neutral-100 transition-all duration-300 ${
                  isVinylPlaying ? 'opacity-100' : 'opacity-0'
                }`}
              />

              {/* Spinning Vinyl Disc Group */}
              <g
                style={{ transformOrigin: '24px 24px' }}
                className={isVinylPlaying ? 'animate-[spin_4.5s_linear_infinite]' : ''}
              >
                {/* Main Black Vinyl Disc */}
                <circle cx="24" cy="24" r="17.5" fill="#171719" />
                {/* Concentric Vinyl Grooves */}
                <circle cx="24" cy="24" r="15" stroke="#ffffff" strokeOpacity="0.11" strokeWidth="0.65" />
                <circle cx="24" cy="24" r="12.5" stroke="#ffffff" strokeOpacity="0.1" strokeWidth="0.65" />
                <circle cx="24" cy="24" r="10" stroke="#ffffff" strokeOpacity="0.1" strokeWidth="0.65" />
                {/* Diagonal Glossy Light Sheen (Kilau) */}
                <path
                  d="M24 24L9.5 14.5A17.5 17.5 0 0 1 15 9.2Z"
                  fill="#ffffff"
                  fillOpacity="0.14"
                />
                <path
                  d="M24 24L38.5 33.5A17.5 17.5 0 0 1 33 38.8Z"
                  fill="#ffffff"
                  fillOpacity="0.12"
                />

                {/* Center Disc: Terracotta Orange Label when Idle -> Miniature Default Tommy Disc when Playing! */}
                {isVinylPlaying ? (
                  <VinylTommyCenterSvg />
                ) : (
                  <>
                    <circle cx="24" cy="24" r="6.2" fill="#D96B43" />
                    <circle cx="24" cy="24" r="1.5" fill="#ffffff" />
                  </>
                )}
              </g>

              {/* Pivoting Miniature Tonearm (Lengan Jarum) */}
              <g
                style={{
                  transformOrigin: '40px 9px',
                  transform: isVinylPlaying ? 'rotate(16deg)' : 'rotate(-4deg)',
                }}
                className="transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
              >
                <circle cx="40" cy="9" r="3" fill="#f4f4f5" stroke="#18181b" strokeWidth="1.2" className="dark:fill-neutral-800 dark:stroke-neutral-200" />
                <circle cx="40" cy="9" r="1" fill="#18181b" className="dark:fill-neutral-200" />
                <path d="M38.2 10.8L31.4 18.6" stroke="#18181b" strokeWidth="1.5" strokeLinecap="round" className="dark:stroke-neutral-200" />
                <rect x="29.5" y="17.8" width="3.2" height="1.9" rx="0.5" transform="rotate(-48 29.5 17.8)" fill="#18181b" className="dark:fill-neutral-200" />
              </g>
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}

/* ==========================================================================
   3. RIGHT MARGIN WAVE / HIGH-FIVE COUNTER WITH INTERACTIVE DEFAULT TOMMY
   ========================================================================== */
const WAVE_REPLIES = {
  id: ['Meong! Halo!', 'Makasih udah nyapa!', 'High-five~!', 'Purr~ semangat ya!'],
  en: ['Meow! Hi back!', 'Thanks for saying hi!', 'High-five~!', 'Purr~ have a great day!'],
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

function WaveTommySvg({ excited }: { excited: boolean }) {
  return (
    <svg
      viewBox="0 0 18 11"
      width="20"
      height="12"
      shapeRendering="crispEdges"
      className={`shrink-0 overflow-visible transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        excited
          ? '-translate-y-0.5 scale-[1.16] -rotate-[6deg]'
          : 'group-hover:-translate-y-[1px] group-hover:rotate-[4deg]'
      }`}
      aria-hidden="true"
    >
      {/* Golden Sparkle when Excited */}
      {excited && (
        <>
          <rect x="16" y="-2" width="1" height="3" fill="#f59e0b" />
          <rect x="15" y="-1" width="3" height="1" fill="#f59e0b" />
        </>
      )}
      <DefaultTommyPixels happy={excited} wavingPaw={excited} />
    </svg>
  );
}

/** Idle animated miniature Default Tommy for the "END OF PAGE" footer kicker */
export function FooterTommyBadge() {
  const [phase, setPhase] = useState<'idle' | 'happy' | 'wave'>('idle');

  useEffect(() => {
    const seq: Array<'idle' | 'happy' | 'wave'> = ['idle', 'happy', 'idle', 'wave'];
    let idx = 0;
    const id = window.setInterval(() => {
      idx = (idx + 1) % seq.length;
      setPhase(seq[idx]);
    }, 1800);
    return () => window.clearInterval(id);
  }, []);

  const isHappy = phase === 'happy' || phase === 'wave';
  const isWaving = phase === 'wave';

  return (
    <svg
      viewBox="0 0 18 11"
      width="20"
      height="12"
      shapeRendering="crispEdges"
      data-footer-tommy="true"
      className="shrink-0 overflow-visible tommy-smile-bob"
      aria-hidden="true"
    >
      {isWaving && (
        <>
          <rect x="16" y="-2" width="1" height="3" fill="#f59e0b" />
          <rect x="15" y="-1" width="3" height="1" fill="#f59e0b" />
        </>
      )}
      <DefaultTommyPixels happy={isHappy} wavingPaw={isWaving} />
    </svg>
  );
}

export function RightWaveWidget({ lang }: { lang: Lang }) {
  const [count, setCount] = useState<number>(24);
  const [burstKey, setBurstKey] = useState<number>(0);
  const [excited, setExcited] = useState<boolean>(false);
  const [reply, setReply] = useState<string | null>(null);
  const replyTimerRef = useRef<number>(0);
  const burstTimerRef = useRef<number>(0);
  const excitedTimerRef = useRef<number>(0);

  useEffect(() => {
    try {
      const saved = Number(localStorage.getItem('ravael_wave_count') || '24');
      if (Number.isFinite(saved) && saved >= 24) setCount(saved);
    } catch {}
    return () => {
      window.clearTimeout(replyTimerRef.current);
      window.clearTimeout(burstTimerRef.current);
      window.clearTimeout(excitedTimerRef.current);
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
    setExcited(true);
    setBurstKey((k) => k + 1);
    window.clearTimeout(burstTimerRef.current);
    burstTimerRef.current = window.setTimeout(() => setBurstKey(0), 760);
    window.clearTimeout(excitedTimerRef.current);
    excitedTimerRef.current = window.setTimeout(() => setExcited(false), 1500);
    window.clearTimeout(replyTimerRef.current);
    replyTimerRef.current = window.setTimeout(() => setReply(null), 2400);
  }, [lang]);

  return (
    <div className="mt-5 pt-4 border-t border-neutral-200/90 dark:border-neutral-800 flex flex-col items-start gap-2">
      <div className="relative">
        {/* Interactive Tommy Reply Speech Bubble on Click */}
        <span
          aria-live="polite"
          data-wave-reply={reply ? 'true' : 'false'}
          className={`pointer-events-none select-none absolute bottom-[calc(100%+7px)] left-0 whitespace-nowrap px-2 py-[2.5px] rounded-[7px] bg-white/96 dark:bg-neutral-900/96 border border-[#b8b2ac] dark:border-neutral-600 shadow-[0_3px_10px_rgba(0,0,0,0.16)] text-[9.5px] font-mono font-medium leading-tight text-neutral-700 dark:text-neutral-200 transition-all duration-200 z-30 ${
            reply
              ? 'opacity-100 translate-y-0 scale-100'
              : 'opacity-0 translate-y-1 scale-95'
          }`}
        >
          {reply || ' '}
          <span
            aria-hidden="true"
            className="absolute -bottom-[4px] left-[16px] w-[6px] h-[6px] bg-white/96 dark:bg-neutral-900/96 border-r border-b border-[#b8b2ac] dark:border-neutral-600 rotate-45"
          />
        </span>

        <button
          type="button"
          data-bp="wave"
          data-wave-btn="true"
          data-wave-excited={excited ? 'true' : 'false'}
          onClick={handleWave}
          className={`group relative inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-[11.5px] font-medium shadow-2xs transition-all duration-200 active:scale-[0.94] cursor-pointer ${
            excited
              ? 'bg-amber-50/90 dark:bg-amber-950/35 border-amber-300/90 dark:border-amber-700/80 text-neutral-900 dark:text-neutral-100'
              : 'bg-neutral-50 hover:bg-neutral-100 dark:bg-neutral-900 dark:hover:bg-neutral-800 border-neutral-200 dark:border-neutral-700 text-neutral-800 dark:text-neutral-200'
          }`}
        >
          <WaveTommySvg excited={excited} />
          <span>{lang === 'id' ? 'Sapa' : 'Say Hi'}</span>
          <span
            data-wave-count={count}
            className={`font-mono text-[10.5px] px-1.5 py-[1px] rounded-full tabular-nums transition-transform duration-200 ${
              excited
                ? 'bg-amber-200/80 dark:bg-amber-900/60 text-amber-950 dark:text-amber-100 scale-110'
                : 'bg-neutral-200/80 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300'
            }`}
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

