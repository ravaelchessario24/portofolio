import React, { useEffect, useState } from 'react';
import { FileText } from 'lucide-react';
import { triggerHapticAndSound } from '../../lib/feedback';
import { subscribeAudio, toggleTrackPreview } from '../../lib/audioPlayer';
import { DefaultTommyPixels } from './CheerfulAccents';
import type { Lang } from './blueprintData';
import type { BlueprintView } from './BlueprintSubViews';

interface AppleSafariNavbarProps {
  lang: Lang;
  isDark: boolean;
  view: BlueprintView;
  expanded: boolean;
  onToggleTheme: (e: React.MouseEvent<HTMLButtonElement>) => void;
  onBackToTop: () => void;
  onNavigateHome: () => void;
  withBase: (p: string) => string;
}

/**
 * Concentric split-contrast Light/Dark Mode icon matching the user's exact reference:
 * Outer ring with left half-annulus filled solid and right inner semicircle filled solid,
 * rotating 180deg with spring inertia when toggling between Light and Dark themes.
 */
export function ThemeContrastIcon({
  isDark,
  className = 'w-[18px] h-[18px]',
}: {
  isDark: boolean;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={`${className} transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${
        isDark ? 'rotate-180' : 'rotate-0'
      }`}
      aria-hidden="true"
    >
      {/* Crisp Outer Ring */}
      <circle cx="12" cy="12" r="9.25" stroke="currentColor" strokeWidth="2.1" />
      {/* Left Solid Half-Annulus (leaves inner left semicircle open) */}
      <path
        d="M12 2.75A9.25 9.25 0 0 0 12 21.25V16.2A4.2 4.2 0 0 1 12 7.8V2.75Z"
        fill="currentColor"
      />
      {/* Right Solid Inner Semicircle */}
      <path d="M12 7.8A4.2 4.2 0 0 1 12 16.2V7.8Z" fill="currentColor" />
    </svg>
  );
}

/** Crisp monochrome line-art GitHub icon matching Apple SF Symbols stroke weight */
function SafariGithubIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
      <path d="M9 18c-4.51 2-5-2-7-2" />
    </svg>
  );
}

/** Crisp monochrome line-art LinkedIn icon matching Apple SF Symbols stroke weight */
function SafariLinkedinIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect x="2.75" y="2.75" width="18.5" height="18.5" rx="4" />
      <path d="M8 11v5" />
      <path d="M8 8v.01" />
      <path d="M12 16v-5" />
      <path d="M16 16v-3a2 2 0 1 0-4 0" />
    </svg>
  );
}

/**
 * Mobile-only Apple Safari Morphing Liquid Glass Navbar:
 * - State 1 (top of page): Single centered pill (GitHub, LinkedIn, Resume | Contrast Light/Dark).
 * - State 2 (scrolled down): Sticky metaball liquid detach splits out Tommy ("music?") on the left
 *   and Ravael's circular avatar (Back to Top) on the right with Apple elastic spring kinematics.
 */
export function AppleSafariNavbar({
  lang,
  isDark,
  view,
  expanded,
  onToggleTheme,
  onBackToTop,
  onNavigateHome,
  withBase,
}: AppleSafariNavbarProps) {
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const [audioProgress, setAudioProgress] = useState(0);

  useEffect(() => {
    return subscribeAudio((state) => {
      const playing = state.activeId === 'vibes-lany-stuck';
      setIsMusicPlaying(playing);
      setAudioProgress(playing ? state.progress : 0);
    });
  }, []);

  const handleToggleMusic = () => {
    triggerHapticAndSound('tap');
    toggleTrackPreview('vibes-lany-stuck', withBase('memories/audio/lany-ziva-stuck.mp3'), {
      loop: true,
    });
  };

  const handleProfileClick = () => {
    triggerHapticAndSound('tap');
    if (view !== 'home') {
      onNavigateHome();
    } else {
      onBackToTop();
    }
  };

  const showSideCircles = expanded;
  const ringRadius = 21.5;
  const ringCirc = 2 * Math.PI * ringRadius;
  const ringOffset = ringCirc * (1 - (isMusicPlaying ? Math.max(0.1, audioProgress) : 0));

  // Apple spring detach (stretches & settles softly) vs smooth magnetic re-dock
  const detachTransitionStyle: React.CSSProperties = {
    transitionProperty: 'transform, opacity',
    transitionDuration: showSideCircles ? '640ms' : '460ms',
    transitionTimingFunction: showSideCircles
      ? 'cubic-bezier(0.32, 1.16, 0.36, 1)'
      : 'cubic-bezier(0.4, 0, 0.2, 1)',
  };

  const iconBtnClass =
    'group/nav relative w-9 h-9 rounded-full inline-flex items-center justify-center text-neutral-900 dark:text-neutral-100 hover:bg-black/[0.06] dark:hover:bg-white/[0.1] transition-colors duration-150 active:scale-[0.92] cursor-pointer';

  const glassRimClass =
    'border border-black/[0.08] dark:border-white/[0.14] shadow-[inset_0_1px_1px_rgba(255,255,255,0.92)] dark:shadow-[inset_0_1px_0.5px_rgba(255,255,255,0.16)]';

  return (
    <div
      data-safari-navbar="true"
      data-expanded={showSideCircles ? 'true' : 'false'}
      className="md:hidden fixed bottom-0 inset-x-0 z-50 flex justify-center px-3 pointer-events-none"
      style={{ paddingBottom: 'max(16px, env(safe-area-inset-bottom))' }}
    >
      {/* Hidden SVG Gooey Liquid Detach Filter (stdDeviation=5.5 + alpha 22/-10 bridges smoothly up to ~8px then snaps cleanly apart at 10px) */}
      <svg
        width="0"
        height="0"
        className="absolute pointer-events-none"
        aria-hidden="true"
      >
        <defs>
          <filter
            id="safari-liquid-goo"
            x="-30%"
            y="-50%"
            width="160%"
            height="200%"
            colorInterpolationFilters="sRGB"
          >
            <feGaussianBlur in="SourceGraphic" stdDeviation="5.5" result="blur" />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -10"
              result="goo"
            />
          </filter>
        </defs>
      </svg>

      <nav
        aria-label={lang === 'id' ? 'Navigasi Utama Mobile' : 'Mobile Primary Navigation'}
        className="pointer-events-auto relative w-[300px] h-[46px] flex items-center justify-center select-none"
      >
        {/* LAYER 1: Unified Liquid-Goo Backing Silhouette (Forms real sticky meniscus neck during detach/re-dock!) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-x-6 -inset-y-5 flex items-center justify-center drop-shadow-[0_12px_24px_rgba(0,0,0,0.16)] dark:drop-shadow-[0_14px_28px_rgba(0,0,0,0.72)]"
        >
          <div
            className="relative w-[300px] h-[46px]"
            style={{ filter: 'url(#safari-liquid-goo)' }}
          >
            {/* Left Liquid Droplet Backing */}
            <div
              className="absolute top-0 left-1/2 -ml-[90px] w-[46px] h-[46px] rounded-full bg-white dark:bg-[#1c1c1e] will-change-transform"
              style={{
                ...detachTransitionStyle,
                transform: showSideCircles
                  ? 'translate3d(-56px, 0, 0) scale(1)'
                  : 'translate3d(0px, 0, 0) scale(0.9)',
              }}
            />

            {/* Right Liquid Droplet Backing */}
            <div
              className="absolute top-0 left-1/2 ml-[44px] w-[46px] h-[46px] rounded-full bg-white dark:bg-[#1c1c1e] will-change-transform"
              style={{
                ...detachTransitionStyle,
                transform: showSideCircles
                  ? 'translate3d(56px, 0, 0) scale(1)'
                  : 'translate3d(0px, 0, 0) scale(0.9)',
              }}
            />

            {/* Center Liquid Capsule Backing */}
            <div
              className={`absolute top-0 left-1/2 -ml-[90px] w-[180px] h-[46px] rounded-full bg-white dark:bg-[#1c1c1e] transition-transform duration-500 ease-[cubic-bezier(0.32,1.16,0.36,1)] ${
                showSideCircles ? 'scale-x-100 scale-y-100' : 'scale-x-[1.01] scale-y-100'
              }`}
            />
          </div>
        </div>

        {/* LAYER 2: Crisp Foreground Interactive Controls (1:1 aligned, zero blur on icons/Tommy/avatar) */}

        {/* LEFT DETACHED CIRCLE: Smiling Idle Tommy + "music?" hint */}
        <div
          className={`absolute top-0 left-1/2 -ml-[90px] w-[46px] h-[46px] will-change-transform ${
            showSideCircles ? 'pointer-events-auto z-20' : 'pointer-events-none z-0'
          }`}
          style={{
            ...detachTransitionStyle,
            transform: showSideCircles
              ? 'translate3d(-56px, 0, 0) scale(1)'
              : 'translate3d(0px, 0, 0) scale(0.76)',
            opacity: showSideCircles ? 1 : 0,
          }}
        >
          {/* Floating "Music?" Hint Bubble Above Tommy (Delays slightly until droplet detaches; hides while playing) */}
          <span
            data-safari-music-hint="true"
            aria-hidden="true"
            className={`pointer-events-none select-none absolute -top-7 left-1/2 -translate-x-1/2 px-2 py-[2px] rounded-full bg-white/95 dark:bg-[#1c1c1e]/95 border border-black/[0.09] dark:border-white/[0.14] shadow-[0_4px_12px_-4px_rgba(0,0,0,0.18)] text-[10px] font-medium tracking-[-0.01em] text-neutral-700 dark:text-neutral-200 whitespace-nowrap transition-all duration-300 ${
              showSideCircles && !isMusicPlaying
                ? 'opacity-100 translate-y-0 delay-200'
                : 'opacity-0 translate-y-1.5 delay-0'
            }`}
          >
            Music?
          </span>

          <button
            type="button"
            data-safari-music-btn="true"
            data-playing={isMusicPlaying ? 'true' : 'false'}
            onClick={handleToggleMusic}
            tabIndex={showSideCircles ? 0 : -1}
            aria-label={
              isMusicPlaying
                ? lang === 'id'
                  ? 'Jeda musik'
                  : 'Pause music'
                : lang === 'id'
                  ? 'Putar musik'
                  : 'Play music'
            }
            title={isMusicPlaying ? 'LANY ft. Ziva — Stuck (Playing)' : 'Music?'}
            className={`relative w-[46px] h-[46px] rounded-full bg-white/90 dark:bg-[#1c1c1e]/90 backdrop-blur-xl inline-flex items-center justify-center cursor-pointer transition-transform duration-200 active:scale-[0.92] ${glassRimClass}`}
          >
            {/* Live Playback Progress Ring around Glass Circle */}
            {isMusicPlaying && (
              <svg
                viewBox="0 0 46 46"
                className="pointer-events-none absolute inset-0 w-full h-full -rotate-90"
                fill="none"
                aria-hidden="true"
              >
                <circle
                  cx="23"
                  cy="23"
                  r={ringRadius}
                  stroke="currentColor"
                  strokeWidth="1.65"
                  strokeLinecap="round"
                  strokeDasharray={ringCirc}
                  strokeDashoffset={ringOffset}
                  className="text-neutral-900 dark:text-neutral-100 transition-[stroke-dashoffset] duration-300"
                />
              </svg>
            )}

            {/* Smiling Default Pixel Tommy */}
            <svg
              viewBox="0 0 18 11"
              width="26"
              height="16"
              shapeRendering="crispEdges"
              className={`block overflow-visible ${
                isMusicPlaying ? 'music-tommy-groove' : 'tommy-smile-bob'
              }`}
              aria-hidden="true"
            >
              <DefaultTommyPixels happy />
            </svg>
          </button>
        </div>

        {/* CENTER SAFARI GLASS PILL: GitHub · LinkedIn · Resume | Concentric Split Contrast */}
        <div
          data-safari-center-pill="true"
          className={`relative z-30 w-[180px] h-[46px] px-2 rounded-full bg-white/92 dark:bg-[#1c1c1e]/92 backdrop-blur-xl inline-flex items-center justify-between ${glassRimClass}`}
        >
          <a
            href="https://github.com/ravaelchessario24"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => triggerHapticAndSound('tap')}
            aria-label="GitHub"
            title="GitHub"
            className={iconBtnClass}
          >
            <SafariGithubIcon className="w-[18px] h-[18px]" />
          </a>

          <a
            href="https://www.linkedin.com/in/ravaelchessario/"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => triggerHapticAndSound('tap')}
            aria-label="LinkedIn"
            title="LinkedIn"
            className={iconBtnClass}
          >
            <SafariLinkedinIcon className="w-[18px] h-[18px]" />
          </a>

          <a
            href={withBase('files/CV_Ravael_Chessario.pdf')}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => triggerHapticAndSound('tap')}
            aria-label={lang === 'id' ? 'Resume (CV)' : 'Resume'}
            title={lang === 'id' ? 'Resume (CV)' : 'Resume'}
            className={iconBtnClass}
          >
            <FileText className="w-[17px] h-[17px]" strokeWidth={1.75} />
          </a>

          {/* Vertical Hairline Divider "|" */}
          <span
            aria-hidden="true"
            className="w-[1px] h-[18px] bg-black/[0.14] dark:bg-white/[0.18] shrink-0"
          />

          {/* Concentric Split Contrast Light / Dark Toggle */}
          <button
            type="button"
            data-safari-theme-btn="true"
            onClick={onToggleTheme}
            aria-label={
              isDark
                ? lang === 'id'
                  ? 'Beralih ke Mode Terang'
                  : 'Switch to Light Mode'
                : lang === 'id'
                  ? 'Beralih ke Mode Gelap'
                  : 'Switch to Dark Mode'
            }
            title={isDark ? 'Light Mode' : 'Dark Mode'}
            className={iconBtnClass}
          >
            <ThemeContrastIcon isDark={isDark} className="w-[18px] h-[18px]" />
          </button>
        </div>

        {/* RIGHT DETACHED CIRCLE: Ravael Profile Photo -> Back to Top */}
        <div
          className={`absolute top-0 left-1/2 ml-[44px] w-[46px] h-[46px] will-change-transform ${
            showSideCircles ? 'pointer-events-auto z-20' : 'pointer-events-none z-0'
          }`}
          style={{
            ...detachTransitionStyle,
            transform: showSideCircles
              ? 'translate3d(56px, 0, 0) scale(1)'
              : 'translate3d(0px, 0, 0) scale(0.76)',
            opacity: showSideCircles ? 1 : 0,
          }}
        >
          <button
            type="button"
            data-safari-top-btn="true"
            onClick={handleProfileClick}
            tabIndex={showSideCircles ? 0 : -1}
            aria-label={
              view !== 'home'
                ? lang === 'id'
                  ? 'Kembali ke Beranda'
                  : 'Back to Home'
                : lang === 'id'
                  ? 'Kembali ke Atas'
                  : 'Back to Top'
            }
            title={
              view !== 'home'
                ? lang === 'id'
                  ? 'Kembali ke Beranda'
                  : 'Back to Home'
                : lang === 'id'
                  ? 'Kembali ke Atas'
                  : 'Back to Top'
            }
            className={`group/avatar relative w-[46px] h-[46px] p-[3px] rounded-full bg-white/90 dark:bg-[#1c1c1e]/90 backdrop-blur-xl inline-flex items-center justify-center cursor-pointer transition-transform duration-200 active:scale-[0.92] ${glassRimClass}`}
          >
            <img
              src={withBase('images/ravael-profile.webp')}
              alt="Ravael Chessario"
              className="w-full h-full rounded-full object-cover object-top"
              loading="eager"
              decoding="async"
            />
          </button>
        </div>
      </nav>
    </div>
  );
}
