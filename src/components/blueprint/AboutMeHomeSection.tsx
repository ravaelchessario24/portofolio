import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, X } from 'lucide-react';
import type Lenis from 'lenis';
import { triggerHapticAndSound } from '../../lib/feedback';
import {
  type AnimeItem,
  type Lang,
  animeWithCovers,
} from './blueprintData';
import { dashedX } from './BlueprintHelpers';
import { MobileCurtainBlock, MobileCurtainReveal } from './MobileCurtainReveal';
import { AboutPerchedTommy } from './ProfileCatPet';
import { RavaelSignature } from './RavaelSignature';
import { MemoriesFolder } from './MemoriesFolder';
import { Bookshelf3D } from './Bookshelf3D';
import { TommyContributionGraph } from './TommyContributionGraph';

const ABOUT_ROLLING_ARTISTS = [
  'Hindia',
  'Perunggu',
  '.Feast',
  'Tulus',
  'Frank Ocean',
  'Kendrick Lamar',
  'Travis Scott',
  'Bruno Mars',
  'The Weeknd',
  'Daniel Caesar',
  'Rex Orange County',
  'Bad Bunny',
] as const;

interface AboutMeHomeSectionProps {
  lang: Lang;
  isDark: boolean;
  withBase: (p: string) => string;
  lenisRef: React.RefObject<Lenis | null>;
}

/**
 * Unified Home "About Me" section placed right after Projects:
 * 1. Editorial Story ("THE PERSON BEHIND THE SCREEN" + "Hi, I'm Ravael." + Tommy + inline photos/bike video + Based in/Education + Signature & inline Memories Folder)
 * 2. Favorite Films & Series (compact zero-orphan poster grid: 10 on desktop 5-col, 9 on mobile 3-col, with Show All (17) + Film Detail Modal)
 * 3. Interactive 3D Bookshelf
 * 4. Unified GitHub Contributions (Tommy Edition — shares the About Me INDEX anchor)
 */
export function AboutMeHomeSection({
  lang,
  isDark,
  withBase,
  lenisRef,
}: AboutMeHomeSectionProps) {
  const [showAllMovies, setShowAllMovies] = useState(false);
  const [isSmUp, setIsSmUp] = useState(true);
  const [selectedAnime, setSelectedAnime] = useState<AnimeItem | null>(null);
  const [zoomedInlineMedia, setZoomedInlineMedia] = useState<'then' | 'now' | 'bike' | null>(null);
  const [artistAnim, setArtistAnim] = useState<{
    idx: number;
    prevIdx: number | null;
    tick: number;
  }>({ idx: 0, prevIdx: null, tick: 0 });

  const artistMeasureRef = useRef<HTMLSpanElement>(null);
  const [artistWidth, setArtistWidth] = useState<number | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(min-width: 640px)');
    const sync = () => setIsSmUp(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    const id = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        setArtistAnim((prev) => ({
          idx: (prev.idx + 1) % ABOUT_ROLLING_ARTISTS.length,
          prevIdx: prev.idx,
          tick: prev.tick + 1,
        }));
      }
    }, 2400);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (!zoomedInlineMedia && !selectedAnime) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setZoomedInlineMedia(null);
        setSelectedAnime(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [zoomedInlineMedia, selectedAnime]);

  useEffect(() => {
    const measure = () => {
      const el = artistMeasureRef.current;
      if (el) {
        const w = Math.ceil(el.getBoundingClientRect().width);
        if (w > 0) setArtistWidth(w);
      }
    };
    measure();
    if (typeof document !== 'undefined' && document.fonts?.ready) {
      let cancelled = false;
      document.fonts.ready.then(() => {
        if (!cancelled) measure();
      });
      return () => {
        cancelled = true;
      };
    }
  }, [artistAnim.idx]);

  const advanceRollingArtist = () => {
    triggerHapticAndSound('tap');
    setArtistAnim((prev) => ({
      idx: (prev.idx + 1) % ABOUT_ROLLING_ARTISTS.length,
      prevIdx: prev.idx,
      tick: prev.tick + 1,
    }));
  };

  const toggleInlineMedia = (which: 'then' | 'now' | 'bike') => {
    triggerHapticAndSound('tap');
    setZoomedInlineMedia((prev) => (prev === which ? null : which));
  };

  const thenPhotoSrc = withBase('images/ravael-then.webp');
  const nowPhotoSrc = withBase('images/ravael-now.webp');
  const bikeVideoSrc = withBase('videos/gowes-strava.mp4');
  const bikePosterSrc = withBase('videos/gowes-strava-poster.webp');

  const defaultMovieCount = isSmUp ? 10 : 9;
  const displayedMovies = showAllMovies
    ? animeWithCovers
    : animeWithCovers.slice(0, defaultMovieCount);

  const inlineThenPhoto = (
    <button
      type="button"
      data-inline-photo="then"
      onClick={() => toggleInlineMedia('then')}
      aria-label={lang === 'id' ? 'Perbesar foto masa kecil' : 'Zoom in childhood photo'}
      className="inline-photo-then relative inline-flex align-middle mx-1.5 -my-2 w-[36px] h-[40px] sm:w-[44px] sm:h-[48px] rounded-[10px] p-[2px] bg-white dark:bg-neutral-800 ring-1 ring-black/[0.12] dark:ring-white/[0.16] shadow-[0_6px_14px_-6px_rgba(0,0,0,0.34)] cursor-pointer transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400"
    >
      <img
        src={thenPhotoSrc}
        alt="Ravael childhood"
        draggable={false}
        className="w-full h-full object-cover rounded-[8px]"
      />
    </button>
  );

  const inlineNowPhoto = (
    <button
      type="button"
      data-inline-photo="now"
      onClick={() => toggleInlineMedia('now')}
      aria-label={lang === 'id' ? 'Perbesar foto sekarang' : 'Zoom in current photo'}
      className="inline-photo-now relative inline-flex align-middle mx-1.5 -my-2 w-[36px] h-[40px] sm:w-[44px] sm:h-[48px] rounded-[10px] p-[2px] bg-white dark:bg-neutral-800 ring-1 ring-black/[0.12] dark:ring-white/[0.16] shadow-[0_6px_14px_-6px_rgba(0,0,0,0.34)] cursor-pointer transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400"
    >
      <img
        src={nowPhotoSrc}
        alt="Ravael portrait"
        draggable={false}
        className="w-full h-full object-cover rounded-[8px]"
      />
    </button>
  );

  const inlineBikeVideo = (
    <button
      type="button"
      data-inline-photo="bike"
      onClick={() => toggleInlineMedia('bike')}
      aria-label={lang === 'id' ? 'Perbesar klip bersepeda' : 'Zoom in biking clip'}
      className="inline-photo-bike relative inline-flex align-middle mx-1.5 -my-2 w-[36px] h-[40px] sm:w-[44px] sm:h-[48px] rounded-[10px] p-[2px] bg-white dark:bg-neutral-800 ring-1 ring-black/[0.12] dark:ring-white/[0.16] shadow-[0_6px_14px_-6px_rgba(0,0,0,0.34)] cursor-pointer transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400"
    >
      <video
        src={bikeVideoSrc}
        poster={bikePosterSrc}
        autoPlay
        loop
        muted
        playsInline
        disablePictureInPicture
        className="w-full h-full object-cover rounded-[8px] pointer-events-none"
      />
    </button>
  );

  const rollingArtistSlot = (
    <button
      type="button"
      data-about-artist-rotator="true"
      onClick={advanceRollingArtist}
      aria-label={
        lang === 'id'
          ? 'Klik untuk ganti artis favorit berikutnya'
          : 'Click to cycle favorite artist'
      }
      style={artistWidth ? { width: `${artistWidth}px` } : undefined}
      className="relative inline-flex items-baseline overflow-hidden h-[1.45em] leading-[1.45em] -mb-[0.26em] font-medium text-neutral-900 dark:text-neutral-100 cursor-pointer text-left align-baseline transition-[width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] focus:outline-none"
    >
      <span
        ref={artistMeasureRef}
        aria-hidden="true"
        className="invisible pointer-events-none whitespace-nowrap shrink-0"
      >
        {ABOUT_ROLLING_ARTISTS[artistAnim.idx]}
      </span>
      {artistAnim.prevIdx !== null && (
        <span
          key={`prev-${artistAnim.tick}`}
          aria-hidden="true"
          className="hero-role-exit whitespace-nowrap"
        >
          {ABOUT_ROLLING_ARTISTS[artistAnim.prevIdx]}
        </span>
      )}
      <span
        key={`cur-${artistAnim.tick}`}
        className={`${artistAnim.tick > 0 ? 'hero-role-enter ' : ''}absolute left-0 top-0 whitespace-nowrap`}
      >
        {ABOUT_ROLLING_ARTISTS[artistAnim.idx]}
      </span>
    </button>
  );

  return (
    <section id="about" data-about-home="true" className="bp-reveal relative w-full py-2 scroll-mt-16">
      <div className="px-4">
        <h2 data-bp="section" className="text-xl md:text-2xl font-bold tracking-tight">
          <MobileCurtainReveal text={lang === 'id' ? 'Tentang Diriku' : 'About Me'} />
        </h2>

        {/* 1. Editorial Story + Inline Media + Signature & Blue Memories Folder */}
        <div data-about-story="true" className="mt-4 w-full space-y-6">
          <div>
            <p className="text-[11px] sm:text-[11.5px] font-mono uppercase tracking-[0.14em] text-neutral-400 dark:text-neutral-500">
              {lang === 'id' ? 'DI BALIK LAYAR' : 'THE PERSON BEHIND THE SCREEN'}
            </p>

            <h3 className="mt-2 text-[24px] sm:text-[28px] lg:text-[30px] font-semibold tracking-[-0.028em] leading-[1.18] text-neutral-950 dark:text-neutral-50 inline-flex items-end flex-wrap">
              <span>{lang === 'id' ? 'Hai, aku Ravael.' : "Hi, I'm Ravael."}</span>
              <AboutPerchedTommy lang={lang} />
            </h3>
          </div>

          <MobileCurtainBlock>
            <div className="space-y-4 text-[14.5px] sm:text-[15.5px] lg:text-[16.5px] leading-[1.9] text-neutral-600 dark:text-neutral-400">
              {lang === 'id' ? (
                <>
                  <p>
                    Berawal dari bocah Tangerang berkaus{' '}
                    <span className="font-medium text-neutral-900 dark:text-neutral-100">
                      Ben 10 merah
                    </span>
                    {inlineThenPhoto}
                    yang yakin betul semua hal bisa dipahami asal cukup sering diutak-atik.
                    Sekarang masih dengan energi baju merah yang sama, cuma sedikit lebih tinggi,
                    dan di tengah perjalanan sempat lulus{' '}
                    <span className="font-medium text-neutral-900 dark:text-neutral-100">
                      Cum Laude
                    </span>{' '}
                    S1 Teknologi Informasi dari ITB Ahmad Dahlan Jakarta (IPK 3,77)
                    {inlineNowPhoto}.
                  </p>
                  <p>
                    Hari-hariku diisi dengan mengubah tumpukan data mentah jadi cerita yang jernih,
                    menjaga sistem tetap tenang tanpa drama, dan merangkai sudut internet yang
                    rapi seperti halaman ini. Begitu laptop ditutup, biasanya aku lagi berburu es
                    kopi enak, nonton balapan F1 di Minggu malam, muter LANY atau{' '}
                    {rollingArtistSlot}, tenggelam dalam film dan buku favorit, atau{' '}
                    <span className="font-medium text-neutral-900 dark:text-neutral-100">
                      terkadang bersepeda
                    </span>
                    {inlineBikeVideo}.
                  </p>
                </>
              ) : (
                <>
                  <p>
                    Started out as a kid in Tangerang rocking a{' '}
                    <span className="font-medium text-neutral-900 dark:text-neutral-100">
                      red Ben 10 tee
                    </span>
                    {inlineThenPhoto}, genuinely convinced I could figure out how anything worked
                    if I poked at it long enough. Same red-shirt energy, just a little taller now,
                    and somewhere along the way I graduated{' '}
                    <span className="font-medium text-neutral-900 dark:text-neutral-100">
                      Cum Laude
                    </span>{' '}
                    in Information Technology from ITB Ahmad Dahlan Jakarta (3.77 GPA)
                    {inlineNowPhoto}.
                  </p>
                  <p>
                    These days I love turning messy rows of data into clear stories, keeping
                    everyday systems calm under pressure, and crafting clean little corners of the
                    internet like this one. Once the laptop closes, you&apos;ll usually catch me
                    hunting for good iced coffee, watching Formula 1 Sundays, replaying LANY or{' '}
                    {rollingArtistSlot}, getting lost in a great film or book, or{' '}
                    <span className="font-medium text-neutral-900 dark:text-neutral-100">
                      sometimes biking
                    </span>
                    {inlineBikeVideo}.
                  </p>
                </>
              )}
            </div>
          </MobileCurtainBlock>

          {/* Clean 2-Row Hairline Info (Based in & Education) */}
          <MobileCurtainBlock delayMs={50}>
            <div className="pt-1">
              <div
                className="flex items-center justify-between py-2.5 text-[13px] sm:text-[13.5px]"
                style={{ borderTop: '1px solid rgba(120, 120, 128, 0.16)' }}
              >
                <span className="font-mono text-neutral-400 dark:text-neutral-500">
                  {lang === 'id' ? 'Domisili' : 'Based in'}
                </span>
                <span className="font-medium text-neutral-900 dark:text-neutral-100">
                  Tangerang, Indonesia
                </span>
              </div>
              <div
                className="flex items-center justify-between py-2.5 text-[13px] sm:text-[13.5px]"
                style={{
                  borderTop: '1px solid rgba(120, 120, 128, 0.16)',
                  borderBottom: '1px solid rgba(120, 120, 128, 0.16)',
                }}
              >
                <span className="font-mono text-neutral-400 dark:text-neutral-500">
                  {lang === 'id' ? 'Pendidikan' : 'Education'}
                </span>
                <span className="font-medium text-neutral-900 dark:text-neutral-100">
                  {lang === 'id' ? 'S.Kom · IPK 3,77' : 'B.Sc. IT · 3.77 GPA'}
                </span>
              </div>
            </div>
          </MobileCurtainBlock>

          {/* Animated Signature (Left) + Interactive Blue Memories Folder (Right) on BOTH Desktop & Mobile */}
          <div
            data-about-sig-memories-row="true"
            className="flex items-center justify-between gap-4 pt-1"
          >
            <RavaelSignature
              lang={lang}
              className="[&_svg]:w-[144px] sm:[&_svg]:w-[186px]"
            />
            <MemoriesFolder
              lang={lang}
              isDark={isDark}
              withBase={withBase}
              lenisRef={lenisRef}
              inline
            />
          </div>
        </div>

        <div className="w-full h-[1px] my-6" style={dashedX} />

        {/* 2. Favorite Films & Series (Compact Zero-Orphan Poster Grid: 10 Desktop / 9 Mobile + Show All (17)) */}
        <div id="movies" className="scroll-mt-20">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-xs font-mono uppercase tracking-wider text-neutral-500">
              <MobileCurtainReveal
                text={lang === 'id' ? 'Film & Serial Favorit' : 'Favorite Films & Series'}
                delayMs={60}
              />
            </h3>
            <button
              type="button"
              data-movies-toggle="true"
              onClick={() => {
                triggerHapticAndSound('switch');
                setShowAllMovies((prev) => !prev);
              }}
              className="text-[11px] font-mono text-neutral-500 hover:text-neutral-900 dark:hover:text-white hover:underline underline-offset-4 cursor-pointer"
            >
              {showAllMovies
                ? lang === 'id'
                  ? `Ringkas (${defaultMovieCount} Film)`
                  : `Show ${defaultMovieCount}`
                : lang === 'id'
                  ? `Tampilkan Semua (${animeWithCovers.length})`
                  : `Show All (${animeWithCovers.length})`}
            </button>
          </div>

          <MobileCurtainBlock>
            <div
              data-movies-grid="true"
              className="grid grid-cols-3 sm:grid-cols-5 gap-2 sm:gap-2.5"
            >
              {displayedMovies.map((movie) => (
                <button
                  key={movie.title}
                  type="button"
                  onClick={() => {
                    triggerHapticAndSound('tap');
                    setSelectedAnime(movie);
                  }}
                  className="group relative aspect-[3/4] rounded-[10px] overflow-hidden border border-neutral-200/90 dark:border-neutral-800 text-left cursor-pointer bg-neutral-900"
                >
                  <img
                    src={withBase((movie.cover || '').replace(/^\//, ''))}
                    alt={movie.title}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover scale-105 group-hover:scale-100 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
                  <div className="absolute bottom-2 left-2 right-2">
                    <p className="text-[10.5px] sm:text-[11px] font-semibold text-white leading-snug line-clamp-2">
                      {movie.title}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </MobileCurtainBlock>
        </div>

        {/* 3. Interactive 3D Bookshelf */}
        <Bookshelf3D lang={lang} withBase={withBase} />

        <div className="w-full h-[1px] my-6" style={dashedX} />

        {/* 4. Unified GitHub Contributions (Tommy Edition — Merged Under About Me in Right INDEX) */}
        <div id="activity" className="scroll-mt-20">
          <h3 className="text-xs font-mono uppercase tracking-wider text-neutral-500 mb-3">
            <MobileCurtainReveal
              text={lang === 'id' ? 'Kontribusi GitHub' : 'GitHub Contributions'}
            />
          </h3>
          <MobileCurtainBlock>
            <TommyContributionGraph lang={lang} />
          </MobileCurtainBlock>
        </div>
      </div>

      {/* Modest Spring Zoom Popover for Inline Photos & Looping Biking Video */}
      {zoomedInlineMedia && (
        <div
          role="dialog"
          aria-modal="true"
          data-inline-photo-zoom="true"
          aria-label={
            zoomedInlineMedia === 'bike'
              ? 'Biking clip preview'
              : 'About Me photo preview'
          }
          onClick={() => {
            triggerHapticAndSound('tap');
            setZoomedInlineMedia(null);
          }}
          className="fixed inset-0 z-50 bg-black/22 dark:bg-black/52 backdrop-blur-[3px] flex items-center justify-center p-4"
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              triggerHapticAndSound('tap');
              setZoomedInlineMedia(null);
            }}
            className="inline-photo-zoom-card relative w-[208px] sm:w-[228px] p-2 rounded-[20px] bg-white dark:bg-neutral-900 border border-black/[0.08] dark:border-white/[0.14] shadow-[0_24px_56px_-16px_rgba(0,0,0,0.42)] cursor-zoom-out text-left focus:outline-none"
          >
            <div
              className={`relative ${
                zoomedInlineMedia === 'bike' ? 'aspect-square' : 'aspect-[4/5]'
              } w-full rounded-[13px] overflow-hidden bg-neutral-100 dark:bg-neutral-950`}
            >
              {zoomedInlineMedia === 'bike' ? (
                <video
                  src={bikeVideoSrc}
                  poster={bikePosterSrc}
                  autoPlay
                  loop
                  muted
                  playsInline
                  disablePictureInPicture
                  className="w-full h-full object-cover pointer-events-none"
                />
              ) : (
                <img
                  src={zoomedInlineMedia === 'then' ? thenPhotoSrc : nowPhotoSrc}
                  alt="Ravael portrait"
                  draggable={false}
                  className="w-full h-full object-cover"
                />
              )}
            </div>
          </button>
        </div>
      )}

      {/* Movie Detail Modal (Opens directly on Home when clicking any film poster) */}
      {selectedAnime && (
        <div
          role="dialog"
          aria-modal="true"
          data-movie-detail-modal="true"
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelectedAnime(null)}
        >
          <div
            className="max-w-lg w-full rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex gap-4 p-4">
              {selectedAnime.cover && (
                <img
                  src={withBase(selectedAnime.cover.replace(/^\//, ''))}
                  alt={selectedAnime.title}
                  className="w-28 h-40 object-cover rounded-lg border border-neutral-300 dark:border-neutral-700 shrink-0"
                />
              )}
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-base font-bold text-neutral-900 dark:text-neutral-100">
                      {selectedAnime.title}
                    </h3>
                    {selectedAnime.studio && (
                      <p className="text-xs text-neutral-500">{selectedAnime.studio}</p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedAnime(null)}
                    aria-label="Close"
                    className="p-1 rounded-md text-neutral-500 hover:text-neutral-900 dark:hover:text-white cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="mt-2 flex flex-wrap gap-1.5 text-[11px] font-mono text-neutral-500">
                  {selectedAnime.year && <span>{selectedAnime.year}</span>}
                  {selectedAnime.episodes && selectedAnime.episodes > 1 ? (
                    <span>· {selectedAnime.episodes} eps</span>
                  ) : selectedAnime.runtime ? (
                    <span>· {selectedAnime.runtime} min</span>
                  ) : null}
                  {selectedAnime.score && <span>· ★ {(selectedAnime.score / 10).toFixed(1)}</span>}
                  {selectedAnime.note && <span>· {selectedAnime.note}</span>}
                </div>

                {selectedAnime.genres && (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {selectedAnime.genres.map((g) => (
                      <span
                        key={g}
                        className="px-2 py-0.5 text-[10px] font-mono rounded bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300"
                      >
                        {g}
                      </span>
                    ))}
                  </div>
                )}

                {selectedAnime.synopsis && (
                  <p className="mt-2.5 text-xs text-neutral-600 dark:text-neutral-400 line-clamp-4 leading-relaxed">
                    {selectedAnime.synopsis}
                  </p>
                )}

                {selectedAnime.url && (
                  <a
                    href={selectedAnime.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex items-center gap-1 text-xs font-mono text-neutral-900 dark:text-white hover:underline"
                  >
                    {lang === 'id' ? 'Referensi Film' : 'Film Reference'}{' '}
                    <ArrowUpRight className="w-3 h-3" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
