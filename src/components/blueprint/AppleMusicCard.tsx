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
 * Clean Apple-Design Music Card matching the minimal Recently Played layout:
 * rounded square artwork on the left, subtle Apple mark at top-right linking to Apple Music,
 * crisp typography, and a real interactive Play/Pause pill streaming Apple Music AAC audio.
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
      className="relative flex items-center gap-3.5 sm:gap-5 p-3 sm:p-4 rounded-[20px] bg-neutral-50/85 dark:bg-neutral-900/70 border border-neutral-200/85 dark:border-neutral-800/90 shadow-[0_2px_12px_-6px_rgba(0,0,0,0.06)] transition-colors"
    >
      {/* Top-Right Minimal Monochrome Apple Logo (opens track in Apple Music) */}
      <a
        href={appleMusicUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Open ${title} by ${artist} on Apple Music`}
        title={lang === 'id' ? 'Buka di Apple Music' : 'Open in Apple Music'}
        className="absolute top-3 right-3 sm:top-4 sm:right-4 text-neutral-400 hover:text-neutral-900 dark:text-neutral-500 dark:hover:text-neutral-100 transition-colors"
      >
        <svg viewBox="0 0 17 20" className="w-[14px] h-[17px] sm:w-[15px] sm:h-[18px]" fill="currentColor" aria-hidden="true">
          <path d="M13.68 10.58c-.02-2.08 1.7-3.09 1.78-3.14-.97-1.42-2.48-1.61-3.01-1.63-1.28-.13-2.5.75-3.15.75-.66 0-1.66-.73-2.74-.71-1.41.02-2.71.82-3.44 2.08-1.47 2.54-.38 6.31 1.05 8.37.7 1.01 1.53 2.14 2.63 2.1 1.06-.04 1.46-.68 2.74-.68 1.28 0 1.64.68 2.75.66 1.14-.02 1.86-1.03 2.55-2.04.81-1.18 1.14-2.32 1.16-2.38-.03-.01-2.21-.85-2.24-3.38h-.08zM11.61 4.44c.58-.71.98-1.68.87-2.66-.84.03-1.87.56-2.47 1.26-.54.62-1.01 1.62-.89 2.57.94.07 1.9-.47 2.49-1.17z" />
        </svg>
      </a>

      {/* Album Artwork */}
      <a
        href={appleMusicUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="group relative w-[92px] h-[92px] sm:w-[132px] sm:h-[132px] rounded-[13px] sm:rounded-[14px] overflow-hidden shrink-0 bg-neutral-200 dark:bg-neutral-800 shadow-[0_10px_24px_-12px_rgba(0,0,0,0.42)] ring-1 ring-black/[0.06] dark:ring-white/[0.08]"
      >
        <img
          src={coverSrc}
          alt={`${title} — ${artist}`}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
      </a>

      {/* Metadata + Play Pill */}
      <div className="min-w-0 flex-1 pr-4 sm:pr-6 py-0.5 flex flex-col justify-center">
        <span className="text-[11.5px] sm:text-[13px] font-medium text-neutral-500 dark:text-neutral-400">
          {isPlaying
            ? lang === 'id'
              ? 'Sedang diputar'
              : 'Now playing'
            : lang === 'id'
              ? 'Baru diputar'
              : 'Recently played'}
        </span>

        <h4 className="mt-0.5 text-[14px] sm:text-[16.5px] font-semibold tracking-[-0.02em] text-neutral-950 dark:text-neutral-50 truncate">
          {title}
        </h4>

        <p className="text-[12.5px] sm:text-[14px] text-neutral-500 dark:text-neutral-400 truncate">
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
  );
}
