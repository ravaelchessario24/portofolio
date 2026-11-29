import React, { useEffect, useRef, useState } from 'react';
import type { Lang } from '../../lib/content';
import { triggerHapticAndSound } from '../../lib/feedback';
import { dashedX } from './BlueprintHelpers';

interface ProfileCatPetProps {
  lang: Lang;
}

const MESSAGES: Record<Lang, string[]> = {
  id: ['Halo!', 'Meow~', 'Purrr..', 'Vibe coding!'],
  en: ['Hi!', 'Meow~', 'Purrr..', 'Vibe coding!'],
};

export function ProfileCatPet({ lang }: ProfileCatPetProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const catWrapRef = useRef<HTMLButtonElement>(null);

  const [msgIndex, setMsgIndex] = useState(0);
  const [showBubble, setShowBubble] = useState(true);
  const [blinking, setBlinking] = useState(false);
  const [eyeDir, setEyeDir] = useState<-1 | 0 | 1>(0);
  const [pouncing, setPouncing] = useState(false);

  // Smooth horizontal cursor-chasing physics along the divider rail
  useEffect(() => {
    const track = trackRef.current;
    const cat = catWrapRef.current;
    if (!track || !cat) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = track.clientWidth || 400;
    let currentX = Math.max(20, Math.min(width - 52, width * 0.72));
    let targetX = currentX;
    let pointerActive = false;
    let rafId = 0;
    let lastEyeDir: -1 | 0 | 1 = 0;

    cat.style.transform = `translate3d(${Math.round(currentX)}px, 0px, 0)`;

    const clampX = (rawX: number) => {
      const minX = 14;
      const maxX = Math.max(minX, width - 50);
      return Math.max(minX, Math.min(maxX, rawX));
    };

    const onResize = () => {
      if (!track) return;
      width = track.clientWidth || 400;
      if (!pointerActive) {
        targetX = clampX(width * 0.72);
        currentX = targetX;
      } else {
        targetX = clampX(targetX);
        currentX = clampX(currentX);
      }
      cat.style.transform = `translate3d(${Math.round(currentX)}px, 0px, 0)`;
    };

    const onMouseMove = (e: MouseEvent) => {
      if (!track) return;
      const rect = track.getBoundingClientRect();
      width = rect.width || width;
      pointerActive = true;
      // Center the 36px-wide cat right under the cursor X
      targetX = clampX(e.clientX - rect.left - 18);

      const catCenterScreenX = rect.left + currentX + 18;
      const dx = e.clientX - catCenterScreenX;
      const nextDir: -1 | 0 | 1 = dx < -22 ? -1 : dx > 22 ? 1 : 0;
      if (nextDir !== lastEyeDir) {
        lastEyeDir = nextDir;
        setEyeDir(nextDir);
      }
    };

    const onTouch = (e: TouchEvent) => {
      if (!track || !e.touches[0]) return;
      const rect = track.getBoundingClientRect();
      width = rect.width || width;
      pointerActive = true;
      targetX = clampX(e.touches[0].clientX - rect.left - 18);
    };

    window.addEventListener('resize', onResize);
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    track.addEventListener('touchstart', onTouch, { passive: true });

    if (prefersReduced) {
      return () => {
        window.removeEventListener('resize', onResize);
        window.removeEventListener('mousemove', onMouseMove);
        track.removeEventListener('touchstart', onTouch);
      };
    }

    const tick = (now: number) => {
      const diff = targetX - currentX;
      if (Math.abs(diff) > 0.25) {
        // Responsive spring-like trot speed along the divider rail
        const step = Math.sign(diff) * Math.min(Math.abs(diff) * 0.13, 8.5);
        currentX += step;
      } else {
        currentX = targetX;
      }

      const moving = Math.abs(diff) > 2.2;
      const bobY = moving ? (Math.sin(now * 0.024) > 0 ? -1.5 : 0) : 0;
      cat.style.transform = `translate3d(${currentX.toFixed(1)}px, ${bobY}px, 0)`;

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('mousemove', onMouseMove);
      track.removeEventListener('touchstart', onTouch);
    };
  }, []);

  // Natural blinking every 3.5–6 seconds
  useEffect(() => {
    let timeoutId = 0;
    let closeId = 0;
    const scheduleBlink = () => {
      const delay = 3400 + Math.random() * 2800;
      timeoutId = window.setTimeout(() => {
        setBlinking(true);
        closeId = window.setTimeout(() => {
          setBlinking(false);
          scheduleBlink();
        }, 150);
      }, delay);
    };
    scheduleBlink();
    return () => {
      window.clearTimeout(timeoutId);
      window.clearTimeout(closeId);
    };
  }, []);

  const handlePetClick = () => {
    triggerHapticAndSound('tap');
    setShowBubble(true);
    setMsgIndex((prev) => (prev + 1) % MESSAGES[lang].length);
    setPouncing(true);
    window.setTimeout(() => setPouncing(false), 260);
  };

  const leftPupilX = 5 + eyeDir;
  const rightPupilX = 12 + eyeDir;
  const activeText = MESSAGES[lang][msgIndex % MESSAGES[lang].length];

  return (
    <div ref={trackRef} className="relative w-full h-[26px] select-none">
      {/* Horizontal Divider Line at the bottom edge of the cat track */}
      <div className="absolute left-0 right-0 bottom-0 h-[1px]" style={dashedX} />

      {/* Cursor-Following Ginger Tabby Pixel Cat */}
      <button
        ref={catWrapRef}
        type="button"
        data-bp="cat"
        onClick={handlePetClick}
        onMouseEnter={() => setShowBubble(true)}
        aria-label={lang === 'id' ? 'Kucing peliharaan interaktif' : 'Interactive pixel cat pet'}
        className="group absolute bottom-[1px] left-0 p-0 border-0 bg-transparent cursor-pointer focus:outline-none will-change-transform"
        style={{ width: 36, height: 22 }}
      >
        {/* Speech Bubble ("Halo!" / "Hi!") */}
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute -top-[25px] left-1/2 -translate-x-[38%] whitespace-nowrap px-2 py-[2px] rounded-[7px] bg-white dark:bg-neutral-900 border border-[#b8b2ac] dark:border-neutral-600 text-[9.5px] font-mono font-medium text-neutral-600 dark:text-neutral-300 shadow-[0_1px_3px_rgba(0,0,0,0.06)] transition-all duration-200 ${
            showBubble ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-1 scale-95'
          }`}
        >
          {activeText}
          <span className=" absolute -bottom-[4px] left-[9px] w-[6px] h-[6px] bg-white dark:bg-neutral-900 border-r border-b border-[#b8b2ac] dark:border-neutral-600 rotate-45" />
        </span>

        {/* Pixel Art Ginger/Calico Cat Sprite (18x11 grid -> 36x22 px) */}
        <svg
          viewBox="0 0 18 11"
          width="36"
          height="22"
          shapeRendering="crispEdges"
          className={`block overflow-visible transition-transform duration-200 ${
            pouncing ? '-translate-y-1' : 'group-hover:-translate-y-[1px]'
          }`}
        >
          {/* Left & Right Ear Tips (#3a2a1f) */}
          <rect x="1" y="0" width="3" height="2" fill="#3a2a1f" />
          <rect x="14" y="0" width="3" height="2" fill="#3a2a1f" />

          {/* Ear Rows y=2..3: Outer outline + Pink inner ear (#f4a6b8) */}
          <rect x="1" y="2" width="1" height="2" fill="#3a2a1f" />
          <rect x="2" y="2" width="2" height="2" fill="#f4a6b8" />
          <rect x="4" y="2" width="1" height="2" fill="#3a2a1f" />

          <rect x="13" y="2" width="1" height="2" fill="#3a2a1f" />
          <rect x="14" y="2" width="2" height="2" fill="#f4a6b8" />
          <rect x="16" y="2" width="1" height="2" fill="#3a2a1f" />

          {/* Row y=4: Top head outline + ginger ear base */}
          <rect x="1" y="4" width="1" height="1" fill="#3a2a1f" />
          <rect x="2" y="4" width="2" height="1" fill="#f2a65a" />
          <rect x="4" y="4" width="1" height="1" fill="#f4a6b8" />
          <rect x="5" y="4" width="8" height="1" fill="#3a2a1f" />
          <rect x="13" y="4" width="1" height="1" fill="#f4a6b8" />
          <rect x="14" y="4" width="2" height="1" fill="#f2a65a" />
          <rect x="16" y="4" width="1" height="1" fill="#3a2a1f" />

          {/* Rows y=5..6: Ginger forehead (#f2a65a), tabby stripes (#d98334), cream blaze (#fffaf2) */}
          <rect x="1" y="5" width="1" height="2" fill="#3a2a1f" />
          <rect x="2" y="5" width="4" height="2" fill="#f2a65a" />
          <rect x="6" y="5" width="1" height="2" fill="#d98334" />
          <rect x="7" y="5" width="4" height="2" fill="#fffaf2" />
          <rect x="11" y="5" width="1" height="2" fill="#d98334" />
          <rect x="12" y="5" width="4" height="2" fill="#f2a65a" />
          <rect x="16" y="5" width="1" height="2" fill="#3a2a1f" />

          {/* Rows y=7..8: Golden Eyes (#e9a23b) with Cursor-Tracking Pupils (#3a2a1f) */}
          <rect x="1" y="7" width="1" height="2" fill="#3a2a1f" />
          <rect x="2" y="7" width="2" height="2" fill="#f2a65a" />
          <rect x="7" y="7" width="4" height="2" fill="#fffaf2" />
          <rect x="14" y="7" width="2" height="2" fill="#f2a65a" />
          <rect x="16" y="7" width="1" height="2" fill="#3a2a1f" />

          {blinking ? (
            <>
              <rect x="4" y="7" width="3" height="1" fill="#f2a65a" />
              <rect x="4" y="8" width="3" height="1" fill="#3a2a1f" />
              <rect x="11" y="7" width="3" height="1" fill="#f2a65a" />
              <rect x="11" y="8" width="3" height="1" fill="#3a2a1f" />
            </>
          ) : (
            <>
              <rect x="4" y="7" width="3" height="2" fill="#e9a23b" />
              <rect x={leftPupilX} y="7" width="1" height="2" fill="#3a2a1f" />
              <rect x="11" y="7" width="3" height="2" fill="#e9a23b" />
              <rect x={rightPupilX} y="7" width="1" height="2" fill="#3a2a1f" />
            </>
          )}

          {/* Rows y=9..10: Soft cheeks (#fbe1c7) + Pink nose (#f4a6b8) peeking at the line */}
          <rect x="1" y="9" width="1" height="2" fill="#3a2a1f" />
          <rect x="2" y="9" width="2" height="2" fill="#f2a65a" />
          <rect x="4" y="9" width="3" height="2" fill="#fbe1c7" />
          <rect x="7" y="9" width="1" height="2" fill="#fffaf2" />
          <rect x="8" y="9" width="2" height="2" fill="#f4a6b8" />
          <rect x="10" y="9" width="1" height="2" fill="#fffaf2" />
          <rect x="11" y="9" width="3" height="2" fill="#fbe1c7" />
          <rect x="14" y="9" width="2" height="2" fill="#f2a65a" />
          <rect x="16" y="9" width="1" height="2" fill="#3a2a1f" />
        </svg>
      </button>
    </div>
  );
}
