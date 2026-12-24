import React, { useState } from 'react';
import type { Lang } from './blueprintData';
import { triggerHapticAndSound } from '../../lib/feedback';
import { MobileCurtainBlock, MobileCurtainReveal } from './MobileCurtainReveal';

export interface Book3DItem {
  id: string;
  title: string;
  author: string;
  cover: string;
  height: number;
  spineWidth: number;
  spineBg: string;
  spineText: string;
  spineBorder?: string;
  renderSpine: () => React.ReactNode;
}

export const BOOKSHELF_ITEMS: Book3DItem[] = [
  {
    id: 'atomic-habits',
    title: 'Atomic Habits',
    author: 'James Clear',
    cover: 'books/atomic-habits.webp',
    height: 222,
    spineWidth: 40,
    spineBg: '#F6F5F0',
    spineText: '#3A352F',
    spineBorder: 'rgba(0,0,0,0.08)',
    renderSpine: () => (
      <div className="w-full h-full flex flex-col items-center justify-between py-3 select-none">
        <div
          className="flex-1 flex items-center justify-center tracking-tight"
          style={{
            writingMode: 'vertical-rl',
            textOrientation: 'mixed',
            fontFamily: 'Georgia, "Times New Roman", serif',
          }}
        >
          <span className="text-[16px] font-normal text-[#3d372e]">Atomic Habits</span>
        </div>
        <div
          className="pt-1 flex items-center justify-center leading-none"
          style={{
            writingMode: 'vertical-rl',
            textOrientation: 'mixed',
            fontFamily: 'Georgia, "Times New Roman", serif',
          }}
        >
          <span className="text-[10px] font-semibold text-[#6b5b3e]">
            James
            <br />
            Clear
          </span>
        </div>
      </div>
    ),
  },
  {
    id: '48-laws-of-power',
    title: 'The 48 Laws of Power',
    author: 'Robert Greene',
    cover: 'books/48-laws-of-power.webp',
    height: 262,
    spineWidth: 58,
    spineBg: '#162B6F',
    spineText: '#D9532F',
    renderSpine: () => (
      <div className="w-full h-full flex flex-col items-center justify-between py-2.5 px-1 select-none text-center">
        <span className="text-[6.5px] font-serif tracking-[0.14em] text-[#e0633c] uppercase leading-tight">
          THE 48 LAWS OF
        </span>
        <div className="flex flex-col items-center justify-center gap-1 my-1 font-serif font-bold text-[19px] leading-none text-[#e0633c]">
          <span>P</span>
          <span>O</span>
          <span>W</span>
          <span>E</span>
          <span>R</span>
        </div>
        <div className="flex flex-col items-center gap-1.5">
          <span className="text-[6px] font-mono tracking-[0.12em] text-[#e0633c] uppercase">
            ROBERT GREENE
          </span>
          <span className="w-2.5 h-3.5 rounded-full bg-[#e0633c]/90 inline-block" />
        </div>
      </div>
    ),
  },
  {
    id: 'grit',
    title: 'Grit',
    author: 'Angela Duckworth',
    cover: 'books/grit.webp',
    height: 244,
    spineWidth: 40,
    spineBg: '#FAFAF8',
    spineText: '#0A36B5',
    spineBorder: 'rgba(0,0,0,0.1)',
    renderSpine: () => (
      <div className="relative w-full h-full flex flex-col items-center justify-between py-3 overflow-hidden select-none">
        {/* Subtle cobalt paint accent band echoing the iconic Grit cover */}
        <div
          className="w-full py-2.5 flex items-center justify-center bg-[#0D39B8]"
          style={{ writingMode: 'vertical-rl', textOrientation: 'mixed' }}
        >
          <span className="text-[16px] font-black tracking-[0.14em] text-white uppercase">
            GRIT
          </span>
        </div>
        <div
          className="flex-1 flex items-center justify-center pt-2"
          style={{ writingMode: 'vertical-rl', textOrientation: 'mixed' }}
        >
          <span className="text-[9.5px] font-semibold tracking-[0.06em] text-[#7A7156]">
            Angela Duckworth
          </span>
        </div>
      </div>
    ),
  },
  {
    id: 'book-of-elon',
    title: 'The Book of Elon',
    author: 'Eric Jorgenson',
    cover: 'books/book-of-elon.webp',
    height: 252,
    spineWidth: 40,
    spineBg: '#D81B3A',
    spineText: '#FFFFFF',
    renderSpine: () => (
      <div className="w-full h-full flex flex-col items-center justify-between py-3 px-0.5 select-none">
        <div
          className="flex-1 flex items-center justify-center"
          style={{ writingMode: 'vertical-rl', textOrientation: 'mixed' }}
        >
          <span className="text-[11px] font-bold tracking-[0.12em] text-white uppercase whitespace-nowrap">
            THEBOOKOFELON
          </span>
        </div>
        <div
          className="pt-1 flex items-center justify-center"
          style={{ writingMode: 'vertical-rl', textOrientation: 'mixed' }}
        >
          <span className="text-[6.5px] font-bold tracking-[0.1em] text-white/90 uppercase whitespace-nowrap">
            ERIC JORGENSON
          </span>
        </div>
      </div>
    ),
  },
  {
    id: 'steve-jobs',
    title: 'Steve Jobs',
    author: 'Walter Isaacson',
    cover: 'books/steve-jobs.webp',
    height: 274,
    spineWidth: 50,
    spineBg: '#FFFFFF',
    spineText: '#141414',
    spineBorder: 'rgba(0,0,0,0.12)',
    renderSpine: () => (
      <div className="w-full h-full flex flex-col items-center justify-between py-4 select-none">
        <div
          className="flex items-center justify-center pt-1"
          style={{ writingMode: 'vertical-rl', textOrientation: 'mixed' }}
        >
          <span className="text-[15.5px] font-semibold tracking-tight text-[#171717] whitespace-nowrap">
            Steve Jobs
          </span>
        </div>
        <div
          className="flex items-center justify-center pb-2"
          style={{ writingMode: 'vertical-rl', textOrientation: 'mixed' }}
        >
          <span className="text-[9.5px] font-normal text-[#737373] whitespace-nowrap">
            Walter Isaacson
          </span>
        </div>
      </div>
    ),
  },
  {
    id: 'subtle-art',
    title: 'The Subtle Art of Not Giving a F*ck',
    author: 'Mark Manson',
    cover: 'books/subtle-art.webp',
    height: 232,
    spineWidth: 38,
    spineBg: '#F15B1B',
    spineText: '#121212',
    renderSpine: () => (
      <div className="w-full h-full flex flex-col items-center justify-between py-2.5 px-0.5 select-none">
        <div
          className="flex-1 flex items-center justify-center leading-[1.12]"
          style={{ writingMode: 'vertical-rl', textOrientation: 'mixed' }}
        >
          <span className="text-[9px] font-black tracking-tight text-[#141414] uppercase text-center">
            THE SUBTLE ART
            <br />
            OF NOT GIVING A F*CK
          </span>
        </div>
        <div
          className="pt-1 flex items-center justify-center"
          style={{ writingMode: 'vertical-rl', textOrientation: 'mixed' }}
        >
          <span className="text-[7px] font-bold tracking-wider text-white uppercase whitespace-nowrap">
            MARK MANSON
          </span>
        </div>
      </div>
    ),
  },
  {
    id: 'psychology-of-money',
    title: 'The Psychology of Money',
    author: 'Morgan Housel',
    cover: 'books/psychology-of-money.webp',
    height: 244,
    spineWidth: 38,
    spineBg: '#F9F9F7',
    spineText: '#171717',
    spineBorder: 'rgba(0,0,0,0.1)',
    renderSpine: () => (
      <div className="w-full h-full flex flex-col items-center justify-between py-3 select-none">
        <div
          className="flex-1 flex items-center justify-center"
          style={{
            writingMode: 'vertical-rl',
            textOrientation: 'mixed',
            fontFamily: 'Georgia, "Times New Roman", serif',
          }}
        >
          <span className="text-[12px] text-[#171717]">
            The <strong className="font-bold">Psychology</strong>{' '}
            <em className="italic">of</em> <strong className="font-bold">Money</strong>
          </span>
        </div>
        <div
          className="pt-1.5 flex items-center justify-center"
          style={{ writingMode: 'vertical-rl', textOrientation: 'mixed' }}
        >
          <span className="text-[6.5px] font-bold tracking-[0.14em] text-[#404040] uppercase">
            MORGAN HOUSEL
          </span>
        </div>
      </div>
    ),
  },
  {
    id: 'the-outsiders',
    title: 'The Outsiders',
    author: 'William N. Thorndike, Jr.',
    cover: 'books/the-outsiders.webp',
    height: 246,
    spineWidth: 40,
    spineBg: '#19191B',
    spineText: '#F5F5F0',
    renderSpine: () => (
      <div className="w-full h-full flex flex-col items-center justify-between py-3 overflow-hidden select-none">
        <div
          className="flex-1 flex items-center justify-center"
          style={{
            writingMode: 'vertical-rl',
            textOrientation: 'mixed',
            fontFamily: 'Georgia, "Times New Roman", serif',
          }}
        >
          <span className="text-[11px] tracking-[0.12em] text-[#F5F5F0] uppercase">
            <em className="italic text-[#72B6B0] normal-case mr-1">The</em>
            <strong className="font-bold">OUTSIDERS</strong>
          </span>
        </div>
        <div
          className="pt-1.5 flex items-center justify-center"
          style={{
            writingMode: 'vertical-rl',
            textOrientation: 'mixed',
            fontFamily: 'Georgia, "Times New Roman", serif',
          }}
        >
          <span className="text-[7.5px] tracking-[0.06em] text-neutral-400">
            W. Thorndike
          </span>
        </div>
      </div>
    ),
  },
  {
    id: 'cant-hurt-me',
    title: "Can't Hurt Me",
    author: 'David Goggins',
    cover: 'books/cant-hurt-me.webp',
    height: 248,
    spineWidth: 40,
    spineBg: '#111111',
    spineText: '#C9A449',
    renderSpine: () => (
      <div className="w-full h-full flex flex-col justify-between overflow-hidden select-none">
        <div
          className="flex-1 flex items-center justify-center py-2"
          style={{ writingMode: 'vertical-rl', textOrientation: 'mixed' }}
        >
          <span className="text-[11.5px] font-black tracking-[0.09em] text-[#D1AB4A] uppercase whitespace-nowrap">
            CAN&apos;T HURT ME
          </span>
        </div>
        <div
          className="h-[64px] w-full bg-[#B5923D] flex items-center justify-center py-1.5"
          style={{ writingMode: 'vertical-rl', textOrientation: 'mixed' }}
        >
          <span className="text-[7px] font-extrabold tracking-[0.1em] text-white uppercase whitespace-nowrap">
            DAVID GOGGINS
          </span>
        </div>
      </div>
    ),
  },
];

export function Bookshelf3D({
  lang,
  withBase,
}: {
  lang: Lang;
  withBase: (p: string) => string;
}) {
  const [activeBookId, setActiveBookId] = useState<string | null>('steve-jobs');
  const [shelved, setShelved] = useState<boolean>(false);
  const [shelveDone, setShelveDone] = useState<boolean>(false);
  const stageRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    if (typeof window === 'undefined') return;
    const reduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || typeof IntersectionObserver === 'undefined') {
      setShelved(true);
      setShelveDone(true);
      return;
    }

    const el = stageRef.current;
    if (!el) return;

    let doneTimer = 0;
    const triggerShelve = () => {
      setShelved(true);
      doneTimer = window.setTimeout(
        () => setShelveDone(true),
        BOOKSHELF_ITEMS.length * 65 + 560,
      );
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          triggerShelve();
          observer.disconnect();
        }
      },
      { threshold: 0.15, rootMargin: '0px 0px -24px 0px' },
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      if (doneTimer) window.clearTimeout(doneTimer);
    };
  }, []);

  const activeBook = BOOKSHELF_ITEMS.find((b) => b.id === activeBookId) || null;

  const handleBookClick = (id: string) => {
    triggerHapticAndSound('flip');
    setActiveBookId((prev) => (prev === id ? null : id));
  };

  return (
    <div className="mt-7">
      <div className="mb-3">
        <h3 className="text-xs font-mono uppercase tracking-wider text-neutral-500">
          <MobileCurtainReveal
            text={
              lang === 'id'
                ? 'Buku yang akan aku baca berulang kali'
                : 'Books I would happily reread'
            }
          />
        </h3>
      </div>

      {/* Spine-to-Flat-Cover Bookshelf Stage */}
      <MobileCurtainBlock>
        <div
          ref={stageRef}
          data-shelved={shelved ? 'true' : 'false'}
          className="relative rounded-2xl border border-black/[0.08] dark:border-white/[0.09] bg-white dark:bg-[#18181a] pt-7 pb-5 px-3 sm:px-5"
        >
          <div className="overflow-x-auto no-scrollbar pb-1">
            <div className="min-w-[540px] flex flex-col items-center">
              {/* Books Row */}
              <div className="flex items-end justify-center gap-[6px] px-2 pt-3">
                {BOOKSHELF_ITEMS.map((book, index) => {
                  const isOpen = activeBookId === book.id;
                  const scaledHeight = Math.round(book.height * 0.86);
                  const coverWidth = Math.round(scaledHeight * 0.66);
                  const closedWidth = Math.max(36, Math.round(book.spineWidth * 0.9));
                  const staggerDelayMs = shelveDone ? 0 : index * 60;

                  return (
                    <button
                      key={book.id}
                      type="button"
                      data-book-id={book.id}
                      onClick={() => handleBookClick(book.id)}
                      aria-expanded={isOpen}
                      aria-label={`${book.title} by ${book.author}`}
                      style={{
                        width: isOpen ? `${coverWidth}px` : `${closedWidth}px`,
                        height: `${scaledHeight}px`,
                        transition:
                          'width 460ms cubic-bezier(0.22, 1, 0.36, 1), transform 320ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 320ms ease',
                        boxShadow: isOpen
                          ? '0 18px 34px -14px rgba(0, 0, 0, 0.38)'
                          : '0 4px 10px -6px rgba(0, 0, 0, 0.2)',
                      }}
                      className={`relative shrink-0 rounded-[6px] overflow-hidden border border-black/[0.08] dark:border-white/[0.1] bg-transparent p-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neutral-500 ${
                        isOpen ? 'z-20 -translate-y-2' : 'z-10 hover:-translate-y-1.5'
                      }`}
                    >
                      {/* Entrance Wrapper */}
                      <div
                        style={{
                          width: '100%',
                          height: '100%',
                          opacity: shelved ? 1 : 0,
                          transform: shelved
                            ? 'translate3d(0px, 0px, 0px)'
                            : 'translate3d(0px, -18px, 0px)',
                          transitionProperty: 'opacity, transform',
                          transitionDuration: '480ms',
                          transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
                          transitionDelay: `${staggerDelayMs}ms`,
                        }}
                        className="relative w-full h-full"
                      >
                        {/* Flat, Even Front Cover (Zero Left Crease / Cekungan) */}
                        <div
                          className="absolute inset-0 transition-opacity duration-250 ease-out"
                          style={{
                            opacity: isOpen ? 1 : 0,
                            pointerEvents: isOpen ? 'auto' : 'none',
                          }}
                        >
                          <img
                            src={withBase(book.cover)}
                            alt={book.title}
                            loading="lazy"
                            decoding="async"
                            className="w-full h-full object-cover block select-none"
                            draggable={false}
                          />
                        </div>

                        {/* Vertical Spine Face */}
                        <div
                          className="absolute inset-0 transition-opacity duration-250 ease-out"
                          style={{
                            backgroundColor: book.spineBg,
                            color: book.spineText,
                            opacity: isOpen ? 0 : 1,
                            pointerEvents: isOpen ? 'none' : 'auto',
                          }}
                        >
                          {book.renderSpine()}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Clean Architectural Shelf Ledge */}
              <div className="mt-2.5 w-full max-w-[620px] h-[5px] rounded-full bg-neutral-200 dark:bg-neutral-800" />
            </div>
          </div>

          {/* Clean Caption: Title & Author Only */}
          {activeBook && (
            <div className="mt-3.5 px-1 flex flex-wrap items-baseline gap-2">
              <span className="text-[14px] font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">
                {activeBook.title}
              </span>
              <span className="text-[12.5px] text-neutral-500 dark:text-neutral-400">
                {activeBook.author}
              </span>
            </div>
          )}
        </div>
      </MobileCurtainBlock>
    </div>
  );
}
