import React, { useEffect, useState } from 'react';
import { subscribeAudio, toggleTrackPreview } from '../../lib/audioPlayer';
import { triggerHapticAndSound } from '../../lib/feedback';
import type { Lang } from './blueprintData';

interface AppleMusicCardProps {
  trackId: string;
  title: string;
  artist: string;
  coverSrc: string;
  appleMusicUrl: string;
  previewUrl: string;
  lang: Lang;
}

/**
 * Clean Apple-Design Music Card upgraded with:
 * - Perched 1:1 pixel Tommy wearing matte-black headphones on the top rim
 *   (idle: gentle breathing & tail sway -> playing: happy ^ ^ groove + floating pixel music notes)
 * - Sliding spinning matte-black vinyl record peeking smoothly from behind the square album sleeve when playing
 * - Full-length continuous audio playback via global singleton audioPlayer (keeps playing across all portfolio views)
 */
export function AppleMusicCard({
  trackId,
  title,
  artist,
  coverSrc,
  appleMusicUrl,
  previewUrl,
  lang,
}: AppleMusicCardProps) {
  const [audioState, setAudioState] = useState<{
    activeId: string | null;
    progress: number;
    loading: boolean;
  }>({ activeId: null, progress: 0, loading: false });

  useEffect(() => subscribeAudio(setAudioState), []);

  const isPlaying = audioState.activeId === trackId;

  const handleTogglePlay = () => {
    triggerHapticAndSound('tap');
    toggleTrackPreview(trackId, previewUrl);
  };

  return (
    <div
      data-apple-music-card={trackId}
      data-music-playing={isPlaying ? 'true' : 'false'}
      className={`relative pt-[44px] ${isPlaying ? 'music-card-playing' : ''}`}
    >
      {/* Perched Pixel Tommy Wearing Matte-Black Headphones (Flush on Top Rim of Card) */}
      <div
        data-music-tommy="headphones"
        aria-hidden="true"
        className="pointer-events-none select-none absolute top-0 left-7 sm:left-10 z-20"
      >
        <div className="relative">
          {/* Floating Pixel Musical Notes (Visible when Playing) */}
          <svg
            viewBox="0 0 36 22"
            width="36"
            height="22"
            shapeRendering="crispEdges"
            className={`absolute -top-4 left-2 overflow-visible transition-opacity duration-300 ${
              isPlaying ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <g className={isPlaying ? 'music-note-1' : ''}>
              <rect x="6" y="4" width="2" height="9" fill="#d97706" />
              <rect x="8" y="4" width="4" height="2" fill="#d97706" />
              <rect x="3" y="11" width="4" height="3" fill="#d97706" />
            </g>
            <g className={isPlaying ? 'music-note-2' : ''}>
              <rect x="24" y="3" width="2" height="8" fill="#ea580c" />
              <rect x="26" y="3" width="5" height="2" fill="#ea580c" />
              <rect x="30" y="5" width="2" height="6" fill="#ea580c" />
              <rect x="21" y="9" width="4" height="3" fill="#ea580c" />
              <rect x="27" y="10" width="4" height="3" fill="#ea580c" />
            </g>
          </svg>

          {/* 1:1 Sitting Tommy + Matte Black Headphones */}
          <svg
            viewBox="0 0 26 24"
            width="50"
            height="46"
            shapeRendering="crispEdges"
            className={`block overflow-visible ${isPlaying ? 'music-tommy-groove' : 'music-tommy-idle'}`}
          >
            {/* Swaying Tail */}
            <g className="music-tommy-tail">
              <rect x="20" y="17" width="3" height="2" fill="#f2a65a" />
              <rect x="22" y="15" width="2" height="3" fill="#e58638" />
              <rect x="23" y="13" width="2" height="3" fill="#3a2a1f" />
            </g>
            {/* Sitting Body */}
            <rect x="6" y="15" width="13" height="8" fill="#3a2a1f" />
            <rect x="7" y="15" width="11" height="7" fill="#f2a65a" />
            <rect x="9" y="16" width="7" height="6" fill="#fffaf2" />
            {/* Paws Resting Flush on Card Top Border */}
            <rect x="8" y="21" width="3" height="2" fill="#fffaf2" />
            <rect x="14" y="21" width="3" height="2" fill="#fffaf2" />
            <rect x="8" y="23" width="3" height="1" fill="#3a2a1f" />
            <rect x="14" y="23" width="3" height="1" fill="#3a2a1f" />

            {/* Headphone Band */}
            <rect x="5" y="1" width="15" height="1" fill="#18181b" />
            <rect x="4" y="2" width="1" height="2" fill="#18181b" />
            <rect x="20" y="2" width="1" height="2" fill="#18181b" />
            <rect x="6" y="2" width="13" height="1" fill="#52525b" />

            {/* Ears */}
            <rect x="5" y="3" width="3" height="3" fill="#3a2a1f" />
            <rect x="6" y="4" width="2" height="2" fill="#f4a6b8" />
            <rect x="17" y="3" width="3" height="3" fill="#3a2a1f" />
            <rect x="17" y="4" width="2" height="2" fill="#f4a6b8" />

            {/* Head */}
            <rect x="5" y="6" width="15" height="9" fill="#3a2a1f" />
            <rect x="6" y="7" width="13" height="7" fill="#f2a65a" />
            <rect x="10" y="7" width="1" height="2" fill="#d98334" />
            <rect x="11" y="7" width="3" height="3" fill="#fffaf2" />
            <rect x="14" y="7" width="1" height="2" fill="#d98334" />
            {/* Cheeks & Muzzle */}
            <rect x="8" y="11" width="9" height="3" fill="#fffaf2" />
            <rect x="12" y="11" width="1" height="1" fill="#f4a6b8" />

            {/* Eyes: Calm Idle vs Happy ^ ^ Smile While Grooving */}
            {isPlaying ? (
              <>
                <rect x="8" y="10" width="1" height="1" fill="#18181b" />
                <rect x="9" y="9" width="1" height="1" fill="#18181b" />
                <rect x="10" y="10" width="1" height="1" fill="#18181b" />
                <rect x="14" y="10" width="1" height="1" fill="#18181b" />
                <rect x="15" y="9" width="1" height="1" fill="#18181b" />
                <rect x="16" y="10" width="1" height="1" fill="#18181b" />
                <rect x="7" y="11" width="2" height="1" fill="#fda4af" />
                <rect x="16" y="11" width="2" height="1" fill="#fda4af" />
              </>
            ) : (
              <>
                <rect x="8" y="9" width="2" height="2" fill="#18181b" />
                <rect x="8" y="9" width="1" height="1" fill="#ffffff" />
                <rect x="15" y="9" width="2" height="2" fill="#18181b" />
                <rect x="15" y="9" width="1" height="1" fill="#ffffff" />
              </>
            )}

            {/* Headphone Earcups (Left & Right with Warm Amber Trim) */}
            <rect x="3" y="7" width="2" height="6" fill="#18181b" />
            <rect x="2" y="8" width="1" height="4" fill="#3f3f46" />
            <rect x="3" y="8" width="1" height="4" fill="#d97706" />
            <rect x="20" y="7" width="2" height="6" fill="#18181b" />
            <rect x="22" y="8" width="1" height="4" fill="#3f3f46" />
            <rect x="21" y="8" width="1" height="4" fill="#d97706" />
          </svg>
        </div>
      </div>

      {/* Clean Apple Music Card Surface */}
      <div className="relative flex items-center gap-3.5 sm:gap-5 p-3 sm:p-4 rounded-[20px] bg-neutral-50/85 dark:bg-neutral-900/70 border border-neutral-200/85 dark:border-neutral-800/90 shadow-[0_2px_12px_-6px_rgba(0,0,0,0.06)] transition-colors">
        {/* Top-Right Minimal Monochrome Apple Logo (opens track in Apple Music) */}
        <a
          href={appleMusicUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Open ${title} by ${artist} on Apple Music`}
          title={lang === 'id' ? 'Buka di Apple Music' : 'Open in Apple Music'}
          className="absolute top-3 right-3 sm:top-4 sm:right-4 text-neutral-400 hover:text-neutral-900 dark:text-neutral-500 dark:hover:text-neutral-100 transition-colors"
        >
          <svg
            viewBox="0 0 17 20"
            className="w-[14px] h-[17px] sm:w-[15px] sm:h-[18px]"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M13.68 10.58c-.02-2.08 1.7-3.09 1.78-3.14-.97-1.42-2.48-1.61-3.01-1.63-1.28-.13-2.5.75-3.15.75-.66 0-1.66-.73-2.74-.71-1.41.02-2.71.82-3.44 2.08-1.47 2.54-.38 6.31 1.05 8.37.7 1.01 1.53 2.14 2.63 2.1 1.06-.04 1.46-.68 2.74-.68 1.28 0 1.64.68 2.75.66 1.14-.02 1.86-1.03 2.55-2.04.81-1.18 1.14-2.32 1.16-2.38-.03-.01-2.21-.85-2.24-3.38h-.08zM11.61 4.44c.58-.71.98-1.68.87-2.66-.84.03-1.87.56-2.47 1.26-.54.62-1.01 1.62-.89 2.57.94.07 1.9-.47 2.49-1.17z" />
          </svg>
        </a>

        {/* Album Artwork Sleeve + Sliding Spinning Vinyl Record Behind */}
        <div className="relative shrink-0 music-vinyl-cover-shift">
          {/* Matte-Black Spinning Vinyl Peeking Out Horizontally When Playing */}
          <div
            data-music-vinyl="true"
            aria-hidden="true"
            className="music-vinyl-drawer absolute w-[82px] h-[82px] sm:w-[118px] sm:h-[118px] pointer-events-none"
          >
            <svg viewBox="0 0 100 100" className="w-full h-full music-vinyl-spin drop-shadow-md">
              <circle cx="50" cy="50" r="47.5" fill="#141416" stroke="#ffffff" strokeOpacity="0.22" strokeWidth="1.2" />
              <circle cx="50" cy="50" r="41" fill="none" stroke="#ffffff" strokeOpacity="0.14" strokeWidth="1" />
              <circle cx="50" cy="50" r="34" fill="none" stroke="#ffffff" strokeOpacity="0.11" strokeWidth="1" />
              <circle cx="50" cy="50" r="27" fill="none" stroke="#ffffff" strokeOpacity="0.1" strokeWidth="1" />
              <path d="M50 50L18 28A47.5 47.5 0 0 1 32 14Z" fill="#ffffff" fillOpacity="0.16" />
              <path d="M50 50L82 72A47.5 47.5 0 0 1 68 86Z" fill="#ffffff" fillOpacity="0.13" />
              <circle cx="50" cy="50" r="16" fill="#D96B43" />
              <circle cx="50" cy="50" r="4" fill="#fafaf9" />
            </svg>
          </div>

          {/* Square Album Artwork */}
          <a
            href={appleMusicUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group relative z-10 block w-[92px] h-[92px] sm:w-[132px] sm:h-[132px] rounded-[13px] sm:rounded-[14px] overflow-hidden bg-neutral-200 dark:bg-neutral-800 shadow-[0_10px_24px_-12px_rgba(0,0,0,0.42)] ring-1 ring-black/[0.06] dark:ring-white/[0.08]"
          >
            <img
              src={coverSrc}
              alt={`${title} — ${artist}`}
              loading="lazy"
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
          </a>
        </div>

        {/* Metadata + Play Pill */}
        <div className="min-w-0 flex-1 pr-4 sm:pr-6 py-0.5 flex flex-col justify-center">
          <h4 className="text-[15px] sm:text-[17px] font-semibold tracking-[-0.02em] text-neutral-950 dark:text-neutral-50 truncate">
            {title}
          </h4>

          <p className="mt-0.5 text-[12.5px] sm:text-[14px] text-neutral-500 dark:text-neutral-400 truncate">
            {artist}
          </p>

          <div className="mt-3 flex items-center gap-3">
            <button
              type="button"
              data-music-play-btn={trackId}
              onClick={handleTogglePlay}
              aria-label={isPlaying ? `Pause ${title}` : `Play ${title}`}
              className="inline-flex items-center gap-1.5 h-[32px] px-4 rounded-full bg-neutral-800 hover:bg-neutral-950 dark:bg-neutral-100 dark:hover:bg-white text-white dark:text-neutral-950 text-[12.5px] sm:text-[13px] font-medium shadow-xs transition active:scale-[0.97] cursor-pointer"
            >
              {isPlaying ? (
                <>
                  <svg viewBox="0 0 14 14" className="w-3 h-3" fill="currentColor" aria-hidden="true">
                    <rect x="2.5" y="2" width="3.2" height="10" rx="0.8" />
                    <rect x="8.3" y="2" width="3.2" height="10" rx="0.8" />
                  </svg>
                  <span>{lang === 'id' ? 'Jeda' : 'Pause'}</span>
                </>
              ) : (
                <>
                  <svg
                    viewBox="0 0 14 14"
                    className="w-3 h-3"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M3.5 2.4L11.2 7L3.5 11.6V2.4Z" />
                  </svg>
                  <span>{lang === 'id' ? 'Putar' : 'Play'}</span>
                </>
              )}
            </button>

            {/* Minimal Live Audio Progress Hairline when Playing */}
            {isPlaying && (
              <div className="flex-1 max-w-[110px] h-[3px] rounded-full bg-neutral-200 dark:bg-neutral-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-neutral-900 dark:bg-neutral-100 transition-[width] duration-200"
                  style={{ width: `${Math.max(6, Math.round(audioState.progress * 100))}%` }}
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
